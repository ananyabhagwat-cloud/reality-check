import dns from 'node:dns/promises';
import net from 'node:net';

function isPrivateIPv4(ip) {
  const p = ip.split('.').map(Number);
  return p[0] === 10 || p[0] === 127 || p[0] === 0 || p[0] >= 224 ||
    (p[0] === 169 && p[1] === 254) || (p[0] === 172 && p[1] >= 16 && p[1] <= 31) ||
    (p[0] === 192 && p[1] === 168) || (p[0] === 100 && p[1] >= 64 && p[1] <= 127);
}
function isPrivateIPv6(ip) {
  const s = ip.toLowerCase();
  return s === '::1' || s === '::' || s.startsWith('fc') || s.startsWith('fd') || s.startsWith('fe80:') || s.startsWith('::ffff:127.');
}
export async function assertPublicHttpUrl(raw) {
  let url;
  try { url = new URL(raw); } catch { throw Object.assign(new Error('A valid URL is required.'), { status: 400 }); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw Object.assign(new Error('Only public HTTP(S) URLs are allowed.'), { status: 400 });
  if (url.port && !['80', '443'].includes(url.port)) throw Object.assign(new Error('Non-standard URL ports are not allowed.'), { status: 400 });
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) throw Object.assign(new Error('Local network destinations are blocked.'), { status: 400 });
  if (net.isIP(host)) {
    if ((net.isIPv4(host) && isPrivateIPv4(host)) || (net.isIPv6(host) && isPrivateIPv6(host))) throw Object.assign(new Error('Private network destinations are blocked.'), { status: 400 });
  } else {
    const records = await dns.lookup(host, { all: true, verbatim: true });
    if (!records.length || records.some(r => (net.isIPv4(r.address) && isPrivateIPv4(r.address)) || (net.isIPv6(r.address) && isPrivateIPv6(r.address)))) {
      throw Object.assign(new Error('The URL resolves to a private or unavailable network address.'), { status: 400 });
    }
  }
  return url;
}

export async function safeFetch(raw, { timeoutMs = 7000, maxBytes = 800000 } = {}) {
  let target = raw;
  for (let redirects = 0; redirects <= 3; redirects++) {
    const url = await assertPublicHttpUrl(target);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let response;
    try {
      response = await fetch(url, { redirect: 'manual', signal: controller.signal, headers: { 'User-Agent': 'RealityCheckResearchBot/1.0 (+public evidence retrieval)', Accept: 'text/html,application/xhtml+xml,text/plain' } });
    } finally { clearTimeout(timer); }
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get('location');
      if (!location) throw new Error('Redirect did not provide a destination.');
      target = new URL(location, url).toString();
      continue;
    }
    if (!response.ok) throw new Error(`Source returned HTTP ${response.status}.`);
    const type = response.headers.get('content-type') || '';
    if (!/text\/html|application\/xhtml\+xml|text\/plain/i.test(type)) throw new Error('Source is not an accessible text page.');
    const reader = response.body.getReader();
    const chunks = []; let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) { await reader.cancel(); throw new Error('Source exceeded the extraction size limit.'); }
      chunks.push(value);
    }
    return { url: response.url || target, contentType: type, body: Buffer.concat(chunks).toString('utf8') };
  }
  throw new Error('Too many redirects.');
}
