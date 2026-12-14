import { useEffect, useState, useCallback } from 'react';
import { api, toQuery } from './api';

export function useList(path, filters = {}) {
  const [rows, setRows] = useState([]);
  const [sort, setSort] = useState('name');
  const [order, setOrder] = useState('asc');
  const [error, setError] = useState('');
  const filterKey = JSON.stringify(filters);

  const load = useCallback(() => {
    const query = toQuery({ ...JSON.parse(filterKey), sort, order });
    api(`${path}?${query}`)
      .then((data) => {
        setRows(Array.isArray(data) ? data : []);
        setError('');
      })
      .catch((err) => setError(err.message));
  }, [path, filterKey, sort, order]);

  useEffect(() => {
    load();
  }, [load]);

  function changeSort(key) {
    if (key === sort) setOrder(order === 'asc' ? 'desc' : 'asc');
    else {
      setSort(key);
      setOrder('asc');
    }
  }

  return { rows, sort, order, error, changeSort, reload: load };
}
