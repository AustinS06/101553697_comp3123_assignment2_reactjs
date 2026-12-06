import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to={isAuthenticated ? '/employees' : '/'} className="navbar-brand">
          Employee Manager
        </Link>
        <div className="navbar-links">
          {isAuthenticated ? (
            <>
              <Link to="/employees" className="btn btn-link btn-sm">
                Employees
              </Link>
              <Link to="/employees/add" className="btn btn-link btn-sm">
                Add Employee
              </Link>
              <span className="nav-user">Hi, {user?.username}</span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-link btn-sm">
                Login
              </Link>
              <Link to="/signup" className="btn btn-primary btn-sm">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
