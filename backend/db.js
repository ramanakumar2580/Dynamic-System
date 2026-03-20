const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  connectionString: process.env.NEON_DATABASE_URL,
  ssl: { require: true },
});
const initializeDatabase = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL,
        attributes_schema JSONB NOT NULL
      );
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        category_id INTEGER REFERENCES categories(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        attributes JSONB NOT NULL
      );
    `);
    console.log("Database tables are ready!");
  } catch (err) {
    console.error("Database setup error:", err.message);
  }
};
module.exports = { pool, initializeDatabase };
