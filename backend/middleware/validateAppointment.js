import {
  ALLOWED_TIME_SLOTS,
  ALLOWED_VISIT_TYPES,
} from '../models/Appointment.js';

export function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body || {};
  const errors = [];

  if (!doctorId || typeof doctorId !== 'string') {
    errors.push('doctorId is required.');
  }

  if (!date || typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    errors.push('date must be provided in YYYY-MM-DD format.');
  } else {
    const parsed = new Date(`${date}T00:00:00Z`);
    if (Number.isNaN(parsed.getTime())) {
      errors.push('date is not a valid calendar date.');
    }
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    errors.push(
      `timeSlot must be one of: ${ALLOWED_TIME_SLOTS.join(', ')}.`
    );
  }

  if (!visitType || !ALLOWED_VISIT_TYPES.includes(visitType)) {
    errors.push(
      `visitType must be one of: ${ALLOWED_VISIT_TYPES.join(', ')}.`
    );
  }

  if (errors.length > 0) {
    return res.status(400).json({
      message: errors[0],
      errors,
    });
  }

  next();
}
