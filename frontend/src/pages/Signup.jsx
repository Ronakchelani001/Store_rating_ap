import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { validateUser } from '../validate';

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
  const [errors, setErrors] = useState([]);
  const navigate = useNavigate();

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submit(e) {
    e.preventDefault();
    const found = validateUser(form);
    if (found.length) return setErrors(found);
    try {
      await api('/auth/signup', 'POST', form);
      navigate('/login');
    } catch (err) {
      setErrors([err.message]);
    }
  }

  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>Sign up</h2>
      {errors.map((msg) => <p key={msg} className="error">{msg}</p>)}
      <label>Name</label>
      <input name="name" value={form.name} onChange={update} />
      <label>Email</label>
      <input name="email" value={form.email} onChange={update} />
      <label>Address</label>
      <textarea name="address" rows="3" value={form.address} onChange={update} />
      <label>Password</label>
      <input type="password" name="password" value={form.password} onChange={update} />
      <button type="submit">Sign up</button>
      <p>Already have an account? <Link to="/login">Login</Link></p>
    </form>
  );
}
