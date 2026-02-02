/**
 * Product Model
 * Handles product-related database operations
 */

const { pool } = require('../db/connect');

const Product = {
  /**
   * Get all products for a user
   * @param {number} userId - ID of the user
   * @returns {Array} Array of products
   */
  async findAll(userId) {
    const [rows] = await pool.execute(
      'SELECT * FROM products WHERE created_by = ? ORDER BY created_at DESC',
      [userId]
    );
    return rows;
  },

  /**
   * Find a product by ID
   * @param {number} productId - Product ID
   * @param {number} userId - User ID (for ownership verification)
   * @returns {Object|null} Product object or null
   */
  async findById(productId, userId) {
    const [rows] = await pool.execute(
      'SELECT * FROM products WHERE id = ? AND created_by = ?',
      [productId, userId]
    );
    return rows[0] || null;
  },

  /**
   * Create a new product
   * @param {Object} productData - Product data
   * @param {number} userId - ID of the user creating the product
   * @returns {Object} Created product
   */
  async create({ name, description, price, quantity, category }, userId) {
    const [result] = await pool.execute(
      `INSERT INTO products (name, description, price, quantity, category, created_by) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, description || '', price, quantity || 0, category || 'General', userId]
    );

    return {
      id: result.insertId,
      name,
      description: description || '',
      price,
      quantity: quantity || 0,
      category: category || 'General',
      created_by: userId
    };
  },

  /**
   * Update a product
   * @param {number} productId - Product ID
   * @param {Object} productData - Updated product data
   * @param {number} userId - User ID (for ownership verification)
   * @returns {Object|null} Updated product or null
   */
  async update(productId, { name, description, price, quantity, category }, userId) {
    const [result] = await pool.execute(
      `UPDATE products 
       SET name = ?, description = ?, price = ?, quantity = ?, category = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND created_by = ?`,
      [name, description, price, quantity, category, productId, userId]
    );

    if (result.affectedRows === 0) {
      return null;
    }

    return this.findById(productId, userId);
  },

  /**
   * Delete a product
   * @param {number} productId - Product ID
   * @param {number} userId - User ID (for ownership verification)
   * @returns {boolean} True if deleted, false otherwise
   */
  async delete(productId, userId) {
    const [result] = await pool.execute(
      'DELETE FROM products WHERE id = ? AND created_by = ?',
      [productId, userId]
    );
    return result.affectedRows > 0;
  },

  /**
   * Get product statistics for a user
   * @param {number} userId - User ID
   * @returns {Object} Statistics object
   */
  async getStats(userId) {
    // Total products count
    const [countResult] = await pool.execute(
      'SELECT COUNT(*) as total_products FROM products WHERE created_by = ?',
      [userId]
    );

    // Total inventory value
    const [valueResult] = await pool.execute(
      'SELECT SUM(price * quantity) as total_value FROM products WHERE created_by = ?',
      [userId]
    );

    // Total quantity
    const [quantityResult] = await pool.execute(
      'SELECT SUM(quantity) as total_quantity FROM products WHERE created_by = ?',
      [userId]
    );

    // Category breakdown
    const [categoryResult] = await pool.execute(
      `SELECT category, COUNT(*) as count, SUM(price * quantity) as value 
       FROM products WHERE created_by = ? 
       GROUP BY category ORDER BY count DESC`,
      [userId]
    );

    // Low stock products (quantity < 10)
    const [lowStockResult] = await pool.execute(
      'SELECT COUNT(*) as low_stock_count FROM products WHERE created_by = ? AND quantity < 10',
      [userId]
    );

    // Average price
    const [avgPriceResult] = await pool.execute(
      'SELECT AVG(price) as average_price FROM products WHERE created_by = ?',
      [userId]
    );

    return {
      totalProducts: countResult[0].total_products || 0,
      totalValue: valueResult[0].total_value || 0,
      totalQuantity: quantityResult[0].total_quantity || 0,
      categoryBreakdown: categoryResult,
      lowStockCount: lowStockResult[0].low_stock_count || 0,
      averagePrice: avgPriceResult[0].average_price || 0
    };
  },

  /**
   * Search products by name or category
   * @param {string} searchTerm - Search term
   * @param {number} userId - User ID
   * @returns {Array} Array of matching products
   */
  async search(searchTerm, userId) {
    const [rows] = await pool.execute(
      `SELECT * FROM products 
       WHERE created_by = ? AND (name LIKE ? OR category LIKE ? OR description LIKE ?)
       ORDER BY created_at DESC`,
      [userId, `%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`]
    );
    return rows;
  }
};

module.exports = Product;
