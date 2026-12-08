import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  cancelAppointment,
  getMyAppointments,
} from '../services/appointmentService';
import { APPOINTMENT_STATUSES, VISIT_TYPES } from '../services/constants';
import './MyAppointmentsPage.css';

export default function MyAppointmentsPage() {
  useDocumentTitle('My Appointments — MediSlot');
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [visitTypeFilter, setVisitTypeFilter] = useState('all');
  const [actionNotice, setActionNotice] = useState('');

  useEffect(() => {
    let active = true;

    async function loadAppointments() {
      setLoading(true);
      setError('');
      try {
        const list = await getMyAppointments(token);
        if (active) {
          setAppointments(list);
        }
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setError('Unable to load your appointments. Please try again.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadAppointments();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  // Combine both Status and Visit Type filters on the already fetched array
  const filteredAppointments = appointments.filter((appointment) => {
    const matchesStatus =
      statusFilter === 'all' || appointment.status === statusFilter;
    const matchesVisitType =
      visitTypeFilter === 'all' || appointment.visitType === visitTypeFilter;

    return matchesStatus && matchesVisitType;
  });

  async function handleCancel(appointmentNo) {
    const target = appointments.find(
      (item) => item.appointmentNo === appointmentNo
    );
    if (!target) return;

    setError('');
    try {
      const updated = await cancelAppointment(target._id, token);
      // Update only the cancelled appointment in state from the server response
      setAppointments((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      setActionNotice(`Appointment ${appointmentNo} has been cancelled.`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Unable to cancel appointment.');
    }
  }

  function resetFilters() {
    setStatusFilter('all');
    setVisitTypeFilter('all');
  }

  const hasActiveFilters =
    statusFilter !== 'all' || visitTypeFilter !== 'all';

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <span className="eyebrow">Patient Schedule Ledger</span>
          <h1 className="page-title">My Appointments</h1>
          <p className="page-subtitle">
            Review upcoming and past consultations, filter by consultation
            status or visit format, and cancel booked appointments when needed.
          </p>
        </div>

        <Link to="/book" className="btn btn-primary">
          + Book New Appointment
        </Link>
      </div>

      {actionNotice && (
        <div className="booking-banner" role="status">
          <span>{actionNotice}</span>
          <button
            type="button"
            className="btn btn-outline"
            style={{ padding: '0.3rem 0.7rem', fontSize: '0.78rem' }}
            onClick={() => setActionNotice('')}
          >
            Dismiss
          </button>
        </div>
      )}

      {error && appointments.length > 0 && (
        <div className="form-error" style={{ marginBottom: '1.25rem' }}>
          {error}
        </div>
      )}

      <div className="surface-card filter-toolbar">
        <div className="filter-controls">
          <div className="filter-group">
            <label htmlFor="status-filter" className="field-label">
              Status Filter
            </label>
            <select
              id="status-filter"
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

          <div className="filter-group">
            <label htmlFor="visit-type-filter" className="field-label">
              Visit Type Filter
            </label>
            <select
              id="visit-type-filter"
              className="field-control"
              value={visitTypeFilter}
              onChange={(e) => setVisitTypeFilter(e.target.value)}
            >
              <option value="all">All Visit Types</option>
              {VISIT_TYPES.map((typeOption) => (
                <option key={typeOption} value={typeOption}>
                  {typeOption === 'video' ? 'Video' : 'In-Person'}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="filter-summary">
          <span>
            Showing {filteredAppointments.length} of {appointments.length}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '0.42rem 0.8rem', fontSize: '0.8rem' }}
              onClick={resetFilters}
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="surface-card empty-state">
          <p className="empty-state-desc">Loading appointments...</p>
        </div>
      ) : error && appointments.length === 0 ? (
        <div className="surface-card empty-state">
          <h2 className="empty-state-title">Could not retrieve schedule</h2>
          <p className="empty-state-desc">{error}</p>
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="surface-card empty-state">
          <h2 className="empty-state-title">No matching appointments</h2>
          <p className="empty-state-desc">
            Try clearing the status or visit type filter, or schedule a new
            clinic consultation.
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={resetFilters}
            >
              Clear Filters
            </button>
          ) : (
            <Link to="/book" className="btn btn-primary">
              Book an Appointment
            </Link>
          )}
        </div>
      ) : (
        <div className="appointments-list">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment._id || appointment.appointmentNo}
              appointmentNo={appointment.appointmentNo}
              doctorName={appointment.doctorId?.name || 'Clinic Specialist'}
              date={appointment.date}
              timeSlot={appointment.timeSlot}
              visitType={appointment.visitType}
              status={appointment.status}
              fee={appointment.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
