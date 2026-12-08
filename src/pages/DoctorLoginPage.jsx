import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './LoginPage.css';

export default function DoctorLoginPage() {
  const {
    user,
    role: activeRole,
    isAuthenticated,
    login,
    logout,
  } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your clinician email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(
        {
          email: email.trim(),
          password,
        },
        'doctor'
      );

      navigate('/doctor', { replace: true });
    } catch (err) {
      setError(err.message || 'Clinician authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="login-layout animate-in">
      <div className="login-editorial">
        <span className="eyebrow">MediSlot Clinician Portal</span>
        <h1 className="login-headline">
          Dedicated doctor console for live clinic queues and availability.
        </h1>
        <p className="login-lead">
          Restricted to verified MediSlot physicians. Review patient
          check-ins, advance active consultation statuses, and update daily
          clinic availability securely.
        </p>

        <div className="clinic-pillars">
          <div className="pillar-row">
            <span className="pillar-index">01</span>
            <div>
              <h2 className="pillar-title">Authorized Clinicians Only</h2>
              <p className="pillar-desc">
                Patient accounts cannot access this portal. Role verification
                is enforced via signed JWT and server-side guards.
              </p>
            </div>
          </div>

          <div className="pillar-row">
            <span className="pillar-index">02</span>
            <div>
              <h2 className="pillar-title">Sequential Status Workflow</h2>
              <p className="pillar-desc">
                Advance appointments strictly along booked → checked-in →
                in-consultation → completed.
              </p>
            </div>
          </div>

          <div className="pillar-row">
            <span className="pillar-index">03</span>
            <div>
              <h2 className="pillar-title">Instant Availability Control</h2>
              <p className="pillar-desc">
                Update specialist availability in real time and automatically
                invalidate cached clinic schedules.
              </p>
            </div>
          </div>
        </div>

        <div className="api-notice">
          <strong>Looking to book an appointment?</strong> Patients should sign
          in or register on the{' '}
          <Link
            to="/"
            style={{
              color: 'var(--primary)',
              fontWeight: 600,
              textDecoration: 'underline',
            }}
          >
            Patient Portal
          </Link>
          .
        </div>
      </div>

      <div className="surface-card login-panel">
        <div className="login-panel-header">
          <span className="eyebrow">Restricted Access</span>
          <h2 className="login-panel-title">Clinician Sign In</h2>
          <p className="login-panel-sub">
            Enter your issued MediSlot doctor credentials to open the Doctor
            Panel.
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

        <form className="login-form" onSubmit={handleSubmit}>
          {error && <div className="form-error">{error}</div>}

          <div>
            <label htmlFor="doctor-email" className="field-label">
              Clinician Email
            </label>
            <input
              id="doctor-email"
              type="email"
              className="field-control"
              placeholder="doctor@medislot.clinic"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>

          <div>
            <label htmlFor="doctor-password" className="field-label">
              Password
            </label>
            <input
              id="doctor-password"
              type="password"
              className="field-control"
              placeholder="Enter clinician password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? 'Verifying Credentials...' : 'Enter Doctor Panel'}
          </button>
        </form>
      </div>
    </section>
  );
}
