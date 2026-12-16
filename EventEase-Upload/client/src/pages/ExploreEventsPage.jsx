import React, { useEffect, useState, useMemo } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import EventCard from '../components/EventCard';
import RegistrationModal from '../components/RegistrationModal';

const CATEGORIES = [
  'All',
  'Technology',
  'Hackathon',
  'Cultural',
  'Sports',
  'Photography',
  'Entrepreneurship',
  'Dance',
  'Art & Design',
];

export default function ExploreEventsPage({ onToast }) {
  const { isAuthenticated } = useAuth();
  const [events, setEvents] = useState([]);
  const [myEventIds, setMyEventIds] = useState(new Set());
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [loading, setLoading] = useState(true);
  const [modalEvent, setModalEvent] = useState(null);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/events', {
        params: { sort: sortBy },
      });
      setEvents(data.events || []);
    } catch {
      onToast?.('Failed to load events.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadMyRegistrations = async () => {
    if (!isAuthenticated) {
      setMyEventIds(new Set());
      return;
    }
    try {
      const { data } = await api.get('/registrations/my');
      setMyEventIds(
        new Set(
          (data.registrations || [])
            .filter((r) => r.status !== 'Cancelled' && r.event)
            .map((r) => r.event._id)
        )
      );
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadEvents();
  }, [sortBy]);

  useEffect(() => {
    loadMyRegistrations();
  }, [isAuthenticated]);

  const filtered = useMemo(() => {
    return events.filter((ev) => {
      const catMatch = category === 'All' || ev.category === category;
      const q = search.trim().toLowerCase();
      const qMatch =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.shortDescription.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q) ||
        ev.organizerClub?.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [events, category, search]);

  return (
    <div className="py-5">
      <div className="container">
        <div
          className="rounded-4 p-4 p-md-5 mb-5 text-white position-relative overflow-hidden shadow-lg"
          style={{ background: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 55%, #FF4D8D 100%)' }}
        >
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <span className="badge bg-white bg-opacity-25 rounded-pill px-3 py-2 mb-3">
                <i className="bi bi-compass-fill me-1"></i>Campus Event Directory
              </span>
              <h1 className="display-5 fw-bold mb-2">Find Your Next Big Experience</h1>
              <p className="text-white-50 fs-5 mb-0">
                From technology to creativity, discover something exciting happening around you.
              </p>
            </div>
            <div className="col-lg-4 text-lg-end">
              <div className="glass-dark rounded-4 p-3 d-inline-block text-start">
                <div className="small text-white-50">Available Now</div>
                <div className="fs-3 fw-bold">{filtered.length} Campus Events</div>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-4 p-4 mb-5">
          <div className="row g-3 align-items-center mb-3">
            <div className="col-md-7">
              <div className="input-group">
                <span className="input-group-text bg-white border-end-0 rounded-start-pill ps-3">
                  <i className="bi bi-search text-muted"></i>
                </span>
                <input
                  type="text"
                  className="form-control border-start-0 rounded-end-pill py-2 shadow-none"
                  placeholder="Search by event, Auditorium, MCA Lab, Apple Lab, Room E-101..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-5 d-flex justify-content-md-end align-items-center gap-2 flex-wrap">
              <span className="small fw-semibold text-muted">Sort:</span>
              <div className="btn-group btn-group-sm">
                {[
                  { label: 'Upcoming', value: 'date' },
                  { label: 'Popular', value: 'popular' },
                  { label: 'Newest', value: 'newest' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSortBy(opt.value)}
                    className={`btn px-3 ${
                      sortBy === opt.value ? 'btn-primary' : 'btn-outline-secondary'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`ee-filter-pill ${category === cat ? 'active' : ''}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary"></div>
            <p className="text-muted mt-3">Fetching campus events...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-5 glass-panel rounded-4">
            <i className="bi bi-search display-4 text-muted"></i>
            <h5 className="fw-bold mt-3">No events match your filters</h5>
            <button
              type="button"
              className="btn btn-ee-primary btn-sm mt-2"
              onClick={() => {
                setCategory('All');
                setSearch('');
              }}
            >
              Show All Events
            </button>
          </div>
        ) : (
          <div className="row g-4">
            {filtered.map((event) => (
              <div className="col-xl-3 col-lg-4 col-md-6" key={event._id}>
                <EventCard
                  event={event}
                  onRegisterClick={setModalEvent}
                  isRegistered={myEventIds.has(event._id)}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <RegistrationModal
        event={modalEvent}
        show={Boolean(modalEvent)}
        onClose={() => setModalEvent(null)}
        onSuccess={(data) => {
          onToast?.(data.message, 'success');
          loadEvents();
          loadMyRegistrations();
        }}
      />
    </div>
  );
}
