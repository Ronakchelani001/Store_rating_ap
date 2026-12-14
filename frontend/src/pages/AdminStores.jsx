import { useEffect, useState } from 'react';
import { api } from '../api';
import { useList } from '../hooks';
import { validateUser } from '../validate';
import Table from '../components/Table.jsx';

const emptyForm = { name: '', email: '', address: '', ownerId: '' };

export default function AdminStores() {
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const { rows, sort, order, changeSort, reload } = useList('/admin/stores', filters);
  const [form, setForm] = useState(emptyForm);
  const [owners, setOwners] = useState([]);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    api('/admin/users?role=owner').then((data) => setOwners(Array.isArray(data) ? data : [])).catch(() => setOwners([]));
  }, []);

  function filterChange(e) {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  }

  function formChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function addStore(e) {
    e.preventDefault();
    const found = validateUser(form, false);
    if (found.length) return setErrors(found);
    try {
      await api('/admin/stores', 'POST', form);
      setForm(emptyForm);
      setErrors([]);
      reload();
    } catch (err) {
      setErrors([err.message]);
    }
  }

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    { key: 'rating', label: 'Rating', sortable: true }
  ];

  return (
    <div>
      <h2>Stores</h2>

      <form className="card" onSubmit={addStore}>
        <h3>Add store</h3>
        {errors.map((msg) => <p key={msg} className="error">{msg}</p>)}
        <div className="grid">
          <input name="name" placeholder="Store name" value={form.name} onChange={formChange} />
          <input name="email" placeholder="Store email" value={form.email} onChange={formChange} />
          <input name="address" placeholder="Address" value={form.address} onChange={formChange} />
          <select name="ownerId" value={form.ownerId} onChange={formChange}>
            <option value="">No owner</option>
            {owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
          <button type="submit">Add</button>
        </div>
      </form>

      <div className="filters">
        <input name="name" placeholder="Filter by name" value={filters.name} onChange={filterChange} />
        <input name="email" placeholder="Filter by email" value={filters.email} onChange={filterChange} />
        <input name="address" placeholder="Filter by address" value={filters.address} onChange={filterChange} />
      </div>

      <Table columns={columns} rows={rows} sort={sort} order={order} onSort={changeSort} />
    </div>
  );
}
