import { useState } from 'react';
import { formatDateDDMMYYYY } from '../components/AppointmentCard';
import { useAppointments } from '../context/AppointmentContext';
import { useAuth } from '../context/AuthContext';
import { APPOINTMENT_STATUSES } from '../services/mockData';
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
  const { user } = useAuth();
  const { appointments, loading, changeAppointmentStatus } = useAppointments();

  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusNotice, setStatusNotice] = useState('');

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
    const matchesSearch =
      !query ||
      appointment.appointmentNo.toLowerCase().includes(query) ||
      (appointment.patientName || '').toLowerCase().includes(query) ||
      appointment.doctorName.toLowerCase().includes(query);

    return matchesStatus && matchesSearch;
  });

  async function handleStatusUpdate(appointmentNo, nextStatus) {
    await changeAppointmentStatus(appointmentNo, nextStatus);
    setStatusNotice(
      `Updated ${appointmentNo} status to "${nextStatus}".`
    );
  }

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <span className="eyebrow">Clinical Queue Console</span>
          <h1 className="page-title">Doctor Panel</h1>
          <p className="page-subtitle">
            Active schedule for {user?.name || 'Clinician'}. Review patient
            appointments and advance consultation workflow statuses.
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
              Adjust your status filter or search query to view clinic slots.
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
                <th>Update Workflow</th>
              </tr>
            </thead>
            <tbody>
              {visibleAppointments.map((appointment) => {
                const isVideo =
                  String(appointment.visitType).toLowerCase() === 'video';
                const quickAction = NEXT_STATUS_ACTION[appointment.status];
                const badgeClass =
                  STATUS_BADGE_CLASS[appointment.status] ||
                  'status-badge--cancelled';

                return (
                  <tr key={appointment.appointmentNo}>
                    <td>
                      <span className="appointment-no">
                        {appointment.appointmentNo}
                      </span>
                    </td>
                    <td>
                      <div className="queue-patient-name">
                        {appointment.patientName || 'Patient'}
                      </div>
                      <div className="queue-sub">{appointment.doctorName}</div>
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
                        {quickAction && (
                          <button
                            type="button"
                            className="btn btn-secondary"
                            style={{
                              padding: '0.38rem 0.72rem',
                              fontSize: '0.78rem',
                            }}
                            onClick={() =>
                              handleStatusUpdate(
                                appointment.appointmentNo,
                                quickAction.next
                              )
                            }
                          >
                            {quickAction.label}
                          </button>
                        )}
                        <select
                          aria-label={`Update status for ${appointment.appointmentNo}`}
                          className="status-select-compact"
                          value={appointment.status}
                          onChange={(e) =>
                            handleStatusUpdate(
                              appointment.appointmentNo,
                              e.target.value
                            )
                          }
                        >
                          {APPOINTMENT_STATUSES.map((statusOption) => (
                            <option key={statusOption} value={statusOption}>
                              {statusOption}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
