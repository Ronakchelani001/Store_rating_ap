require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function run() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT || 3306),
    database: process.env.DB_NAME,
  });

  // --- Users ---
  const users = [
    { name: 'Alice Johnson', email: 'alice@example.com', password: 'Alice@1234', address: '12 Maple Street, New York', role: 'user' },
    { name: 'Bob Smith', email: 'bob@example.com', password: 'Bob@12345', address: '45 Oak Avenue, Chicago', role: 'user' },
    { name: 'Carol White', email: 'carol@example.com', password: 'Carol@123', address: '78 Pine Road, Houston', role: 'user' },
    { name: 'David Brown', email: 'david@example.com', password: 'David@123', address: '90 Cedar Lane, Phoenix', role: 'owner' },
    { name: 'Eva Green', email: 'eva@example.com', password: 'Eva@12345', address: '33 Birch Blvd, San Diego', role: 'owner' },
  ];

  const userIds = {};
  for (const u of users) {
    const [existing] = await conn.query('SELECT id FROM users WHERE email = ?', [u.email]);
    if (existing.length) {
      userIds[u.email] = existing[0].id;
      console.log(`User already exists: ${u.email}`);
      continue;
    }
    const hash = await bcrypt.hash(u.password, 10);
    const [result] = await conn.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [u.name, u.email, hash, u.address, u.role]
    );
    userIds[u.email] = result.insertId;
    console.log(`Created user: ${u.email}`);
  }

  // --- Stores ---
  const stores = [
    { name: 'Fresh Mart', email: 'freshmart@example.com', address: '10 Broadway, New York', ownerEmail: 'david@example.com' },
    { name: 'Tech Hub', email: 'techhub@example.com', address: '200 Silicon Ave, San Jose', ownerEmail: 'david@example.com' },
    { name: 'Green Grocers', email: 'greengrocers@example.com', address: '55 Garden St, Boston', ownerEmail: 'eva@example.com' },
    { name: 'City Books', email: 'citybooks@example.com', address: '88 Library Lane, Seattle', ownerEmail: 'eva@example.com' },
    { name: 'QuickStop', email: 'quickstop@example.com', address: '5 Fast Rd, Austin', ownerEmail: null },
  ];

  const storeIds = {};
  for (const s of stores) {
    const [existing] = await conn.query('SELECT id FROM stores WHERE email = ?', [s.email]);
    if (existing.length) {
      storeIds[s.email] = existing[0].id;
      console.log(`Store already exists: ${s.name}`);
      continue;
    }
    const ownerId = s.ownerEmail ? userIds[s.ownerEmail] : null;
    const [result] = await conn.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
      [s.name, s.email, s.address, ownerId]
    );
    storeIds[s.email] = result.insertId;
    console.log(`Created store: ${s.name}`);
  }

  // --- Ratings ---
  const ratings = [
    { userEmail: 'alice@example.com', storeEmail: 'freshmart@example.com', rating: 5 },
    { userEmail: 'alice@example.com', storeEmail: 'techhub@example.com', rating: 4 },
    { userEmail: 'alice@example.com', storeEmail: 'greengrocers@example.com', rating: 3 },
    { userEmail: 'bob@example.com', storeEmail: 'freshmart@example.com', rating: 4 },
    { userEmail: 'bob@example.com', storeEmail: 'citybooks@example.com', rating: 5 },
    { userEmail: 'bob@example.com', storeEmail: 'quickstop@example.com', rating: 2 },
    { userEmail: 'carol@example.com', storeEmail: 'greengrocers@example.com', rating: 4 },
    { userEmail: 'carol@example.com', storeEmail: 'techhub@example.com', rating: 5 },
    { userEmail: 'carol@example.com', storeEmail: 'citybooks@example.com', rating: 4 },
    { userEmail: 'carol@example.com', storeEmail: 'quickstop@example.com', rating: 3 },
  ];

  for (const r of ratings) {
    const userId = userIds[r.userEmail];
    const storeId = storeIds[r.storeEmail];
    if (!userId || !storeId) continue;
    await conn.query(
      'INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE rating = VALUES(rating)',
      [userId, storeId, r.rating]
    );
  }
  console.log('Ratings added.');

  await conn.end();
  console.log('Seed complete!');
  process.exit(0);
}

run().catch(e => { console.error(e.message); process.exit(1); });
