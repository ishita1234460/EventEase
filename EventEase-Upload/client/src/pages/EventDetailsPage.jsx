import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import RegistrationModal from '../components/RegistrationModal';
import { formatEventDate, getCategoryStyle } from '../utils/formatters';

export default function EventDetailsPage({ onToast }) {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const [event, setEvent] = useState(null);
  const [myRegistration, setMyRegistration] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const loadDetails = async () => {
    try {
      const { data } = await api.get(`/events/${id}`);
      setEvent(data.event);
      if (isAuthenticated) {
        const regRes = await api.get('/registrations/my');
        const found = (regRes.data.registrations || []).find(
          (r) => r.event?._id === data.event._id && r.status !== 'Cancelled'
        );
        setMyRegistration(found || null);
      }
    } catch {
      setEvent(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetails();
  }, [id, isAuthenticated]);

  if (loading) {
    return (
      <div className="container py-5 text-center" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-primary mt-5"></div>
        <p className="text-muted mt-3">Loading event details...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container py-5 text-center" style={{ minHeight: '60vh' }}>
        <i className="bi bi-calendar-x display-3 text-muted"></i>
        <h3 className="fw-bold mt-3">Event Not Found</h3>
        <p className="text-muted">This event may have been removed or rescheduled.</p>
        <Link to="/events" className="btn btn-ee-primary">
          Back to Explore Events
        </Link>
      </div>
    );
  }

  const catStyle = getCategoryStyle(event.category);
  const capacity = event.capacity || 100;
  const registered = event.registeredCount || 0;
  const spotsLeft = Math.max(capacity - registered, 0);
  const fillPercent = Math.min(Math.round((registered / capacity) * 100), 100);

  return (
    <div className="py-4 py-md-5">
      <div className="container">
        <div className="mb-3">
          <Link to="/events" className="text-decoration-none fw-semibold small" style={{ color: 'var(--ee-purple)' }}>
            <i className="bi bi-arrow-left me-1"></i>Back to All Events
          </Link>
        </div>

        {/* Event Banner */}
        <div className="position-relative rounded-4 overflow-hidden shadow-lg mb-5" style={{ minHeight: 380 }}>
          <img
            src={event.image}
            alt={event.title}
            className="w-100 h-100 object-fit-cover position-absolute top-0 start-0"
          />
          <div
            className="position-absolute top-0 start-0 w-100 h-100"
            style={{
              background:
                'linear-gradient(180deg, rgba(19,17,43,0.22) 0%, rgba(19,17,43,0.88) 100%)',
            }}
          ></div>

          <div className="position-relative p-4 p-md-5 text-white d-flex flex-column justify-content-end" style={{ minHeight: 380 }}>
            <div className="d-flex flex-wrap gap-2 mb-3">
              <span
                className="badge rounded-pill px-3 py-2 fw-bold"
                style={{ background: catStyle.gradient }}
              >
                <i className={`bi ${catStyle.icon} me-1`}></i>
                {event.category}
              </span>
              <span className="badge rounded-pill px-3 py-2 bg-white text-dark fw-bold">
                {event.price > 0 ? `$${event.price}` : 'Free Student Entry'}
              </span>
            </div>

            <h1 className="display-5 fw-bold mb-2">{event.title}</h1>
            {event.tagline && <p className="fs-5 text-white-50 mb-4">{event.tagline}</p>}

            <div className="d-flex flex-wrap gap-3">
              <span className="glass-dark rounded-pill px-3 py-2 small">
                <i className="bi bi-calendar3 text-warning me-2"></i>
                {formatEventDate(event.date)}
              </span>
              <span className="glass-dark rounded-pill px-3 py-2 small">
                <i className="bi bi-clock-fill text-info me-2"></i>
                {event.time}
              </span>
              <span className="glass-dark rounded-pill px-3 py-2 small">
                <i className="bi bi-geo-alt-fill text-danger me-2"></i>
                {event.venue}
              </span>
            </div>
          </div>
        </div>

        <div className="row g-4">
          {/* Left Main Content */}
          <div className="col-lg-8">
            <div className="glass-panel rounded-4 p-4 p-md-5 mb-4">
              <h3 className="fw-bold mb-3">About This Experience</h3>
              <p className="text-muted fs-6 mb-4" style={{ lineHeight: 1.85 }}>
                {event.description}
              </p>

              {event.highlights?.length > 0 && (
                <div className="mt-4 pt-3 border-top">
                  <h5 className="fw-bold mb-3">What You&apos;ll Experience</h5>
                  <div className="row g-3">
                    {event.highlights.map((hl, idx) => (
                      <div className="col-md-6" key={idx}>
                        <div className="d-flex align-items-start gap-2 p-3 rounded-4 bg-white border">
                          <i
                            className="bi bi-check-circle-fill mt-1"
                            style={{ color: 'var(--ee-purple)' }}
                          ></i>
                          <span className="small fw-semibold text-dark">{hl}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {event.schedule?.length > 0 && (
              <div className="glass-panel rounded-4 p-4 p-md-5">
                <h4 className="fw-bold mb-4">
                  <i className="bi bi-clock-history me-2" style={{ color: 'var(--ee-pink)' }}></i>
                  Event Schedule
                </h4>
                <div className="d-flex flex-column gap-3">
                  {event.schedule.map((slot, i) => (
                    <div
                      key={i}
                      className="d-flex flex-column flex-sm-row align-items-sm-center gap-3 p-3 rounded-4 bg-white border"
                    >
                      <span
                        className="badge rounded-pill px-3 py-2 text-white flex-shrink-0"
                        style={{ background: 'var(--ee-gradient-blue-purple)', minWidth: 120 }}
                      >
                        {slot.time}
                      </span>
                      <span className="fw-semibold text-dark">{slot.activity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar: Availability + Organizer */}
          <div className="col-lg-4">
            <div className="glass-panel rounded-4 p-4 mb-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0">Registration Availability</h5>
                <span
                  className={`badge rounded-pill px-3 py-2 ${
                    spotsLeft > 0 ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'
                  }`}
                >
                  {spotsLeft > 0 ? `${spotsLeft} Seats Left` : 'Waitlist Open'}
                </span>
              </div>

              <div className="progress rounded-pill mb-2" style={{ height: 10 }}>
                <div
                  className="progress-bar"
                  role="progressbar"
                  style={{
                    width: `${fillPercent}%`,
                    background: 'var(--ee-gradient-cta)',
                  }}
                ></div>
              </div>
              <div className="d-flex justify-content-between small text-muted mb-4">
                <span>{registered} registered</span>
                <span>{capacity} total capacity</span>
              </div>

              {myRegistration ? (
                <div className="p-3 rounded-4 bg-success-subtle border border-success-subtle text-center mb-3">
                  <div className="fw-bold text-success mb-1">
                    <i className="bi bi-patch-check-fill me-1"></i>
                    You&apos;re Registered ({myRegistration.status})
                  </div>
                  <div className="small text-dark fw-semibold mb-2">
                    Pass Code: <span className="badge bg-dark">{myRegistration.ticketCode}</span>
                  </div>
                  <Link to="/dashboard" className="btn btn-sm btn-success rounded-pill px-4">
                    View in Student Hub
                  </Link>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowModal(true)}
                  className="btn btn-ee-primary w-100 py-3 fs-6"
                >
                  <i className="bi bi-ticket-perforated-fill me-2"></i>
                  Register Now
                </button>
              )}

              <div className="mt-4 pt-3 border-top d-flex flex-column gap-2 small text-muted">
                <div>
                  <i className="bi bi-calendar-check me-2 text-primary"></i>
                  <strong>Date:</strong> {formatEventDate(event.date)}
                </div>
                <div>
                  <i className="bi bi-alarm me-2 text-primary"></i>
                  <strong>Time:</strong> {event.time}
                </div>
                <div>
                  <i className="bi bi-pin-map-fill me-2 text-danger"></i>
                  <strong>Venue:</strong> {event.venue}
                </div>
              </div>
            </div>

            <div className="glass-panel rounded-4 p-4">
              <h5 className="fw-bold mb-3">Organizer Information</h5>
              <div className="d-flex align-items-center gap-3 mb-3">
                <div
                  className="ee-icon-box flex-shrink-0"
                  style={{ background: 'var(--ee-gradient-coral-orange)' }}
                >
                  <i className="bi bi-person-workspace"></i>
                </div>
                <div>
                  <div className="fw-bold text-dark">{event.organizerName}</div>
                  <div className="small text-muted">{event.organizerClub}</div>
                </div>
              </div>

              <div className="d-flex flex-column gap-2 small">
                <div className="p-2 rounded-3 bg-white border d-flex align-items-center gap-2">
                  <i className="bi bi-envelope-fill text-primary"></i>
                  <span>{event.organizerEmail}</span>
                </div>
                <div className="p-2 rounded-3 bg-white border d-flex align-items-center gap-2">
                  <i className="bi bi-telephone-fill text-success"></i>
                  <span>{event.organizerPhone || '+1 (555) 234-8910'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <RegistrationModal
        event={event}
        show={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={(data) => {
          onToast?.(data.message, 'success');
          loadDetails();
        }}
      />
    </div>
  );
}
