const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const message =
      data?.error ||
      data?.message ||
      `Request failed (${response.status} ${response.statusText})`;
    const err = new Error(message);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const api = {
  createInvestigation(payload) {
    return request('/investigations', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  listInvestigations(params = {}) {
    const query = new URLSearchParams(params).toString();
    return request(`/investigations${query ? `?${query}` : ''}`);
  },
  getInvestigationStatus(id) {
    return request(`/investigations/${encodeURIComponent(id)}/status`);
  },
  getInvestigationReport(id) {
    return request(`/investigations/${encodeURIComponent(id)}/report`);
  },
};
