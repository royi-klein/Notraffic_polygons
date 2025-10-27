-- Create database if not exists
CREATE DATABASE IF NOT EXISTS polygons_db;

USE polygons_db;

-- Create polygons table
CREATE TABLE IF NOT EXISTS polygons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  points JSON NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample data for testing (optional)
-- INSERT INTO polygons (name, points) VALUES 
-- ('Sample Polygon', '[[100, 100], [200, 100], [200, 200], [100, 200]]');