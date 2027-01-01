const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

async function request(path, options = {}) {
  const token = localStorage.getItem('owner_token');
  const isForm = options.body instanceof FormData;
  const headers = {
    ...(isForm ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(new Error('Request timed out')),
    options.timeoutMs || 15000
  );
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
    if (res.status === 401 && !path.includes('/login')) {
      localStorage.removeItem('owner_token');
    }
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(typeof err.detail === 'string' ? err.detail : err.detail?.detail || 'Request failed');
    }
    return res.json();
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new Error('Server timed out — please check that the backend is running and retry.');
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

export const api = {
  ownerLogin: (payload) =>
    request('/api/owner/login', { method: 'POST', body: JSON.stringify(payload) }),
  getAnalytics: () => request('/api/owner/analytics'),
  getMenu: () => request('/api/owner/menu'),
  createMenuItem: (payload) =>
    request('/api/owner/menu', { method: 'POST', body: JSON.stringify(payload) }),
  updateMenuItem: (id, payload) =>
    request(`/api/owner/menu/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  patchMenuPrice: (id, payload) =>
    request(`/api/owner/menu/${id}/price`, { method: 'PATCH', body: JSON.stringify(payload) }),
  undoMenuAudit: (logId) =>
    request(`/api/owner/menu/audit-logs/${logId}/undo`, { method: 'POST' }),
  createStaff: (payload) =>
    request('/api/owner/staff', { method: 'POST', body: JSON.stringify(payload) }),
  updateStaff: (id, payload) =>
    request(`/api/owner/staff/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  getStaffAuditLogs: () => request('/api/owner/staff/audit-logs'),
  undoStaffAudit: (logId) =>
    request(`/api/owner/staff/audit-logs/${logId}/undo`, { method: 'POST' }),
  toggleStock: (id, is_available, reason) =>
    request(`/api/kitchen/menu/${id}/stock`, {
      method: 'PATCH',
      body: JSON.stringify({ is_available, reason }),
    }),
  archiveMenuItem: (id) => request(`/api/owner/menu/${id}`, { method: 'DELETE' }),
  uploadDishImage: (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return request('/api/owner/uploads/dish-image', { method: 'POST', body: fd, timeoutMs: 20000 });
  },
  getAuditLogs: () => request('/api/owner/menu/audit-logs'),
  getCombos: () => request('/api/owner/combos'),
  createCombo: (payload) =>
    request('/api/owner/combos', { method: 'POST', body: JSON.stringify(payload) }),
  toggleCombo: (id) => request(`/api/owner/combos/${id}/toggle`, { method: 'PATCH' }),
  deleteCombo: (id) => request(`/api/owner/combos/${id}`, { method: 'DELETE' }),
  getPendingApprovals: () => request('/api/waiter/pending-approvals?scope=all'),
  approveBatch: (id) =>
    request(`/api/waiter/batch/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify({ reassign_to_me: true }),
    }),
  rejectBatch: (id, reason) =>
    request(`/api/waiter/batch/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),
  getStaff: () => request('/api/owner/staff'),
  getTables: () => request('/api/tables'),
  assignWaiter: (tableNo, waiterId) =>
    request(`/api/admin/table/${tableNo}/assign-waiter`, {
      method: 'PATCH',
      body: JSON.stringify({ waiter_id: waiterId }),
    }),
  getLocation: () => request('/api/owner/location'),
  updateLocation: (payload) =>
    request('/api/owner/location', { method: 'PUT', body: JSON.stringify(payload) }),
  getSecurityEvents: () => request('/api/owner/security-events'),
  getMenuEngineering: () => request('/api/owner/ai/menu-engineering?window_days=30'),
  generateCombos: () => request('/api/owner/ai/combos/generate', { method: 'POST' }),
  approveAICombo: (id) => request(`/api/owner/ai/combos/${id}/approve`, { method: 'POST' }),
  dismissAICombo: (id) => request(`/api/owner/ai/combos/${id}/dismiss`, { method: 'POST' }),
  getDemandForecast: () => request('/api/owner/ai/demand-forecast?days=7'),
  retrainAI: () => request('/api/owner/ai/retrain', { method: 'POST' }),
  getModelRuns: () => request('/api/owner/ai/model-runs'),
  getSystemHealth: () => request('/api/owner/system-health'),
  runBackup: () => request('/api/owner/backup/run', { method: 'POST', timeoutMs: 20000 }),
  getReviews: () => request('/api/owner/reviews'),
};
