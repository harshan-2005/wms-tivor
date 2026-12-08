// Thin wrapper over the NestJS API (proxied through Vite at /api).
async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const msg = Array.isArray(data?.message) ? data.message.join(', ') : data?.message;
    throw new Error(msg || `Request failed (${res.status})`);
  }
  return data;
}

const send = (method, body) => ({ method, body: JSON.stringify(body) });

export const api = {
  users: () => request('/users'),
  bridges: () => request('/bridges'),

  listEntries: ({ vehicleNumber, transactionType } = {}) => {
    const q = new URLSearchParams();
    if (vehicleNumber) q.set('vehicleNumber', vehicleNumber);
    if (transactionType) q.set('transactionType', transactionType);
    const s = q.toString();
    return request(`/weighing${s ? `?${s}` : ''}`);
  },
  getEntry: (id) => request(`/weighing/${id}`),
  createEntry: (body) => request('/weighing', send('POST', body)),
  addLine: (id, body) => request(`/weighing/${id}/lines`, send('POST', body)),
  saveWeight: (id, lineId, body) =>
    request(`/weighing/${id}/lines/${lineId}/weights`, send('PATCH', body)),
  saveEwayBill: (id, eWayBillNo) =>
    request(`/weighing/${id}/eway-bill`, send('PATCH', { eWayBillNo })),
  saveImage: (id, imagePath) =>
    request(`/weighing/${id}/camera-image`, send('PATCH', { imagePath })),

  // F1 - Get Weight from the scale (RS-232)
  getScaleWeight: (bridgeName) =>
    request(`/serial/weight/${encodeURIComponent(bridgeName)}`),
};
