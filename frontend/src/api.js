export async function api(path, method = 'GET', body) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

export function toQuery(params) {
  const clean = {};
  Object.keys(params).forEach((key) => {
    if (params[key]) clean[key] = params[key];
  });
  return new URLSearchParams(clean).toString();
}
