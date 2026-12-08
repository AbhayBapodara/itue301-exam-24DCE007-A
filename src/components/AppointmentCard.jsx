import './AppointmentCard.css';

const STATUS_CLASS_MAP = {
  booked: 'status-badge--booked',
  'checked-in': 'status-badge--checked-in',
  'in-consultation': 'status-badge--in-consultation',
  completed: 'status-badge--completed',
  cancelled: 'status-badge--cancelled',
};

/**
 * Formats YYYY-MM-DD (or Date / ISO string) strictly as DD/MM/YYYY
 * without timezone drift.
 */
export function formatDateDDMMYYYY(value) {
  if (!value) return '--/--/----';

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) {
      return trimmed;
    }
    const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) {
      const [, year, month, day] = isoMatch;
      return `${day}/${month}/${year}`;
    }
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);

  const day = String(parsed.getDate()).padStart(2, '0');
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const year = parsed.getFullYear();
  return `${day}/${month}/${year}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const normalizedStatus = String(status || '').toLowerCase();
  const normalizedVisit = String(visitType || '').toLowerCase();
  const isVideo = normalizedVisit === 'video';
  const isBooked = normalizedStatus === 'booked';
  const badgeClass =
    STATUS_CLASS_MAP[normalizedStatus] || 'status-badge--cancelled';

  return (
    <article
      className={`appointment-card ${
        normalizedStatus === 'cancelled' ? 'status-cancelled' : ''
      }`}
    >
      <div className="appointment-card-top">
        <div>
          <div className="appointment-id-row">
            <span className="appointment-no">{appointmentNo}</span>
            {isVideo && <span className="video-tag">VIDEO</span>}
          </div>
          <h3 className="doctor-name">{doctorName}</h3>
        </div>

        <span className={`status-badge ${badgeClass}`}>
          <span className="status-dot" aria-hidden="true" />
          {normalizedStatus}
        </span>
      </div>

      <div className="appointment-meta-grid">
        <div className="meta-cell">
          <span className="meta-label">Date</span>
          <span className="meta-value">{formatDateDDMMYYYY(date)}</span>
        </div>

        <div className="meta-cell">
          <span className="meta-label">Time Slot</span>
          <span className="meta-value">{timeSlot}</span>
        </div>

        <div className="meta-cell">
          <span className="meta-label">Visit Type</span>
          <span className="meta-value">
            {isVideo ? 'Video Consultation' : 'In-Person Visit'}
          </span>
        </div>

        <div className="meta-cell">
          <span className="meta-label">Consultation Fee</span>
          <span className="meta-value meta-value--fee">₹{fee}</span>
        </div>
      </div>

      {isBooked && typeof onCancel === 'function' && (
        <div className="appointment-card-footer">
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel Appointment
          </button>
        </div>
      )}
    </article>
  );
}
