require('dotenv').config();
const path = require('path');
const dbPath = process.env.DB_PATH || path.join(__dirname, 'database.sqlite');
console.log('Resolved DB Path:', path.resolve(dbPath));
