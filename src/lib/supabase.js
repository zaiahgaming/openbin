function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY || '').trim();
  return { url, key };
}

export function isSupabaseEnabled() {
  const c = getSupabaseConfig();
  return Boolean(c.url && c.key);
}

export async function supabaseRequest(pathWithQuery, { method = 'GET', body, prefer } = {}) {
  const { url, key } = getSupabaseConfig();
  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    Accept: 'application/json'
  };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (prefer) {
    headers.Prefer = prefer;
  }

  const res = await fetch(`${url}/rest/v1/${pathWithQuery}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: 'no-store'
  });

  if (res.status === 204) return null;
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    const detail = (data && typeof data === 'object' && (data.message || data.error || data.hint)) || text || `HTTP ${res.status}`;
    throw new Error(`Supabase error (${res.status}): ${String(detail).slice(0, 240)}`);
  }
  return data;
}
