export function createRedirects(value) {
  if (!value) throw new Error('Set API_ORIGIN to the deployed Railway HTTPS origin in the Netlify build environment.');
  let origin;
  try { origin = new URL(value); } catch { throw new Error('API_ORIGIN must be a valid HTTPS origin.'); }
  if (origin.protocol !== 'https:' || origin.username || origin.password || origin.search || origin.hash || origin.pathname !== '/') {
    throw new Error('API_ORIGIN must be an HTTPS origin without credentials, a path, query or fragment.');
  }
  return `/api/* ${origin.origin}/api/:splat 200\n/* /index.html 200\n`;
}

