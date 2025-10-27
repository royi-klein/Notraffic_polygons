import { getPool } from '../src/db/connection';

/**
 * Setup test database schema
 */
export const setupTestDatabase = async (): Promise<void> => {
  const pool = getPool();
  
  // Create table if not exists
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS polygons (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      points JSON NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_name (name)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
};

/**
 * Clean test database
 */
export const cleanTestDatabase = async (): Promise<void> => {
  const pool = getPool();
  await pool.execute('DELETE FROM polygons');
};