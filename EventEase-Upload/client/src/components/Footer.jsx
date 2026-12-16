import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

export default function Footer() {
  const location = useLocation();
  const navigate = useNavigate();

  const scrollToSection = (id) => {
    if (location.pathname === '/') {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate(`/#${id}`);
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  };

  return (
    <footer className="ee-footer pt-5 pb-4 mt-auto">
      <div className="container">
        <div className="row g-4 pb-4 border-bottom border-white border-opacity-10">
          <div className="col-lg-4 col-md-6">
            <Link to="/" className="d-inline-flex align-items-center gap-2 text-decoration-none mb-3">
              <span className="ee-brand-badge">
                <i className="bi bi-stars fs-5"></i>
              </span>
              <span className="font-display fw-bold fs-3 text-white">EventEase</span>
            </Link>
            <p className="text-white-50 mb-4 pe-lg-4" style={{ lineHeight: 1.7 }}>
              Your campus, your community, your moments. EventEase brings college festivals,
              hackathons, cultural nights, and student stories into one vibrant hub.
            </p>
            <div className="d-flex gap-2">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="ee-social-btn" aria-label="Instagram">
                <i className="bi bi-instagram"></i>
              </a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" className="ee-social-btn" aria-label="Twitter">
                <i className="bi bi-twitter-x"></i>
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="ee-social-btn" aria-label="LinkedIn">
                <i className="bi bi-linkedin"></i>
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" className="ee-social-btn" aria-label="YouTube">
                <i className="bi bi-youtube"></i>
              </a>
            </div>
          </div>

          <div className="col-lg-2 col-md-6 col-6">
            <h6 className="text-white fw-bold mb-3">Quick Links</h6>
            <ul className="list-unstyled d-flex flex-column gap-2">
              <li>
                <Link to="/" className="text-white-50 text-decoration-none hover-white">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/events" className="text-white-50 text-decoration-none">
                  Explore Events
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('about-us')}
                  className="btn btn-link p-0 text-white-50 text-decoration-none"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToSection('contact-us')}
                  className="btn btn-link p-0 text-white-50 text-decoration-none"
                >
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          <div className="col-lg-3 col-md-6 col-6">
            <h6 className="text-white fw-bold mb-3">Campus Portals</h6>
            <ul className="list-unstyled d-flex flex-column gap-2">
              <li>
                <Link to="/dashboard" className="text-white-50 text-decoration-none">
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link to="/admin" className="text-white-50 text-decoration-none">
                  Admin Control Hub
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-white-50 text-decoration-none">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/signup" className="text-white-50 text-decoration-none">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-lg-3 col-md-6">
            <h6 className="text-white fw-bold mb-3">Campus Hub</h6>
            <ul className="list-unstyled text-white-50 d-flex flex-column gap-2 small">
              <li className="d-flex align-items-center gap-2">
                <i className="bi bi-geo-alt-fill text-warning"></i>
                <span>Student Center Plaza, Suite 204</span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <i className="bi bi-envelope-fill text-info"></i>
                <span>hello@eventease.edu</span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <i className="bi bi-telephone-fill text-danger"></i>
                <span>+1 (555) 234-8910</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center pt-4 gap-2 small text-white-50">
          <p className="mb-0">
            &copy; {new Date().getFullYear()} <strong className="text-white">EventEase</strong>. All rights reserved. Crafted for unforgettable campus experiences.
          </p>
          <div className="d-flex gap-3">
            <span>Privacy Policy</span>
            <span>•</span>
            <span>Terms of Campus Use</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
