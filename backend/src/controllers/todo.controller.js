const { db } = require('../db/database');

const createTodo = (req, res) => {
    const { title, description } = req.body;
    const userId = req.user.id;

    if (!title) return res.status(400).json({ error: 'Title is required' });

    try {
        const stmt = db.prepare('INSERT INTO todos (user_id, title, description) VALUES (?, ?, ?)');
        const result = stmt.run(userId, title, description || '');

        const todo = db.prepare('SELECT * FROM todos WHERE id = ?').get(result.lastInsertRowid);
        res.status(201).json(todo);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

const getTodos = (req, res) => {
    const userId = req.user.id;
    const { page = 1, limit = 10, status, sortBy = 'created_at', order = 'DESC' } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM todos WHERE user_id = ?';
    let params = [userId];

    if (status !== undefined) {
        query += ' AND completed = ?';
        params.push(status === 'completed' ? 1 : 0);
    }

    query += ` ORDER BY ${sortBy} ${order === 'ASC' ? 'ASC' : 'DESC'}, id DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), offset);

    let countQuery = 'SELECT COUNT(*) as count FROM todos WHERE user_id = ?';
    let countParams = [userId];
    if (status !== undefined) {
        countQuery += ' AND completed = ?';
        countParams.push(status === 'completed' ? 1 : 0);
    }

    try {
        const todos = db.prepare(query).all(...params);
        const total = db.prepare(countQuery).get(...countParams).count;

        res.json({
            todos,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

const updateTodo = (req, res) => {
    const { id } = req.params;
    const { title, description, completed } = req.body;
    const userId = req.user.id;

    try {
        const todo = db.prepare('SELECT * FROM todos WHERE id = ?').get(id);
        if (!todo) return res.status(404).json({ error: 'Todo not found' });
        if (todo.user_id !== userId) return res.status(403).json({ error: 'Forbidden' });

        const stmt = db.prepare(`
            UPDATE todos 
            SET title = COALESCE(?, title), 
                description = COALESCE(?, description), 
                completed = COALESCE(?, completed),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `);
        stmt.run(title, description, completed !== undefined ? (completed ? 1 : 0) : null, id);

        const updatedTodo = db.prepare('SELECT * FROM todos WHERE id = ?').get(id);
        res.json(updatedTodo);
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

const deleteTodo = (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;

    try {
        const todo = db.prepare('SELECT * FROM todos WHERE id = ?').get(id);
        if (!todo) return res.status(404).json({ error: 'Todo not found' });
        if (todo.user_id !== userId) return res.status(403).json({ error: 'Forbidden' });

        db.prepare('DELETE FROM todos WHERE id = ?').run(id);
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = { createTodo, getTodos, updateTodo, deleteTodo };
