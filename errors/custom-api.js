/**
 * Custom API Error Base Class
 * Extends the native Error class to include HTTP status codes
 */

class CustomAPIError extends Error {
  constructor(message) {
    super(message);
  }
}

module.exports = CustomAPIError;
