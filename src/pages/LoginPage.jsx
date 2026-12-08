import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './LoginPage.css';

export default function LoginPage() {
  const { user, role: activeRole, isAuthenticated, login, logout } = useAuth();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState('patient');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function fillDemoCredentials(targetRole) {
    setSelectedRole(targetRole);
    setEmail(
      targetRole === 'doctor'
        ? 'ananya.deshmukh@medislot.clinic'
        : 'aarav.patel@medislot.clinic'
    );
    setPassword('clinic-demo-123');
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const session = await login({
        email: email.trim(),
        password,
        role: selectedRole,
      });

      navigate(session.role === 'doctor' ? '/doctor' : '/book', {
        replace: true,
      });
    } catch (err) {
      setError(err.message || 'Unable to sign in right now.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="login-layout animate-in">
      <div className="login-editorial">
        <span className="eyebrow">MediSlot Clinic Portal</span>
        <h1 className="login-headline">
          Calm, structured outpatient scheduling for patients and clinicians.
        </h1>
        <p className="login-lead">
          Reserve morning consultation slots, review transparent in-person or
          telehealth fees before confirming, and coordinate live clinic queues
          from a single focused workspace.
        </p>

        <div className="clinic-pillars">
          <div className="pillar-row">
            <span className="pillar-index">01</span>
            <div>
              <h2 className="pillar-title">Dedicated Morning Slot Cadence</h2>
              <p className="pillar-desc">
                Thirty-minute outpatient windows from 09:00 to 12:30 with clear
                visit mode selection.
              </p>
            </div>
          </div>

          <div className="pillar-row">
            <span className="pillar-index">02</span>
            <div>
              <h2 className="pillar-title">Transparent Visit Fee Calculation</h2>
              <p className="pillar-desc">
                In-person visits follow standard specialist tariffs; video
                consultations are automatically set at 80% of the clinic fee.
              </p>
            </div>
          </div>

          <div className="pillar-row">
            <span className="pillar-index">03</span>
            <div>
              <h2 className="pillar-title">Role-Isolated Clinical Access</h2>
              <p className="pillar-desc">
                Patients manage bookings and cancellations while verified doctors
                update live check-in and consultation statuses.
              </p>
            </div>
          </div>
        </div>

        <div className="api-notice">
          <strong>Frontend Service Mode:</strong> API service modules are
          structured for backend endpoints (<code>/api/auth</code>,{' '}
          <code>/api/appointments</code>) with local placeholder responses until
          the backend server is connected.
        </div>
      </div>

      <div className="surface-card login-panel">
        <div className="login-panel-header">
          <h2 className="login-panel-title">Sign in to your portal</h2>
          <p className="login-panel-sub">
            Choose your account role to access MediSlot.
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

        <div className="role-switch" role="tablist" aria-label="Account role">
          <button
            type="button"
            role="tab"
            aria-selected={selectedRole === 'patient'}
            className={`role-tab ${selectedRole === 'patient' ? 'is-active' : ''}`}
            onClick={() => setSelectedRole('patient')}
          >
            Patient Portal
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={selectedRole === 'doctor'}
            className={`role-tab ${selectedRole === 'doctor' ? 'is-active' : ''}`}
            onClick={() => setSelectedRole('doctor')}
          >
            Doctor Portal
          </button>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && <div className="form-error">{error}</div>}

          <div>
            <label htmlFor="login-email" className="field-label">
              {selectedRole === 'doctor' ? 'Clinician Email' : 'Patient Email'}
            </label>
            <input
              id="login-email"
              type="email"
              className="field-control"
              placeholder={
                selectedRole === 'doctor'
                  ? 'doctor@medislot.clinic'
                  : 'patient@medislot.clinic'
              }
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
              placeholder="Enter password"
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
            {submitting
              ? 'Signing in...'
              : `Enter ${selectedRole === 'doctor' ? 'Doctor Panel' : 'Patient Portal'}`}
          </button>
        </form>

        <div className="demo-hint">
          <span>Quick fill sample credentials:</span>
          <div style={{ display: 'flex', gap: '0.45rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ padding: '0.35rem 0.7rem', fontSize: '0.78rem' }}
              onClick={() => fillDemoCredentials('patient')}
            >
              Patient Demo
            </button>
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '0.35rem 0.7rem', fontSize: '0.78rem' }}
              onClick={() => fillDemoCredentials('doctor')}
            >
              Doctor Demo
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
