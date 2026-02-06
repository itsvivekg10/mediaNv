const express = require("express");
const { Pool, Client } = require("pg");
const format = require("pg-format");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Connection to the 'postgres' database to perform administrative tasks
const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "db_manager", // Default DB to run management commands
  password: "postgres",
  port: 5432,
});

// ROUTE 1: Create New Database
app.post("/api/create", async (req, res) => {
  const { name } = req.body;

  // Validation: No spaces or special characters except underscore
  if (!/^[a-z_][a-z0-9_]*$/.test(name)) {
    return res.status(400).json({ error: "Invalid database name format" });
  }

  try {
    const sql = format("CREATE DATABASE %I", name);
    await pool.query(sql);
    res.json({ message: `Database ${name} created successfully!` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ROUTE 2: Migrate (Clone) Database
app.post("/api/migrate", async (req, res) => {
  const { source, target } = req.body;

  try {
    // Check if source exists
    const checkSource = await pool.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [source],
    );
    if (checkSource.rowCount === 0)
      throw new Error("Source database does not exist");

    // Perform Migration using Template (Preserves all schemas/data)
    const sql = format("CREATE DATABASE %I WITH TEMPLATE %I", target, source);
    await pool.query(sql);

    res.json({ message: `Migration from ${source} to ${target} complete!` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Database check endpoint
app.get("/check-database", async (req, res) => {
  const dbName = req.query.name;
  const client = new Client({
    user: "postgres",
    host: "localhost",
    database: "db_manager",
    password: "postgres",
    port: 5432,
  });
  try {
    await client.connect();
    const result = await client.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [dbName],
    );
    res.json({ exists: result.rowCount > 0 });
  } catch (error) {
    console.error("Error checking database:", error);
    res.status(500).json({ error: "Internal Server Error" });
  } finally {
    await client.end();
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
