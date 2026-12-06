import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import * as empApi from '../api/employees';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const MAX_SIZE = 2 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const empty = {
  first_name: '',
  last_name: '',
  email: '',
  position: '',
  salary: '',
  date_of_joining: '',
  department: '',
};

export default function EmployeeForm({ mode }) {
  const isEdit = mode === 'edit';
  const { id } = useParams();
  const navigate = useNavigate();
  const { handleUnauthorized } = useAuth();

  const [form, setForm] = useState(empty);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [existingPic, setExistingPic] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await empApi.getEmployee(id);
        if (cancelled) return;
        const d = res.data.data;
        setForm({
          first_name: d.first_name || '',
          last_name: d.last_name || '',
          email: d.email || '',
          position: d.position || '',
          salary: d.salary ?? '',
          date_of_joining: d.date_of_joining ? d.date_of_joining.slice(0, 10) : '',
          department: d.department || '',
        });
        if (d.profile_picture) {
          setExistingPic(
            d.profile_picture.startsWith('http') ? d.profile_picture : `${API_URL}${d.profile_picture}`
          );
        }
      } catch (err) {
        if (err.response?.status === 401) {
          handleUnauthorized();
          return;
        }
        setServerError(err.response?.data?.message || 'Failed to load employee');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isEdit, id, handleUnauthorized]);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setServerError('');
  };

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    setServerError('');
    if (!f) {
      setFile(null);
      setPreview(null);
      return;
    }
    if (!ALLOWED_TYPES.includes(f.type)) {
      setServerError('Only JPEG, PNG or WebP images are allowed');
      e.target.value = '';
      return;
    }
    if (f.size > MAX_SIZE) {
      setServerError('File must be 2 MB or smaller');
      e.target.value = '';
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const validate = () => {
    const e = {};
    if (!form.first_name.trim()) e.first_name = 'Required';
    if (!form.last_name.trim()) e.last_name = 'Required';
    if (!form.email.trim()) e.email = 'Required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email';
    if (!form.position.trim()) e.position = 'Required';
    if (form.salary === '' || Number(form.salary) < 0) e.salary = 'Valid positive number required';
    if (!form.date_of_joining) e.date_of_joining = 'Required';
    if (!form.department.trim()) e.department = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setServerError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append('profile_picture', file);

      if (isEdit) {
        await empApi.updateEmployee(id, fd);
      } else {
        await empApi.createEmployee(fd);
      }
      navigate('/employees');
    } catch (err) {
      if (err.response?.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = err.response?.data;
      if (data?.errors) {
        setServerError(data.errors.map((x) => x.message).join('. '));
      } else {
        setServerError(data?.message || 'Save failed. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loading">Loading…</div>;

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 560, margin: '0 auto' }}>
        <h1>{isEdit ? 'Edit Employee' : 'Add Employee'}</h1>
        {serverError && <div className="alert alert-error">{serverError}</div>}
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="first_name">First Name</label>
            <input id="first_name" name="first_name" value={form.first_name} onChange={handleChange} />
            {errors.first_name && <p className="form-error">{errors.first_name}</p>}
          </div>
          <div className="form-group">
            <label htmlFor="last_name">Last Name</label>
            <input id="last_name" name="last_name" value={form.last_name} onChange={handleChange} />
            {errors.last_name && <p className="form-error">{errors.last_name}</p>}
          </div>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" value={form.email} onChange={handleChange} />
            {errors.email && <p className="form-error">{errors.email}</p>}
          </div>
          <div className="form-group">
            <label htmlFor="position">Position</label>
            <input id="position" name="position" value={form.position} onChange={handleChange} />
            {errors.position && <p className="form-error">{errors.position}</p>}
          </div>
          <div className="form-group">
            <label htmlFor="department">Department</label>
            <input id="department" name="department" value={form.department} onChange={handleChange} />
            {errors.department && <p className="form-error">{errors.department}</p>}
          </div>
          <div className="form-group">
            <label htmlFor="salary">Salary</label>
            <input id="salary" name="salary" type="number" min="0" step="1" value={form.salary} onChange={handleChange} />
            {errors.salary && <p className="form-error">{errors.salary}</p>}
          </div>
          <div className="form-group">
            <label htmlFor="date_of_joining">Date of Joining</label>
            <input id="date_of_joining" name="date_of_joining" type="date" value={form.date_of_joining} onChange={handleChange} />
            {errors.date_of_joining && <p className="form-error">{errors.date_of_joining}</p>}
          </div>
          <div className="form-group">
            <label htmlFor="profile_picture">Profile Picture (JPEG/PNG/WebP, max 2 MB)</label>
            <input id="profile_picture" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} />
            {preview && <img className="preview-img" src={preview} alt="Preview" />}
            {!preview && existingPic && <img className="preview-img" src={existingPic} alt="Current" />}
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving…' : isEdit ? 'Update' : 'Create'}
            </button>
            <Link to="/employees" className="btn btn-secondary">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
