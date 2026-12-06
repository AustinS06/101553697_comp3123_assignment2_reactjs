import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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

export default function EmployeeList() {
  const { handleUnauthorized } = useAuth();
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dept, setDept] = useState('');
  const [pos, setPos] = useState('');
  const [searching, setSearching] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await empApi.getEmployees();
      setEmployees(res.data.data || []);
    } catch (err) {
      if (err.response?.status === 401) {
        handleUnauthorized();
        return;
      }
      setError(err.response?.data?.message || 'Failed to load employees');
    } finally {
      setLoading(false);
    }
  }, [handleUnauthorized]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!dept.trim() && !pos.trim()) {
      setError('Enter department and/or position to search');
      return;
    }
    setSearching(true);
    setError('');
    try {
      const params = {};
      if (dept.trim()) params.department = dept.trim();
      if (pos.trim()) params.position = pos.trim();
      const res = await empApi.searchEmployees(params);
      setEmployees(res.data.data || []);
    } catch (err) {
      if (err.response?.status === 401) {
        handleUnauthorized();
        return;
      }
      setError(err.response?.data?.message || 'Search failed');
    } finally {
      setSearching(false);
    }
  };

  const clearSearch = () => {
    setDept('');
    setPos('');
    loadAll();
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await empApi.deleteEmployee(deleteId);
      setDeleteId(null);
      setEmployees((list) => list.filter((e) => e._id !== deleteId));
    } catch (err) {
      if (err.response?.status === 401) {
        handleUnauthorized();
        return;
      }
      setError(err.response?.data?.message || 'Delete failed');
      setDeleteId(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <h1>Employees</h1>
        <Link to="/employees/add" className="btn btn-primary">
          + Add Employee
        </Link>
      </div>

      <form className="search-bar card" onSubmit={handleSearch} style={{ padding: '1rem' }}>
        <div className="form-group">
          <label htmlFor="dept">Department</label>
          <input id="dept" value={dept} onChange={(e) => setDept(e.target.value)} placeholder="e.g. Engineering" />
        </div>
        <div className="form-group">
          <label htmlFor="pos">Position</label>
          <input id="pos" value={pos} onChange={(e) => setPos(e.target.value)} placeholder="e.g. Developer" />
        </div>
        <button type="submit" className="btn btn-primary" disabled={searching}>
          {searching ? 'Searching…' : 'Search'}
        </button>
        <button type="button" className="btn btn-secondary" onClick={clearSearch}>
          Clear
        </button>
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading">Loading employees…</div>
      ) : employees.length === 0 ? (
        <div className="card empty-state">
          <p>No employees yet.</p>
          <Link to="/employees/add" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Add your first employee
          </Link>
        </div>
      ) : (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Photo</th>
                <th>Name</th>
                <th>Position</th>
                <th>Department</th>
                <th>Salary</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp._id}>
                  <td>
                    {emp.profile_picture ? (
                      <img className="avatar" src={pictureSrc(emp.profile_picture)} alt="" />
                    ) : (
                      <div className="avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', color: '#94a3b8' }}>
                        N/A
                      </div>
                    )}
                  </td>
                  <td>
                    {emp.first_name} {emp.last_name}
                  </td>
                  <td>{emp.position}</td>
                  <td>{emp.department}</td>
                  <td>{formatSalary(emp.salary)}</td>
                  <td>
                    <div className="actions">
                      <button type="button" className="btn btn-link btn-sm" onClick={() => navigate(`/employees/${emp._id}`)}>
                        View
                      </button>
                      <button type="button" className="btn btn-link btn-sm" onClick={() => navigate(`/employees/${emp._id}/edit`)}>
                        Edit
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeleteId(emp._id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deleteId && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
          }}
        >
          <div className="card" style={{ maxWidth: 360, margin: '1rem' }}>
            <h2>Confirm Delete</h2>
            <p style={{ margin: '0.75rem 0 1.25rem', color: 'var(--muted)' }}>
              Are you sure you want to delete this employee? This cannot be undone.
            </p>
            <div className="form-actions">
              <button type="button" className="btn btn-danger" onClick={confirmDelete} disabled={deleting}>
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setDeleteId(null)} disabled={deleting}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
