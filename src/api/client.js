const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000').replace(/\/+$/, '');

export const apiUrl = (path) => `${BASE_URL}${path}`;

export const TOKEN_KEY = 'cooktech_admin_token';
export const ADMIN_KEY = 'cooktech_admin_admin';

export class ApiError extends Error {
  constructor(message, { status = 0, data = null, isNetwork = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
    this.isNetwork = isNetwork;
  }
}

function buildUrl(path, params) {
  let search = '';
  if (params) {
    const usp = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') usp.append(key, value);
    });
    search = usp.toString();
  }
  return `${BASE_URL}${path}${search ? `?${search}` : ''}`;
}

export async function request(path, { method = 'GET', params, body, auth = true, formData = false } = {}) {
  const headers = {};
  if (auth) {
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  if (body !== undefined && !formData) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(buildUrl(path, params), {
      method,
      headers,
      body: formData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      `Could not reach the Cooktech server at ${BASE_URL}. Check that the backend is running and the address is correct.`,
      { isNetwork: true }
    );
  }

  if (res.status === 401 && auth) {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(ADMIN_KEY);
  }

  const type = res.headers.get('Content-Type') || '';
  let payload = null;
  if (type.includes('application/json')) {
    try {
      payload = await res.json();
    } catch {
      payload = null;
    }
  }

  if (!res.ok) {
    if (res.status === 401 && auth) {
      window.location.assign('/');
    }
    const message = payload?.message || `Request failed (HTTP ${res.status}).`;
    throw new ApiError(message, { status: res.status, data: payload });
  }

  if (payload && payload.success === false) {
    throw new ApiError(payload.message || 'The server rejected the request.', {
      status: res.status,
      data: payload,
    });
  }
  if (payload && payload.success === true) return payload.data;
  return payload;
}
