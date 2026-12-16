import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ mode = 'login', onToast }) {
  const { login, register, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeMode, setActiveMode] = useState(mode);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    department: 'Computer Science & Engineering',
    year: '2nd Year',
    studentId: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setActiveMode(mode);
    setErrors({});
  }, [mode]);

  useEffect(() => {
    if (isAuthenticated && user) {
      const target = location.state?.from || (user.role === 'admin' ? '/admin' : '/dashboard');
      navigate(target, { replace: true });
    }
  }, [isAuthenticated, user, navigate, location.state]);

  const validate = () => {
    const errs = {};
    if (activeMode === 'signup' && form.name.trim().length < 2) {
      errs.name = 'Full name must be at least 2 characters.';
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (form.password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      if (activeMode === 'login') {
        const res = await login(form.email, form.password);
        onToast?.(`Welcome back, ${res.user.name}!`, 'success');
      } else {
        const res = await register(form);
        onToast?.(res.message || 'Account created!', 'success');
      }
    } catch (err) {
      onToast?.(err.response?.data?.message || 'Authentication failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemo = async (email, password) => {
    setSubmitting(true);
    try {
      const res = await login(email, password);
      onToast?.(`Signed in as ${res.user.name} (${res.user.role})`, 'success');
    } catch (err) {
      onToast?.(err.response?.data?.message || 'Demo login failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-5" style={{ minHeight: '82vh' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-10">
            <div className="glass-panel rounded-4 overflow-hidden shadow-lg row g-0">
              {/* Left Showcase */}
              <div
                className="col-lg-5 p-4 p-md-5 text-white d-flex flex-column justify-content-between"
                style={{
                  background: 'linear-gradient(155deg, #D946EF 0%, #7C3AED 55%, #2563EB 100%)',
                }}
              >
                <div>
                  <span className="badge bg-white bg-opacity-25 rounded-pill px-3 py-2 mb-3">
                    <i className="bi bi-stars me-1"></i>EventEase Campus Pass
                  </span>
                  <h2 className="fw-bold display-6 mb-3">
                    {activeMode === 'login'
                      ? 'Your Next Campus Adventure Awaits'
                      : 'Join Thousands of Campus Explorers'}
                  </h2>
                  <p className="text-white-50 mb-4" style={{ lineHeight: 1.7 }}>
                    Discover unforgettable fests, book instant seats, manage your digital passes,
                    and stay plugged into campus culture.
                  </p>
                </div>

                <div className="glass-dark rounded-4 p-3">
                  <div className="small fw-bold text-warning mb-2">
                    <i className="bi bi-lightning-fill me-1"></i>Instant Demo Access
                  </div>
                  <div className="d-grid gap-2">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleQuickDemo('alex@eventease.edu', 'Password123!')}
                      className="btn btn-sm btn-light rounded-pill fw-semibold text-start px-3"
                    >
                      <i className="bi bi-person-fill text-primary me-2"></i>
                      Demo Student (Alex Rivera)
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleQuickDemo('admin@eventease.edu', 'Password123!')}
                      className="btn btn-sm btn-warning rounded-pill fw-semibold text-start px-3 text-nowrap"
                    >
                      <i className="bi bi-shield-lock-fill me-2"></i>
                      Demo Admin (Aria Chen)
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Form */}
              <div className="col-lg-7 p-4 p-md-5 bg-white">
                <div className="d-flex align-items-center gap-2 mb-4 p-1 rounded-pill bg-light" style={{ maxWidth: 280 }}>
                  <Link
                    to="/login"
                    className={`btn btn-sm flex-grow-1 rounded-pill fw-bold d-flex align-items-center justify-content-center py-2 ${
                      activeMode === 'login' ? 'btn-ee-primary' : 'text-muted border-0'
                    }`}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    className={`btn btn-sm flex-grow-1 rounded-pill fw-bold d-flex align-items-center justify-content-center py-2 ${
                      activeMode === 'signup' ? 'btn-ee-primary' : 'text-muted border-0'
                    }`}
                  >
                    Sign Up
                  </Link>
                </div>

                <h3 className="fw-bold mb-1">
                  {activeMode === 'login' ? 'Sign In to EventEase' : 'Create Your Student Account'}
                </h3>
                <p className="text-muted small mb-4">
                  {activeMode === 'login'
                    ? 'Enter your credentials to view your passes and registrations.'
                    : 'Get started in seconds with your campus email.'}
                </p>

                <form onSubmit={handleSubmit} noValidate>
                  <div className="row g-3">
                    {activeMode === 'signup' && (
                      <div className="col-12">
                        <label className="form-label small fw-semibold">Full Name</label>
                        <input
                          type="text"
                          className={`form-control ee-input ${errors.name ? 'is-invalid' : ''}`}
                          placeholder="Jordan Taylor"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                        />
                        {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                      </div>
                    )}

                    <div className="col-12">
                      <label className="form-label small fw-semibold">Email Address</label>
                      <input
                        type="email"
                        className={`form-control ee-input ${errors.email ? 'is-invalid' : ''}`}
                        placeholder="you@university.edu"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                      {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold">Password</label>
                      <input
                        type="password"
                        className={`form-control ee-input ${errors.password ? 'is-invalid' : ''}`}
                        placeholder="Minimum 6 characters"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                      />
                      {errors.password && <div className="invalid-feedback">{errors.password}</div>}
                    </div>

                    {activeMode === 'signup' && (
                      <>
                        <div className="col-md-6">
                          <label className="form-label small fw-semibold">Department</label>
                          <input
                            type="text"
                            className="form-control ee-input"
                            value={form.department}
                            onChange={(e) => setForm({ ...form, department: e.target.value })}
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label small fw-semibold">Year of Study</label>
                          <select
                            className="form-select ee-input"
                            value={form.year}
                            onChange={(e) => setForm({ ...form, year: e.target.value })}
                          >
                            <option>1st Year</option>
                            <option>2nd Year</option>
                            <option>3rd Year</option>
                            <option>4th Year</option>
                            <option>Postgraduate</option>
                          </select>
                        </div>
                      </>
                    )}

                    <div className="col-12 mt-4">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn btn-ee-primary w-100 py-3"
                      >
                        {submitting ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Please wait...
                          </>
                        ) : activeMode === 'login' ? (
                          'Sign In'
                        ) : (
                          'Create Account & Explore'
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
