const hits = new Map();
export default {
  async fetch(request, env) {
    const allowed = env.ALLOWED_ORIGIN || 'https://comxust.github.io';
    const origin = request.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': allowed,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Turnstile-Token',
      'Access-Control-Max-Age': '86400',
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const url = new URL(request.url);
    if (url.pathname === '/health') return json({ ok: true }, 200, cors);
    if (request.method === 'GET' && url.pathname === '/view') {
      const n = (url.searchParams.get('post') || '').replace(/[^0-9]/g, '');
      if (!n) return json({ error: 'bad post' }, 400, cors);
      let v = 0;
      if (env.VIEWS) { v = (parseInt(await env.VIEWS.get('v:' + n), 10) || 0) + 1; await env.VIEWS.put('v:' + n, String(v)); }
      return json({ views: v }, 200, cors);
    }
    if (request.method === 'GET' && url.pathname === '/views') {
      const n = (url.searchParams.get('post') || '').replace(/[^0-9]/g, '');
      if (!n) return json({ error: 'bad post' }, 400, cors);
      const v = env.VIEWS ? (parseInt(await env.VIEWS.get('v:' + n), 10) || 0) : 0;
      return json({ views: v }, 200, cors);
    }
    if (request.method !== 'POST' || url.pathname !== '/upload') return json({ error: 'not found' }, 404, cors);
    if (origin && origin !== allowed) return json({ error: 'origin forbidden' }, 403, cors);
    const ip = request.headers.get('CF-Connecting-IP') || 'anon';
    const now = Date.now();
    const rec = hits.get(ip) || { n: 0, t: now };
    if (now - rec.t > 60000) { rec.n = 0; rec.t = now; }
    rec.n++; hits.set(ip, rec);
    if (rec.n > 20) return json({ error: 'rate limited' }, 429, cors);
    const ct = (request.headers.get('Content-Type') || '').split(';')[0].trim();
    const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp' }[ct];
    if (!ext) return json({ error: 'unsupported type' }, 415, cors);
    const buf = await request.arrayBuffer();
    if (buf.byteLength === 0) return json({ error: 'empty' }, 400, cors);
    if (buf.byteLength > 5 * 1024 * 1024) return json({ error: 'too large' }, 413, cors);
    const head = new Uint8Array(buf.slice(0, 12));
    const okMagic =
      (ct === 'image/png' && head[0] === 0x89 && head[1] === 0x50) ||
      (ct === 'image/jpeg' && head[0] === 0xff && head[1] === 0xd8) ||
      (ct === 'image/gif' && head[0] === 0x47 && head[1] === 0x49) ||
      (ct === 'image/webp' && head[8] === 0x57 && head[9] === 0x45);
    if (!okMagic) return json({ error: 'bad magic' }, 415, cors);
    if (env.TURNSTILE_SECRET) {
      const vr = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: request.headers.get('X-Turnstile-Token') || '', remoteip: ip }),
      });
      const vj = await vr.json().catch(() => ({}));
      if (!vj.success) return json({ error: 'captcha failed' }, 403, cors);
    }
    const key = Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
    const path = 'assets/img/guest/' + key;
    const gr = await fetch('https://api.github.com/repos/' + (env.GITHUB_REPO || 'comxust/123') + '/contents/' + path, {
      method: 'PUT',
      headers: { Authorization: 'Bearer ' + env.GITHUB_TOKEN, 'Content-Type': 'application/json', 'User-Agent': 'guest-upload-worker' },
      body: JSON.stringify({ message: 'assets: guest upload ' + key, content: toBase64(buf) }),
    });
    if (!gr.ok) return json({ error: 'github ' + gr.status }, 502, cors);
    return json({ url: 'https://comxust.github.io/123/' + path, path: path }, 200, cors);
  },
};
function toBase64(buf) {
  const u = new Uint8Array(buf);
  let s = '';
  const CH = 0x8000;
  for (let i = 0; i < u.length; i += CH) s += String.fromCharCode.apply(null, u.subarray(i, i + CH));
  return btoa(s);
}
function json(o, status, cors) {
  return new Response(JSON.stringify(o), { status, headers: Object.assign({ 'Content-Type': 'application/json' }, cors) });
}