const express = require('express');
const { register, login, refresh } = require('../controllers/auth.controller');
const { createTodo, getTodos, updateTodo, deleteTodo } = require('../controllers/todo.controller');
const authenticateToken = require('../middleware/auth.middleware');

const router = express.Router();

// Auth routes
router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refresh);

// Todo routes
router.post('/todos', authenticateToken, createTodo);
router.get('/todos', authenticateToken, getTodos);
router.put('/todos/:id', authenticateToken, updateTodo);
router.delete('/todos/:id', authenticateToken, deleteTodo);

module.exports = router;
