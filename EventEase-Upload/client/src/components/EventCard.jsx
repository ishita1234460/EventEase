import React from 'react';
import { Link } from 'react-router-dom';
import { formatEventDate, getCategoryStyle } from '../utils/formatters';

export default function EventCard({ event, onRegisterClick, isRegistered }) {
  const catStyle = getCategoryStyle(event.category);
  const capacity = event.capacity || 100;
  const registered = event.registeredCount || 0;
  const spotsLeft = Math.max(capacity - registered, 0);
  const fillPct = Math.min(Math.round((registered / capacity) * 100), 100);

  return (
    <div className="ee-event-card">
      <div className="ee-event-img-wrapper">
        <img
          src={event.image}
          alt={event.title}
          className="ee-event-img"
          loading="lazy"
        />
        <div className="ee-event-overlay"></div>
        <span
          className="ee-category-badge d-inline-flex align-items-center gap-1"
          style={{ background: catStyle.gradient }}
        >
          <i className={`bi ${catStyle.icon}`}></i>
          {event.category}
        </span>
        <span className="ee-spots-pill">
          {spotsLeft > 0 ? `${spotsLeft} spots left` : 'Waitlist Open'}
        </span>
      </div>

      <div className="p-3 pt-3 d-flex flex-column flex-grow-1">
        <div className="d-flex justify-content-between align-items-center small text-muted mb-2">
          <span className="d-inline-flex align-items-center gap-1 fw-medium">
            <i className="bi bi-calendar3" style={{ color: 'var(--ee-orchid)' }}></i>
            {formatEventDate(event.date)}
          </span>
          <span
            className="badge rounded-pill px-2 py-1"
            style={{ background: catStyle.bg, color: catStyle.color, fontSize: '0.7rem' }}
          >
            {event.price > 0 ? `$${event.price}` : 'Free Pass'}
          </span>
        </div>

        <h5 className="fw-bold mb-2 text-dark" style={{ lineHeight: 1.32, fontSize: '1.04rem' }}>
          {event.title}
        </h5>

        <div className="small text-muted mb-2 d-flex align-items-center gap-1">
          <i className="bi bi-geo-alt-fill" style={{ color: 'var(--ee-pink)' }}></i>
          <span className="text-truncate">{event.venue}</span>
        </div>

        <p className="text-muted small mb-3 flex-grow-1" style={{ lineHeight: 1.55 }}>
          {event.shortDescription}
        </p>

        {/* Ventixe-style seat progress bar */}
        <div className="mb-3">
          <div className="d-flex justify-content-between small mb-1" style={{ fontSize: '0.74rem' }}>
            <span className="text-muted">Booking progress</span>
            <span className="fw-bold text-dark">{fillPct}%</span>
          </div>
          <div className="progress rounded-pill" style={{ height: 6, background: '#F3E8FF' }}>
            <div
              className="progress-bar rounded-pill"
              style={{ width: `${fillPct}%`, background: 'var(--ee-gradient-cta)' }}
            ></div>
          </div>
        </div>

        <div className="d-flex gap-2 mt-auto">
          <Link
            to={`/events/${event._id}`}
            className="btn btn-ee-secondary btn-sm flex-grow-1 py-2 px-2 text-center text-nowrap"
            style={{ fontSize: '0.8rem' }}
          >
            View Details
          </Link>
          {isRegistered ? (
            <Link
              to="/dashboard"
              className="btn btn-success btn-sm flex-grow-1 py-2 px-2 rounded-pill fw-bold d-inline-flex align-items-center justify-content-center gap-1 text-nowrap"
              style={{ fontSize: '0.8rem' }}
            >
              <i className="bi bi-check-circle-fill"></i>Registered
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => onRegisterClick(event)}
              className="btn btn-ee-primary btn-sm flex-grow-1 py-2 px-2 text-nowrap"
              style={{ fontSize: '0.8rem' }}
            >
              Register Now
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
