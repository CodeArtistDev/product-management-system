/**
 * Database Connection Module
 * Handles MySQL connection using mysql2 with promise support
 */

const mysql = require('mysql2/promise');

// Create a connection pool for better performance and connection management
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

/**
 * Test database connection
 * @returns {Promise<boolean>} Returns true if connection is successful
 */
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('MySQL Database connected successfully!');
    connection.release();
    return true;
  } catch (error) {
    console.error('Database connection failed:', error.message);
    throw error;
  }
};

module.exports = { pool, testConnection };
