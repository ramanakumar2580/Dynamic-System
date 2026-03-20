const express = require("express");
const cors = require("cors");
const { pool, initializeDatabase } = require("./db");
const { Client } = require("@elastic/elasticsearch");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

initializeDatabase();
let esClient = null;
if (process.env.ELASTIC_URL) {
  esClient = new Client({ node: process.env.ELASTIC_URL });
  console.log("Elasticsearch client initialized");
}

app.post("/api/categories", async (req, res) => {
  try {
    const { name, attributes_schema } = req.body;
    const trimmedName = name.trim();

    const existingCategory = await pool.query(
      "SELECT * FROM categories WHERE LOWER(name) = LOWER($1)",
      [trimmedName],
    );

    if (existingCategory.rows.length > 0) {
      return res.status(400).json({ error: "Category already exists" });
    }

    const result = await pool.query(
      "INSERT INTO categories (name, attributes_schema) VALUES ($1, $2) RETURNING *",
      [trimmedName, JSON.stringify(attributes_schema)],
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/categories", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM categories ORDER BY name ASC",
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/products", async (req, res) => {
  try {
    const { category_id, name, description, attributes } = req.body;
    const dbResult = await pool.query(
      "INSERT INTO products (category_id, name, description, attributes) VALUES ($1, $2, $3, $4) RETURNING *",
      [category_id, name, description, JSON.stringify(attributes)],
    );
    const newProduct = dbResult.rows[0];
    if (esClient) {
      await esClient.index({
        index: "products",
        id: newProduct.id.toString(),
        document: newProduct,
      });
    }

    res.status(201).json(newProduct);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/products", async (req, res) => {
  try {
    const { category_id, search } = req.query;
    if (esClient && search) {
      const { hits } = await esClient.search({
        index: "products",
        query: {
          bool: {
            must: search
              ? {
                  multi_match: {
                    query: search,
                    fields: ["name", "description", "attributes.*"],
                  },
                }
              : { match_all: {} },
            filter: category_id ? { term: { category_id } } : [],
          },
        },
      });
      return res.json(hits.hits.map((h) => h._source));
    }
    let query =
      "SELECT p.*, c.name as category_name FROM products p JOIN categories c ON p.category_id = c.id WHERE 1=1";
    let values = [];
    let count = 1;

    if (category_id) {
      query += ` AND p.category_id = $${count}`;
      values.push(category_id);
      count++;
    }
    if (search) {
      query += ` AND (p.name ILIKE $${count} OR p.description ILIKE $${count} OR p.attributes::text ILIKE $${count})`;
      values.push(`%${search}%`);
    }

    query += " ORDER BY p.id DESC";
    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(process.env.PORT || 5001, () =>
  console.log(`Server running on port ${process.env.PORT || 5001}`),
);
