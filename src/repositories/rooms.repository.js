const pool = require("../db");

async function findAll() {
  const { rows } = await pool.query(
    "SELECT id, name, capacity FROM rooms ORDER BY name",
  );
  return rows;
}

async function findById(id) {
  const { rows } = await pool.query(
    "SELECT id, name, capacity FROM rooms WHERE id = $1",
    [id],
  );
  return rows[0];
}

module.exports = { findAll, findById };
