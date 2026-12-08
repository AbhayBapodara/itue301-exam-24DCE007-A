/**
 * API Client Configuration (Frontend Placeholder Layer)
 * ---------------------------------------------------------------------------
 * Backend endpoints are NOT connected yet. Service modules use this shared
 * configuration so real fetch() calls can be enabled once the backend exists.
 */

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const IS_BACKEND_CONNECTED = false;

/**
 * Placeholder request wrapper showing expected headers and error handling
 * for future backend integration.
 */
export async function apiRequest(endpoint, options = {}) {
  const { token, headers = {}, ...restOptions } = options;

  const requestHeaders = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };

  if (!IS_BACKEND_CONNECTED) {
    throw new Error(
      `Backend not connected yet. Placeholder triggered for ${API_BASE_URL}${endpoint}`
    );
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...restOptions,
    headers: requestHeaders,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.message || `Request failed (${response.status})`);
  }

  return response.json();
}
