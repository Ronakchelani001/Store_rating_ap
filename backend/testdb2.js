require('dotenv').config();
const mysql = require('mysql2');

console.log('Connecting as:', process.env.DB_USER, 'to', process.env.DB_HOST);

const conn = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT || 3306)
});

conn.connect(function(err) {
  if (err) {
    console.error('Connection ERROR:', err.message);
    process.exit(1);
  }
  console.log('Connected!');
  conn.query('SHOW DATABASES', function(err, results) {
    if (err) {
      console.error('Query ERROR:', err.message);
    } else {
      var dbs = results.map(function(r) { return Object.values(r)[0]; });
      console.log('Databases:', dbs.join(', '));
      if (dbs.indexOf('store_rating') !== -1) console.log('store_rating: EXISTS');
      else console.log('store_rating: MISSING - run npm run setup');
    }
    conn.end();
    process.exit(0);
  });
});
