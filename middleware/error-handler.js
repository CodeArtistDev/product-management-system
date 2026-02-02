/**
 * Error Handler Middleware
 * Centralizes error handling and sends appropriate responses
 */

const { StatusCodes } = require('http-status-codes');

const errorHandlerMiddleware = (err, req, res, next) => {
  // Default error object
  let customError = {
    statusCode: err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR,
    msg: err.message || 'Something went wrong, please try again later',
  };

  // Handle MySQL duplicate entry error
  if (err.code === 'ER_DUP_ENTRY') {
    customError.msg = 'Duplicate entry - This record already exists';
    customError.statusCode = StatusCodes.BAD_REQUEST;
  }

  // Handle MySQL foreign key constraint error
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    customError.msg = 'Referenced record does not exist';
    customError.statusCode = StatusCodes.BAD_REQUEST;
  }

  // Handle validation errors
  if (err.name === 'ValidationError') {
    customError.msg = err.message;
    customError.statusCode = StatusCodes.BAD_REQUEST;
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    customError.msg = 'Invalid token';
    customError.statusCode = StatusCodes.UNAUTHORIZED;
  }

  if (err.name === 'TokenExpiredError') {
    customError.msg = 'Token has expired';
    customError.statusCode = StatusCodes.UNAUTHORIZED;
  }

  // Log error for debugging (in development)
  if (process.env.NODE_ENV !== 'production') {
    console.error('Error:', err);
  }

  return res.status(customError.statusCode).json({ 
    success: false,
    msg: customError.msg 
  });
};

module.exports = errorHandlerMiddleware;
