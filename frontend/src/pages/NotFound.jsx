import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="auth-page">
      <div className="card auth-card" style={{ textAlign: 'center' }}>
        <h1>404</h1>
        <p className="subtitle">Page not found</p>
        <Link to="/employees" className="btn btn-primary">
          Go to Employees
        </Link>
      </div>
    </div>
  );
}
