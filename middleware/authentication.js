/**
 * Authentication Middleware
 * Verifies JWT token and attaches user info to request
 */

const jwt = require('jsonwebtoken');
const { UnauthenticatedError } = require('../errors');

const authenticateUser = async (req, res, next) => {
  // Check for token in Authorization header
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthenticatedError('Authentication invalid - No token provided');
  }

  const token = authHeader.split(' ')[1];

  try {
    // Verify the token
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    
    // Attach user info to request object
    req.user = { 
      userId: payload.userId, 
      name: payload.name,
      email: payload.email 
    };
    
    next();
  } catch (error) {
    throw new UnauthenticatedError('Authentication invalid - Token verification failed');
  }
};

module.exports = authenticateUser;
