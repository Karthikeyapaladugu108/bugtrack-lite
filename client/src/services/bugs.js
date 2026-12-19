const base = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

async function request(path, options) {
  const response = await fetch(`${base}/bugs${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  });
  if (response.status === 204) return;
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.message || `Request failed (${response.status}).`);
    error.fields = payload.errors || {};
    throw error;
  }
  if (!('data' in payload)) throw new Error('Unexpected API response.');
  return payload.data;
}

export const bugApi = {
  list: (signal) => request('', { signal }),
  create: (bug) => request('', { method: 'POST', body: JSON.stringify(bug) }),
  update: (id, bug) => request(`/${id}`, { method: 'PUT', body: JSON.stringify(bug) }),
  remove: (id) => request(`/${id}`, { method: 'DELETE' }),
};
