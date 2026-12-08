import { apiRequest } from './apiClient';

export async function getDoctors() {
  const data = await apiRequest('/doctors', {
    method: 'GET',
    skipUnauthorizedHandler: true,
  });
  return data.doctors || [];
}

export async function updateDoctor(doctorId, updates, token) {
  const data = await apiRequest(`/doctors/${doctorId}`, {
    method: 'PATCH',
    token,
    body: JSON.stringify(updates),
  });
  return data.doctor;
}

export async function createAppointment(payload, token) {
  const data = await apiRequest('/appointments', {
    method: 'POST',
    token,
    body: JSON.stringify(payload),
  });
  return data.appointment;
}

export async function getMyAppointments(token) {
  const data = await apiRequest('/appointments/my', {
    method: 'GET',
    token,
  });
  return data.appointments || [];
}

export async function getDoctorAppointments(token) {
  const data = await apiRequest('/appointments/doctor', {
    method: 'GET',
    token,
  });
  return data.appointments || [];
}

export async function cancelAppointment(appointmentId, token) {
  const data = await apiRequest(`/appointments/${appointmentId}/cancel`, {
    method: 'PATCH',
    token,
  });
  return data.appointment;
}

export async function updateAppointmentStatus(appointmentId, status, token) {
  const data = await apiRequest(`/appointments/${appointmentId}/status`, {
    method: 'PATCH',
    token,
    body: JSON.stringify({ status }),
  });
  return data.appointment;
}
