const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export const getToken = () => localStorage.getItem('nivora_token');
export const setToken = (token) => localStorage.setItem('nivora_token', token);
export const clearToken = () => localStorage.removeItem('nivora_token');

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || 'Request failed');
  }
  return data;
}

export const api = {
  register: (payload) =>
    request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getWorkspace: () => request('/api/workspace'),
  updatePairs: (pairs) =>
    request('/api/pairs', {
      method: 'PUT',
      body: JSON.stringify({
        pairs: pairs.map((p) => ({ id: p.id, email: p.email, phone: p.phone })),
      }),
    }),
  createVault: (payload) =>
    request('/api/vault', { method: 'POST', body: JSON.stringify(payload) }),
  deleteVault: (id) => request(`/api/vault/${id}`, { method: 'DELETE' }),
  createTransaction: (payload) =>
    request('/api/transactions', { method: 'POST', body: JSON.stringify(payload) }),
  deleteTransaction: (id) => request(`/api/transactions/${id}`, { method: 'DELETE' }),
  createGoal: (payload) =>
    request('/api/goals', { method: 'POST', body: JSON.stringify(payload) }),
  contributeGoal: (id, amount) =>
    request(`/api/goals/${id}/contribute`, {
      method: 'POST',
      body: JSON.stringify({ amount }),
    }),
};
