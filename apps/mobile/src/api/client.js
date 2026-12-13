import { Platform } from 'react-native';

const DEFAULT_GATEWAY = Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://127.0.0.1:3000';
export const API_BASE = process.env.EXPO_PUBLIC_API_URL || DEFAULT_GATEWAY;

let sessionToken = '';

export function setMobileToken(token) {
  sessionToken = token || '';
}

export async function mobileApi(path, { method = 'GET', body = null } = {}) {
  const headers = {};
  if (sessionToken) headers.Authorization = `Bearer ${sessionToken}`;
  if (body !== null) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}
