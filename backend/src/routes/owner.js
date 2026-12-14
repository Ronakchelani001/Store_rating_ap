const express = require('express');
const db = require('../db');
const protect = require('../auth');
const { orderBy } = require('../sort');

const router = express.Router();
router.use(protect(['owner']));

router.get('/dashboard', async (req, res) => {
  const [stores] = await db.query(
    `SELECT s.id, s.name, s.address, ROUND(AVG(r.rating), 1) AS average, COUNT(r.id) AS total
     FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
     WHERE s.owner_id = ? GROUP BY s.id`,
    [req.user.id]
  );

  const order = orderBy(req.query, ['name', 'email', 'rating', 'updated_at'], 'updated_at');
  for (const store of stores) {
    const [raters] = await db.query(
      `SELECT u.name, u.email, r.rating, r.updated_at FROM ratings r
       JOIN users u ON u.id = r.user_id WHERE r.store_id = ? ${order}`,
      [store.id]
    );
    store.raters = raters;
  }
  res.json(stores);
});

module.exports = router;
