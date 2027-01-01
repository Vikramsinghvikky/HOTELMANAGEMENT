const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
const WS_BASE = API_BASE.replace(/^http/, 'ws');

export function getAuthToken(isOwnerRoute = false) {
  if (isOwnerRoute) return localStorage.getItem('owner_token');
  return localStorage.getItem('staff_token') || localStorage.getItem('owner_token');
}

async function request(path, options = {}) {
  const isOwnerPath = path.startsWith('/api/owner');
  const token = getAuthToken(isOwnerPath);
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401 && !path.includes('/login')) {
    if (isOwnerPath) localStorage.removeItem('owner_token');
    else localStorage.removeItem('staff_token');
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(
      typeof err.detail === 'string' ? err.detail : err.detail?.detail || 'API request failed'
    );
  }
  return res.json();
}

export const api = {
  staffLogin: (payload) =>
    request('/api/staff/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  ownerLogin: (payload) =>
    request('/api/owner/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getTables: () => request('/api/tables'),
  getMenu: () => request('/api/menu'),
  getActiveOrders: () => request('/api/orders/active'),

  toggleMenuStock: (itemId) =>
    request(`/api/menu/${itemId}/stock`, { method: 'PATCH' }),

  cancelOrderBatch: (batchId) =>
    request(`/api/orders/batch/${batchId}/cancel`, { method: 'POST' }),

  updateKitchenStatus: (batchId, status) =>
    request(`/api/kitchen/batch/${batchId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  generateBill: (tableNo) =>
    request(`/api/billing/${tableNo}/generate`, { method: 'POST' }),

  markBillPaid: (tableNo, paymentMethod) =>
    request(`/api/billing/${tableNo}/mark-paid`, {
      method: 'POST',
      body: JSON.stringify({ payment_method: paymentMethod, webhook_verified: true }),
    }),

  resetTable: (tableNo) =>
    request(`/api/admin/table/${tableNo}/reset`, { method: 'POST' }),

  getOwnerAnalytics: () => request('/api/owner/analytics'),
  getOwnerReviews: () => request('/api/owner/reviews'),
  getOwnerStaff: () => request('/api/owner/staff'),
  getOwnerSecurityEvents: () => request('/api/owner/security-events'),
  getOwnerLocation: () => request('/api/owner/location'),
  updateOwnerLocation: (payload) =>
    request('/api/owner/location', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getWaiterPendingApprovals: (scope = 'all') =>
    request(`/api/waiter/pending-approvals?scope=${encodeURIComponent(scope)}`),

  approveWaiterBatch: (batchId, reassignToMe = false) =>
    request(`/api/waiter/batch/${batchId}/approve`, {
      method: 'POST',
      body: JSON.stringify({ reassign_to_me: reassignToMe }),
    }),

  rejectWaiterBatch: (batchId, reason) =>
    request(`/api/waiter/batch/${batchId}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),

  toggleWaiterShift: (isOnShift) =>
    request('/api/waiter/shift-status', {
      method: 'PATCH',
      body: JSON.stringify({ is_on_shift: isOnShift }),
    }),

  assignTableWaiter: (tableNo, waiterId) =>
    request(`/api/admin/table/${tableNo}/assign-waiter`, {
      method: 'PATCH',
      body: JSON.stringify({ waiter_id: waiterId }),
    }),

  getKitchenBatches: () => request('/api/kitchen/batches'),
  getKitchenMenuStock: () => request('/api/kitchen/menu/stock'),
  toggleKitchenMenuStock: (itemId, is_available, reason) =>
    request(`/api/kitchen/menu/${itemId}/stock`, {
      method: 'PATCH',
      body: JSON.stringify({ is_available, reason }),
    }),

  getOwnerMenuEngineering: (days = 30) =>
    request(`/api/owner/ai/menu-engineering?window_days=${days}`),
  generateOwnerCombos: () =>
    request('/api/owner/ai/combos/generate', { method: 'POST' }),
  approveOwnerCombo: (id) =>
    request(`/api/owner/ai/combos/${id}/approve`, { method: 'POST' }),
  dismissOwnerCombo: (id) =>
    request(`/api/owner/ai/combos/${id}/dismiss`, { method: 'POST' }),
  getOwnerDemandForecast: (days = 7) =>
    request(`/api/owner/ai/demand-forecast?days=${days}`),
  retrainOwnerAI: () =>
    request('/api/owner/ai/retrain', { method: 'POST' }),
  getOwnerModelRuns: () => request('/api/owner/ai/model-runs'),
};

export function connectWS(channelPath, onMessage) {
  let ws = null;
  try {
    ws = new WebSocket(`${WS_BASE}${channelPath}`);
    ws.onmessage = (event) => {
      try {
        onMessage(JSON.parse(event.data));
      } catch {
        // ignore
      }
    };
  } catch {
    // ignore
  }
  return () => {
    if (ws) ws.close();
  };
}
