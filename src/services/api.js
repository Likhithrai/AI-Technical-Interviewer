export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD ? '/api/v1' : 'http://localhost:5000/api/v1')
).replace(/\/$/, '');

let refreshRequest;

const refreshAccessToken = async () => {
  if (!refreshRequest) {
    refreshRequest = fetch(`${API_BASE_URL}/auth/refresh-token`, {
      method: 'POST',
      credentials: 'include'
    })
      .then(async (response) => {
        if (!response.ok) return null;
        return true;
      })
      .finally(() => {
        refreshRequest = null;
      });
  }
  return refreshRequest;
};

export const apiFetch = async (path, options = {}) => {
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const makeRequest = () => {
    const headers = new Headers(options.headers || {});
    headers.delete('Authorization');
    return fetch(url, {
      ...options,
      headers,
      credentials: 'include',
      signal: options.signal || AbortSignal.timeout(90_000)
    });
  };

  const response = await makeRequest();
  const isAuthEndpoint = path.startsWith('/auth/login') ||
    path.startsWith('/auth/register') ||
    path.startsWith('/auth/refresh-token');

  if (response.status !== 401 || isAuthEndpoint) return response;

  const refreshed = await refreshAccessToken();
  if (!refreshed) return response;

  return makeRequest();
};

export const readApiError = async (response, fallback) => {
  try {
    const body = await response.json();
    return body.message || fallback;
  } catch {
    return fallback;
  }
};
