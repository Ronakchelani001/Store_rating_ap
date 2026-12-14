import { useEffect, useState } from 'react';
import { api } from '../api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api('/admin/stats').then(setStats);
  }, []);

  if (!stats) return <p>Loading...</p>;

  return (
    <div>
      <h2>Dashboard</h2>
      <div className="stats">
        <div className="card stat"><span>{stats.users}</span>Total users</div>
        <div className="card stat"><span>{stats.stores}</span>Total stores</div>
        <div className="card stat"><span>{stats.ratings}</span>Total ratings</div>
      </div>
    </div>
  );
}
