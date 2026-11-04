import { apiFetch, readApiError } from './api';

export const login = async (email, password) => {
  const response = await apiFetch('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('Too many login attempts. Please wait 15 minutes and try again.');
    }
    throw new Error(await readApiError(response, 'Login failed.'));
  }

  return (await response.json()).data;
};

export const signup = async (name, email, password) => {
  const response = await apiFetch('/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  });

  if (!response.ok) {
    throw new Error(await readApiError(response, 'Registration failed.'));
  }

  return (await response.json()).data;
};

export const fetchCurrentUser = async () => {
  try {
    const response = await apiFetch('/auth/me');
    if (!response.ok) return null;
    const body = await response.json();
    return body.data?.user || null;
  } catch {
    return null;
  }
};

export const logout = async () => {
  const response = await apiFetch('/auth/logout', { method: 'POST' });
  if (!response.ok) {
    throw new Error(await readApiError(response, 'Logout failed.'));
  }
};
