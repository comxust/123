const hits = new Map();
export default {
  async fetch(request, env) {
    const allowed = env.ALLOWED_ORIGIN || 'https://comxust.github.io';
    const origin = request.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': allowed,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Turnstile-Token, Authorization',
      'Access-Control-Max-Age': '86400',
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const url = new URL(request.url);
    if (url.pathname === '/health') return json({ ok: true }, 200, cors);
    if (url.pathname === '/' && request.method === 'GET') {
      return json({ ok: true, service: 'guest-upload', upload: 'POST /upload', health: '/health', views: 'GET /views?post=N', view: 'GET /view?post=N', ai: 'POST /ai', dict: 'GET /dict?q=word' }, 200, cors);
    }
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
    if (request.method === 'GET' && url.pathname === '/dict') {
      const q = (url.searchParams.get('q') || '').toLowerCase().replace(/[^a-z' -]/g, '').trim();
      if (!q || q.length > 40) return json({ error: 'bad word' }, 400, cors);
      const ck = 'dict13:' + q;
      if (env.VIEWS) { const hit = await env.VIEWS.get(ck); if (hit) return json(JSON.parse(hit), 200, cors); }
      const ipd = request.headers.get('CF-Connecting-IP') || 'anon';
      const nowd = Date.now();
      const recd = hits.get('d:' + ipd) || { n: 0, t: nowd };
      if (nowd - recd.t > 60000) { recd.n = 0; recd.t = nowd; }
      recd.n++; hits.set('d:' + ipd, recd);
      if (recd.n > 30) return json({ error: 'rate limited' }, 429, cors);
      const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36', 'Accept-Language': 'zh-CN,zh;q=0.9', 'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8' };
      const NOISE = /^(词典|网络|发音|例句|权威|柯林斯|21世纪|英英|汉英|英汉|同义词|反义词|短语|搭配|用法|来源|版权|更多|收起|朗读|播放|复制|搜索|输入|查询|单词|释义|翻译|有道|必应|金山|牛津|剑桥|朗文|韦氏|麦克米伦|引用次数|参考来源|网友贡献|文献例句|双语例句|例句来源|英英例句|近反义词|相关词汇|近义词|反义词|同根词|词根|词形变化|派生词|习惯用语|常用例句|以上来源于|WordNet|网络释义|双语词典)/i;
      const WIKI_NOISE = /总部所在地|主要经营|成立于|是一家|总部位于|旗下品牌|分支机构|法定代表人|注册资本|经营范围|总部在|总部设于/;
      function hasCn(s) { return /[\u4e00-\u9fff]/.test(s); }
      function lemmaCandidates(w) {
        const out = [];
        if (/ies$/.test(w)) out.push(w.slice(0, -3) + 'y');
        else if (/(ss|sh|ch|x|z)es$/.test(w)) out.push(w.slice(0, -2));
        else if (/es$/.test(w)) { out.push(w.slice(0, -2)); out.push(w.slice(0, -1)); }
        else if (/s$/.test(w) && !/ss$/.test(w)) out.push(w.slice(0, -1));
        if (/ing$/.test(w)) { const d = w.slice(0, -3); out.push(d + 'e', d, d.replace(/(.)\1$/, '$1')); }
        if (/ed$/.test(w)) { const d = w.slice(0, -2); out.push(d, d + 'e', d.replace(/(.)\1$/, '$1')); }
        const uniq = [];
        for (const x of out) { if (x && x !== w && x.length > 2 && uniq.indexOf(x) < 0) uniq.push(x); }
        return uniq.slice(0, 3);
      }
      function diversify(list) {
        const posSet = new Set(list.map(t => t.pos).filter(Boolean));
        const multi = posSet.size >= 2;
        const per = {}; const out = [];
        for (const t of list) {
          const k = t.pos || '';
          per[k] = (per[k] || 0) + 1;
          if (multi && k && per[k] > 4) continue;
          out.push(t);
          if (out.length >= 8) break;
        }
        return out;
      }
      async function fromYoudaoJson(word) {
        const r = await fetch('https://dict.youdao.com/jsonapi?q=' + encodeURIComponent(word) + '&jsonversion=2', { headers: Object.assign({ Referer: 'https://dict.youdao.com/', Origin: 'https://dict.youdao.com' }, UA) });
        if (!r.ok) throw new Error('ydj ' + r.status);
        const j = await r.json();
        const ec = (j.ec && j.ec.word) || (j.simple && j.simple.word) || {};
        const trs = (ec.trs || []).map(t => ({ pos: t.pos || '', zh: t.tran || '' })).filter(t => t.zh);
        if (!trs.length) throw new Error('ydj empty');
        return { w: word, us: ec.usphone || '', uk: ec.ukphone || '', exam: (ec.exam_type || j.exam_type || []).map(e => (typeof e === 'string' ? e : (e.zh || e.en || ''))).filter(Boolean), trans: trs.slice(0, 12), src: 'youdao' };
      }
      async function fromYoudaoWeb(word) {
        const r = await fetch('https://www.youdao.com/w/' + encodeURIComponent(word) + '/', { headers: UA });
        if (!r.ok) throw new Error('ydw ' + r.status);
        const html = await r.text();
        const usM = html.match(/美\s*\[([^\]]+)\]/) || html.match(/class="us-phone"[^>]*>([^<]+)</);
        const ukM = html.match(/英\s*\[([^\]]+)\]/) || html.match(/class="uk-phone"[^>]*>([^<]+)</);
        const us = usM ? usM[1].trim() : '';
        const uk = ukM ? ukM[1].trim() : '';
        const trans = [];
        (html.match(/<div[^>]*class="[^"]*trans-container[^"]*"[^>]*>([\s\S]*?)<\/div>/g) || []).forEach(block => {
          const cleanBlock = block.replace(/<br\s*\/?>/gi, '；');
          (cleanBlock.match(/<(?:p|li)[^>]*>([\s\S]*?)<\/(?:p|li)>/g) || []).forEach(item => {
            let text = item.replace(/<[^>]+>/g, '').replace(/&[a-z]+;/gi, '').trim();
            text = text.replace(/\s+/g, ' ').trim();
            if (text.length < 2 || NOISE.test(text) || WIKI_NOISE.test(text)) return;
            const pm = text.match(/^([a-zA-Z]+\.)\s*(.*)$/);
            if (pm) {
              pm[2].split(/[；;,，]/).forEach(s => {
                s = s.trim();
                if (s.length > 1 && hasCn(s) && !NOISE.test(s) && !WIKI_NOISE.test(s)) trans.push({ pos: pm[1], zh: s });
              });
            } else {
              text.split(/[；;,，]/).forEach(s => {
                s = s.trim();
                if (s.length > 1 && s.length < 15 && hasCn(s) && !NOISE.test(s) && !WIKI_NOISE.test(s)) trans.push({ pos: '', zh: s });
              });
            }
          });
        });
        if (!trans.length) {
          const phrsMatch = html.match(/<ul[^>]*id="phrsListTab"[^>]*>([\s\S]*?)<\/ul>/);
          if (phrsMatch) {
            (phrsMatch[1].match(/<li[^>]*>([\s\S]*?)<\/li>/g) || []).forEach(item => {
              let text = item.replace(/<[^>]+>/g, '').replace(/&[a-z]+;/gi, '').trim();
              text = text.replace(/\s+/g, ' ').trim();
              if (text.length > 1 && text.length < 15 && hasCn(text) && !NOISE.test(text) && !WIKI_NOISE.test(text)) trans.push({ pos: '', zh: text });
            });
          }
        }
        if (!trans.length) throw new Error('ydw empty');
        const uniq = []; const seen = new Set();
        for (const t of trans) { if (!seen.has(t.zh)) { seen.add(t.zh); uniq.push(t); } }
        return { w: word, us, uk, exam: [], trans: uniq.slice(0, 12), src: 'youdao' };
      }
      async function fromBing(word) {
        const r = await fetch('https://cn.bing.com/dict/search?q=' + encodeURIComponent(word), { headers: UA, redirect: 'follow' });
        if (!r.ok) throw new Error('bing ' + r.status);
        const html = await r.text();
        const usM = html.match(/美\s*\[([^\]]+)\]/);
        const ukM = html.match(/英\s*\[([^\]]+)\]/);
        const us = usM ? usM[1].trim() : '';
        const uk = ukM ? ukM[1].trim() : '';
        const trans = [];
        const defs = html.match(/<div[^>]*class="[^"]*df_sen_val[^"]*"[^>]*>([\s\S]*?)<\/div>/g) || html.match(/<span[^>]*class="[^"]*def_val[^"]*"[^>]*>([\s\S]*?)<\/span>/g) || [];
        const poss = html.match(/<span[^>]*class="[^"]*pos[^"]*"[^>]*>([\s\S]*?)<\/span>/g) || [];
        for (let i = 0; i < defs.length && i < 12; i++) {
          const zh = defs[i].replace(/<[^>]+>/g, '').trim();
          const pos = poss[i] ? poss[i].replace(/<[^>]+>/g, '').trim() : '';
          if (zh.length > 1 && zh.length < 20 && hasCn(zh) && !NOISE.test(zh) && !WIKI_NOISE.test(zh)) trans.push({ pos, zh });
        }
        if (!trans.length) {
          const m = html.match(/<meta name="description" content="([^"]*)"/);
          if (m) {
            const desc = m[1].replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
            let body = desc.replace(/^.*?(?:英|美)\[[^\]]*\]，/, '');
            body = body.split('；网络释义')[0].split('网络释义')[0];
            body.split(/；|;/).forEach(s => {
              s = s.trim();
              if (s.length > 1 && s.length < 20 && !NOISE.test(s) && hasCn(s) && !WIKI_NOISE.test(s)) {
                const pm = s.match(/^([a-zA-Z]+\.)\s*(.*)$/);
                trans.push(pm ? { pos: pm[1], zh: pm[2] } : { pos: '', zh: s });
              }
            });
          }
        }
        if (!trans.length) throw new Error('bing empty');
        return { w: word, us, uk, exam: [], trans: trans.slice(0, 12), src: 'bing' };
      }
      async function lookup(word) {
        let o = null, e = '';
        try { o = await fromYoudaoJson(word); } catch (x) { e += x.message + ';'; }
        if (!o) { try { o = await fromYoudaoWeb(word); } catch (x) { e += x.message + ';'; } }
        if (!o) { try { o = await fromBing(word); } catch (x) { e += x.message; } }
        return { o, e };
      }
      const cands = lemmaCandidates(q);
      const results = await Promise.all([lookup(q)].concat(cands.map(c => lookup(c))));
      let out = results[0].o;
      const err = results.map(r => r.e).join('');
      for (const extra of results.slice(1).map(r => r.o)) {
        if (!extra) continue;
        if (!out) { out = Object.assign({}, extra, { w: q }); continue; }
        const seen = new Set(out.trans.map(t => (t.pos || '') + '|' + t.zh));
        for (const t of extra.trans) {
          const k = (t.pos || '') + '|' + t.zh;
          if (!seen.has(k)) { seen.add(k); out.trans.push(t); }
        }
        if (!out.us && extra.us) out.us = extra.us;
        if (!out.uk && extra.uk) out.uk = extra.uk;
        if ((!out.exam || !out.exam.length) && extra.exam) out.exam = extra.exam;
      }
      if (!out) return json({ error: 'upstream', detail: err }, 502, cors);
      out.w = q;
      // 总闸刀：中文开头 + 无句末标点 + 无百科特征；词性优先；归一化去重；复数注释限一条
      const base = out.trans.filter(t => /^[\u4e00-\u9fff（(]/.test(t.zh) && !/[。！？!?…]/.test(t.zh) && !WIKI_NOISE.test(t.zh));
      const withPos = base.filter(t => t.pos);
      const pool = withPos.length ? withPos : base;
      const seenN = new Set(); let plural = 0; const clean = [];
      for (const t of pool) {
        const key = t.zh.replace(/\s+/g, '');
        if (seenN.has(key)) continue;
        if (/的复数/.test(key)) { if (plural >= 1) continue; plural++; }
        seenN.add(key); clean.push(t);
      }
      // 词性多样性：≥2 种词性时每种最多 3 条，总计最多 6 条
      out.trans = diversify(clean);
      if (env.VIEWS) await env.VIEWS.put(ck, JSON.stringify(out), { expirationTtl: 30 * 86400 });
      return json(out, 200, cors);
    }
    if (request.method === 'POST' && url.pathname === '/ai') {
      const tk = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
      if (!tk) return json({ error: 'auth required' }, 401, cors);
      const ur = await fetch('https://api.github.com/user', { headers: { Authorization: 'Bearer ' + tk, 'User-Agent': 'ai-proxy', Accept: 'application/vnd.github+json' } });
      if (!ur.ok) return json({ error: 'bad token' }, 401, cors);
      const uj = await ur.json().catch(() => ({}));
      if ((uj.login || '') !== (env.OWNER_LOGIN || 'comxust')) return json({ error: 'forbidden' }, 403, cors);
      const ip2 = request.headers.get('CF-Connecting-IP') || 'anon';
      const now2 = Date.now(); const rec2 = hits.get('ai:' + ip2) || { n: 0, t: now2 };
      if (now2 - rec2.t > 60000) { rec2.n = 0; rec2.t = now2; }
      rec2.n++; hits.set('ai:' + ip2, rec2);
      if (rec2.n > 10) return json({ error: 'rate limited' }, 429, cors);
      const body = await request.json().catch(() => null);
      if (!body || !body.prompt) return json({ error: 'prompt required' }, 400, cors);
      const SYS = {
        draft: '你是博客「群星闪耀」的助手。先判断用户意图：①若用户要求"原文/全文/引用/摘录/背诵"某篇已有作品（如古典名著章节），直接输出该作品原文本身，不要写解说、赏析、介绍或背景铺垫；若无法逐字确认，明确说"无法保证逐字准确"并给出最接近版本或建议权威来源，切勿编造。②若用户要求"写/创作/生成"文章，才产出中文 Markdown 文章：第一行「# 标题」+正文，真诚有信息量。除所请求内容外不输出多余解释。',
        outline: '你是写作助手。根据选题给出「# 标题」+ 分点大纲（Markdown），不要写全文，不要额外解释。',
        meta: '你是 SEO 助手。根据用户给的文章标题/正文，输出一行中文 description（≤160字）和一行「标签: a, b, c」。不要额外解释。'
      };
      const MODELS = [env.LLM_MODEL || 'glm-4.5-flash', env.LLM_MODEL_FALLBACK || 'glm-4.7-flash'].filter(function (m, i, a) { return m && a.indexOf(m) === i; });
      let r = null, lastErr = '';
      for (const m of MODELS) {
        r = await fetch((env.LLM_BASE || 'https://api.z.ai/api/anthropic') + '/v1/messages', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-api-key': env.LLM_KEY, 'anthropic-version': '2023-06-01' },
          body: JSON.stringify({ model: m, max_tokens: 8192, system: SYS[body.mode] || SYS.draft, messages: [{ role: 'user', content: String(body.prompt).slice(0, 8000) }] })
        });
        if (r.ok) break;
        lastErr = (await r.text()).slice(0, 300);
        if (r.status < 500) break;
      }
      if (!r.ok) return json({ error: 'llm ' + r.status, detail: lastErr }, 502, cors);
      const j = await r.json();
      const text = (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n');
      return json({ text: text }, 200, cors);
    }
    if (origin && origin !== allowed) return json({ error: 'origin forbidden' }, 403, cors);
    if (request.method !== 'POST' || url.pathname !== '/upload') return json({ error: 'not found' }, 404, cors);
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