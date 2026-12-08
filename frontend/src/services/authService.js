import { apiRequest } from './apiClient';

export async function registerRequest({ name, email, password, phone }) {
  return apiRequest('/auth/register', {
    method: 'POST',
    skipUnauthorizedHandler: true,
    body: JSON.stringify({ name, email, password, phone }),
  });
}

export async function loginRequest({ email, password }) {
  return apiRequest('/auth/login', {
    method: 'POST',
    skipUnauthorizedHandler: true,
    body: JSON.stringify({ email, password }),
  });
}
