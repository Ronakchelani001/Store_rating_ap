require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function run() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT || 3306),
    multipleStatements: true
  });

  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await conn.query(sql);
  await conn.query(`USE ${process.env.DB_NAME}`);

  const [rows] = await conn.query("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
  if (rows.length === 0) {
    const hash = await bcrypt.hash('Admin@123', 10);
    await conn.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      ['System Administrator Account', 'admin@example.com', hash, 'Head Office', 'admin']
    );
    console.log('Admin created: admin@example.com / Admin@123');
  }

  console.log('Database ready');
  await conn.end();
}

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
