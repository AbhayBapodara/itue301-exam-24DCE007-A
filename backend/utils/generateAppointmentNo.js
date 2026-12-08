import crypto from 'crypto';

/**
 * Generates a unique MediSlot appointment number, e.g. MS-2026-84F2A1.
 */
export function generateAppointmentNo() {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `MS-${year}-${suffix}`;
}
