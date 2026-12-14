function orderBy(query, allowed, fallback) {
  const column = allowed.includes(query.sort) ? query.sort : fallback;
  const direction = query.order === 'desc' ? 'DESC' : 'ASC';
  return `ORDER BY ${column} ${direction}`;
}

function like(value) {
  return `%${value || ''}%`;
}

module.exports = { orderBy, like };
