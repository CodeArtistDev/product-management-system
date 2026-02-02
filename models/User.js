/**
 * User Model
 * Handles user-related database operations
 */

const { pool } = require('../db/connect');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = {
  /**
   * Create a new user
   * @param {Object} userData - User data (name, email, password)
   * @returns {Object} Created user with JWT token
   */
  async create({ name, email, password }) {
    // Hash password before storing
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, hashedPassword]
    );

    const user = {
      id: result.insertId,
      name,
      email
    };

    return user;
  },

  /**
   * Find user by email
   * @param {string} email - User's email
   * @returns {Object|null} User object or null
   */
  async findByEmail(email) {
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return rows[0] || null;
  },

  /**
   * Find user by ID
   * @param {number} id - User's ID
   * @returns {Object|null} User object or null
   */
  async findById(id) {
    const [rows] = await pool.execute(
      'SELECT id, name, email, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  },

  /**
   * Compare provided password with stored hash
   * @param {string} candidatePassword - Password to check
   * @param {string} hashedPassword - Stored hashed password
   * @returns {boolean} True if passwords match
   */
  async comparePassword(candidatePassword, hashedPassword) {
    const isMatch = await bcrypt.compare(candidatePassword, hashedPassword);
    return isMatch;
  },

  /**
   * Generate JWT token for user
   * @param {Object} user - User object
   * @returns {string} JWT token
   */
  createJWT(user) {
    return jwt.sign(
      { userId: user.id, name: user.name, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_LIFETIME }
    );
  }
};

module.exports = User;
