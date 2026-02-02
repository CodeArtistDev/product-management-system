/**
 * Product Routes
 * Handles all product-related endpoints
 */

const express = require('express');
const router = express.Router();
const {
  getAllProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductStats,
  searchProducts
} = require('../controllers/products');

// Reports route (must be before /:id to avoid conflicts)
router.get('/reports/stats', getProductStats);

// Search route
router.get('/search', searchProducts);

// CRUD routes
router.route('/')
  .get(getAllProducts)
  .post(createProduct);

router.route('/:id')
  .get(getProduct)
  .put(updateProduct)
  .delete(deleteProduct);

module.exports = router;
