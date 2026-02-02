/**
 * Authentication Routes
 * Handles user registration and login endpoints
 */

const express = require('express');
const router = express.Router();
const { register, login, getCurrentUser } = require('../controllers/auth');
const authenticateUser = require('../middleware/authentication');

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected route
router.get('/me', authenticateUser, getCurrentUser);

module.exports = router;
