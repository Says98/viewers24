import { ADMIN_AUTH_API_URL } from './config';

/**
 * Admin Login API call
 */
export const loginAdminApi = async (username, password) => {
  const response = await fetch(`${ADMIN_AUTH_API_URL}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ username, password })
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || 'Invalid username or password');
  }

  return data;
};

/**
 * Verify Admin JWT session API call
 */
export const verifySessionApi = async (token) => {
  const response = await fetch(`${ADMIN_AUTH_API_URL}/verify`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || 'Token verification failed');
  }

  return data;
};
