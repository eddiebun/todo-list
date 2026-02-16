const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../db/database');

const JWT_SECRET = process.env.JWT_SECRET || 'secret';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'refresh_secret';

const generateTokens = (user) => {
    const accessToken = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '15m' });
    const refreshToken = jwt.sign({ id: user.id }, JWT_REFRESH_SECRET, { expiresIn: '7d' });
    return { accessToken, refreshToken };
};

const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
};

const register = [
    body('username').notEmpty().withMessage('Username is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    validate,
    async (req, res) => {
        const { username, email, password } = req.body;
        try {
            const passwordHash = await bcrypt.hash(password, 10);
            const stmt = db.prepare('INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)');
            const result = stmt.run(username, email, passwordHash);

            const user = { id: result.lastInsertRowid, email };
            const { accessToken, refreshToken } = generateTokens(user);

            db.prepare('UPDATE users SET refresh_token = ? WHERE id = ?').run(refreshToken, user.id);

            res.status(201).json({ accessToken, refreshToken, user: { id: user.id, username, email } });
        } catch (error) {
            if (error.message.includes('UNIQUE constraint failed')) {
                return res.status(400).json({ error: 'Email already exists' });
            }
            res.status(500).json({ error: 'Internal server error' });
        }
    }
];

const login = [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
    validate,
    async (req, res) => {
        const { email, password } = req.body;
        try {
            const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
            if (!user || !(await bcrypt.compare(password, user.password_hash))) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            const { accessToken, refreshToken } = generateTokens(user);
            db.prepare('UPDATE users SET refresh_token = ? WHERE id = ?').run(refreshToken, user.id);

            res.json({ accessToken, refreshToken, user: { id: user.id, username: user.username, email: user.email } });
        } catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
];

const refresh = (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(401).json({ error: 'Refresh token required' });

    try {
        const payload = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
        const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.id);

        if (!user || user.refresh_token !== refreshToken) {
            return res.status(403).json({ error: 'Invalid refresh token' });
        }

        const tokens = generateTokens(user);
        db.prepare('UPDATE users SET refresh_token = ? WHERE id = ?').run(tokens.refreshToken, user.id);

        res.json(tokens);
    } catch (error) {
        res.status(403).json({ error: 'Invalid refresh token' });
    }
};

module.exports = { register, login, refresh };
