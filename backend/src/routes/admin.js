const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const protect = require('../auth');
const { userErrors, nameError, emailError, addressError } = require('../validate');
const { orderBy, like } = require('../sort');

const router = express.Router();
router.use(protect(['admin']));

router.get('/stats', async (req, res) => {
  const [[users]] = await db.query('SELECT COUNT(*) AS total FROM users');
  const [[stores]] = await db.query('SELECT COUNT(*) AS total FROM stores');
  const [[ratings]] = await db.query('SELECT COUNT(*) AS total FROM ratings');
  res.json({ users: users.total, stores: stores.total, ratings: ratings.total });
});

router.get('/users', async (req, res) => {
  const { name, email, address, role } = req.query;
  const sql = `
    SELECT id, name, email, address, role FROM users
    WHERE name LIKE ? AND email LIKE ? AND address LIKE ? AND (? = '' OR role = ?)
    ${orderBy(req.query, ['name', 'email', 'address', 'role'], 'name')}`;
  const [rows] = await db.query(sql, [like(name), like(email), like(address), role || '', role || '']);
  res.json(rows);
});

router.get('/users/:id', async (req, res) => {
  const [rows] = await db.query('SELECT id, name, email, address, role FROM users WHERE id = ?', [req.params.id]);
  const user = rows[0];
  if (!user) return res.status(404).json({ message: 'User not found' });

  if (user.role === 'owner') {
    const [[avg]] = await db.query(
      `SELECT ROUND(AVG(r.rating), 1) AS rating FROM ratings r
       JOIN stores s ON s.id = r.store_id WHERE s.owner_id = ?`,
      [user.id]
    );
    user.rating = avg.rating;
  }
  res.json(user);
});

router.post('/users', async (req, res) => {
  const errors = userErrors(req.body);
  const { name, email, password, address, role } = req.body;
  if (!['admin', 'user', 'owner'].includes(role)) errors.push('Pick a valid role');
  if (errors.length) return res.status(400).json({ message: errors.join(', ') });

  const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length) return res.status(409).json({ message: 'Email already registered' });

  const hash = await bcrypt.hash(password, 10);
  await db.query(
    'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
    [name, email, hash, address, role]
  );
  res.status(201).json({ message: 'User added' });
});

router.get('/stores', async (req, res) => {
  const { name, email, address } = req.query;
  const sql = `
    SELECT s.id, s.name, s.email, s.address, ROUND(AVG(r.rating), 1) AS rating
    FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
    WHERE s.name LIKE ? AND s.email LIKE ? AND s.address LIKE ?
    GROUP BY s.id
    ${orderBy(req.query, ['name', 'email', 'address', 'rating'], 'name')}`;
  const [rows] = await db.query(sql, [like(name), like(email), like(address)]);
  res.json(rows);
});

router.post('/stores', async (req, res) => {
  const { name, email, address, ownerId } = req.body;
  const errors = [nameError(name), emailError(email), addressError(address)].filter(Boolean);
  if (errors.length) return res.status(400).json({ message: errors.join(', ') });

  if (ownerId) {
    const [owners] = await db.query("SELECT id FROM users WHERE id = ? AND role = 'owner'", [ownerId]);
    if (!owners.length) return res.status(400).json({ message: 'Owner not found' });
  }

  const [existing] = await db.query('SELECT id FROM stores WHERE email = ?', [email]);
  if (existing.length) return res.status(409).json({ message: 'Store email already used' });

  await db.query(
    'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
    [name, email, address, ownerId || null]
  );
  res.status(201).json({ message: 'Store added' });
});

module.exports = router;
