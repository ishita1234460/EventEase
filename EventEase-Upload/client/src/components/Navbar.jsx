import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  const handleSectionLink = (sectionId) => {
    setMenuOpen(false);
    if (location.pathname === '/') {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate(`/#${sectionId}`);
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 150);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className={`navbar navbar-expand-lg sticky-top ee-navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container py-1">
        <Link className="navbar-brand d-flex align-items-center gap-2 text-decoration-none" to="/">
          <span className="ee-brand-badge">
            <i className="bi bi-stars fs-5"></i>
          </span>
          <span className="font-display fw-bold fs-4 text-dark">
            Event<span className="text-gradient-primary">Ease</span>
          </span>
        </Link>

        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <i className={`bi ${menuOpen ? 'bi-x-lg' : 'bi-list'} fs-2 text-dark`}></i>
        </button>

        <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`}>
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0 gap-lg-1 align-items-lg-center">
            <li className="nav-item">
              <NavLink className="nav-link ee-nav-link" to="/" end>
                Home
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link ee-nav-link" to="/events">
                Explore Events
              </NavLink>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className="nav-link ee-nav-link btn btn-link text-decoration-none"
                onClick={() => handleSectionLink('about-us')}
              >
                About Us
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className="nav-link ee-nav-link btn btn-link text-decoration-none"
                onClick={() => handleSectionLink('contact-us')}
              >
                Contact
              </button>
            </li>
            {isAuthenticated && (
              <li className="nav-item">
                <NavLink className="nav-link ee-nav-link" to="/dashboard">
                  <i className="bi bi-compass me-1"></i>My Hub
                </NavLink>
              </li>
            )}
            {isAdmin && (
              <li className="nav-item">
                <NavLink className="nav-link ee-nav-link" to="/admin">
                  <i className="bi bi-speedometer2 me-1"></i>Admin Panel
                </NavLink>
              </li>
            )}
          </ul>

          <div className="d-flex flex-column flex-lg-row align-items-lg-center gap-2 mt-2 mt-lg-0">
            {isAuthenticated ? (
              <div className="d-flex align-items-center gap-2">
                <Link
                  to={isAdmin ? '/admin' : '/dashboard'}
                  className="d-flex align-items-center gap-2 text-decoration-none px-3 py-1 rounded-pill"
                  style={{ background: 'var(--ee-lavender)', color: 'var(--ee-purple-dark)' }}
                >
                  <span
                    className="rounded-circle d-inline-flex align-items-center justify-content-center text-white fw-bold"
                    style={{
                      width: 30,
                      height: 30,
                      fontSize: '0.8rem',
                      background: user?.avatarGradient || 'var(--ee-gradient-cta)',
                    }}
                  >
                    {user?.name?.charAt(0)?.toUpperCase() || 'E'}
                  </span>
                  <span className="fw-semibold small">{user?.name?.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn btn-sm btn-outline-danger rounded-pill px-3 fw-semibold"
                >
                  <i className="bi bi-box-arrow-right me-1"></i>Logout
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" className="btn btn-ee-secondary btn-sm px-4 py-2">
                  Sign In
                </Link>
                <Link to="/signup" className="btn btn-ee-primary btn-sm px-4 py-2">
                  Join Now
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
