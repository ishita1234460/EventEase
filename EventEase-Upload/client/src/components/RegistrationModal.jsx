import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatEventDate } from '../utils/formatters';

export default function RegistrationModal({ event, show, onClose, onSuccess }) {
  const { user, isAuthenticated } = useAuth();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    studentId: '',
    department: '',
    phone: '',
    teamName: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: user.name || '',
        email: user.email || '',
        studentId: user.studentId || '',
        department: user.department || '',
        phone: user.phone || '',
      }));
    }
    setError('');
  }, [user, event, show]);

  if (!show || !event) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.fullName.trim() || !form.email.trim() || !form.studentId.trim()) {
      setError('Full name, email, and student ID are required.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/registrations', {
        eventId: event._id,
        ...form,
      });
      onSuccess?.(data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(19, 17, 43, 0.65)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content border-0 rounded-4 overflow-hidden shadow-lg">
          <div
            className="p-4 text-white d-flex justify-content-between align-items-start"
            style={{ background: 'var(--ee-gradient-primary)' }}
          >
            <div>
              <span className="badge bg-white bg-opacity-25 rounded-pill px-3 py-1 mb-2">
                {event.category}
              </span>
              <h4 className="fw-bold mb-1">{event.title}</h4>
              <p className="mb-0 small text-white-50">
                <i className="bi bi-calendar-event me-1"></i>
                {formatEventDate(event.date)} • {event.time} • {event.venue}
              </p>
            </div>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={onClose}
              aria-label="Close"
            ></button>
          </div>

          <div className="modal-body p-4">
            {!isAuthenticated ? (
              <div className="text-center py-4">
                <div
                  className="ee-icon-box mx-auto mb-3"
                  style={{ background: 'var(--ee-gradient-cta)', width: 68, height: 68 }}
                >
                  <i className="bi bi-person-badge fs-2"></i>
                </div>
                <h5 className="fw-bold mb-2">Sign in to Reserve Your Seat</h5>
                <p className="text-muted mb-4 mx-auto" style={{ maxWidth: 420 }}>
                  Log in or create a free EventEase student account to get your instant QR-ready
                  digital pass and track registrations in your dashboard.
                </p>
                <div className="d-flex justify-content-center gap-3">
                  <Link to="/login" state={{ from: `/events/${event._id}` }} className="btn btn-ee-secondary">
                    Sign In
                  </Link>
                  <Link to="/signup" state={{ from: `/events/${event._id}` }} className="btn btn-ee-primary">
                    Create Free Account
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                {error && (
                  <div className="alert alert-danger rounded-3 py-2 small d-flex align-items-center gap-2">
                    <i className="bi bi-exclamation-triangle-fill"></i>
                    <span>{error}</span>
                  </div>
                )}

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Full Name *</label>
                    <input
                      type="text"
                      className="form-control ee-input"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Email Address *</label>
                    <input
                      type="email"
                      className="form-control ee-input"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Student ID *</label>
                    <input
                      type="text"
                      className="form-control ee-input"
                      value={form.studentId}
                      onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Department</label>
                    <input
                      type="text"
                      className="form-control ee-input"
                      value={form.department}
                      onChange={(e) => setForm({ ...form, department: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Phone Number</label>
                    <input
                      type="tel"
                      className="form-control ee-input"
                      placeholder="+1 (555) 000-0000"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Team Name (Optional)</label>
                    <input
                      type="text"
                      className="form-control ee-input"
                      placeholder="e.g., PixelPulse"
                      value={form.teamName}
                      onChange={(e) => setForm({ ...form, teamName: e.target.value })}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-semibold small">Notes / Special Requests</label>
                    <textarea
                      rows="2"
                      className="form-control ee-input"
                      placeholder="Dietary preferences, accessibility needs, or track selection..."
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    ></textarea>
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-2 mt-4 pt-2 border-top">
                  <button type="button" className="btn btn-light rounded-pill px-4" onClick={onClose}>
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting} className="btn btn-ee-primary px-4">
                    {submitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Confirming...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-ticket-perforated-fill me-2"></i>
                        Confirm Registration
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
