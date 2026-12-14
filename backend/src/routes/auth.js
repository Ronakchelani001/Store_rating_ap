const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const protect = require('../auth');
const { userErrors, passwordError } = require('../validate');

const router = express.Router();

router.post('/signup', async (req, res) => {
  const errors = userErrors(req.body);
  if (errors.length) return res.status(400).json({ message: errors.join(', ') });

  const { name, email, password, address } = req.body;
  const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length) return res.status(409).json({ message: 'Email already registered' });

  const hash = await bcrypt.hash(password, 10);
  await db.query(
    'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
    [name, email, hash, address, 'user']
  );
  res.status(201).json({ message: 'Account created' });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
  const user = rows[0];

  if (!user || !(await bcrypt.compare(password || '', user.password))) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }

  const payload = { id: user.id, name: user.name, role: user.role };
  const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.json({ token, user: payload });
});

router.put('/password', protect(), async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const error = passwordError(newPassword);
  if (error) return res.status(400).json({ message: error });

  const [rows] = await db.query('SELECT password FROM users WHERE id = ?', [req.user.id]);
  if (!rows[0] || !(await bcrypt.compare(currentPassword || '', rows[0].password))) {
    return res.status(400).json({ message: 'Current password is wrong' });
  }

  const hash = await bcrypt.hash(newPassword, 10);
  await db.query('UPDATE users SET password = ? WHERE id = ?', [hash, req.user.id]);
  res.json({ message: 'Password updated' });
});

module.exports = router;
