-- Create database
DROP DATABASE IF EXISTS reciper_db;

CREATE DATABASE reciper_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Use the database
USE reciper_db;

-- =========================================
-- RECIPES TABLE
-- =========================================
CREATE TABLE IF NOT EXISTS recipes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    storage_id VARCHAR(255) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    steps JSON NOT NULL COMMENT 'Array of preparation steps as JSON',
    ingredients JSON NOT NULL COMMENT 'Array of ingredients as JSON',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    imgBase64 LONGTEXT COMMENT 'Base64 encoded image data'
);