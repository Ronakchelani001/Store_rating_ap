import { useState } from 'react';
import { api } from '../api';
import { validatePassword } from '../validate';

export default function ChangePassword() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setMessage('');
    const problem = validatePassword(form.newPassword);
    if (problem) return setError(problem);
    try {
      const data = await api('/auth/password', 'PUT', form);
      setMessage(data.message);
      setError('');
      setForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>Change password</h2>
      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}
      <label>Current password</label>
      <input type="password" value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} />
      <label>New password</label>
      <input type="password" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} />
      <button type="submit">Update</button>
    </form>
  );
}
