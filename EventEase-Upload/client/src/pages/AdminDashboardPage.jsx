import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import MiniCalendarWidget from '../components/MiniCalendarWidget';
import { formatEventDate, getCategoryStyle } from '../utils/formatters';

const DONUT_COLORS = ['#2563EB', '#7C3AED', '#10B981', '#FF7A00', '#EF4444'];

const PRESET_IMAGES = [
  { label: 'TechFest Expo', value: '/images/techfest.jpg' },
  { label: 'Hackathon Sprint', value: '/images/hackathon.jpg' },
  { label: 'Cultural Night', value: '/images/cultural-night.jpg' },
  { label: 'Sports Stadium', value: '/images/sports-championship.jpg' },
  { label: 'Photography Walk', value: '/images/photography-contest.jpg' },
  { label: 'Startup Summit', value: '/images/startup-summit.svg' },
  { label: 'Dance Stage', value: '/images/dance-competition.jpg' },
  { label: 'Art Exhibition', value: '/images/art-exhibition.jpg' },
];

const EMPTY_EVENT = {
  title: '',
  tagline: '',
  category: 'Technology',
  shortDescription: '',
  description: '',
  date: '2026-12-20',
  time: '10:00 AM – 4:00 PM',
  venue: '',
  image: '/images/techfest.jpg',
  organizerName: '',
  organizerClub: '',
  organizerEmail: '',
  capacity: 200,
  isFeatured: true,
};

const STATUS_BADGE = {
  Confirmed: 'bg-success-subtle text-success',
  Pending: 'bg-warning-subtle text-warning-emphasis',
  Waitlisted: 'bg-info-subtle text-info-emphasis',
  Attended: 'bg-primary-subtle text-primary',
  Cancelled: 'bg-danger-subtle text-danger',
};

export default function AdminDashboardPage({ onToast }) {
  const { user } = useAuth();
  const [section, setSection] = useState('overview');
  const [analytics, setAnalytics] = useState(null);
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [chartMode, setChartMode] = useState('bars');

  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);
  const [eventForm, setEventForm] = useState(EMPTY_EVENT);
  const [savingEvent, setSavingEvent] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [regFilter, setRegFilter] = useState('All');
  const [openStatusMenuId, setOpenStatusMenuId] = useState(null);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [anRes, evRes, regRes, msgRes] = await Promise.all([
        api.get('/registrations/admin/analytics'),
        api.get('/events'),
        api.get('/registrations/admin/all'),
        api.get('/contact'),
      ]);
      setAnalytics(anRes.data);
      setEvents(evRes.data.events || []);
      setRegistrations(regRes.data.registrations || []);
      setMessages(msgRes.data.messages || []);
    } catch (err) {
      onToast?.(err.response?.data?.message || 'Failed to load admin analytics.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const openCreateModal = (presetDate) => {
    setEditingEventId(null);
    setEventForm({
      ...EMPTY_EVENT,
      date: typeof presetDate === 'string' ? presetDate : EMPTY_EVENT.date,
    });
    setShowEventModal(true);
  };

  const openEditModal = (ev) => {
    setEditingEventId(ev._id);
    setEventForm({
      title: ev.title || '',
      tagline: ev.tagline || '',
      category: ev.category || 'Technology',
      shortDescription: ev.shortDescription || '',
      description: ev.description || '',
      date: ev.date ? new Date(ev.date).toISOString().split('T')[0] : '2026-12-20',
      time: ev.time || '',
      venue: ev.venue || '',
      image: ev.image || '/images/techfest.jpg',
      organizerName: ev.organizerName || '',
      organizerClub: ev.organizerClub || '',
      organizerEmail: ev.organizerEmail || '',
      capacity: ev.capacity || 200,
      isFeatured: Boolean(ev.isFeatured),
    });
    setShowEventModal(true);
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    setSavingEvent(true);
    try {
      const payload = {
        ...eventForm,
        capacity: Number(eventForm.capacity) || 100,
      };
      if (editingEventId) {
        const { data } = await api.put(`/events/${editingEventId}`, payload);
        onToast?.(data.message, 'success');
      } else {
        const { data } = await api.post('/events', payload);
        onToast?.(data.message, 'success');
      }
      setShowEventModal(false);
      loadAdminData();
    } catch (err) {
      onToast?.(err.response?.data?.message || 'Failed to save event.', 'error');
    } finally {
      setSavingEvent(false);
    }
  };

  const handleDeleteEvent = async () => {
    if (!deleteTarget) return;
    try {
      const { data } = await api.delete(`/events/${deleteTarget._id}`);
      onToast?.(data.message, 'success');
      setDeleteTarget(null);
      loadAdminData();
    } catch (err) {
      onToast?.(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  const handleRegistrationStatusChange = async (regId, newStatus) => {
    try {
      const { data } = await api.put(`/registrations/admin/${regId}/status`, {
        status: newStatus,
      });
      onToast?.(data.message, 'success');
      loadAdminData();
    } catch (err) {
      onToast?.(err.response?.data?.message || 'Status update failed.', 'error');
    }
  };

  const handleMessageStatusChange = async (msgId, newStatus) => {
    try {
      const { data } = await api.put(`/contact/${msgId}/status`, { status: newStatus });
      onToast?.(data.message, 'success');
      loadAdminData();
    } catch (err) {
      onToast?.(err.response?.data?.message || 'Failed to update message status.', 'error');
    }
  };

  const handleExportCsv = () => {
    const headers = ['Title', 'Category', 'Date', 'Venue', 'Registered', 'Capacity'];
    const rows = events.map((ev) => [
      `"${(ev.title || '').replace(/"/g, '""')}"`,
      ev.category,
      formatEventDate(ev.date),
      `"${(ev.venue || '').replace(/"/g, '""')}"`,
      ev.registeredCount || 0,
      ev.capacity || 0,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'eventease-report.csv';
    a.click();
    URL.revokeObjectURL(url);
    onToast?.('EventEase summary CSV exported!', 'success');
  };

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return events;
    return events.filter(
      (ev) =>
        ev.title.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q)
    );
  }, [events, searchQuery]);

  const filteredRegistrations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return registrations.filter((r) => {
      const statusOk = regFilter === 'All' || r.status === regFilter;
      const qOk =
        !q ||
        r.fullName?.toLowerCase().includes(q) ||
        r.ticketCode?.toLowerCase().includes(q) ||
        r.event?.title?.toLowerCase().includes(q);
      return statusOk && qOk;
    });
  }, [registrations, regFilter, searchQuery]);

  const summary = analytics?.summary || {
    totalEvents: events.length,
    totalStudents: 0,
    totalRegistrations: registrations.length,
    totalSeatBookings: 0,
  };

  const pendingRegsCount = useMemo(
    () => registrations.filter((r) => r.status === 'Pending' || r.status === 'Waitlisted').length,
    [registrations]
  );

  const confirmedRegsCount = useMemo(
    () => registrations.filter((r) => r.status === 'Confirmed' || r.status === 'Attended').length,
    [registrations]
  );

  const totalCapacity = useMemo(
    () => events.reduce((acc, ev) => acc + (ev.capacity || 0), 0),
    [events]
  );

  const fillRatePct = totalCapacity
    ? Math.min(Math.round((summary.totalSeatBookings / totalCapacity) * 100), 100)
    : 0;

  const nearCapacityCount = useMemo(
    () =>
      events.filter(
        (ev) => ev.capacity > 0 && (ev.registeredCount || 0) / ev.capacity >= 0.8
      ).length,
    [events]
  );

  const topLeaderboardEvents = useMemo(
    () => [...events].sort((a, b) => (b.registeredCount || 0) - (a.registeredCount || 0)).slice(0, 4),
    [events]
  );

  const statusDonutData = useMemo(
    () => (analytics?.statusBreakdown || []).filter((s) => s.value > 0),
    [analytics]
  );

  const unreadMessages = messages.filter((m) => m.status === 'New').length;

  const sectionLabel = {
    overview: 'Dashboard',
    events: 'Manage Events',
    registrations: 'Bookings & Passes',
    calendar: 'Event Calendar',
    messages: 'Inbox Messages',
  }[section];

  return (
    <div className="vx-shell">
      <div className="container-fluid px-lg-4">
        <div className="row g-4">
          {/* Royal Blue Left Sidebar */}
          <div className="col-lg-3 col-xl-3 col-xxl-2">
            <div className="db-sidebar p-3 d-flex flex-column justify-content-between" style={{ minHeight: 'calc(100vh - 110px)' }}>
              <div>
                <div className="d-flex align-items-center gap-2 px-2 py-2 mb-3 border-bottom border-white border-opacity-15">
                  <span
                    className="rounded-3 bg-white text-primary d-inline-flex align-items-center justify-content-center fw-bold"
                    style={{ width: 36, height: 36 }}
                  >
                    <i className="bi bi-stars fs-5"></i>
                  </span>
                  <div>
                    <div className="fw-bold font-display text-white lh-1">EventEase</div>
                    <div className="text-white-50" style={{ fontSize: '0.72rem' }}>
                      Admin Console
                    </div>
                  </div>
                </div>

                <div className="d-flex flex-column gap-1">
                  <button
                    type="button"
                    onClick={() => setSection('overview')}
                    className={`db-sidebar-item ${section === 'overview' ? 'active' : ''}`}
                  >
                    <i className="bi bi-grid-1x2-fill"></i>
                    <span>Dashboard</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSection('events')}
                    className={`db-sidebar-item ${section === 'events' ? 'active' : ''}`}
                  >
                    <i className="bi bi-calendar2-event-fill"></i>
                    <span>Events</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSection('registrations')}
                    className={`db-sidebar-item ${section === 'registrations' ? 'active' : ''}`}
                  >
                    <i className="bi bi-ticket-perforated-fill"></i>
                    <span>Bookings</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSection('calendar')}
                    className={`db-sidebar-item ${section === 'calendar' ? 'active' : ''}`}
                  >
                    <i className="bi bi-calendar3"></i>
                    <span>Calendar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSection('messages')}
                    className={`db-sidebar-item justify-content-between ${
                      section === 'messages' ? 'active' : ''
                    }`}
                  >
                    <span className="d-inline-flex align-items-center gap-2">
                      <i className="bi bi-chat-square-dots-fill"></i>
                      <span>Inbox</span>
                    </span>
                    {messages.length > 0 && (
                      <span className="badge rounded-pill bg-warning text-dark" style={{ fontSize: '0.7rem' }}>
                        {messages.length}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-3 mt-4 border-top border-white border-opacity-15">
                <div className="d-flex align-items-center gap-2 p-2 rounded-3 bg-white bg-opacity-10">
                  <div
                    className="rounded-circle bg-white text-primary fw-bold d-inline-flex align-items-center justify-content-center flex-shrink-0"
                    style={{ width: 34, height: 34 }}
                  >
                    {user?.name?.charAt(0)?.toUpperCase() || 'A'}
                  </div>
                  <div className="overflow-hidden">
                    <div className="small fw-bold text-white text-truncate">{user?.name}</div>
                    <div className="text-white-50" style={{ fontSize: '0.7rem' }}>
                      Campus Director
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Dashboard Workspace */}
          <div className="col-lg-9 col-xl-9 col-xxl-10">
            {/* Top Utility Bar */}
            <div className="vx-topbar d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
              <div>
                <h4 className="fw-bold mb-0">{sectionLabel}</h4>
                <div className="small text-muted">
                  Manage your campus events, analytics, and calendar
                </div>
              </div>

              <div className="d-flex flex-wrap align-items-center gap-2">
                <div className="input-group input-group-sm" style={{ width: 260 }}>
                  <span className="input-group-text bg-light border-end-0 rounded-start-pill ps-3">
                    <i className="bi bi-search text-muted"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control bg-light border-start-0 rounded-end-pill shadow-none"
                    placeholder="Search events, students..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setSection('messages')}
                  className="btn btn-light rounded-circle position-relative border"
                  style={{ width: 38, height: 38 }}
                  aria-label="Inbox notifications"
                >
                  <i className="bi bi-bell-fill text-muted"></i>
                  {unreadMessages > 0 && (
                    <span
                      className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                      style={{ fontSize: '0.62rem' }}
                    >
                      {unreadMessages}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => openCreateModal()}
                  className="btn btn-primary btn-sm rounded-pill px-3 py-2 fw-semibold text-nowrap"
                >
                  <i className="bi bi-plus-lg me-1"></i>Add Event
                </button>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary"></div>
              </div>
            ) : section === 'overview' ? (
              <>
                {/* 1. Hero Welcome Banner with 4 Glass Tiles */}
                <div className="db-hero-banner mb-4">
                  <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
                    <div>
                      <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                        <h3 className="fw-bold mb-0">Welcome back, Admin</h3>
                        <span
                          className="badge rounded-pill px-3 py-1"
                          style={{ background: 'rgba(255, 255, 255, 0.18)', color: '#FFFFFF' }}
                        >
                          <i className="bi bi-circle-fill text-success me-1" style={{ fontSize: '0.5rem' }}></i>
                          Live Campus Stats
                        </span>
                      </div>
                      <p className="mb-0 text-white-50 small">
                        Here is your real-time overview of campus events, bookings, and upcoming schedule.
                      </p>
                    </div>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        onClick={loadAdminData}
                        className="btn btn-sm rounded-pill px-3 border-0 fw-semibold"
                        style={{ background: 'rgba(255, 255, 255, 0.2)', color: '#FFFFFF' }}
                      >
                        <i className="bi bi-arrow-clockwise me-1"></i>Refresh
                      </button>
                      <button
                        type="button"
                        onClick={handleExportCsv}
                        className="btn btn-sm btn-light text-primary fw-bold rounded-pill px-3"
                      >
                        <i className="bi bi-download me-1"></i>Export CSV
                      </button>
                    </div>
                  </div>

                  <div className="row g-3">
                    <div className="col-6 col-lg-3">
                      <div className="db-glass-tile h-100">
                        <div className="small text-white-50">Active Events</div>
                        <div className="fs-3 fw-bold my-1">{summary.totalEvents}</div>
                        <div className="text-white-50" style={{ fontSize: '0.72rem' }}>
                          {events.filter((e) => e.isFeatured).length} featured fests
                        </div>
                      </div>
                    </div>
                    <div className="col-6 col-lg-3">
                      <div className="db-glass-tile h-100">
                        <div className="small text-white-50">Pending Approvals</div>
                        <div className="fs-3 fw-bold my-1">{pendingRegsCount}</div>
                        <div className="text-white-50" style={{ fontSize: '0.72rem' }}>
                          Needs status check
                        </div>
                      </div>
                    </div>
                    <div className="col-6 col-lg-3">
                      <div className="db-glass-tile h-100">
                        <div className="small text-white-50">Seat Fill Rate</div>
                        <div className="fs-3 fw-bold my-1">{fillRatePct}%</div>
                        <div className="text-white-50" style={{ fontSize: '0.72rem' }}>
                          Across {totalCapacity.toLocaleString()} seats
                        </div>
                      </div>
                    </div>
                    <div className="col-6 col-lg-3">
                      <div className="db-glass-tile h-100">
                        <div className="small text-white-50">Unread Inquiries</div>
                        <div className="fs-3 fw-bold my-1">{unreadMessages}</div>
                        <div className="text-white-50" style={{ fontSize: '0.72rem' }}>
                          From contact form
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Row of 4 Bright Colorful Metric Cards */}
                <div className="row g-3 mb-4">
                  <div className="col-sm-6 col-xl-3">
                    <div className="vx-kpi-card h-100">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <span
                          className="rounded-3 d-inline-flex align-items-center justify-content-center"
                          style={{ width: 42, height: 42, background: '#DBEAFE', color: '#2563EB' }}
                        >
                          <i className="bi bi-people-fill fs-5"></i>
                        </span>
                        <span className="badge rounded-pill bg-success-subtle text-success">
                          +18.4%
                        </span>
                      </div>
                      <div className="fs-3 fw-bold lh-1 mb-1">
                        {summary.totalSeatBookings.toLocaleString()}
                      </div>
                      <div className="small text-muted mb-3">Total Seat Bookings</div>
                      <div className="progress rounded-pill" style={{ height: 5, background: '#EFF6FF' }}>
                        <div className="progress-bar bg-primary rounded-pill" style={{ width: '82%' }}></div>
                      </div>
                    </div>
                  </div>

                  <div className="col-sm-6 col-xl-3">
                    <div className="vx-kpi-card h-100">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <span
                          className="rounded-3 d-inline-flex align-items-center justify-content-center"
                          style={{ width: 42, height: 42, background: '#D1FAE5', color: '#059669' }}
                        >
                          <i className="bi bi-ticket-perforated-fill fs-5"></i>
                        </span>
                        <span className="badge rounded-pill bg-success-subtle text-success">
                          +12.0%
                        </span>
                      </div>
                      <div className="fs-3 fw-bold lh-1 mb-1">{confirmedRegsCount}</div>
                      <div className="small text-muted mb-3">Confirmed Passes</div>
                      <div className="progress rounded-pill" style={{ height: 5, background: '#ECFDF5' }}>
                        <div className="progress-bar bg-success rounded-pill" style={{ width: '74%' }}></div>
                      </div>
                    </div>
                  </div>

                  <div className="col-sm-6 col-xl-3">
                    <div className="vx-kpi-card h-100">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <span
                          className="rounded-3 d-inline-flex align-items-center justify-content-center"
                          style={{ width: 42, height: 42, background: '#FEF3C7', color: '#D97706' }}
                        >
                          <i className="bi bi-mortarboard-fill fs-5"></i>
                        </span>
                        <span className="badge rounded-pill bg-warning-subtle text-warning-emphasis">
                          Active
                        </span>
                      </div>
                      <div className="fs-3 fw-bold lh-1 mb-1">{summary.totalStudents}</div>
                      <div className="small text-muted mb-3">Registered Students</div>
                      <div className="progress rounded-pill" style={{ height: 5, background: '#FFFBEB' }}>
                        <div className="progress-bar bg-warning rounded-pill" style={{ width: '68%' }}></div>
                      </div>
                    </div>
                  </div>

                  <div className="col-sm-6 col-xl-3">
                    <div className="vx-kpi-card h-100">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <span
                          className="rounded-3 d-inline-flex align-items-center justify-content-center"
                          style={{ width: 42, height: 42, background: '#F3E8FF', color: '#7C3AED' }}
                        >
                          <i className="bi bi-calendar2-check-fill fs-5"></i>
                        </span>
                        <span className="badge rounded-pill" style={{ background: '#F3E8FF', color: '#7C3AED' }}>
                          8 Tracks
                        </span>
                      </div>
                      <div className="fs-3 fw-bold lh-1 mb-1">{summary.totalEvents}</div>
                      <div className="small text-muted mb-3">Total Campus Events</div>
                      <div className="progress rounded-pill" style={{ height: 5, background: '#F5F3FF' }}>
                        <div
                          className="progress-bar rounded-pill"
                          style={{ width: '90%', background: '#7C3AED' }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Middle Row: Event Analytics + Interactive Event Calendar */}
                <div className="row g-4 mb-4">
                  <div className="col-xl-7">
                    <div className="vx-card rounded-4 p-4 h-100 d-flex flex-column justify-content-between">
                      <div>
                        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                          <div>
                            <h5 className="fw-bold mb-0">Event Analytics &amp; Attendance</h5>
                            <div className="small text-muted">
                              Seat utilization &amp; booking distribution
                            </div>
                          </div>
                          <div className="btn-group btn-group-sm">
                            <button
                              type="button"
                              onClick={() => setChartMode('bars')}
                              className={`btn rounded-start-pill px-3 ${
                                chartMode === 'bars' ? 'btn-primary' : 'btn-outline-secondary'
                              }`}
                            >
                              Progress
                            </button>
                            <button
                              type="button"
                              onClick={() => setChartMode('chart')}
                              className={`btn rounded-end-pill px-3 ${
                                chartMode === 'chart' ? 'btn-primary' : 'btn-outline-secondary'
                              }`}
                            >
                              Chart
                            </button>
                          </div>
                        </div>

                        {chartMode === 'bars' ? (
                          <div className="d-flex flex-column gap-3 my-3">
                            {topLeaderboardEvents.map((ev, idx) => {
                              const pct = Math.min(
                                Math.round(((ev.registeredCount || 0) / (ev.capacity || 1)) * 100),
                                100
                              );
                              const barColors = ['#2563EB', '#4F46E5', '#7C3AED', '#EC4899'];
                              return (
                                <div key={ev._id}>
                                  <div className="d-flex justify-content-between align-items-center small mb-1">
                                    <span className="fw-semibold text-dark">{ev.title}</span>
                                    <span className="fw-bold" style={{ color: barColors[idx % 4] }}>
                                      {ev.registeredCount} / {ev.capacity} ({pct}%)
                                    </span>
                                  </div>
                                  <div
                                    className="progress rounded-pill"
                                    style={{ height: 14, background: '#EFF6FF' }}
                                  >
                                    <div
                                      className="progress-bar rounded-pill"
                                      style={{
                                        width: `${pct}%`,
                                        background: `linear-gradient(90deg, ${barColors[idx % 4]}, #60A5FA)`,
                                      }}
                                    ></div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div style={{ width: '100%', height: 245 }}>
                            <ResponsiveContainer>
                              <BarChart
                                data={(analytics?.topEvents || []).map((ev) => ({
                                  ...ev,
                                  shortName: ev.name.includes('Orientation')
                                    ? 'Mixer'
                                    : ev.name.includes('Cultural')
                                    ? 'Culture'
                                    : ev.name.split(' ')[0].slice(0, 8),
                                }))}
                                margin={{ top: 10, right: 14, left: -12, bottom: 4 }}
                              >
                                <CartesianGrid strokeDasharray="3 3" stroke="#F1EFF9" vertical={false} />
                                <XAxis
                                  dataKey="shortName"
                                  interval={0}
                                  tick={{ fontSize: 10, fill: '#6F6B8E' }}
                                />
                                <YAxis tick={{ fontSize: 11, fill: '#6F6B8E' }} />
                                <Tooltip />
                                <Bar
                                  dataKey="registered"
                                  name="Registered"
                                  fill="#2563EB"
                                  radius={[8, 8, 0, 0]}
                                />
                                <Bar
                                  dataKey="capacity"
                                  name="Capacity"
                                  fill="#DBEAFE"
                                  radius={[8, 8, 0, 0]}
                                />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        )}
                      </div>

                      <div className="row g-2 pt-3 border-top text-center">
                        <div className="col-4">
                          <div className="p-2 rounded-3 bg-light">
                            <div className="fw-bold text-dark">{fillRatePct}%</div>
                            <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                              Avg Fill Rate
                            </div>
                          </div>
                        </div>
                        <div className="col-4">
                          <div className="p-2 rounded-3 bg-light">
                            <div className="fw-bold text-primary">
                              {summary.totalRegistrations}
                            </div>
                            <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                              Active Passes
                            </div>
                          </div>
                        </div>
                        <div className="col-4">
                          <div className="p-2 rounded-3 bg-light">
                            <div className="fw-bold text-success">{events.length}</div>
                            <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                              Total Events
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Event Calendar Right on Dashboard */}
                  <div className="col-xl-5">
                    <MiniCalendarWidget
                      events={events}
                      title="Campus Event Calendar"
                      onAddEventOnDate={(isoDate) => openCreateModal(isoDate)}
                    />
                  </div>
                </div>

                {/* 4. Quick Actions (2x2 Vibrant Tiles) + Top Performing Events + Status Donut */}
                <div className="row g-4 mb-4">
                  <div className="col-lg-5">
                    <div className="vx-card rounded-4 p-4 h-100">
                      <h6 className="fw-bold mb-3">Quick Actions</h6>
                      <div className="row g-3">
                        <div className="col-6">
                          <button
                            type="button"
                            onClick={() => openCreateModal()}
                            className="db-quick-tile"
                            style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)' }}
                          >
                            <i className="bi bi-plus-circle-fill fs-4 d-block mb-2"></i>
                            <div className="fw-bold small">Add Event</div>
                            <div className="text-white-50" style={{ fontSize: '0.7rem' }}>
                              Publish new fest
                            </div>
                          </button>
                        </div>
                        <div className="col-6">
                          <button
                            type="button"
                            onClick={() => setSection('registrations')}
                            className="db-quick-tile"
                            style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}
                          >
                            <i className="bi bi-check2-circle fs-4 d-block mb-2"></i>
                            <div className="fw-bold small">Bookings</div>
                            <div className="text-white-50" style={{ fontSize: '0.7rem' }}>
                              Approve passes
                            </div>
                          </button>
                        </div>
                        <div className="col-6">
                          <button
                            type="button"
                            onClick={handleExportCsv}
                            className="db-quick-tile"
                            style={{ background: 'linear-gradient(135deg, #F59E0B, #EA580C)' }}
                          >
                            <i className="bi bi-file-earmark-spreadsheet-fill fs-4 d-block mb-2"></i>
                            <div className="fw-bold small">Export CSV</div>
                            <div className="text-white-50" style={{ fontSize: '0.7rem' }}>
                              Download report
                            </div>
                          </button>
                        </div>
                        <div className="col-6">
                          <button
                            type="button"
                            onClick={() => setSection('calendar')}
                            className="db-quick-tile"
                            style={{ background: 'linear-gradient(135deg, #7C3AED, #6D28D9)' }}
                          >
                            <i className="bi bi-calendar-week-fill fs-4 d-block mb-2"></i>
                            <div className="fw-bold small">Calendar</div>
                            <div className="text-white-50" style={{ fontSize: '0.7rem' }}>
                              Full schedule
                            </div>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-lg-4">
                    <div className="vx-card rounded-4 p-4 h-100">
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <h6 className="fw-bold mb-0">Top Events</h6>
                        <button
                          type="button"
                          onClick={() => setSection('events')}
                          className="btn btn-link btn-sm p-0 text-decoration-none fw-bold"
                        >
                          View All
                        </button>
                      </div>
                      <div className="d-flex flex-column gap-2">
                        {topLeaderboardEvents.slice(0, 3).map((ev, index) => (
                          <div
                            key={ev._id}
                            className="d-flex align-items-center justify-content-between gap-2 p-2 rounded-3 bg-light"
                          >
                            <div className="d-flex align-items-center gap-2 overflow-hidden">
                              <span
                                className="rounded-circle fw-bold d-inline-flex align-items-center justify-content-center flex-shrink-0 text-white"
                                style={{
                                  width: 26,
                                  height: 26,
                                  fontSize: '0.75rem',
                                  background:
                                    index === 0
                                      ? '#F59E0B'
                                      : index === 1
                                      ? '#64748B'
                                      : '#EA580C',
                                }}
                              >
                                {index + 1}
                              </span>
                              <div className="overflow-hidden">
                                <div className="fw-bold small text-dark text-truncate">
                                  {ev.title}
                                </div>
                                <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                                  {ev.category}
                                </div>
                              </div>
                            </div>
                            <span className="badge bg-white text-dark border flex-shrink-0">
                              {ev.registeredCount} seats
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="col-lg-3">
                    <div className="vx-card rounded-4 p-4 h-100">
                      <h6 className="fw-bold mb-2">Ticket Mix</h6>
                      <div style={{ width: '100%', height: 155 }}>
                        <ResponsiveContainer>
                          <PieChart>
                            <Pie
                              data={statusDonutData}
                              dataKey="value"
                              nameKey="name"
                              cx="50%"
                              cy="50%"
                              innerRadius={36}
                              outerRadius={58}
                              paddingAngle={4}
                            >
                              {statusDonutData.map((_, idx) => (
                                <Cell
                                  key={idx}
                                  fill={DONUT_COLORS[idx % DONUT_COLORS.length]}
                                />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="d-flex flex-wrap justify-content-center gap-2">
                        {statusDonutData.map((s, idx) => (
                          <span
                            key={s.name}
                            className="text-muted d-inline-flex align-items-center gap-1"
                            style={{ fontSize: '0.7rem' }}
                          >
                            <span
                              className="rounded-circle d-inline-block"
                              style={{
                                width: 7,
                                height: 7,
                                background: DONUT_COLORS[idx % DONUT_COLORS.length],
                              }}
                            ></span>
                            {s.name} ({s.value})
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 5. Bottom Row: Pending Actions (3 Pastel Alert Cards) */}
                <div className="row g-3">
                  <div className="col-md-4">
                    <div
                      className="rounded-4 p-3 border h-100 d-flex flex-column justify-content-between"
                      style={{ background: '#FFFBEB', borderColor: '#FDE68A' }}
                    >
                      <div>
                        <div className="fw-bold text-warning-emphasis small mb-1">
                          <i className="bi bi-hourglass-split me-1"></i>Pending Approvals
                        </div>
                        <p className="small text-muted mb-3">
                          {pendingRegsCount} student registrations awaiting confirmation.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSection('registrations')}
                        className="btn btn-sm btn-warning rounded-pill fw-semibold align-self-start px-3"
                      >
                        Review Bookings
                      </button>
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div
                      className="rounded-4 p-3 border h-100 d-flex flex-column justify-content-between"
                      style={{ background: '#EFF6FF', borderColor: '#BFDBFE' }}
                    >
                      <div>
                        <div className="fw-bold text-primary small mb-1">
                          <i className="bi bi-lightning-fill me-1"></i>High Demand Events
                        </div>
                        <p className="small text-muted mb-3">
                          {nearCapacityCount} campus events are above 80% seat capacity.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSection('events')}
                        className="btn btn-sm btn-primary rounded-pill fw-semibold align-self-start px-3"
                      >
                        Manage Events
                      </button>
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div
                      className="rounded-4 p-3 border h-100 d-flex flex-column justify-content-between"
                      style={{ background: '#FFF1F2', borderColor: '#FECDD3' }}
                    >
                      <div>
                        <div className="fw-bold text-danger small mb-1">
                          <i className="bi bi-envelope-exclamation-fill me-1"></i>Campus Inquiries
                        </div>
                        <p className="small text-muted mb-3">
                          {unreadMessages} unread contact messages in your inbox.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSection('messages')}
                        className="btn btn-sm btn-danger rounded-pill fw-semibold align-self-start px-3"
                      >
                        Open Inbox
                      </button>
                    </div>
                  </div>
                </div>
              </>
            ) : section === 'events' ? (
              <div className="vx-card rounded-4 p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="fw-bold mb-0">All Campus Events ({filteredEvents.length})</h5>
                  <button
                    type="button"
                    onClick={() => openCreateModal()}
                    className="btn btn-ee-primary btn-sm"
                  >
                    + Add New Event
                  </button>
                </div>
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead>
                      <tr className="text-muted small">
                        <th>Event</th>
                        <th>Category</th>
                        <th>Date &amp; Venue</th>
                        <th>Bookings</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEvents.map((ev) => {
                        const cat = getCategoryStyle(ev.category);
                        return (
                          <tr key={ev._id}>
                            <td>
                              <div className="d-flex align-items-center gap-3">
                                <img
                                  src={ev.image}
                                  alt={ev.title}
                                  className="rounded-3 object-fit-cover"
                                  style={{ width: 54, height: 44 }}
                                />
                                <div>
                                  <div className="fw-bold text-dark">{ev.title}</div>
                                  <div className="small text-muted">{ev.organizerClub}</div>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span
                                className="badge rounded-pill text-white"
                                style={{ background: cat.gradient }}
                              >
                                {ev.category}
                              </span>
                            </td>
                            <td className="small">
                              <div className="fw-semibold">{formatEventDate(ev.date)}</div>
                              <div className="text-muted">{ev.venue}</div>
                            </td>
                            <td className="small fw-semibold">
                              {ev.registeredCount} / {ev.capacity}
                            </td>
                            <td className="text-end">
                              <div className="d-inline-flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(ev)}
                                  className="btn btn-sm btn-outline-primary rounded-pill px-3"
                                >
                                  <i className="bi bi-pencil me-1"></i>Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(ev)}
                                  className="btn btn-sm btn-outline-danger rounded-pill px-3"
                                >
                                  <i className="bi bi-trash me-1"></i>Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : section === 'registrations' ? (
              <div className="vx-card rounded-4 p-4">
                <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
                  <h5 className="fw-bold mb-0">Manage Student Registrations</h5>
                  <div className="d-flex flex-wrap gap-2">
                    {['All', 'Confirmed', 'Pending', 'Waitlisted', 'Attended', 'Cancelled'].map(
                      (statusOption) => (
                        <button
                          key={statusOption}
                          type="button"
                          onClick={() => setRegFilter(statusOption)}
                          className={`ee-filter-pill py-1 px-3 ${
                            regFilter === statusOption ? 'active' : ''
                          }`}
                          style={{ fontSize: '0.8rem' }}
                        >
                          {statusOption}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="table-responsive" style={{ overflow: 'visible' }}>
                  <table className="table align-middle mb-0">
                    <thead>
                      <tr className="text-muted small">
                        <th>Student</th>
                        <th>Event</th>
                        <th>Ticket Code</th>
                        <th>Status</th>
                        <th>Update Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRegistrations.map((reg) => (
                        <tr key={reg._id}>
                          <td>
                            <div className="fw-bold">{reg.fullName}</div>
                            <div className="small text-muted">
                              {reg.studentId} • {reg.email}
                            </div>
                          </td>
                          <td className="small fw-semibold">
                            {reg.event?.title || 'Deleted Event'}
                          </td>
                          <td>
                            <span className="badge bg-dark font-monospace">{reg.ticketCode}</span>
                          </td>
                          <td>
                            <span
                              className={`badge rounded-pill ${
                                STATUS_BADGE[reg.status] || 'bg-light text-dark'
                              }`}
                            >
                              {reg.status}
                            </span>
                          </td>
                          <td>
                            <div className="position-relative d-inline-block">
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenStatusMenuId((prev) =>
                                    prev === reg._id ? null : reg._id
                                  )
                                }
                                className="btn btn-sm btn-outline-secondary rounded-pill px-3 d-inline-flex align-items-center gap-2 bg-white text-dark"
                              >
                                <span>{reg.status}</span>
                                <i className="bi bi-chevron-down small"></i>
                              </button>
                              {openStatusMenuId === reg._id && (
                                <div
                                  className="position-absolute end-0 mt-1 bg-white rounded-3 shadow-lg border py-1"
                                  style={{ zIndex: 1050, minWidth: 140 }}
                                >
                                  {[
                                    'Confirmed',
                                    'Pending',
                                    'Waitlisted',
                                    'Attended',
                                    'Cancelled',
                                  ].map((st) => (
                                    <button
                                      key={st}
                                      type="button"
                                      onClick={() => {
                                        setOpenStatusMenuId(null);
                                        if (st !== reg.status) {
                                          handleRegistrationStatusChange(reg._id, st);
                                        }
                                      }}
                                      className={`dropdown-item small py-1 px-3 ${
                                        reg.status === st ? 'fw-bold text-primary' : ''
                                      }`}
                                    >
                                      {st}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : section === 'calendar' ? (
              <div className="row g-4">
                <div className="col-lg-5">
                  <MiniCalendarWidget
                    events={events}
                    title="Interactive Event Calendar"
                    onAddEventOnDate={(isoDate) => openCreateModal(isoDate)}
                  />
                </div>
                <div className="col-lg-7">
                  <div className="vx-card rounded-4 p-4">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h5 className="fw-bold mb-0">Scheduled Events Timeline</h5>
                      <button
                        type="button"
                        onClick={() => openCreateModal()}
                        className="btn btn-primary btn-sm rounded-pill px-3"
                      >
                        + Schedule Event
                      </button>
                    </div>
                    <div className="d-flex flex-column gap-3">
                      {events.map((ev) => (
                        <div
                          key={ev._id}
                          className="d-flex align-items-center justify-content-between gap-3 p-3 rounded-4 border bg-white"
                        >
                          <div className="d-flex align-items-center gap-3">
                            <img
                              src={ev.image}
                              alt={ev.title}
                              className="rounded-3 object-fit-cover"
                              style={{ width: 64, height: 50 }}
                            />
                            <div>
                              <div className="fw-bold small">{ev.title}</div>
                              <div className="small text-muted">
                                {formatEventDate(ev.date)} • {ev.time} • {ev.venue}
                              </div>
                            </div>
                          </div>
                          <Link
                            to={`/events/${ev._id}`}
                            className="btn btn-ee-secondary btn-sm flex-shrink-0"
                          >
                            View
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="vx-card rounded-4 p-4">
                <h5 className="fw-bold mb-3">Campus Contact Messages ({messages.length})</h5>
                {messages.length === 0 ? (
                  <p className="text-muted mb-0">No contact inquiries yet.</p>
                ) : (
                  <div className="d-flex flex-column gap-3">
                    {messages.map((m) => (
                      <div key={m._id} className="p-3 rounded-4 bg-white border">
                        <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-1">
                          <div>
                            <span className="fw-bold">{m.fullName}</span>{' '}
                            <span className="small text-muted">({m.email})</span>
                          </div>
                          <div className="d-flex align-items-center gap-2">
                            <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-1">
                              {m.status}
                            </span>
                            {m.status !== 'Reviewed' && (
                              <button
                                type="button"
                                onClick={() => handleMessageStatusChange(m._id, 'Reviewed')}
                                className="btn btn-sm btn-outline-primary rounded-pill px-2 py-0"
                                style={{ fontSize: '0.75rem' }}
                              >
                                Mark Reviewed
                              </button>
                            )}
                            {m.status !== 'Resolved' && (
                              <button
                                type="button"
                                onClick={() => handleMessageStatusChange(m._id, 'Resolved')}
                                className="btn btn-sm btn-outline-success rounded-pill px-2 py-0"
                                style={{ fontSize: '0.75rem' }}
                              >
                                Resolve
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="fw-semibold small text-dark mb-1">{m.subject}</div>
                        <p className="small text-muted mb-0">{m.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add / Edit Event Modal */}
      {showEventModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(26, 22, 53, 0.62)', backdropFilter: 'blur(6px)' }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
            <div className="modal-content border-0 rounded-4 overflow-hidden shadow-lg">
              <div
                className="p-4 text-white d-flex justify-content-between align-items-center"
                style={{ background: 'linear-gradient(135deg, #1E40AF 0%, #2563EB 55%, #7C3AED 100%)' }}
              >
                <h5 className="fw-bold mb-0">
                  {editingEventId ? 'Edit Campus Event' : 'Create New Campus Event'}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setShowEventModal(false)}
                ></button>
              </div>
              <form onSubmit={handleSaveEvent} className="modal-body p-4">
                <div className="row g-3">
                  <div className="col-md-8">
                    <label className="form-label small fw-semibold">Event Title *</label>
                    <input
                      type="text"
                      className="form-control ee-input"
                      value={eventForm.title}
                      onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Category *</label>
                    <select
                      className="form-select ee-input"
                      value={eventForm.category}
                      onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
                    >
                      <option>Technology</option>
                      <option>Hackathon</option>
                      <option>Cultural</option>
                      <option>Sports</option>
                      <option>Photography</option>
                      <option>Entrepreneurship</option>
                      <option>Dance</option>
                      <option>Art &amp; Design</option>
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Date *</label>
                    <input
                      type="date"
                      className="form-control ee-input"
                      value={eventForm.date}
                      onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Time *</label>
                    <input
                      type="text"
                      className="form-control ee-input"
                      value={eventForm.time}
                      onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Capacity *</label>
                    <input
                      type="number"
                      min="1"
                      className="form-control ee-input"
                      value={eventForm.capacity}
                      onChange={(e) => setEventForm({ ...eventForm, capacity: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Venue *</label>
                    <input
                      type="text"
                      list="campus-venues-list"
                      className="form-control ee-input"
                      placeholder="e.g., Main College Auditorium, MCA Lab, Apple Lab, Room E-101"
                      value={eventForm.venue}
                      onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })}
                      required
                    />
                    <datalist id="campus-venues-list">
                      <option value="Main College Auditorium" />
                      <option value="MCA Lab, Academic Block" />
                      <option value="Apple Lab, Block B" />
                      <option value="Room E-101, Block E" />
                      <option value="Seminar Hall E-102" />
                      <option value="College Sports Ground" />
                      <option value="Design Studio, Room E-104" />
                    </datalist>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Event Artwork</label>
                    <select
                      className="form-select ee-input"
                      value={eventForm.image}
                      onChange={(e) => setEventForm({ ...eventForm, image: e.target.value })}
                    >
                      {PRESET_IMAGES.map((img) => (
                        <option key={img.value} value={img.value}>
                          {img.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Organizer Name *</label>
                    <input
                      type="text"
                      className="form-control ee-input"
                      value={eventForm.organizerName}
                      onChange={(e) =>
                        setEventForm({ ...eventForm, organizerName: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Club / Society</label>
                    <input
                      type="text"
                      className="form-control ee-input"
                      value={eventForm.organizerClub}
                      onChange={(e) =>
                        setEventForm({ ...eventForm, organizerClub: e.target.value })
                      }
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Organizer Email *</label>
                    <input
                      type="email"
                      className="form-control ee-input"
                      value={eventForm.organizerEmail}
                      onChange={(e) =>
                        setEventForm({ ...eventForm, organizerEmail: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Short Description *</label>
                    <input
                      type="text"
                      className="form-control ee-input"
                      value={eventForm.shortDescription}
                      onChange={(e) =>
                        setEventForm({ ...eventForm, shortDescription: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Full Description *</label>
                    <textarea
                      rows="3"
                      className="form-control ee-input"
                      value={eventForm.description}
                      onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                      required
                    ></textarea>
                  </div>
                  <div className="col-12">
                    <div className="form-check form-switch">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="featuredSwitch"
                        checked={eventForm.isFeatured}
                        onChange={(e) =>
                          setEventForm({ ...eventForm, isFeatured: e.target.checked })
                        }
                      />
                      <label className="form-check-label small fw-semibold" htmlFor="featuredSwitch">
                        Highlight as Featured Event on Homepage
                      </label>
                    </div>
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                  <button
                    type="button"
                    className="btn btn-light rounded-pill px-4"
                    onClick={() => setShowEventModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" disabled={savingEvent} className="btn btn-ee-primary px-4">
                    {savingEvent ? 'Saving...' : editingEventId ? 'Update Event' : 'Publish Event'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(26, 22, 53, 0.62)', backdropFilter: 'blur(6px)' }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 p-4 shadow-lg">
              <h5 className="fw-bold text-danger mb-2">
                <i className="bi bi-exclamation-triangle-fill me-2"></i>Delete Event?
              </h5>
              <p className="text-muted small mb-4">
                Are you sure you want to permanently remove <strong>{deleteTarget.title}</strong> and
                its registrations?
              </p>
              <div className="d-flex justify-content-end gap-2">
                <button
                  type="button"
                  className="btn btn-light rounded-pill px-4"
                  onClick={() => setDeleteTarget(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger rounded-pill px-4 fw-semibold"
                  onClick={handleDeleteEvent}
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
