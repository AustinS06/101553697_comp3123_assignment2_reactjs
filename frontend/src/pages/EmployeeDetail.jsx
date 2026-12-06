import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import * as empApi from '../api/employees';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function pictureSrc(path) {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${API_URL}${path}`;
}

function formatSalary(n) {
  return new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(n);
}

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' });
}

export default function EmployeeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { handleUnauthorized } = useAuth();
  const [emp, setEmp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await empApi.getEmployee(id);
        if (!cancelled) setEmp(res.data.data);
      } catch (err) {
        if (err.response?.status === 401) {
          handleUnauthorized();
          return;
        }
        if (!cancelled) {
          setError(err.response?.data?.message || 'Employee not found');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, handleUnauthorized]);

  if (loading) return <div className="loading">Loading…</div>;

  if (error || !emp) {
    return (
      <div className="container">
        <div className="card">
          <div className="alert alert-error">{error || 'Employee not found'}</div>
          <Link to="/employees" className="btn btn-secondary">
            Back to list
          </Link>
        </div>
      </div>
    );
  }

  const pic = pictureSrc(emp.profile_picture);

  return (
    <div className="container">
      <div className="page-header">
        <h1>
          {emp.first_name} {emp.last_name}
        </h1>
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={() => navigate(`/employees/${id}/edit`)}>
            Edit
          </button>
          <Link to="/employees" className="btn btn-secondary">
            Back
          </Link>
        </div>
      </div>
      <div className="card detail-grid">
        <div>
          {pic ? (
            <img className="avatar avatar-lg" src={pic} alt="" />
          ) : (
            <div
              className="avatar avatar-lg"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}
            >
              No photo
            </div>
          )}
        </div>
        <dl className="detail-list">
          <dt>Email</dt>
          <dd>{emp.email}</dd>
          <dt>Position</dt>
          <dd>{emp.position}</dd>
          <dt>Department</dt>
          <dd>{emp.department}</dd>
          <dt>Salary</dt>
          <dd>{formatSalary(emp.salary)}</dd>
          <dt>Date of Joining</dt>
          <dd>{formatDate(emp.date_of_joining)}</dd>
        </dl>
      </div>
    </div>
  );
}
