import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { token, user, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to={token ? '/my-appointments' : '/'}>MediSlot</Link>
      </div>
      <div className="navbar-links">
        {!token ? (
          <Link to="/">Login</Link>
        ) : (
          <>
            <Link to="/book">Book Appointment</Link>
            <Link to="/my-appointments">My Appointments</Link>
            {role === 'doctor' && <Link to="/doctor">Doctor Panel</Link>}
            <div className="navbar-user">
              <span className="user-avatar">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </span>
              <span className="user-name">{user?.name}</span>
              <span className="user-role-badge">{role}</span>
            </div>
            <button type="button" className="btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default NavBar;
