const Database = require('better-sqlite3');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const dbPath = process.env.DB_PATH || path.join(__dirname, 'database.sqlite');
const db = new Database(dbPath);

function initDb() {
    db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            refresh_token TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS todos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            description TEXT,
            completed INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        );
    `);
    console.log('Database initialized successfully.');

    // Seed default account from environment variables
    const adminEmail = process.env.SEED_ADMIN_EMAIL;
    const adminPassword = process.env.SEED_ADMIN_PASSWORD;
    const adminUsername = process.env.SEED_ADMIN_USERNAME;

    if (adminEmail && adminPassword && adminUsername) {
        const user = db.prepare('SELECT * FROM users WHERE email = ?').get(adminEmail);

        if (!user) {
            const bcrypt = require('bcryptjs');
            const passwordHash = bcrypt.hashSync(adminPassword, 10);
            const result = db.prepare('INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)').run(adminUsername, adminEmail, passwordHash);
            const userId = result.lastInsertRowid;

            const sampleTasks = [
                { title: 'Welcome to your Todo App!', description: 'This is a sample task.' },
                { title: 'Learn Angular 21', description: 'Explore signals and latest control flow.' },
                { title: 'Master Node.js', description: 'Build scalable APIs with Express.' }
            ];

            const insertTask = db.prepare('INSERT INTO todos (user_id, title, description) VALUES (?, ?, ?)');
            for (const task of sampleTasks) {
                insertTask.run(userId, task.title, task.description);
            }
            console.log('Default account and sample tasks seeded.');
        }
    }
}

module.exports = {
    db,
    initDb
};
