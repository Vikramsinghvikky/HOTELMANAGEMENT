const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
const WS_BASE = API_BASE.replace(/^http/, 'ws');

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'API request failed');
  }
  return res.json();
}

export const api = {
  verifyTable: (tableNo, { lat, lng, pin }) =>
    request(`/api/table/${tableNo}/verify`, {
      method: 'POST',
      body: JSON.stringify({ lat, lng, pin }),
    }),

  getTables: () => request('/api/tables'),
  getMenu: () => request('/api/menu'),
  getActiveOrders: () => request('/api/orders/active'),

  toggleMenuStock: (itemId) =>
    request(`/api/menu/${itemId}/stock`, { method: 'PATCH' }),

  createOrderBatch: (payload) =>
    request('/api/orders/batch', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  cancelOrderBatch: (batchId) =>
    request(`/api/orders/batch/${batchId}/cancel`, { method: 'POST' }),

  updateKitchenStatus: (batchId, status) =>
    request(`/api/kitchen/batch/${batchId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  requestBill: (tableNo) =>
    request(`/api/table/${tableNo}/request-bill`, { method: 'POST' }),

  generateBill: (tableNo) =>
    request(`/api/billing/${tableNo}/generate`, { method: 'POST' }),

  markBillPaid: (tableNo, paymentMethod) =>
    request(`/api/billing/${tableNo}/mark-paid`, {
      method: 'POST',
      body: JSON.stringify({ payment_method: paymentMethod, webhook_verified: true }),
    }),

  resetTable: (tableNo) =>
    request(`/api/admin/table/${tableNo}/reset`, { method: 'POST' }),
};

export function connectWS(channelPath, onMessage) {
  let ws = null;
  let closed = false;

  try {
    ws = new WebSocket(`${WS_BASE}${channelPath}`);
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onMessage(data);
      } catch {
        // ignore non-JSON
      }
    };
  } catch {
    // ignore connection errors when offline
  }

  return () => {
    closed = true;
    if (ws && !closed) ws.close();
    else if (ws) ws.close();
  };
}
