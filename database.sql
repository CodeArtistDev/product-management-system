-- ============================================
-- Product Management System Database Schema
-- ============================================

CREATE DATABASE IF NOT EXISTS product_management
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE product_management;

-- ============================================
-- Disable foreign key checks (safe reset)
-- ============================================
SET FOREIGN_KEY_CHECKS = 0;

-- Drop child table first, then parent
DROP TABLE IF EXISTS `products`;
DROP TABLE IF EXISTS `users`;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================
-- Users Table
-- ============================================
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Products Table
-- ============================================
CREATE TABLE `products` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `description` TEXT,
  `price` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `quantity` INT NOT NULL DEFAULT 0,
  `category` VARCHAR(100) DEFAULT 'General',
  `created_by` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_created_by` (`created_by`),
  INDEX `idx_category` (`category`),
  INDEX `idx_name` (`name`),
  FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Sample Data
-- ============================================

INSERT INTO `users` (`name`, `email`, `password`)
VALUES (
  'John Mclane',
  'john123@gmail.com',
  '$2a$10$caGWQVd8nOqkATaarsztU.KzInIZcViMv74AU8aOMGo5V7oal.vPS'
);


INSERT INTO `products` (`name`, `description`, `price`, `quantity`, `category`, `created_by`) VALUES
('Laptop', 'High performance laptop with 16GB RAM', 75000.00, 10, 'Electronics', (SELECT id FROM users WHERE email='john123@gmail.com')),
('Wireless Mouse', 'Ergonomic wireless mouse', 1500.00, 50, 'Electronics', (SELECT id FROM users WHERE email='john123@gmail.com')),
('Office Chair', 'Comfortable ergonomic office chair', 12000.00, 15, 'Home', (SELECT id FROM users WHERE email='john123@gmail.com')),
('Notebook Set', 'Pack of 5 premium notebooks', 250.00, 100, 'Books', (SELECT id FROM users WHERE email='john123@gmail.com')),
('Water Bottle', 'Stainless steel insulated bottle', 800.00, 30, 'General', (SELECT id FROM users WHERE email='john123@gmail.com')),
('Headphones', 'Noise cancelling wireless headphones', 8500.00, 25, 'Electronics', (SELECT id FROM users WHERE email='john123@gmail.com')),
('Desk Lamp', 'LED desk lamp with adjustable brightness', 1200.00, 40, 'Home', (SELECT id FROM users WHERE email='john123@gmail.com')),
('Fitness Band', 'Smart fitness tracker with heart rate monitor', 3500.00, 8, 'Health', (SELECT id FROM users WHERE email='john123@gmail.com'));
