import { useState } from 'react';
import { api } from '../api';
import { useList } from '../hooks';
import Table from '../components/Table.jsx';

function RatingCell({ store, onSaved }) {
  const [value, setValue] = useState(store.myRating || '');
  const [error, setError] = useState('');

  async function save() {
    if (!value) return;
    try {
      await api(`/stores/${store.id}/rating`, 'POST', { rating: Number(value) });
      setError('');
      onSaved();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="rate">
      <select value={value} onChange={(e) => setValue(e.target.value)}>
        <option value="">Rate</option>
        {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
      </select>
      <button onClick={save}>{store.myRating ? 'Update' : 'Submit'}</button>
      {error && <span className="error">{error}</span>}
    </div>
  );
}

export default function UserStores() {
  const [filters, setFilters] = useState({ name: '', address: '' });
  const { rows, sort, order, changeSort, reload } = useList('/stores', filters);

  function filterChange(e) {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  }

  const columns = [
    { key: 'name', label: 'Store', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    { key: 'rating', label: 'Overall rating', sortable: true, render: (r) => r.rating ?? 'No ratings' },
    { key: 'myRating', label: 'Your rating', render: (r) => r.myRating ?? 'Not rated' },
    { key: 'action', label: 'Rate', render: (r) => <RatingCell key={`${r.id}-${r.myRating}`} store={r} onSaved={reload} /> }
  ];

  return (
    <div>
      <h2>Stores</h2>
      <div className="filters">
        <input name="name" placeholder="Search by name" value={filters.name} onChange={filterChange} />
        <input name="address" placeholder="Search by address" value={filters.address} onChange={filterChange} />
      </div>
      <Table columns={columns} rows={rows} sort={sort} order={order} onSort={changeSort} />
    </div>
  );
}
