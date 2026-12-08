import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import brandMark from '../assets/medislot-mark.svg';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, role, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleLogout() {
    const previousRole = role;
    await logout();
    setMenuOpen(false);
    navigate(previousRole === 'doctor' ? '/doctor/login' : '/');
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink
          to={isAuthenticated ? (role === 'doctor' ? '/doctor' : '/book') : '/'}
          className="brand-link"
          onClick={closeMenu}
        >
          <img
            src={brandMark}
            alt="MediSlot logo"
            className="brand-mark"
          />
          <span className="brand-text-group">
            <span className="brand-name">MediSlot</span>
            <span className="brand-sub">Outpatient Scheduling</span>
          </span>
        </NavLink>

        <button
          type="button"
          className="nav-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation"
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>

        <div className={`nav-desktop-group ${menuOpen ? 'is-open' : ''}`}>
          <nav className="nav-links" aria-label="Main navigation">
            {!isAuthenticated && (
              <>
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) =>
                    `nav-item ${isActive ? 'active' : ''}`
                  }
                  onClick={closeMenu}
                >
                  Patient Login
                </NavLink>
                <NavLink
                  to="/doctor/login"
                  className={({ isActive }) =>
                    `nav-item ${isActive ? 'active' : ''}`
                  }
                  onClick={closeMenu}
                >
                  Doctor Login
                </NavLink>
              </>
            )}

            {isAuthenticated && role === 'patient' && (
              <>
                <NavLink
                  to="/book"
                  className={({ isActive }) =>
                    `nav-item ${isActive ? 'active' : ''}`
                  }
                  onClick={closeMenu}
                >
                  Book Appointment
                </NavLink>
                <NavLink
                  to="/my-appointments"
                  className={({ isActive }) =>
                    `nav-item ${isActive ? 'active' : ''}`
                  }
                  onClick={closeMenu}
                >
                  My Appointments
                </NavLink>
              </>
            )}

            {isAuthenticated && role === 'doctor' && (
              <NavLink
                to="/doctor"
                className={({ isActive }) =>
                  `nav-item ${isActive ? 'active' : ''}`
                }
                onClick={closeMenu}
              >
                Doctor Panel
              </NavLink>
            )}
          </nav>

          <div className="nav-account">
            {isAuthenticated ? (
              <>
                <div className="account-badge">
                  <span className="account-name">{user?.name}</span>
                  <span className="account-role">{role}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <span className="brand-sub">Clinic Hours 09:00 – 13:00</span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
