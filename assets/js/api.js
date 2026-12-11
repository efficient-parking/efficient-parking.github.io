// Set this to the public HTTPS address of the Raspberry Pi API, without a trailing slash.
const EP_API_BASE_URL = '';
const EP_LOGIN_HANDOFF = 'epLoginHandoff';

function epText(italian, english) {
  return document.documentElement.lang === 'en' ? english : italian;
}

async function epRequest(path, { method = 'GET', token, data } = {}) {
  if (!EP_API_BASE_URL) {
    throw new Error('api_not_configured');
  }
  const url = new URL(EP_API_BASE_URL);
  const isLoopback = ['localhost', '127.0.0.1'].includes(url.hostname);
  if (url.protocol !== 'https:' && !(isLoopback && url.protocol === 'http:')) {
    throw new Error('api_not_configured');
  }
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (data) headers['Content-Type'] = 'application/json';
  return fetch(`${url.href.replace(/\/$/, '')}${path}`, {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
    cache: 'no-store',
    credentials: 'omit',
    redirect: 'error',
    signal: AbortSignal.timeout(8000)
  });
}
