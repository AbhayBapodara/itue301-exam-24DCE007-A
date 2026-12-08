import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDateDDMMYYYY } from '../components/AppointmentCard';
import { useAppointments } from '../context/AppointmentContext';
import { useAuth } from '../context/AuthContext';
import { TIME_SLOTS } from '../services/mockData';
import './BookAppointmentPage.css';

function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function BookAppointmentPage() {
  const { user } = useAuth();
  const { doctors, bookAppointment, loading } = useAppointments();

  const [doctorId, setDoctorId] = useState('doc-1');
  const [date, setDate] = useState(getTodayISO);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [error, setError] = useState('');

  const selectedDoctor =
    doctors.find((doc) => doc.id === doctorId) || doctors[0] || null;

  // Derived payable fee calculated directly during rendering (not stored in state)
  const baseConsultationFee = selectedDoctor
    ? selectedDoctor.consultationFee
    : 0;
  const payableFee =
    visitType === 'video'
      ? Math.round(baseConsultationFee * 0.8)
      : baseConsultationFee;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setConfirmation(null);

    if (!selectedDoctor || !date || !timeSlot || !visitType) {
      setError('Please complete all appointment fields before confirming.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await bookAppointment({
        patientName: user?.name || 'Patient',
        doctorId: selectedDoctor.id,
        doctorName: selectedDoctor.name,
        date,
        timeSlot,
        visitType,
        fee: payableFee,
      });

      setConfirmation(created);
    } catch (err) {
      setError(err.message || 'Could not schedule appointment.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <span className="eyebrow">Patient Scheduling</span>
          <h1 className="page-title">Book an Appointment</h1>
          <p className="page-subtitle">
            Select a specialist, morning consultation slot, and preferred visit
            format. Telehealth video visits automatically apply an 80% fee rate.
          </p>
        </div>

        <Link to="/my-appointments" className="btn btn-outline">
          View My Appointments
        </Link>
      </div>

      {confirmation && (
        <div className="booking-banner" role="status">
          <div>
            <strong>Appointment Confirmed — {confirmation.appointmentNo}</strong>
            <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              {confirmation.doctorName} on{' '}
              {formatDateDDMMYYYY(confirmation.date)} at {confirmation.timeSlot}{' '}
              ({confirmation.visitType === 'video' ? 'Video' : 'In-Person'}) · ₹
              {confirmation.fee}
            </div>
          </div>
          <Link to="/my-appointments" className="btn btn-primary">
            Open My Appointments
          </Link>
        </div>
      )}

      <div className="booking-grid">
        <div className="surface-card booking-form-card">
          <form className="booking-form" onSubmit={handleSubmit}>
            {error && <div className="form-error">{error}</div>}

            <div className="form-row-two">
              <div>
                <label htmlFor="doctor-select" className="field-label">
                  Doctor
                </label>
                <select
                  id="doctor-select"
                  className="field-control"
                  value={selectedDoctor?.id || doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  disabled={loading || doctors.length === 0}
                >
                  {doctors.map((doc) => (
                    <option key={doc.id} value={doc.id}>
                      {doc.name} — {doc.specialty} (₹{doc.consultationFee})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="appointment-date" className="field-label">
                  Date
                </label>
                <input
                  id="appointment-date"
                  type="date"
                  className="field-control"
                  min={getTodayISO()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
            </div>

            <div>
              <span className="field-label">Time Slot</span>
              <div
                className="slot-grid"
                role="radiogroup"
                aria-label="Available morning time slots"
              >
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    role="radio"
                    aria-checked={timeSlot === slot}
                    className={`slot-option ${
                      timeSlot === slot ? 'is-selected' : ''
                    }`}
                    onClick={() => setTimeSlot(slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="field-label">Visit Type</span>
              <div className="visit-type-grid">
                <label
                  className={`visit-option ${
                    visitType === 'in-person' ? 'is-selected' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="visitType"
                    value="in-person"
                    checked={visitType === 'in-person'}
                    onChange={(e) => setVisitType(e.target.value)}
                  />
                  <span className="visit-option-title">
                    <span>In-Person Visit</span>
                    <span className="account-role">100% Fee</span>
                  </span>
                  <span className="visit-option-meta">
                    Clinic consultation in {selectedDoctor?.room || 'specialist suite'}
                  </span>
                </label>

                <label
                  className={`visit-option ${
                    visitType === 'video' ? 'is-selected' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="visitType"
                    value="video"
                    checked={visitType === 'video'}
                    onChange={(e) => setVisitType(e.target.value)}
                  />
                  <span className="visit-option-title">
                    <span>Video Consultation</span>
                    <span className="video-tag">80% Fee</span>
                  </span>
                  <span className="visit-option-meta">
                    Remote telehealth consult · rounded to nearest rupee
                  </span>
                </label>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || !selectedDoctor}
              >
                {submitting ? 'Confirming Slot...' : 'Confirm Appointment'}
              </button>
            </div>
          </form>
        </div>

        <aside className="surface-card summary-card" aria-label="Fee summary">
          <h2 className="summary-title">Consultation Summary</h2>

          <div className="summary-list">
            <div className="summary-item">
              <span className="summary-key">Patient</span>
              <span className="summary-val">{user?.name || 'Patient'}</span>
            </div>
            <div className="summary-item">
              <span className="summary-key">Specialist</span>
              <span className="summary-val">
                {selectedDoctor ? selectedDoctor.name : '—'}
              </span>
            </div>
            <div className="summary-item">
              <span className="summary-key">Department</span>
              <span className="summary-val">
                {selectedDoctor ? selectedDoctor.specialty : '—'}
              </span>
            </div>
            <div className="summary-item">
              <span className="summary-key">Appointment Date</span>
              <span className="summary-val">{formatDateDDMMYYYY(date)}</span>
            </div>
            <div className="summary-item">
              <span className="summary-key">Time Window</span>
              <span className="summary-val">{timeSlot}</span>
            </div>
            <div className="summary-item">
              <span className="summary-key">Format</span>
              <span className="summary-val">
                {visitType === 'video' ? 'Video Consultation' : 'In-Person'}
              </span>
            </div>
          </div>

          <div className="fee-breakdown">
            <div className="summary-item">
              <span className="summary-key">Base Consultation Fee</span>
              <span className="summary-val">₹{baseConsultationFee}</span>
            </div>
            <div className="summary-item">
              <span className="summary-key">Visit Adjustment</span>
              <span className="summary-val">
                {visitType === 'video'
                  ? `80% Telehealth (-₹${baseConsultationFee - payableFee})`
                  : 'Standard Tariff (100%)'}
              </span>
            </div>
            <div className="fee-total-row">
              <span className="fee-total-label">Payable Fee</span>
              <span className="fee-total-value">₹{payableFee}</span>
            </div>
          </div>

          <p
            style={{
              margin: 0,
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
            }}
          >
            Booked appointments can be cancelled anytime before check-in from
            your appointments ledger.
          </p>
        </aside>
      </div>
    </div>
  );
}
