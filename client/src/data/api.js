const base = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');
export const API_BASE = base.endsWith('/api') ? base : base + '/api';

export async function request(path, method = 'GET', body) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (path.startsWith('/admin/')) headers['X-CodeForge-Admin'] = '1';
  const response = await fetch(API_BASE + path, {
    method, headers, credentials: 'include', body: JSON.stringify(body),
  });
  if (response.status === 204) return;
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    throw Object.assign(new Error(result?.message || 'Cannot reach the CodeForge API.'), { status: response.status });
  }
  return result;
}
