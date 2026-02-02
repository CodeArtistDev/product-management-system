/**
 * Product Management System - Main Application Entry Point
 * A simple product management system with Node.js, Express, and MySQL
 * 
 * Author: Sarath
 * Version: 1.0.0
 */

require('dotenv').config();
require('express-async-errors');

// Security packages
const helmet = require('helmet');
const cors = require('cors');
const xss = require('xss-clean');
const rateLimiter = require('express-rate-limit');

const express = require('express');
const path = require('path');
const app = express();

// Database connection
const { testConnection } = require('./db/connect');

// Authentication middleware
const authenticateUser = require('./middleware/authentication');

// Routers
const authRouter = require('./routes/auth');
const productsRouter = require('./routes/products');

// Error handlers
const notFoundMiddleware = require('./middleware/not-found');
const errorHandlerMiddleware = require('./middleware/error-handler');

// ===================
// Security Middleware
// ===================

// Trust proxy (for deployment behind reverse proxy)
app.set('trust proxy', 1);

// Rate limiting - 100 requests per 15 minutes
app.use(
  rateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { success: false, msg: 'Too many requests, please try again later' }
  })
);

// Parse JSON bodies
app.use(express.json());

// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

// Security headers with CSP configured for inline styles/scripts
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        scriptSrcAttr: ["'unsafe-inline'"],
        imgSrc: ["'self'", 'data:'],
      },
    },
  }),
)

// Enable CORS
app.use(cors());

// Sanitize user input
app.use(xss());

// ===================
// Static Files
// ===================

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// ===================
// Routes
// ===================

// API Routes
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/products', authenticateUser, productsRouter);

// Serve HTML pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

// API health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    success: true, 
    msg: 'Product Management System API is running',
    version: '1.0.0'
  });
});

// ===================
// Error Handling
// ===================

app.use(notFoundMiddleware);
app.use(errorHandlerMiddleware);

// ===================
// Server Startup
// ===================

const PORT = process.env.PORT || 3000;

const start = async () => {
  try {
    // Test database connection
    await testConnection();
    
    // Start the server
    app.listen(PORT, () => {
      console.log(`
╔═══════════════════════════════════════════════════════════╗
║       Product Management System Started Successfully       ║
╠═══════════════════════════════════════════════════════════╣
║  Server running on: http://localhost:${PORT}                  ║
║  API Base URL: http://localhost:${PORT}/api/v1                ║
║                                                           ║
║  Available Endpoints:                                     ║
║  • POST   /api/v1/auth/register  - Register new user      ║
║  • POST   /api/v1/auth/login     - User login             ║
║  • GET    /api/v1/auth/me        - Get current user       ║
║  • GET    /api/v1/products       - Get all products       ║
║  • POST   /api/v1/products       - Create product         ║
║  • GET    /api/v1/products/:id   - Get single product     ║
║  • PUT    /api/v1/products/:id   - Update product         ║
║  • DELETE /api/v1/products/:id   - Delete product         ║
║  • GET    /api/v1/products/reports/stats - Get reports    ║
║  • GET    /api/v1/products/search?q=term - Search         ║
╚═══════════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

start();
