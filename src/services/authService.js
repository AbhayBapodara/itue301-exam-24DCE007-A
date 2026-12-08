import { apiRequest, IS_BACKEND_CONNECTED } from './apiClient';

/**
 * Placeholder authentication service.
 * Target backend endpoint: POST /api/auth/login
 */
export async function loginRequest({ email, password, role }) {
  if (IS_BACKEND_CONNECTED) {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, role }),
    });
  }

  // Frontend placeholder response while backend API is pending
  const normalizedRole = role === 'doctor' ? 'doctor' : 'patient';
  const defaultName =
    normalizedRole === 'doctor' ? 'Dr. Ananya Deshmukh' : 'Aarav Patel';

  const displayName = email
    ? email
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (ch) => ch.toUpperCase())
    : defaultName;

  return {
    user: {
      id: normalizedRole === 'doctor' ? 'doc-1' : 'pat-101',
      name: normalizedRole === 'doctor' && !email ? defaultName : displayName,
      email:
        email ||
        (normalizedRole === 'doctor'
          ? 'doctor@medislot.clinic'
          : 'patient@medislot.clinic'),
      department:
        normalizedRole === 'doctor' ? 'Internal Medicine' : 'Outpatient Care',
    },
    token: `placeholder-jwt-${normalizedRole}-${Date.now()}`,
    role: normalizedRole,
    isPlaceholder: true,
  };
}

/**
 * Placeholder logout service.
 * Target backend endpoint: POST /api/auth/logout
 */
export async function logoutRequest(token) {
  if (IS_BACKEND_CONNECTED) {
    return apiRequest('/auth/logout', {
      method: 'POST',
      token,
    });
  }

  return { success: true, isPlaceholder: true };
}
