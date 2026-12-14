import { useState } from 'react';
import { api } from '../api';
import { useList } from '../hooks';
import { validateUser } from '../validate';
import Table from '../components/Table.jsx';

const emptyForm = { name: '', email: '', password: '', address: '', role: 'user' };

export default function AdminUsers() {
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const { rows, sort, order, changeSort, reload } = useList('/admin/users', filters);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState([]);
  const [selected, setSelected] = useState(null);

  function filterChange(e) {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  }

  function formChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function addUser(e) {
    e.preventDefault();
    const found = validateUser(form);
    if (found.length) return setErrors(found);
    try {
      await api('/admin/users', 'POST', form);
      setForm(emptyForm);
      setErrors([]);
      reload();
    } catch (err) {
      setErrors([err.message]);
    }
  }

  async function openUser(row) {
    setSelected(await api(`/admin/users/${row.id}`));
  }

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    { key: 'role', label: 'Role', sortable: true }
  ];

  return (
    <div>
      <h2>Users</h2>

      <form className="card" onSubmit={addUser}>
        <h3>Add user</h3>
        {errors.map((msg) => <p key={msg} className="error">{msg}</p>)}
        <div className="grid">
          <input name="name" placeholder="Name" value={form.name} onChange={formChange} />
          <input name="email" placeholder="Email" value={form.email} onChange={formChange} />
          <input name="password" type="password" placeholder="Password" value={form.password} onChange={formChange} />
          <input name="address" placeholder="Address" value={form.address} onChange={formChange} />
          <select name="role" value={form.role} onChange={formChange}>
            <option value="user">Normal user</option>
            <option value="owner">Store owner</option>
            <option value="admin">Admin</option>
          </select>
          <button type="submit">Add</button>
        </div>
      </form>

      <div className="filters">
        <input name="name" placeholder="Filter by name" value={filters.name} onChange={filterChange} />
        <input name="email" placeholder="Filter by email" value={filters.email} onChange={filterChange} />
        <input name="address" placeholder="Filter by address" value={filters.address} onChange={filterChange} />
        <select name="role" value={filters.role} onChange={filterChange}>
          <option value="">All roles</option>
          <option value="user">Normal user</option>
          <option value="owner">Store owner</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <Table columns={columns} rows={rows} sort={sort} order={order} onSort={changeSort} onRowClick={openUser} />

      {selected && (
        <div className="modal" onClick={() => setSelected(null)}>
          <div className="card" onClick={(e) => e.stopPropagation()}>
            <h3>User details</h3>
            <p><b>Name:</b> {selected.name}</p>
            <p><b>Email:</b> {selected.email}</p>
            <p><b>Address:</b> {selected.address}</p>
            <p><b>Role:</b> {selected.role}</p>
            {selected.role === 'owner' && <p><b>Rating:</b> {selected.rating ?? 'No ratings yet'}</p>}
            <button onClick={() => setSelected(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
