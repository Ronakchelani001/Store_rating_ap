import { Link, useNavigate } from 'react-router-dom';

export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();

  const links = ({
    admin: [['/admin', 'Dashboard'], ['/admin/users', 'Users'], ['/admin/stores', 'Stores']],
    user: [['/stores', 'Stores']],
    owner: [['/owner', 'Dashboard']]
  }[user.role]) || [];

  function logout() {
    onLogout();
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <strong>Store Ratings</strong>
      <div className="links">
        {links.map(([to, label]) => (
          <Link key={to} to={to}>{label}</Link>
        ))}
        <Link to="/password">Change Password</Link>
      </div>
      <div className="right">
        <span>{user.name}</span>
        <button onClick={logout}>Logout</button>
      </div>
    </nav>
  );
}
