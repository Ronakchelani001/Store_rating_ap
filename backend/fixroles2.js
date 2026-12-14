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

  // Alter column to accept uppercase temporarily, then fix values
  await conn.query(`ALTER TABLE users MODIFY COLUMN role VARCHAR(10) NOT NULL DEFAULT 'user'`);
  await conn.query(`UPDATE users SET role = 'admin' WHERE UPPER(role) = 'ADMIN'`);
  await conn.query(`UPDATE users SET role = 'user' WHERE UPPER(role) = 'USER'`);
  await conn.query(`UPDATE users SET role = 'owner' WHERE UPPER(role) = 'OWNER'`);
  await conn.query(`ALTER TABLE users MODIFY COLUMN role ENUM('admin','user','owner') NOT NULL DEFAULT 'user'`);

  const [rows] = await conn.query('SELECT email, role FROM users');
  rows.forEach(r => console.log(`${r.email}: ${r.role}`));

  await conn.end();
  process.exit(0);
}

run().catch(e => { console.error('ERROR:', e.message); process.exit(1); });
