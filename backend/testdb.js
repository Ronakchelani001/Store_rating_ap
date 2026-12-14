require('dotenv').config();
const mysql = require('mysql2/promise');
async function test() {
  try {
    const pool = mysql.createPool({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      port: Number(process.env.DB_PORT || 3306)
    });
    const [rows] = await pool.query('SHOW DATABASES');
    const dbs = rows.map(r => Object.values(r)[0]);
    console.log('Databases:', dbs.join(', '));
    if (dbs.includes('store_rating')) console.log('store_rating EXISTS');
    else console.log('store_rating MISSING');
    await pool.end();
  } catch(e) {
    console.error('ERROR:', e.message);
  }
  process.exit(0);
}
test();
