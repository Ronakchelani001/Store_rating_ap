const express = require('express');
const db = require('../db');
const protect = require('../auth');
const { orderBy, like } = require('../sort');

const router = express.Router();
router.use(protect(['user']));

router.get('/', async (req, res) => {
  const { name, address } = req.query;
  const sql = `
    SELECT s.id, s.name, s.address,
      ROUND(AVG(r.rating), 1) AS rating,
      (SELECT rating FROM ratings WHERE store_id = s.id AND user_id = ?) AS myRating
    FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
    WHERE s.name LIKE ? AND s.address LIKE ?
    GROUP BY s.id
    ${orderBy(req.query, ['name', 'address', 'rating'], 'name')}`;
  const [rows] = await db.query(sql, [req.user.id, like(name), like(address)]);
  res.json(rows);
});

router.post('/:id/rating', async (req, res) => {
  const rating = Number(req.body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Rating must be between 1 and 5' });
  }

  const [stores] = await db.query('SELECT id FROM stores WHERE id = ?', [req.params.id]);
  if (!stores.length) return res.status(404).json({ message: 'Store not found' });

  await db.query(
    `INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE rating = VALUES(rating)`,
    [req.user.id, req.params.id, rating]
  );
  res.json({ message: 'Rating saved' });
});

module.exports = router;
