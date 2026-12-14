import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import ChangePassword from './pages/ChangePassword.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminUsers from './pages/AdminUsers.jsx';
import AdminStores from './pages/AdminStores.jsx';
import UserStores from './pages/UserStores.jsx';
import OwnerDashboard from './pages/OwnerDashboard.jsx';

const homes = { admin: '/admin', user: '/stores', owner: '/owner' };

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('user') || 'null');
      if (stored && ['admin', 'user', 'owner'].includes(stored.role)) return stored;
      localStorage.clear();
      return null;
    } catch {
      localStorage.clear();
      return null;
    }
  });

  function login(data) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
  }

  function logout() {
    localStorage.clear();
    setUser(null);
  }

  function guard(role, element) {
    if (!user) return <Navigate to="/login" />;
    if (user.role !== role) return <Navigate to={homes[user.role]} />;
    return element;
  }

  return (
    <>
      {user && <Navbar user={user} onLogout={logout} />}
      <main className="container">
        <Routes>
          <Route path="/login" element={user ? <Navigate to={homes[user.role]} /> : <Login onLogin={login} />} />
          <Route path="/signup" element={user ? <Navigate to={homes[user.role]} /> : <Signup />} />
          <Route path="/password" element={user ? <ChangePassword /> : <Navigate to="/login" />} />
          <Route path="/admin" element={guard('admin', <AdminDashboard />)} />
          <Route path="/admin/users" element={guard('admin', <AdminUsers />)} />
          <Route path="/admin/stores" element={guard('admin', <AdminStores />)} />
          <Route path="/stores" element={guard('user', <UserStores />)} />
          <Route path="/owner" element={guard('owner', <OwnerDashboard />)} />
          <Route path="*" element={<Navigate to={user ? homes[user.role] : '/login'} />} />
        </Routes>
      </main>
    </>
  );
}
