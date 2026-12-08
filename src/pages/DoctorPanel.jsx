import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDateDDMMYYYY } from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';
import {
  getDoctorAppointments,
  getDoctors,
  updateAppointmentStatus,
  updateDoctor,
} from '../services/appointmentService';
import { APPOINTMENT_STATUSES } from '../services/constants';
import './DoctorPanel.css';

const STATUS_BADGE_CLASS = {
  booked: 'status-badge--booked',
  'checked-in': 'status-badge--checked-in',
  'in-consultation': 'status-badge--in-consultation',
  completed: 'status-badge--completed',
  cancelled: 'status-badge--cancelled',
};

const NEXT_STATUS_ACTION = {
  booked: { label: 'Check In', next: 'checked-in' },
  'checked-in': { label: 'Start Consult', next: 'in-consultation' },
  'in-consultation': { label: 'Complete', next: 'completed' },
};

export default function DoctorPanel() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusNotice, setStatusNotice] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDoctorWorkspace() {
      setLoading(true);
      setError('');
      try {
        const [appointmentList, doctorList] = await Promise.all([
          getDoctorAppointments(token),
          getDoctors(),
        ]);
        if (!active) return;
        setAppointments(appointmentList);
        setDoctors(doctorList);
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/doctor/login', { replace: true });
          return;
        }
        setError(err.message || 'Unable to load clinic queue.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDoctorWorkspace();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const counts = {
    booked: appointments.filter((a) => a.status === 'booked').length,
    checkedIn: appointments.filter((a) => a.status === 'checked-in').length,
    inConsultation: appointments.filter(
      (a) => a.status === 'in-consultation'
    ).length,
    completed: appointments.filter((a) => a.status === 'completed').length,
  };

  const visibleAppointments = appointments.filter((appointment) => {
    const matchesStatus =
      statusFilter === 'all' || appointment.status === statusFilter;
    const query = searchQuery.trim().toLowerCase();
    const patientName = appointment.patientId?.name || '';
    const doctorName = appointment.doctorId?.name || '';

    const matchesSearch =
      !query ||
      appointment.appointmentNo.toLowerCase().includes(query) ||
      patientName.toLowerCase().includes(query) ||
      doctorName.toLowerCase().includes(query);

    return matchesStatus && matchesSearch;
  });

  async function handleStatusUpdate(appointment, nextStatus) {
    setError('');
    setUpdatingId(appointment._id);
    try {
      const updated = await updateAppointmentStatus(
        appointment._id,
        nextStatus,
        token
      );
      setAppointments((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      setStatusNotice(
        `Updated ${updated.appointmentNo} status to "${updated.status}".`
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Unable to update appointment status.');
    } finally {
      setUpdatingId('');
    }
  }

  async function handleToggleAvailability(doctor) {
    setError('');
    setUpdatingId(doctor._id);
    try {
      const updatedDoctor = await updateDoctor(
        doctor._id,
        { isAvailable: !doctor.isAvailable },
        token
      );
      setDoctors((prev) =>
        prev.map((item) => (item._id === updatedDoctor._id ? updatedDoctor : item))
      );
      setStatusNotice(
        `${updatedDoctor.name} marked as ${
          updatedDoctor.isAvailable ? 'Available' : 'Unavailable'
        }.`
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Unable to update doctor availability.');
    } finally {
      setUpdatingId('');
    }
  }

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <span className="eyebrow">Clinical Queue Console</span>
          <h1 className="page-title">Doctor Panel</h1>
          <p className="page-subtitle">
            Active schedule for {user?.name || 'Clinician'}. Advance
            consultations along the verified sequence: booked → checked-in →
            in-consultation → completed.
          </p>
        </div>
      </div>

      <div className="doctor-ledger-strip" aria-label="Queue summary">
        <div className="ledger-metric">
          <span className="ledger-metric-label">Booked</span>
          <span className="ledger-metric-value">{counts.booked}</span>
        </div>
        <div className="ledger-metric">
          <span className="ledger-metric-label">Checked-In</span>
          <span className="ledger-metric-value">{counts.checkedIn}</span>
        </div>
        <div className="ledger-metric">
          <span className="ledger-metric-label">In Consultation</span>
          <span className="ledger-metric-value">{counts.inConsultation}</span>
        </div>
        <div className="ledger-metric">
          <span className="ledger-metric-label">Completed</span>
          <span className="ledger-metric-value">{counts.completed}</span>
        </div>
      </div>

      {statusNotice && (
        <div className="booking-banner" role="status">
          <span>{statusNotice}</span>
          <button
            type="button"
            className="btn btn-outline"
            style={{ padding: '0.3rem 0.7rem', fontSize: '0.78rem' }}
            onClick={() => setStatusNotice('')}
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="form-error" style={{ marginBottom: '1.25rem' }}>
          {error}
        </div>
      )}

      <div className="surface-card doctor-controls-bar">
        <div className="doctor-search-group">
          <label htmlFor="doctor-queue-search" className="field-label">
            Search Queue
          </label>
          <input
            id="doctor-queue-search"
            type="search"
            className="field-control"
            placeholder="Search by appointment no., patient, or doctor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="doctor-status-filter" className="field-label">
            Filter by Status
          </label>
          <select
            id="doctor-status-filter"
            className="field-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            {APPOINTMENT_STATUSES.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="surface-card doctor-queue-table-wrap">
        {loading ? (
          <div className="empty-state">
            <p className="empty-state-desc">Loading clinic schedule...</p>
          </div>
        ) : visibleAppointments.length === 0 ? (
          <div className="empty-state">
            <h2 className="empty-state-title">No appointments in this view</h2>
            <p className="empty-state-desc">
              Adjust your status filter or search query, or wait for patients to
              book consultation slots.
            </p>
          </div>
        ) : (
          <table className="doctor-queue-table">
            <thead>
              <tr>
                <th>Appointment</th>
                <th>Patient &amp; Doctor</th>
                <th>Date &amp; Slot</th>
                <th>Visit</th>
                <th>Fee</th>
                <th>Status</th>
                <th>Next Step</th>
              </tr>
            </thead>
            <tbody>
              {visibleAppointments.map((appointment) => {
                const isVideo =
                  String(appointment.visitType).toLowerCase() === 'video';
                const nextStep = NEXT_STATUS_ACTION[appointment.status];
                const badgeClass =
                  STATUS_BADGE_CLASS[appointment.status] ||
                  'status-badge--cancelled';

                return (
                  <tr key={appointment._id}>
                    <td>
                      <span className="appointment-no">
                        {appointment.appointmentNo}
                      </span>
                    </td>
                    <td>
                      <div className="queue-patient-name">
                        {appointment.patientId?.name || 'Patient'}
                      </div>
                      <div className="queue-sub">
                        {appointment.doctorId?.name || 'Specialist'}
                        {appointment.patientId?.phone
                          ? ` · ${appointment.patientId.phone}`
                          : ''}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>
                        {formatDateDDMMYYYY(appointment.date)}
                      </div>
                      <div className="queue-sub">{appointment.timeSlot}</div>
                    </td>
                    <td>
                      {isVideo ? (
                        <span className="video-tag">VIDEO</span>
                      ) : (
                        <span>In-Person</span>
                      )}
                    </td>
                    <td>
                      <span className="meta-value--fee">₹{appointment.fee}</span>
                    </td>
                    <td>
                      <span className={`status-badge ${badgeClass}`}>
                        <span className="status-dot" aria-hidden="true" />
                        {appointment.status}
                      </span>
                    </td>
                    <td>
                      <div className="status-action-cell">
                        {nextStep ? (
                          <button
                            type="button"
                            className="btn btn-secondary"
                            style={{
                              padding: '0.38rem 0.72rem',
                              fontSize: '0.78rem',
                            }}
                            disabled={updatingId === appointment._id}
                            onClick={() =>
                              handleStatusUpdate(appointment, nextStep.next)
                            }
                          >
                            {updatingId === appointment._id
                              ? 'Updating...'
                              : nextStep.label}
                          </button>
                        ) : (
                          <span className="queue-sub">No further action</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {doctors.length > 0 && (
        <section
          className="surface-card availability-section"
          aria-label="Doctor availability controls"
        >
          <div className="availability-header">
            <h2 className="availability-title">Clinic Doctor Availability</h2>
            <span className="queue-sub">
              Toggle specialist availability via PATCH /api/v1/doctors/:id
            </span>
          </div>

          <div className="availability-grid">
            {doctors.map((doctor) => (
              <div key={doctor._id} className="availability-item">
                <div>
                  <div className="queue-patient-name">{doctor.name}</div>
                  <div className="queue-sub">
                    {doctor.specialization} · ₹{doctor.consultationFee}
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                  }}
                >
                  <span
                    className={`status-badge ${
                      doctor.isAvailable
                        ? 'status-badge--completed'
                        : 'status-badge--cancelled'
                    }`}
                  >
                    {doctor.isAvailable ? 'Available' : 'Unavailable'}
                  </span>

                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ padding: '0.32rem 0.68rem', fontSize: '0.78rem' }}
                    disabled={updatingId === doctor._id}
                    onClick={() => handleToggleAvailability(doctor)}
                  >
                    {doctor.isAvailable ? 'Set Unavailable' : 'Set Available'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
