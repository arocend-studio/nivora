const API_BASE = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');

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
  getBudgets: () => request('/api/v1/budgets'),
  createBudget: (payload) =>
    request('/api/v1/budgets', { method: 'POST', body: JSON.stringify(payload) }),
  deleteBudget: (id) => request(`/api/v1/budgets/${id}`, { method: 'DELETE' }),
  getSubscriptions: () => request('/api/v1/subscriptions'),
  createSubscription: (payload) =>
    request('/api/v1/subscriptions', { method: 'POST', body: JSON.stringify(payload) }),
  updateSubscription: (id, payload) =>
    request(`/api/v1/subscriptions/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteSubscription: (id) => request(`/api/v1/subscriptions/${id}`, { method: 'DELETE' }),
  recordSubscriptionPayment: (id) =>
    request(`/api/v1/subscriptions/${id}/record-payment`, { method: 'POST' }),
  getCalendar: () => request('/api/v1/calendar'),
  getNotifications: () => request('/api/v1/notifications'),
  getReportsSummary: () => request('/api/v1/reports/summary'),
  getInvestments: () => request('/api/v1/investments'),
  createInvestment: (payload) =>
    request('/api/v1/investments', { method: 'POST', body: JSON.stringify(payload) }),
  deleteInvestment: (id) => request(`/api/v1/investments/${id}`, { method: 'DELETE' }),
  getLiabilities: () => request('/api/v1/liabilities'),
  createLiability: (payload) =>
    request('/api/v1/liabilities', { method: 'POST', body: JSON.stringify(payload) }),
  deleteLiability: (id) => request(`/api/v1/liabilities/${id}`, { method: 'DELETE' }),
  simulateDebt: (payload) =>
    request('/api/v1/liabilities/simulate', { method: 'POST', body: JSON.stringify(payload) }),
  getDocuments: () => request('/api/v1/documents'),
  uploadDocument: async (formData) => {
    const token = getToken();
    const res = await fetch(`${API_BASE}/api/v1/documents`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      credentials: 'include',
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || 'Upload failed');
    return data;
  },
  downloadDocument: async (id, filename) => {
    const token = getToken();
    const res = await fetch(`${API_BASE}/api/v1/documents/${id}/download`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      credentials: 'include',
    });
    if (!res.ok) throw new Error('Download failed');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },
  deleteDocument: (id) => request(`/api/v1/documents/${id}`, { method: 'DELETE' }),
  getIntelligenceOverview: () => request('/api/v1/intelligence/overview'),
  askIntelligence: (question) =>
    request('/api/v1/intelligence/ask', {
      method: 'POST',
      body: JSON.stringify({ question }),
    }),
  setupMfa: () => request('/api/v1/auth/mfa/setup', { method: 'POST' }),
  enableMfa: (code) =>
    request('/api/v1/auth/mfa/enable', {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),
  disableMfa: (code) =>
    request('/api/v1/auth/mfa/disable', {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),
  getAuditLogs: () => request('/api/v1/auth/audit-logs'),
  deleteUserAccount: (password) =>
    request('/api/v1/auth/account', {
      method: 'DELETE',
      body: JSON.stringify({ password }),
    }),
};
