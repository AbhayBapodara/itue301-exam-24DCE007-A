import { apiRequest, IS_BACKEND_CONNECTED } from './apiClient';
import { DOCTORS_SEED, INITIAL_APPOINTMENTS } from './mockData';

/**
 * Fetch available clinic doctors.
 * Target backend endpoint: GET /api/doctors
 */
export async function getDoctors(token) {
  if (IS_BACKEND_CONNECTED) {
    return apiRequest('/doctors', { method: 'GET', token });
  }

  return [...DOCTORS_SEED];
}

/**
 * Fetch appointments for patient or doctor view.
 * Target backend endpoint: GET /api/appointments
 */
export async function getAppointments(token) {
  if (IS_BACKEND_CONNECTED) {
    return apiRequest('/appointments', { method: 'GET', token });
  }

  return [...INITIAL_APPOINTMENTS];
}

/**
 * Create a new appointment.
 * Target backend endpoint: POST /api/appointments
 */
export async function createAppointment(payload, token) {
  if (IS_BACKEND_CONNECTED) {
    return apiRequest('/appointments', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    });
  }

  const randomCode = Math.floor(1050 + Math.random() * 8900);
  return {
    appointmentNo: `MS-2026-${randomCode}`,
    patientName: payload.patientName || 'Aarav Patel',
    doctorId: payload.doctorId,
    doctorName: payload.doctorName,
    date: payload.date,
    timeSlot: payload.timeSlot,
    visitType: payload.visitType,
    status: 'booked',
    fee: payload.fee,
    isPlaceholder: true,
  };
}

/**
 * Cancel a booked appointment.
 * Target backend endpoint: PATCH /api/appointments/:appointmentNo/cancel
 */
export async function cancelAppointment(appointmentNo, token) {
  if (IS_BACKEND_CONNECTED) {
    return apiRequest(`/appointments/${appointmentNo}/cancel`, {
      method: 'PATCH',
      token,
    });
  }

  return {
    appointmentNo,
    status: 'cancelled',
    isPlaceholder: true,
  };
}

/**
 * Update appointment consultation status (Doctor action).
 * Target backend endpoint: PATCH /api/appointments/:appointmentNo/status
 */
export async function updateAppointmentStatus(appointmentNo, status, token) {
  if (IS_BACKEND_CONNECTED) {
    return apiRequest(`/appointments/${appointmentNo}/status`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ status }),
    });
  }

  return {
    appointmentNo,
    status,
    isPlaceholder: true,
  };
}
