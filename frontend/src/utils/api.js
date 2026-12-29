const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export const getToken = () => localStorage.getItem('nivora_token');
export const setToken = (token) => localStorage.setItem('nivora_token', token);
export const clearToken = () => localStorage.removeItem('nivora_token');

async function request(path, options = {}, allowRefresh = true) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (res.status === 401 && allowRefresh && !path.includes('/auth/')) {
    const refreshRes = await fetch(`${API_BASE}/api/v1/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });
    if (refreshRes.ok) {
      const refreshed = await refreshRes.json();
      if (refreshed.token) setToken(refreshed.token);
      return request(path, options, false);
    }
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || 'Request failed');
  }
  return data;
}

export const api = {
  register: (payload) =>
    request('/api/v1/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/api/v1/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/api/v1/auth/logout', { method: 'POST' }),
  getSessions: () => request('/api/v1/auth/sessions'),
  revokeSession: (id) => request(`/api/v1/auth/sessions/${id}`, { method: 'DELETE' }),
  changePassword: (payload) =>
    request('/api/v1/auth/change-password', { method: 'POST', body: JSON.stringify(payload) }),
  requestPasswordReset: (email) =>
    request('/api/v1/auth/password-reset/request', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  getWorkspace: () => request('/api/v1/workspace'),
  getDashboardSummary: (pairId) =>
    request(`/api/v1/dashboard/summary${pairId && pairId !== 'all' ? `?pairId=${pairId}` : ''}`),
  completeOnboarding: (payload) =>
    request('/api/v1/onboarding/complete', { method: 'POST', body: JSON.stringify(payload) }),
  updatePairs: (pairs) =>
    request('/api/v1/pairs', {
      method: 'PUT',
      body: JSON.stringify({
        pairs: pairs.map((p) => ({ id: p.id, email: p.email, phone: p.phone })),
      }),
    }),
  createAccount: (payload) =>
    request('/api/v1/accounts', { method: 'POST', body: JSON.stringify(payload) }),
  updateAccount: (id, payload) =>
    request(`/api/v1/accounts/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteAccount: (id) => request(`/api/v1/accounts/${id}`, { method: 'DELETE' }),
  createVault: (payload) =>
    request('/api/v1/vault', { method: 'POST', body: JSON.stringify(payload) }),
  updateVault: (id, payload) =>
    request(`/api/v1/vault/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteVault: (id) => request(`/api/v1/vault/${id}`, { method: 'DELETE' }),
  createTransaction: (payload) =>
    request('/api/v1/transactions', { method: 'POST', body: JSON.stringify(payload) }),
  importTransactions: (transactions) =>
    request('/api/v1/transactions/import', {
      method: 'POST',
      body: JSON.stringify({ transactions }),
    }),
  deleteTransaction: (id) => request(`/api/v1/transactions/${id}`, { method: 'DELETE' }),
  createGoal: (payload) =>
    request('/api/v1/goals', { method: 'POST', body: JSON.stringify(payload) }),
  updateGoal: (id, payload) =>
    request(`/api/v1/goals/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteGoal: (id) => request(`/api/v1/goals/${id}`, { method: 'DELETE' }),
  contributeGoal: (id, amount, sourceAccountId = null) =>
    request(`/api/v1/goals/${id}/contribute`, {
      method: 'POST',
      body: JSON.stringify({ amount, sourceAccountId }),
    }),
};
