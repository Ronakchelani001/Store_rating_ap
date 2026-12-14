import { useEffect, useState } from 'react';
import { api } from '../api';
import Table from '../components/Table.jsx';

export default function OwnerDashboard() {
  const [stores, setStores] = useState([]);
  const [sort, setSort] = useState('updated_at');
  const [order, setOrder] = useState('desc');

  useEffect(() => {
    api(`/owner/dashboard?sort=${sort}&order=${order}`).then(setStores).catch(() => setStores([]));
  }, [sort, order]);

  function changeSort(key) {
    if (key === sort) setOrder(order === 'asc' ? 'desc' : 'asc');
    else {
      setSort(key);
      setOrder('asc');
    }
  }

  const columns = [
    { key: 'name', label: 'User', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'rating', label: 'Rating', sortable: true },
    { key: 'updated_at', label: 'Date', sortable: true, render: (r) => new Date(r.updated_at).toLocaleDateString() }
  ];

  return (
    <div>
      <h2>Dashboard</h2>
      {stores.length === 0 && <p>No store is linked to your account yet.</p>}
      {stores.map((store) => (
        <div key={store.id} className="card">
          <h3>{store.name}</h3>
          <p>{store.address}</p>
          <p><b>Average rating:</b> {store.average ?? 'No ratings yet'} ({store.total} ratings)</p>
          <Table columns={columns} rows={store.raters || []} sort={sort} order={order} onSort={changeSort} />
        </div>
      ))}
    </div>
  );
}
