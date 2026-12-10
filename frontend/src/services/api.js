const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';
async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const type = response.headers.get('content-type') || '';
  const data = type.includes('application/json') ? await response.json() : null;
  if (!response.ok) {
    const err = new Error(data?.error || data?.message || `Request failed (${response.status})`);
    err.status = response.status;
    err.data = data;
    throw err;
  }
  return data;
}
export const api = {
  signUp: payload => request('/auth/sign-up', { method: 'POST', body: JSON.stringify(payload) }),
  signIn: payload => request('/auth/sign-in', { method: 'POST', body: JSON.stringify(payload) }),
  signOut: () => request('/auth/sign-out', { method: 'POST' }),
  getCurrentUser: () => request('/auth/me'),
  createInvestigation: payload => request('/investigations', { method: 'POST', body: JSON.stringify(payload) }),
  listInvestigations: params => { const q = new URLSearchParams(params || {}).toString(); return request(`/investigations${q ? `?${q}` : ''}`); },
  getInvestigationStatus: id => request(`/investigations/${encodeURIComponent(id)}/status`),
  getInvestigationReport: id => request(`/investigations/${encodeURIComponent(id)}/report`),
  getInvestigationEvidence: id => request(`/investigations/${encodeURIComponent(id)}/evidence`),
};
