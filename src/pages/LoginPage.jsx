import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './LoginPage.css';

export default function LoginPage() {
  const {
    user,
    role: activeRole,
    isAuthenticated,
    login,
    register,
    logout,
  } = useAuth();
  const navigate = useNavigate();

  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function switchMode(mode) {
    setAuthMode(mode);
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (authMode === 'register') {
      if (!name.trim() || !email.trim() || !phone.trim() || !password) {
        setError('Please complete name, email, phone, and password.');
        return;
      }
    } else if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      if (authMode === 'register') {
        await register({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        });
      } else {
        await login(
          {
            email: email.trim(),
            password,
          },
          'patient'
        );
      }

      navigate('/book', { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="login-layout animate-in">
      <div className="login-editorial">
        <span className="eyebrow">MediSlot Patient Portal</span>
        <h1 className="login-headline">
          Calm, structured outpatient scheduling for your clinic visits.
        </h1>
        <p className="login-lead">
          Reserve morning consultation slots, review transparent in-person or
          telehealth fees before confirming, and manage your upcoming
          appointments from one focused patient workspace.
        </p>

        <div className="clinic-pillars">
          <div className="pillar-row">
            <span className="pillar-index">01</span>
            <div>
              <h2 className="pillar-title">Dedicated Morning Slot Cadence</h2>
              <p className="pillar-desc">
                Thirty-minute outpatient windows from 09:00 to 12:30 with
                double-booking protection enforced on the server.
              </p>
            </div>
          </div>

          <div className="pillar-row">
            <span className="pillar-index">02</span>
            <div>
              <h2 className="pillar-title">Transparent Visit Fee Calculation</h2>
              <p className="pillar-desc">
                In-person visits follow standard specialist tariffs; video
                consultations are calculated at 80% of the clinic fee.
              </p>
            </div>
          </div>

          <div className="pillar-row">
            <span className="pillar-index">03</span>
            <div>
              <h2 className="pillar-title">Self-Service Schedule Ledger</h2>
              <p className="pillar-desc">
                Filter your booked consultations by status or visit type and
                cancel upcoming booked slots anytime before check-in.
              </p>
            </div>
          </div>
        </div>

        <div className="api-notice">
          <strong>Are you a clinician?</strong> Physicians and clinic doctors
          sign in through the dedicated{' '}
          <Link
            to="/doctor/login"
            style={{
              color: 'var(--primary)',
              fontWeight: 600,
              textDecoration: 'underline',
            }}
          >
            Doctor Portal Login
          </Link>
          .
        </div>
      </div>

      <div className="surface-card login-panel">
        <div className="login-panel-header">
          <h2 className="login-panel-title">
            {authMode === 'register'
              ? 'Create patient account'
              : 'Patient sign in'}
          </h2>
          <p className="login-panel-sub">
            {authMode === 'register'
              ? 'Register with your contact details to book clinic slots.'
              : 'Sign in with your registered patient email and password.'}
          </p>
        </div>

        {isAuthenticated && (
          <div className="active-session-box">
            <div>
              Signed in as <strong>{user?.name}</strong> ({activeRole}).
            </div>
            <div className="active-session-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  navigate(activeRole === 'doctor' ? '/doctor' : '/book')
                }
              >
                Continue to {activeRole === 'doctor' ? 'Doctor Panel' : 'Booking'}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={logout}
              >
                Sign out
              </button>
            </div>
          </div>
        )}

        <div className="role-switch" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={authMode === 'login'}
            className={`role-tab ${authMode === 'login' ? 'is-active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={authMode === 'register'}
            className={`role-tab ${authMode === 'register' ? 'is-active' : ''}`}
            onClick={() => switchMode('register')}
          >
            Register Patient
          </button>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && <div className="form-error">{error}</div>}

          {authMode === 'register' && (
            <>
              <div>
                <label htmlFor="register-name" className="field-label">
                  Full Name
                </label>
                <input
                  id="register-name"
                  type="text"
                  className="field-control"
                  placeholder="Aarav Patel"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                />
              </div>

              <div>
                <label htmlFor="register-phone" className="field-label">
                  Phone Number
                </label>
                <input
                  id="register-phone"
                  type="tel"
                  className="field-control"
                  placeholder="9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor="login-email" className="field-label">
              Patient Email
            </label>
            <input
              id="login-email"
              type="email"
              className="field-control"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="field-label">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              className="field-control"
              placeholder={
                authMode === 'register'
                  ? 'Minimum 6 characters'
                  : 'Enter password'
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={
                authMode === 'register' ? 'new-password' : 'current-password'
              }
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting
              ? authMode === 'register'
                ? 'Creating Account...'
                : 'Signing in...'
              : authMode === 'register'
              ? 'Register & Continue'
              : 'Sign In to Patient Portal'}
          </button>
        </form>
      </div>
    </section>
  );
}
