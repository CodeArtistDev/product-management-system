/**
 * Authentication Controller
 * Handles user registration and login
 */

const User = require('../models/User');
const { StatusCodes } = require('http-status-codes');
const { BadRequestError, UnauthenticatedError } = require('../errors');

/**
 * Register a new user
 * POST /api/v1/auth/register
 */
const register = async (req, res) => {
  const { name, email, password } = req.body;

  // Validate required fields
  if (!name || !email || !password) {
    throw new BadRequestError('Please provide name, email, and password');
  }

  // Check if email already exists
  const existingUser = await User.findByEmail(email);
  if (existingUser) {
    throw new BadRequestError('Email already registered');
  }

  // Validate password length
  if (password.length < 6) {
    throw new BadRequestError('Password must be at least 6 characters long');
  }

  // Create user
  const user = await User.create({ name, email, password });
  
  // Generate token
  const token = User.createJWT(user);

  res.status(StatusCodes.CREATED).json({
    success: true,
    user: { id: user.id, name: user.name, email: user.email },
    token
  });
};

/**
 * Login user
 * POST /api/v1/auth/login
 */
const login = async (req, res) => {
  const { email, password } = req.body;

  // Validate required fields
  if (!email || !password) {
    throw new BadRequestError('Please provide email and password');
  }

  // Find user by email
  const user = await User.findByEmail(email);
  if (!user) {
    throw new UnauthenticatedError('Invalid credentials');
  }

  // Compare passwords
  const isPasswordCorrect = await User.comparePassword(password, user.password);
  if (!isPasswordCorrect) {
    throw new UnauthenticatedError('Invalid credentials');
  }

  // Generate token
  const token = User.createJWT(user);

  res.status(StatusCodes.OK).json({
    success: true,
    user: { id: user.id, name: user.name, email: user.email },
    token
  });
};

/**
 * Get current user info
 * GET /api/v1/auth/me
 */
const getCurrentUser = async (req, res) => {
  const user = await User.findById(req.user.userId);
  
  if (!user) {
    throw new UnauthenticatedError('User not found');
  }

  res.status(StatusCodes.OK).json({
    success: true,
    user
  });
};

module.exports = {
  register,
  login,
  getCurrentUser
};
