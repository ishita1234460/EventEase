import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import EventCard from '../components/EventCard';
import RegistrationModal from '../components/RegistrationModal';
import DigitalPassModal from '../components/DigitalPassModal';
import MiniCalendarWidget from '../components/MiniCalendarWidget';
import { formatEventDate, getCategoryStyle } from '../utils/formatters';

const STATUS_BADGE = {
  Confirmed: 'bg-success-subtle text-success border border-success-subtle',
  Pending: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle',
  Waitlisted: 'bg-info-subtle text-info-emphasis border border-info-subtle',
  Attended: 'bg-primary-subtle text-primary border border-primary-subtle',
  Cancelled: 'bg-danger-subtle text-danger border border-danger-subtle',
};

export default function StudentDashboardPage({ onToast }) {
  const { user, updateProfile } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [allEvents, setAllEvents] = useState([]);
  const [activeTab, setActiveTab] = useState('registered');
  const [loading, setLoading] = useState(true);
  const [modalEvent, setModalEvent] = useState(null);
  const [passRegistration, setPassRegistration] = useState(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    department: user?.department || '',
    year: user?.year || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
  });

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [regRes, evRes] = await Promise.all([
        api.get('/registrations/my'),
        api.get('/events'),
      ]);
      setRegistrations(regRes.data.registrations || []);
      setAllEvents(evRes.data.events || []);
    } catch {
      onToast?.('Failed to load dashboard data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        department: user.department || '',
        year: user.year || '',
        phone: user.phone || '',
        bio: user.bio || '',
      });
    }
  }, [user]);

  const activeRegistrations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return registrations.filter(
      (r) =>
        r.event &&
        r.status !== 'Cancelled' &&
        r.status !== 'Attended' &&
        r.event.status !== 'completed' &&
        (!q || r.event.title.toLowerCase().includes(q) || r.ticketCode.toLowerCase().includes(q))
    );
  }, [registrations, searchQuery]);

  const confirmedCount = useMemo(
    () => activeRegistrations.filter((r) => r.status === 'Confirmed').length,
    [activeRegistrations]
  );

  const pendingCount = useMemo(
    () => activeRegistrations.filter((r) => r.status === 'Pending' || r.status === 'Waitlisted').length,
    [activeRegistrations]
  );

  const historyRegistrations = useMemo(
    () =>
      registrations.filter(
        (r) =>
          !r.event ||
          r.status === 'Attended' ||
          r.status === 'Cancelled' ||
          r.event?.status === 'completed'
      ),
    [registrations]
  );

  const registeredEventIds = useMemo(
    () =>
      new Set(
        registrations
          .filter((r) => r.status !== 'Cancelled' && r.event)
          .map((r) => r.event._id)
      ),
    [registrations]
  );

  const upcomingDiscoverable = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allEvents.filter(
      (ev) =>
        ev.status === 'upcoming' &&
        !registeredEventIds.has(ev._id) &&
        (!q || ev.title.toLowerCase().includes(q) || ev.category.toLowerCase().includes(q))
    );
  }, [allEvents, registeredEventIds, searchQuery]);

  const handleCancelRegistration = async (regId) => {
    try {
      const { data } = await api.put(`/registrations/${regId}/cancel`);
      onToast?.(data.message, 'success');
      loadDashboard();
    } catch (err) {
      onToast?.(err.response?.data?.message || 'Could not cancel registration.', 'error');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(profileForm);
      onToast?.('Profile updated successfully!', 'success');
      setEditingProfile(false);
    } catch (err) {
      onToast?.(err.response?.data?.message || 'Profile update failed.', 'error');
    }
  };

  const nextPass = activeRegistrations[0];

  return (
    <div className="vx-shell">
      <div className="container-fluid px-lg-4">
        <div className="row g-4">
          {/* Royal Blue Left Sidebar */}
          <div className="col-lg-3 col-xl-3 col-xxl-2">
            <div
              className="db-sidebar p-3 d-flex flex-column justify-content-between"
              style={{ minHeight: 'calc(100vh - 110px)' }}
            >
              <div>
                <div className="d-flex align-items-center gap-2 px-2 py-2 mb-3 border-bottom border-white border-opacity-15">
                  <div
                    className="rounded-3 bg-white text-primary d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                    style={{ width: 38, height: 38 }}
                  >
                    {user?.name?.charAt(0)?.toUpperCase() || 'E'}
                  </div>
                  <div className="overflow-hidden">
                    <div className="fw-bold small text-white text-truncate">{user?.name}</div>
                    <div className="text-white-50" style={{ fontSize: '0.72rem' }}>
                      {user?.studentId || 'EE-2026-1042'}
                    </div>
                  </div>
                </div>

                <div className="d-flex flex-column gap-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('registered')}
                    className={`db-sidebar-item ${activeTab === 'registered' ? 'active' : ''}`}
                  >
                    <i className="bi bi-ticket-perforated-fill"></i>
                    <span>My Passes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('upcoming')}
                    className={`db-sidebar-item ${activeTab === 'upcoming' ? 'active' : ''}`}
                  >
                    <i className="bi bi-compass-fill"></i>
                    <span>Upcoming</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('calendar')}
                    className={`db-sidebar-item ${activeTab === 'calendar' ? 'active' : ''}`}
                  >
                    <i className="bi bi-calendar3"></i>
                    <span>Calendar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('history')}
                    className={`db-sidebar-item ${activeTab === 'history' ? 'active' : ''}`}
                  >
                    <i className="bi bi-clock-history"></i>
                    <span>Event History</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('profile')}
                    className={`db-sidebar-item ${activeTab === 'profile' ? 'active' : ''}`}
                  >
                    <i className="bi bi-person-circle"></i>
                    <span>My Profile</span>
                  </button>
                </div>
              </div>

              <div className="pt-3 mt-4 border-top border-white border-opacity-15">
                <Link
                  to="/events"
                  className="btn btn-light btn-sm w-100 rounded-pill fw-bold text-primary text-nowrap"
                >
                  <i className="bi bi-stars me-1"></i>Explore Events
                </Link>
              </div>
            </div>
          </div>

          {/* Center + Right Workspace */}
          <div className="col-lg-9 col-xl-9 col-xxl-10">
            {/* Top Search Bar */}
            <div className="vx-topbar d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
              <div>
                <h4 className="fw-bold mb-0">Student Hub</h4>
                <div className="small text-muted">
                  Your digital passes, upcoming events &amp; campus calendar
                </div>
              </div>

              <div className="d-flex flex-wrap align-items-center gap-2">
                <div className="input-group input-group-sm" style={{ width: 255 }}>
                  <span className="input-group-text bg-light border-end-0 rounded-start-pill ps-3">
                    <i className="bi bi-search text-muted"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control bg-light border-start-0 rounded-end-pill shadow-none"
                    placeholder="Filter events or code..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Link to="/events" className="btn btn-primary btn-sm rounded-pill px-3 py-2 text-nowrap fw-semibold">
                  <i className="bi bi-plus-lg me-1"></i>Browse Events
                </Link>
              </div>
            </div>

            {/* Hero Welcome Banner with 4 Glass Tiles */}
            <div className="db-hero-banner mb-4">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">
                <div>
                  <h3 className="fw-bold mb-1">Welcome Back, Explorer!</h3>
                  <p className="mb-0 text-white-50 small">
                    {user?.department} • {user?.year} • Student ID {user?.studentId || 'EE-2026-1042'}
                  </p>
                </div>
                {nextPass && (
                  <button
                    type="button"
                    onClick={() => setPassRegistration(nextPass)}
                    className="btn btn-sm btn-light text-primary fw-bold rounded-pill px-3"
                  >
                    <i className="bi bi-qr-code-scan me-1"></i>Open Next Pass
                  </button>
                )}
              </div>

              <div className="row g-3">
                <div className="col-6 col-lg-3">
                  <div className="db-glass-tile h-100">
                    <div className="small text-white-50">Active Passes</div>
                    <div className="fs-3 fw-bold my-1">{activeRegistrations.length}</div>
                    <div className="text-white-50" style={{ fontSize: '0.72rem' }}>
                      Upcoming bookings
                    </div>
                  </div>
                </div>
                <div className="col-6 col-lg-3">
                  <div className="db-glass-tile h-100">
                    <div className="small text-white-50">Confirmed</div>
                    <div className="fs-3 fw-bold my-1">{confirmedCount}</div>
                    <div className="text-white-50" style={{ fontSize: '0.72rem' }}>
                      Ready for entry
                    </div>
                  </div>
                </div>
                <div className="col-6 col-lg-3">
                  <div className="db-glass-tile h-100">
                    <div className="small text-white-50">Pending</div>
                    <div className="fs-3 fw-bold my-1">{pendingCount}</div>
                    <div className="text-white-50" style={{ fontSize: '0.72rem' }}>
                      Awaiting confirmation
                    </div>
                  </div>
                </div>
                <div className="col-6 col-lg-3">
                  <div className="db-glass-tile h-100">
                    <div className="small text-white-50">Event History</div>
                    <div className="fs-3 fw-bold my-1">{historyRegistrations.length}</div>
                    <div className="text-white-50" style={{ fontSize: '0.72rem' }}>
                      Past participation
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="row g-4">
              {/* Center Main Content */}
              <div className="col-xl-7">
                <div className="d-flex flex-wrap gap-2 mb-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab('registered')}
                    className={`ee-filter-pill ${activeTab === 'registered' ? 'active' : ''}`}
                  >
                    My Registered Events ({activeRegistrations.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('upcoming')}
                    className={`ee-filter-pill ${activeTab === 'upcoming' ? 'active' : ''}`}
                  >
                    Upcoming Events ({upcomingDiscoverable.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('history')}
                    className={`ee-filter-pill ${activeTab === 'history' ? 'active' : ''}`}
                  >
                    Event History ({historyRegistrations.length})
                  </button>
                </div>

                {loading ? (
                  <div className="text-center py-5">
                    <div className="spinner-border text-primary"></div>
                  </div>
                ) : activeTab === 'registered' ? (
                  activeRegistrations.length === 0 ? (
                    <div className="vx-card rounded-4 p-5 text-center">
                      <i className="bi bi-ticket-detailed display-3 text-muted"></i>
                      <h5 className="fw-bold mt-3">No active event passes yet</h5>
                      <p className="text-muted mb-4">
                        Explore upcoming campus events and claim your first spot!
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('upcoming')}
                        className="btn btn-ee-primary"
                      >
                        Browse Upcoming Events
                      </button>
                    </div>
                  ) : (
                    <div className="d-flex flex-column gap-3">
                      {activeRegistrations.map((reg) => {
                        const ev = reg.event;
                        const cat = getCategoryStyle(ev.category);
                        return (
                          <div key={reg._id} className="vx-card vx-card-hover rounded-4 p-3 p-md-4">
                            <div className="row g-3 align-items-center">
                              <div className="col-sm-4">
                                <img
                                  src={ev.image}
                                  alt={ev.title}
                                  className="rounded-4 w-100 object-fit-cover d-block"
                                  style={{ height: 120 }}
                                />
                              </div>
                              <div className="col-sm-8">
                                <div className="d-flex flex-wrap gap-2 mb-2">
                                  <span
                                    className="badge rounded-pill text-white"
                                    style={{ background: cat.gradient }}
                                  >
                                    {ev.category}
                                  </span>
                                  <span
                                    className={`badge rounded-pill ${
                                      STATUS_BADGE[reg.status] || ''
                                    }`}
                                  >
                                    {reg.status}
                                  </span>
                                  <span className="badge bg-dark font-monospace ms-auto">
                                    {reg.ticketCode}
                                  </span>
                                </div>
                                <h5 className="fw-bold mb-1" style={{ fontSize: '1.05rem' }}>
                                  {ev.title}
                                </h5>
                                <div className="small text-muted mb-3">
                                  <i className="bi bi-calendar3 me-1"></i>
                                  {formatEventDate(ev.date)} • <i className="bi bi-geo-alt me-1"></i>
                                  {ev.venue}
                                </div>
                                <div className="d-flex flex-wrap gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setPassRegistration(reg)}
                                    className="btn btn-ee-primary btn-sm px-3 py-1 text-nowrap"
                                  >
                                    <i className="bi bi-qr-code me-1"></i>View Pass
                                  </button>
                                  <Link
                                    to={`/events/${ev._id}`}
                                    className="btn btn-ee-secondary btn-sm px-3 py-1 text-nowrap"
                                  >
                                    View Details
                                  </Link>
                                  <button
                                    type="button"
                                    onClick={() => handleCancelRegistration(reg._id)}
                                    className="btn btn-outline-danger btn-sm rounded-pill px-3 py-1 fw-semibold text-nowrap"
                                  >
                                    Cancel Spot
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )
                ) : activeTab === 'upcoming' ? (
                  <div className="row g-4">
                    {upcomingDiscoverable.map((ev) => (
                      <div className="col-md-6" key={ev._id}>
                        <EventCard
                          event={ev}
                          onRegisterClick={setModalEvent}
                          isRegistered={false}
                        />
                      </div>
                    ))}
                  </div>
                ) : activeTab === 'calendar' ? (
                  <div className="vx-card rounded-4 p-4">
                    <h5 className="fw-bold mb-3">All Campus Events Schedule</h5>
                    <div className="d-flex flex-column gap-3">
                      {allEvents.map((ev) => (
                        <div
                          key={ev._id}
                          className="d-flex align-items-center justify-content-between gap-3 p-3 rounded-4 border bg-white"
                        >
                          <div className="d-flex align-items-center gap-3 overflow-hidden">
                            <img
                              src={ev.image}
                              alt={ev.title}
                              className="rounded-3 object-fit-cover flex-shrink-0"
                              style={{ width: 60, height: 48 }}
                            />
                            <div className="overflow-hidden">
                              <div className="fw-bold small text-truncate">{ev.title}</div>
                              <div className="small text-muted">
                                {formatEventDate(ev.date)} • {ev.venue}
                              </div>
                            </div>
                          </div>
                          {registeredEventIds.has(ev._id) ? (
                            <span className="badge bg-success-subtle text-success rounded-pill px-3 py-2 flex-shrink-0">
                              Registered
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setModalEvent(ev)}
                              className="btn btn-primary btn-sm rounded-pill px-3 flex-shrink-0"
                            >
                              Register
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : activeTab === 'history' ? (
                  historyRegistrations.length === 0 ? (
                    <div className="vx-card rounded-4 p-5 text-center">
                      <i className="bi bi-hourglass display-4 text-muted"></i>
                      <h5 className="fw-bold mt-3">No past event history yet</h5>
                      <p className="text-muted mb-0">
                        Attended and past events will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="d-flex flex-column gap-3">
                      {historyRegistrations.map((reg) => (
                        <div
                          key={reg._id}
                          className="vx-card rounded-4 p-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3"
                        >
                          <div className="d-flex align-items-center gap-3">
                            {reg.event?.image && (
                              <img
                                src={reg.event.image}
                                alt={reg.event.title}
                                className="rounded-3 object-fit-cover"
                                style={{ width: 64, height: 64 }}
                              />
                            )}
                            <div>
                              <h6 className="fw-bold mb-1">
                                {reg.event?.title || 'Campus Event'}
                              </h6>
                              <div className="small text-muted">
                                {formatEventDate(reg.event?.date)} • Ticket: {reg.ticketCode}
                              </div>
                            </div>
                          </div>
                          <span
                            className={`badge rounded-pill px-3 py-2 ${
                              STATUS_BADGE[reg.status] || ''
                            }`}
                          >
                            {reg.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )
                ) : (
                  <div className="vx-card rounded-4 p-4">
                    <h5 className="fw-bold mb-3">Student Profile Settings</h5>
                    <form onSubmit={handleProfileSave}>
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label small fw-semibold">Full Name</label>
                          <input
                            type="text"
                            className="form-control ee-input"
                            value={profileForm.name}
                            onChange={(e) =>
                              setProfileForm({ ...profileForm, name: e.target.value })
                            }
                            required
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label small fw-semibold">Department</label>
                          <input
                            type="text"
                            className="form-control ee-input"
                            value={profileForm.department}
                            onChange={(e) =>
                              setProfileForm({ ...profileForm, department: e.target.value })
                            }
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label small fw-semibold">Year</label>
                          <input
                            type="text"
                            className="form-control ee-input"
                            value={profileForm.year}
                            onChange={(e) =>
                              setProfileForm({ ...profileForm, year: e.target.value })
                            }
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label small fw-semibold">Phone</label>
                          <input
                            type="text"
                            className="form-control ee-input"
                            value={profileForm.phone}
                            onChange={(e) =>
                              setProfileForm({ ...profileForm, phone: e.target.value })
                            }
                          />
                        </div>
                        <div className="col-12">
                          <label className="form-label small fw-semibold">Bio</label>
                          <textarea
                            rows="3"
                            className="form-control ee-input"
                            value={profileForm.bio}
                            onChange={(e) =>
                              setProfileForm({ ...profileForm, bio: e.target.value })
                            }
                          ></textarea>
                        </div>
                        <div className="col-12">
                          <button type="submit" className="btn btn-ee-primary px-4">
                            Save Changes
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>
                )}
              </div>

              {/* Right Rail: Interactive Event Calendar + Quick Actions + Profile */}
              <div className="col-xl-5 d-flex flex-column gap-4">
                <MiniCalendarWidget
                  events={allEvents}
                  title="Campus Event Calendar"
                  onRegisterEvent={(ev) => {
                    if (registeredEventIds.has(ev._id)) {
                      onToast?.('You are already registered for this event!', 'success');
                    } else {
                      setModalEvent(ev);
                    }
                  }}
                />

                {/* Student Profile Summary Card */}
                <div className="vx-card rounded-4 p-4">
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <h6 className="fw-bold mb-0">Student Profile</h6>
                    {!editingProfile && (
                      <button
                        type="button"
                        onClick={() => setEditingProfile(true)}
                        className="btn btn-link btn-sm p-0 text-decoration-none fw-bold"
                      >
                        Edit
                      </button>
                    )}
                  </div>

                  {!editingProfile ? (
                    <>
                      <p className="small text-muted mb-3">{user?.bio}</p>
                      <div className="d-flex flex-column gap-2 small">
                        <div className="p-2 rounded-3 bg-light d-flex justify-content-between">
                          <span className="text-muted">Department</span>
                          <span className="fw-semibold text-dark text-end">
                            {user?.department}
                          </span>
                        </div>
                        <div className="p-2 rounded-3 bg-light d-flex justify-content-between">
                          <span className="text-muted">Year</span>
                          <span className="fw-semibold text-dark">{user?.year}</span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <form onSubmit={handleProfileSave}>
                      <input
                        type="text"
                        className="form-control form-control-sm ee-input mb-2"
                        value={profileForm.name}
                        onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                        required
                      />
                      <input
                        type="text"
                        className="form-control form-control-sm ee-input mb-2"
                        value={profileForm.department}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, department: e.target.value })
                        }
                      />
                      <div className="d-flex gap-2">
                        <button type="submit" className="btn btn-ee-primary btn-sm flex-grow-1">
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingProfile(false)}
                          className="btn btn-light btn-sm rounded-pill px-3"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <RegistrationModal
        event={modalEvent}
        show={Boolean(modalEvent)}
        onClose={() => setModalEvent(null)}
        onSuccess={(data) => {
          onToast?.(data.message, 'success');
          loadDashboard();
        }}
      />

      <DigitalPassModal
        registration={passRegistration}
        show={Boolean(passRegistration)}
        onClose={() => setPassRegistration(null)}
      />
    </div>
  );
}
