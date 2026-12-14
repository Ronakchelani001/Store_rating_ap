require('dotenv').config();
const mysql = require('mysql2/promise');

async function run() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT || 3306),
    database: process.env.DB_NAME,
  });

  const [before] = await conn.query('SELECT id, email, role FROM users');
  console.log('Before:', before.map(u => `${u.email}: ${u.role}`).join(', '));

  await conn.query("UPDATE users SET role = LOWER(role)");

  const [after] = await conn.query('SELECT id, email, role FROM users');
  console.log('After: ', after.map(u => `${u.email}: ${u.role}`).join(', '));

  await conn.end();
  process.exit(0);
}

run().catch(e => { console.error(e.message); process.exit(1); });
