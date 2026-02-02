# Product Management System

A simple and elegant Product Management System built with Node.js, Express, MySQL, and HTML/CSS. This application provides user authentication, full CRUD operations for products, and a reporting dashboard.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Screenshots](#screenshots)
- [Author](#author)

## ✨ Features

### Authentication
- User registration with secure password hashing (bcrypt)
- User login with JWT token-based authentication
- Protected routes requiring authentication

### Product Management
- **Create** - Add new products with name, description, price, quantity, and category
- **Read** - View all products in a responsive table
- **Update** - Edit existing product details
- **Delete** - Remove products with confirmation dialog
- **Search** - Search products by name, category, or description

### Reporting Dashboard
- Total products count
- Total inventory value
- Total quantity in stock
- Low stock alerts (items with quantity < 10)
- Average product price
- Category-wise breakdown with counts and values

### Security Features
- JWT authentication
- Password hashing with bcrypt
- Rate limiting
- XSS protection
- Helmet security headers
- CORS enabled

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| Backend | Node.js, Express.js |
| Database | MySQL |
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Authentication | JWT (JSON Web Tokens) |
| Password Hashing | bcryptjs |
| Security | Helmet, XSS-Clean, Express Rate Limit |

## 📁 Project Structure

```
product-management-system/
├── app.js                    # Main application entry point
├── package.json              # Dependencies and scripts
├── .env                      # Environment variables (create from .env.example)
├── .env.example              # Environment template
├── database.sql              # MySQL database schema
├── README.md                 # Project documentation
│
├── controllers/              # Route controllers
│   ├── auth.js              # Authentication logic
│   └── products.js          # Product CRUD logic
│
├── db/                       # Database configuration
│   └── connect.js           # MySQL connection pool
│
├── errors/                   # Custom error classes
│   ├── index.js             # Error exports
│   ├── custom-api.js        # Base error class
│   ├── bad-request.js       # 400 errors
│   ├── not-found.js         # 404 errors
│   └── unauthenticated.js   # 401 errors
│
├── middleware/               # Express middleware
│   ├── authentication.js    # JWT verification
│   ├── error-handler.js     # Global error handler
│   └── not-found.js         # 404 route handler
│
├── models/                   # Data models
│   ├── User.js              # User operations
│   └── Product.js           # Product operations
│
├── routes/                   # API routes
│   ├── auth.js              # Auth endpoints
│   └── products.js          # Product endpoints
│
└── public/                   # Static frontend files
    ├── login.html           # Login page
    ├── register.html        # Registration page
    ├── dashboard.html       # Main dashboard
    ├── css/
    │   └── style.css        # Stylesheet
    └── js/
        ├── auth.js          # Auth page scripts
        └── dashboard.js     # Dashboard scripts
```

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js** (v14 or higher)
   - Download from: https://nodejs.org/

2. **MySQL** (v5.7 or higher)
   - Download from: https://dev.mysql.com/downloads/
   - Or use XAMPP/WAMP/MAMP which includes MySQL

3. **Git** (optional, for cloning)
   - Download from: https://git-scm.com/

## 🚀 Installation & Setup

### Step 1: Get the Project Files

Extract the project files to your desired location.

### Step 2: Install Dependencies

Open a terminal in the project directory and run:

```bash
npm install
```

### Step 3: Set Up MySQL Database

1. Start your MySQL server (via XAMPP, command line, or MySQL Workbench)

2. Connect to MySQL:
   ```bash
   mysql -u root -p
   ```

3. Run the database setup script:
   ```sql
   source /path/to/project/database.sql
   ```
   
   Or import via phpMyAdmin:
   - Open phpMyAdmin (usually at http://localhost/phpmyadmin)
   - Create a new database named `product_management`
   - Import the `database.sql` file

### Step 4: Configure Environment Variables

1. Rename `.env.example` to `.env` (or create a new `.env` file)

2. Update the values in `.env`:

```env
# Server Configuration
PORT=3000

# MySQL Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=product_management

# JWT Configuration
JWT_SECRET=your_super_secret_key_here
JWT_LIFETIME=24h
```

**Important:** 
- Replace `your_mysql_password` with your actual MySQL password
- Replace `your_super_secret_key_here` with a long, random string for security

## ▶️ Running the Application

### Start the Server

```bash
node app.js
```

You should see output similar to:

```
MySQL Database connected successfully!
╔═══════════════════════════════════════════════════════════╗
║       Product Management System Started Successfully       ║
╠═══════════════════════════════════════════════════════════╣
║  Server running on: http://localhost:3000                  ║
║  API Base URL: http://localhost:3000/api/v1                ║
╚═══════════════════════════════════════════════════════════╝
```

### Access the Application

Open your browser and navigate to:
- **Login Page:** http://localhost:3000 or http://localhost:3000/login
- **Register Page:** http://localhost:3000/register
- **Dashboard:** http://localhost:3000/dashboard (requires login)

### Development Mode (with auto-restart)

```bash
npm run dev
```

This uses nodemon to automatically restart the server when files change.

## 📡 API Documentation

### Base URL
```
http://localhost:3000/api/v1
```

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/register` | Register new user | No |
| POST | `/auth/login` | User login | No |
| GET | `/auth/me` | Get current user | Yes |

#### Register User
```bash
POST /api/v1/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Login
```bash
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Product Endpoints

All product endpoints require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/products` | Get all products |
| GET | `/products/:id` | Get single product |
| POST | `/products` | Create product |
| PUT | `/products/:id` | Update product |
| DELETE | `/products/:id` | Delete product |
| GET | `/products/reports/stats` | Get statistics |
| GET | `/products/search?q=term` | Search products |

#### Create Product
```bash
POST /api/v1/products
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Laptop",
  "description": "High performance laptop",
  "price": 75000.00,
  "quantity": 10,
  "category": "Electronics"
}
```

#### Update Product
```bash
PUT /api/v1/products/1
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Gaming Laptop",
  "description": "High performance gaming laptop",
  "price": 85000.00,
  "quantity": 8,
  "category": "Electronics"
}
```

### API Response Format

**Success Response:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Error Response:**
```json
{
  "success": false,
  "msg": "Error message here"
}
```

## 📸 Application Screenshots

### Login Page
- Clean and modern login form
- Email and password validation
- Link to registration page

### Registration Page
- User-friendly registration form
- Password confirmation
- Automatic login after registration

### Dashboard
- Product statistics cards (total products, value, quantity, low stock)
- Search functionality
- Product table with edit/delete actions
- Add new product modal
- Reports section with category breakdown

## 🔧 Troubleshooting

### Common Issues

1. **Cannot connect to MySQL**
   - Ensure MySQL server is running
   - Check credentials in `.env` file
   - Verify the database exists

2. **Port already in use**
   - Change the PORT in `.env` file
   - Or stop the other application using port 3000

3. **Module not found errors**
   - Run `npm install` again
   - Delete `node_modules` folder and run `npm install`

4. **CORS errors**
   - The application has CORS enabled by default
   - If testing from different origin, CORS is configured

## 👤 Author

**Sarath**

## 📄 License

This project is created for educational and interview evaluation purposes.

---

Thank you for reviewing this project!
