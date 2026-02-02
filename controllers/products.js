/**
 * Products Controller
 * Handles all product CRUD operations and reporting
 */

const Product = require('../models/Product');
const { StatusCodes } = require('http-status-codes');
const { BadRequestError, NotFoundError } = require('../errors');

/**
 * Get all products for the authenticated user
 * GET /api/v1/products
 */
const getAllProducts = async (req, res) => {
  const products = await Product.findAll(req.user.userId);
  
  res.status(StatusCodes.OK).json({
    success: true,
    count: products.length,
    products
  });
};

/**
 * Get a single product by ID
 * GET /api/v1/products/:id
 */
const getProduct = async (req, res) => {
  const { id: productId } = req.params;
  const { userId } = req.user;

  const product = await Product.findById(productId, userId);
  
  if (!product) {
    throw new NotFoundError(`No product found with id ${productId}`);
  }

  res.status(StatusCodes.OK).json({
    success: true,
    product
  });
};

/**
 * Create a new product
 * POST /api/v1/products
 */
const createProduct = async (req, res) => {
  const { name, description, price, quantity, category } = req.body;

  // Validate required fields
  if (!name) {
    throw new BadRequestError('Product name is required');
  }

  if (price === undefined || price === null || price < 0) {
    throw new BadRequestError('Valid product price is required');
  }

  if (quantity !== undefined && quantity < 0) {
    throw new BadRequestError('Quantity cannot be negative');
  }

  const product = await Product.create(
    { name, description, price, quantity, category },
    req.user.userId
  );

  res.status(StatusCodes.CREATED).json({
    success: true,
    msg: 'Product created successfully',
    product
  });
};

/**
 * Update a product
 * PUT /api/v1/products/:id
 */
const updateProduct = async (req, res) => {
  const { id: productId } = req.params;
  const { userId } = req.user;
  const { name, description, price, quantity, category } = req.body;

  // Validate required fields
  if (!name || name.trim() === '') {
    throw new BadRequestError('Product name is required');
  }

  if (price === undefined || price === null || price < 0) {
    throw new BadRequestError('Valid product price is required');
  }

  if (quantity !== undefined && quantity < 0) {
    throw new BadRequestError('Quantity cannot be negative');
  }

  const product = await Product.update(
    productId,
    { name, description, price, quantity, category },
    userId
  );

  if (!product) {
    throw new NotFoundError(`No product found with id ${productId}`);
  }

  res.status(StatusCodes.OK).json({
    success: true,
    msg: 'Product updated successfully',
    product
  });
};

/**
 * Delete a product
 * DELETE /api/v1/products/:id
 */
const deleteProduct = async (req, res) => {
  const { id: productId } = req.params;
  const { userId } = req.user;

  const deleted = await Product.delete(productId, userId);

  if (!deleted) {
    throw new NotFoundError(`No product found with id ${productId}`);
  }

  res.status(StatusCodes.OK).json({
    success: true,
    msg: 'Product deleted successfully'
  });
};

/**
 * Get product statistics and reports
 * GET /api/v1/products/reports/stats
 */
const getProductStats = async (req, res) => {
  const stats = await Product.getStats(req.user.userId);

  res.status(StatusCodes.OK).json({
    success: true,
    stats
  });
};

/**
 * Search products
 * GET /api/v1/products/search?q=searchterm
 */
const searchProducts = async (req, res) => {
  const { q: searchTerm } = req.query;

  if (!searchTerm) {
    throw new BadRequestError('Search term is required');
  }

  const products = await Product.search(searchTerm, req.user.userId);

  res.status(StatusCodes.OK).json({
    success: true,
    count: products.length,
    products
  });
};

module.exports = {
  getAllProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductStats,
  searchProducts
};
