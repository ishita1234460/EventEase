import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import EventCard from '../components/EventCard';
import RegistrationModal from '../components/RegistrationModal';
import { formatEventDate, getCategoryStyle, useCountUp, useScrollReveal } from '../utils/formatters';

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

function AnimatedStatCard({ icon, gradient, value, suffix = '+', label, sublabel }) {
  const animated = useCountUp(value, 1300);
  return (
    <div className="ee-stat-card h-100">
      <div className="d-flex align-items-center gap-2 mb-2">
        <div
          className="ee-icon-box flex-shrink-0"
          style={{ width: 38, height: 38, borderRadius: 12, fontSize: '1rem', background: gradient }}
        >
          <i className={`bi ${icon}`}></i>
        </div>
        <div className="font-display fw-bold fs-4 lh-1 text-dark">
          {animated.toLocaleString()}
          {suffix}
        </div>
      </div>
      <div className="fw-bold small text-dark">{label}</div>
      <div className="text-muted" style={{ fontSize: '0.74rem' }}>
        {sublabel}
      </div>
    </div>
  );
}

export default function HomePage({ onToast }) {
  const { isAuthenticated } = useAuth();
  const [events, setEvents] = useState([]);
  const [myEventIds, setMyEventIds] = useState(new Set());
  const [stats, setStats] = useState({
    totalEvents: 8,
    activeStudents: 2450,
    totalRegistrations: 2296,
  });
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalEvent, setModalEvent] = useState(null);

  const [contactForm, setContactForm] = useState({
    fullName: '',
    email: '',
    subject: '',
    message: '',
  });
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactErrors, setContactErrors] = useState({});

  const featuredEvents = useMemo(
    () => events.filter((e) => e.isFeatured && e.status !== 'completed').slice(0, 3),
    [events]
  );

  const featuredRef = useScrollReveal(featuredEvents.length);
  const exploreRef = useScrollReveal();
  const aboutRef = useScrollReveal();
  const contactRef = useScrollReveal();

  const fetchInitialData = async () => {
    try {
      const [eventsRes, statsRes] = await Promise.all([
        api.get('/events'),
        api.get('/registrations/stats'),
      ]);
      setEvents(eventsRes.data.events || []);
      if (statsRes.data.stats) {
        setStats(statsRes.data.stats);
      }
    } catch {
      onToast?.('Could not load campus events right now.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchMyRegistrations = async () => {
    if (!isAuthenticated) {
      setMyEventIds(new Set());
      return;
    }
    try {
      const { data } = await api.get('/registrations/my');
      const activeIds = new Set(
        (data.registrations || [])
          .filter((r) => r.status !== 'Cancelled' && r.event)
          .map((r) => r.event._id)
      );
      setMyEventIds(activeIds);
    } catch {
      // Ignore silent check
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    fetchMyRegistrations();
  }, [isAuthenticated]);

  const upcomingHighlights = useMemo(
    () => events.filter((e) => e.status === 'upcoming').slice(0, 3),
    [events]
  );

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      if (ev.status === 'completed' && selectedCategory === 'All' && !searchQuery) {
        return false;
      }
      const matchesCat = selectedCategory === 'All' || ev.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.shortDescription.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [events, selectedCategory, searchQuery]);

  const validateContact = () => {
    const errs = {};
    if (contactForm.fullName.trim().length < 2) errs.fullName = 'Please enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(contactForm.email.trim()))
      errs.email = 'Please enter a valid email address.';
    if (contactForm.subject.trim().length < 3) errs.subject = 'Please add a short subject.';
    if (contactForm.message.trim().length < 10)
      errs.message = 'Message should be at least 10 characters.';
    setContactErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!validateContact()) return;

    setContactSubmitting(true);
    try {
      const { data } = await api.post('/contact', contactForm);
      onToast?.(data.message, 'success');
      setContactForm({ fullName: '', email: '', subject: '', message: '' });
      setContactErrors({});
    } catch (err) {
      onToast?.(err.response?.data?.message || 'Unable to send message.', 'error');
    } finally {
      setContactSubmitting(false);
    }
  };

  const handleRegistrationSuccess = (data) => {
    onToast?.(data.message, 'success');
    fetchInitialData();
    fetchMyRegistrations();
  };

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="ee-hero-section">
        <div className="ee-blob ee-blob-purple"></div>
        <div className="ee-blob ee-blob-pink"></div>
        <div className="ee-blob ee-blob-orange"></div>

        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <div
                className="d-inline-flex align-items-center gap-2 px-3 py-2 rounded-pill mb-4 glass-panel"
                style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--ee-purple)' }}
              >
                <span
                  className="rounded-circle d-inline-block"
                  style={{ width: 9, height: 9, background: 'var(--ee-pink)' }}
                ></span>
                Campus Season 2026–27 Now Live
              </div>

              <h1 className="display-4 fw-bold lh-sm mb-4 text-dark">
                Discover Events.{' '}
                <span className="text-gradient-primary">Create Memories.</span>{' '}
                Be Extraordinary.
              </h1>

              <p className="lead text-muted mb-4 pe-lg-4" style={{ lineHeight: 1.7, fontSize: '1.12rem' }}>
                Your campus, your community, your moments! Explore exciting college events,
                connect with amazing people and never miss an opportunity to experience
                something unforgettable.
              </p>

              <div className="d-flex flex-wrap gap-3 mb-5">
                <a href="#explore-events" className="btn btn-ee-primary btn-lg px-4 py-3">
                  <i className="bi bi-compass-fill me-2"></i>Explore Events
                </a>
                <Link
                  to={isAuthenticated ? '/dashboard' : '/signup'}
                  className="btn btn-ee-secondary btn-lg px-4 py-3"
                >
                  <i className="bi bi-stars me-2"></i>Join the Experience
                </Link>
              </div>

              {/* Animated Stats Strip */}
              <div className="row g-3">
                <div className="col-sm-4">
                  <AnimatedStatCard
                    icon="bi-calendar2-event-fill"
                    gradient="linear-gradient(135deg, #D946EF, #7C3AED)"
                    value={stats.totalEvents}
                    label="Total Events"
                    sublabel="Across 8 vibrant tracks"
                  />
                </div>
                <div className="col-sm-4">
                  <AnimatedStatCard
                    icon="bi-people-fill"
                    gradient="linear-gradient(135deg, #FF4D8D, #FF7A00)"
                    value={stats.activeStudents}
                    label="Active Students"
                    sublabel="Exploring campus life"
                  />
                </div>
                <div className="col-sm-4">
                  <AnimatedStatCard
                    icon="bi-ticket-detailed-fill"
                    gradient="linear-gradient(135deg, #2563EB, #D946EF)"
                    value={stats.totalRegistrations}
                    label="Registrations"
                    sublabel="Instant QR passes"
                  />
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="ee-hero-visual-wrap">
                <div className="ee-floating-chip ee-floating-chip-top glass-panel d-none d-sm-flex align-items-center gap-2">
                  <span
                    className="rounded-circle d-inline-flex align-items-center justify-content-center text-white"
                    style={{ width: 36, height: 36, background: 'var(--ee-gradient-coral-orange)' }}
                  >
                    <i className="bi bi-fire"></i>
                  </span>
                  <div>
                    <div className="fw-bold small text-dark">Cultural Night</div>
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                      542 students going
                    </div>
                  </div>
                </div>

                <img
                  src="/images/hero-illustration.jpg"
                  alt="Students celebrating campus events on EventEase"
                  className="ee-hero-visual-img"
                />

                <div className="ee-floating-chip ee-floating-chip-bottom glass-panel d-none d-sm-flex align-items-center gap-2">
                  <span
                    className="rounded-circle d-inline-flex align-items-center justify-content-center text-white"
                    style={{ width: 36, height: 36, background: 'var(--ee-gradient-blue-purple)' }}
                  >
                    <i className="bi bi-qr-code-scan"></i>
                  </span>
                  <div>
                    <div className="fw-bold small text-dark">1-Click Pass</div>
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                      Instant seat booking
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Upcoming Event Highlights Bar */}
          {upcomingHighlights.length > 0 && (
            <div className="mt-5 pt-3">
              <div className="glass-panel rounded-4 p-4">
                <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
                  <div className="d-flex align-items-center gap-2">
                    <span
                      className="badge rounded-pill px-3 py-2 text-white"
                      style={{ background: 'var(--ee-gradient-coral-orange)' }}
                    >
                      <i className="bi bi-lightning-charge-fill me-1"></i>Upcoming Highlights
                    </span>
                    <span className="text-muted small fw-medium">
                      Don’t miss what’s happening next on campus
                    </span>
                  </div>
                  <Link to="/events" className="fw-bold small text-decoration-none" style={{ color: 'var(--ee-purple)' }}>
                    View full calendar <i className="bi bi-arrow-right ms-1"></i>
                  </Link>
                </div>

                <div className="row g-3">
                  {upcomingHighlights.map((item) => {
                    const st = getCategoryStyle(item.category);
                    return (
                      <div className="col-md-4" key={item._id}>
                        <Link
                          to={`/events/${item._id}`}
                          className="d-flex align-items-center gap-3 p-3 rounded-4 bg-white text-decoration-none border shadow-sm h-100"
                          style={{ transition: 'transform 0.25s ease' }}
                        >
                          <img
                            src={item.image}
                            alt={item.title}
                            className="rounded-3 object-fit-cover flex-shrink-0"
                            style={{ width: 68, height: 68 }}
                          />
                          <div className="overflow-hidden">
                            <span
                              className="badge rounded-pill mb-1"
                              style={{ background: st.bg, color: st.color, fontSize: '0.7rem' }}
                            >
                              {item.category}
                            </span>
                            <h6 className="fw-bold text-dark mb-1 text-truncate">{item.title}</h6>
                            <div className="text-muted small">
                              <i className="bi bi-calendar3 me-1"></i>
                              {formatEventDate(item.date)}
                            </div>
                          </div>
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. FEATURED EVENTS */}
      {featuredEvents.length > 0 && (
        <section className="py-5 ee-section-lavender">
          <div className="container py-4 reveal-up" ref={featuredRef}>
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
              <div>
                <span
                  className="badge rounded-pill px-3 py-2 mb-2"
                  style={{ background: 'var(--ee-lavender)', color: 'var(--ee-purple)' }}
                >
                  <i className="bi bi-award-fill me-1"></i>Campus Spotlight
                </span>
                <h2 className="fw-bold display-6 mb-1">Featured Experiences</h2>
                <p className="text-muted mb-0">
                  Most anticipated flagship festivals curated by student clubs and organizers.
                </p>
              </div>
              <Link to="/events" className="btn btn-ee-secondary btn-sm px-4 py-2">
                See All Featured <i className="bi bi-arrow-right ms-1"></i>
              </Link>
            </div>

            <div className="row g-4">
              {featuredEvents.map((ev) => (
                <div className="col-lg-4 col-md-6" key={ev._id}>
                  <EventCard
                    event={ev}
                    onRegisterClick={setModalEvent}
                    isRegistered={myEventIds.has(ev._id)}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. EXPLORE EVENTS SECTION */}
      <section id="explore-events" className="py-5">
        <div className="container py-4 reveal-up" ref={exploreRef}>
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 680 }}>
            <span
              className="badge rounded-pill px-3 py-2 mb-3 text-white"
              style={{ background: 'var(--ee-gradient-blue-purple)' }}
            >
              <i className="bi bi-grid-fill me-1"></i>Explore Events
            </span>
            <h2 className="display-5 fw-bold mb-3">Find Your Next Big Experience</h2>
            <p className="text-muted fs-5 mb-0">
              From technology to creativity, discover something exciting happening around you.
            </p>
          </div>

          {/* Search & Category Filter */}
          <div className="glass-panel rounded-4 p-3 p-md-4 mb-5">
            <div className="row g-3 align-items-center mb-3">
              <div className="col-lg-5">
                <div className="input-group">
                  <span className="input-group-text bg-white border-end-0 rounded-start-pill ps-3">
                    <i className="bi bi-search text-muted"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control border-start-0 rounded-end-pill py-2 shadow-none"
                    placeholder="Search TechFest, Auditorium, MCA Lab, Apple Lab..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <div className="col-lg-7 d-flex flex-wrap gap-2 justify-content-lg-end">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`ee-filter-pill ${selectedCategory === cat ? 'active' : ''}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status"></div>
              <p className="text-muted mt-3">Loading vibrant campus events...</p>
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="text-center py-5 glass-panel rounded-4">
              <i className="bi bi-calendar-x display-4 text-muted"></i>
              <h5 className="fw-bold mt-3">No matching events found</h5>
              <p className="text-muted mb-3">Try clearing your search or choosing another category.</p>
              <button
                type="button"
                className="btn btn-ee-primary btn-sm"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="row g-4">
              {filteredEvents.map((event) => (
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
      </section>

      {/* 4. ABOUT US SECTION */}
      <section id="about-us" className="py-5 ee-section-gradient">
        <div className="container py-5 reveal-up" ref={aboutRef}>
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <div className="position-relative">
                <div
                  className="rounded-4 overflow-hidden shadow-lg p-2 bg-white"
                  style={{ borderRadius: '28px' }}
                >
                  <img
                    src="/images/about-campus.jpg"
                    alt="Students collaborating on campus"
                    className="img-fluid rounded-4 w-100"
                    style={{ objectFit: 'cover', maxHeight: 430 }}
                  />
                </div>
                <div
                  className="glass-panel rounded-4 p-3 position-absolute d-none d-md-flex align-items-center gap-3"
                  style={{ bottom: -22, right: 20, maxWidth: 290 }}
                >
                  <div
                    className="ee-icon-box flex-shrink-0"
                    style={{ background: 'var(--ee-gradient-cta)' }}
                  >
                    <i className="bi bi-heart-fill"></i>
                  </div>
                  <div>
                    <div className="fw-bold text-dark">35+ Student Clubs</div>
                    <div className="small text-muted">Collaborating every semester</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <span
                className="badge rounded-pill px-3 py-2 mb-3"
                style={{ background: '#FFE4EE', color: '#E11D48' }}
              >
                <i className="bi bi-sparkles me-1"></i>About EventEase
              </span>
              <h2 className="display-5 fw-bold mb-4">Making Every Campus Moment Count</h2>
              <p className="fs-5 text-muted mb-4" style={{ lineHeight: 1.75 }}>
                EventEase is designed to bring students and campus events together on one
                platform. Our mission is to make discovering, organizing and participating in
                college events simple, exciting and accessible for everyone.
              </p>

              <div className="row g-3 mt-2">
                <div className="col-sm-6">
                  <div className="p-3 rounded-4 bg-white shadow-sm h-100 border border-light">
                    <i className="bi bi-lightning-fill fs-4" style={{ color: 'var(--ee-purple)' }}></i>
                    <h6 className="fw-bold mt-2 mb-1">Instant Discovery</h6>
                    <p className="small text-muted mb-0">
                      Filter across tech, arts, sports, and cultural fests in seconds.
                    </p>
                  </div>
                </div>
                <div className="col-sm-6">
                  <div className="p-3 rounded-4 bg-white shadow-sm h-100 border border-light">
                    <i className="bi bi-shield-check fs-4" style={{ color: 'var(--ee-pink)' }}></i>
                    <h6 className="fw-bold mt-2 mb-1">Seamless Passes</h6>
                    <p className="small text-muted mb-0">
                      Track your seat status, digital ticket codes, and event history anytime.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. CONTACT SECTION */}
      <section id="contact-us" className="py-5">
        <div className="container py-5 reveal-up" ref={contactRef}>
          <div className="row g-5 align-items-stretch">
            <div className="col-lg-5">
              <div
                className="h-100 rounded-4 p-4 p-md-5 text-white d-flex flex-column justify-content-between"
                style={{ background: 'linear-gradient(145deg, #D946EF 0%, #7C3AED 55%, #2563EB 100%)' }}
              >
                <div>
                  <span className="badge bg-white bg-opacity-25 rounded-pill px-3 py-2 mb-3">
                    <i className="bi bi-chat-heart-fill me-1"></i>Get in Touch
                  </span>
                  <h2 className="display-6 fw-bold mb-3">
                    Let&apos;s Connect &amp; Create Something Amazing!
                  </h2>
                  <p className="text-white-50 mb-4" style={{ lineHeight: 1.7 }}>
                    Planning a student club showcase, sponsorship, or campus festival? Drop us a
                    note and our student experience team will jump right in.
                  </p>
                </div>

                <div className="d-flex flex-column gap-3">
                  <div className="d-flex align-items-center gap-3 p-3 rounded-4 glass-dark">
                    <i className="bi bi-envelope-paper-fill fs-4 text-warning"></i>
                    <div>
                      <div className="small text-white-50">Email Us</div>
                      <div className="fw-semibold">hello@eventease.edu</div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-3 p-3 rounded-4 glass-dark">
                    <i className="bi bi-geo-alt-fill fs-4 text-info"></i>
                    <div>
                      <div className="small text-white-50">Campus HQ</div>
                      <div className="fw-semibold">Academic Block E, Room E-101</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="glass-panel rounded-4 p-4 p-md-5 h-100">
                <h4 className="fw-bold mb-1">Send Us a Message</h4>
                <p className="text-muted small mb-4">
                  We usually respond within one campus business day.
                </p>

                <form onSubmit={handleContactSubmit} noValidate>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold small">Full Name</label>
                      <input
                        type="text"
                        className={`form-control ee-input ${contactErrors.fullName ? 'is-invalid' : ''}`}
                        placeholder="Alex Rivera"
                        value={contactForm.fullName}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, fullName: e.target.value })
                        }
                      />
                      {contactErrors.fullName && (
                        <div className="invalid-feedback">{contactErrors.fullName}</div>
                      )}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small">Email Address</label>
                      <input
                        type="email"
                        className={`form-control ee-input ${contactErrors.email ? 'is-invalid' : ''}`}
                        placeholder="alex@university.edu"
                        value={contactForm.email}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, email: e.target.value })
                        }
                      />
                      {contactErrors.email && (
                        <div className="invalid-feedback">{contactErrors.email}</div>
                      )}
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold small">Subject</label>
                      <input
                        type="text"
                        className={`form-control ee-input ${contactErrors.subject ? 'is-invalid' : ''}`}
                        placeholder="Club collaboration, event inquiry, or feedback"
                        value={contactForm.subject}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, subject: e.target.value })
                        }
                      />
                      {contactErrors.subject && (
                        <div className="invalid-feedback">{contactErrors.subject}</div>
                      )}
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold small">Message</label>
                      <textarea
                        rows="4"
                        className={`form-control ee-input ${contactErrors.message ? 'is-invalid' : ''}`}
                        placeholder="Tell us about your idea or question..."
                        value={contactForm.message}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, message: e.target.value })
                        }
                      ></textarea>
                      {contactErrors.message && (
                        <div className="invalid-feedback">{contactErrors.message}</div>
                      )}
                    </div>

                    <div className="col-12 mt-4">
                      <button
                        type="submit"
                        disabled={contactSubmitting}
                        className="btn btn-ee-primary px-5 py-3"
                      >
                        {contactSubmitting ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Sending...
                          </>
                        ) : (
                          <>
                            <i className="bi bi-send-fill me-2"></i>Send Message
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      <RegistrationModal
        event={modalEvent}
        show={Boolean(modalEvent)}
        onClose={() => setModalEvent(null)}
        onSuccess={handleRegistrationSuccess}
      />
    </div>
  );
}
