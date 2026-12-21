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
      const ck = 'dict24:' + q;
      if (env.VIEWS) { const hit = await env.VIEWS.get(ck); if (hit) return json(JSON.parse(hit), 200, cors); }
      const ipd = request.headers.get('CF-Connecting-IP') || 'anon';
      const nowd = Date.now();
      const recd = hits.get('d:' + ipd) || { n: 0, t: nowd };
      if (nowd - recd.t > 60000) { recd.n = 0; recd.t = nowd; }
      recd.n++; hits.set('d:' + ipd, recd);
      if (recd.n > 30) return json({ error: 'rate limited' }, 429, cors);
      const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36', 'Accept-Language': 'zh-CN,zh;q=0.9', 'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8' };
      const NOISE = /^(词典|网络|发音|例句|权威|柯林斯|21世纪|英英|汉英|英汉|同义词|反义词|短语|搭配|用法|来源|版权|更多|收起|朗读|播放|复制|搜索|输入|查询|单词|释义|翻译|有道|必应|金山|牛津|剑桥|朗文|韦氏|麦克米伦|引用次数|参考来源|网友贡献|文献例句|双语例句|例句来源|英英例句|近反义词|相关词汇|近义词|反义词|同根词|词根|词形变化|派生词|习惯用语|常用例句|以上来源于|WordNet|网络释义|双语词典|应用推荐|小调查|模块上移|模块下移|不移动|中英|中法|中韩|中日|展开释义|全球发音|重点词汇|意见反馈|纠错|报错)/i;
      function hasCn(s) { return /[\u4e00-\u9fff]/.test(s); }
      function parseForms(plain) {
        const re = /(比较级|最高级|复数|第三人称单数|现在分词|过去式|过去分词)[：:\s]*([a-zA-Z][a-zA-Z' -]*[a-zA-Z])/g;
        const out = []; const seen = {}; let m;
        while ((m = re.exec(plain))) { if (!seen[m[1]]) { seen[m[1]] = 1; out.push({ k: m[1], v: m[2].trim() }); } }
        return out.slice(0, 8);
      }
      function basicRegion(html) {
        let s = html.indexOf('id="phrsListTab"');
        if (s < 0) s = html.indexOf('trans-container');
        if (s < 0) return '';
        const marks = ['id="webTrans"', 'id="authTrans"', 'id="eTrans"', 'id="collinsResult"', 'id="baike"', 'id="wordGroup"', 'id="synonymsTab"', 'id="relWordTab"', 'id="discriminateTab"', 'id="exampleList"'];
        let e = html.length;
        for (const m of marks) { const i = html.indexOf(m, s + 10); if (i >= 0 && i < e) e = i; }
        if (e - s > 20000) e = s + 20000;
        return html.slice(s, e);
      }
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
      async function fromYoudaoWeb(word) {
        const r = await fetch('https://www.youdao.com/w/' + encodeURIComponent(word) + '/', { headers: UA });
        if (!r.ok) throw new Error('ydw ' + r.status);
        const html = await r.text();
        const plain = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
        const usM = html.match(/美\s*\[([^\]]+)\]/) || html.match(/class="us-phone"[^>]*>([^<]+)</);
        const ukM = html.match(/英\s*\[([^\]]+)\]/) || html.match(/class="uk-phone"[^>]*>([^<]+)</);
        const us = usM ? usM[1].trim() : '';
        const uk = ukM ? ukM[1].trim() : '';
        const trans = [];
        const region = basicRegion(html);
        const regionPlain = region.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
        (region.match(/<(?:li|p)[^>]*>[\s\S]*?<\/(?:li|p)>/g) || []).forEach(item => {
          let text = item.replace(/<[^>]+>/g, '').replace(/&[a-z]+;/gi, '').replace(/\s+/g, ' ').trim();
          if (!text || !hasCn(text) || NOISE.test(text)) return;
          if (/[。！？]/.test(text)) return;
          if (text.replace(/[^\u4e00-\u9fff]/g, '').length > 40) return;
          if (/^[英美]\s*[\[\/]/.test(text)) return;
          if (/(比较级|最高级|复数|第三人称单数|现在分词|过去式|过去分词)/.test(text) && !/[；;,，、]/.test(text)) return;
          const pm = text.match(/^([a-zA-Z]+\.)\s*(.*)$/);
          trans.push(pm ? { pos: pm[1], zh: pm[2] } : { pos: '', zh: text });
        });
        if (!trans.length) throw new Error('ydw empty');
        return { w: word, us, uk, exam: [], forms: parseForms(regionPlain), notes: {}, trans, src: 'youdao' };
      }
      async function fromYoudaoJson(word) {
        const r = await fetch('https://dict.youdao.com/jsonapi?q=' + encodeURIComponent(word) + '&jsonversion=2', { headers: Object.assign({ Referer: 'https://dict.youdao.com/', Origin: 'https://dict.youdao.com' }, UA) });
        if (!r.ok) throw new Error('ydj ' + r.status);
        const j = await r.json();
        const e0 = ((j.ec && j.ec.word) || [])[0] || {};
        const s0 = ((j.simple && j.simple.word) || [])[0] || {};
        const w0 = e0.usphone ? e0 : (s0.usphone ? s0 : e0);
        const trs = [];
        (w0.trs || []).forEach(t => {
          (t.tr || []).forEach(x => {
            ((x.l && x.l.i) || []).forEach(s => {
              const pm = String(s).match(/^([a-zA-Z]+\.)\s*(.*)$/);
              const zh = (pm ? pm[2] : String(s)).trim();
              if (zh && hasCn(zh)) trs.push({ pos: pm ? pm[1] : '', zh });
            });
          });
        });
        if (!trs.length) {
          const wt = (j.web_trans && j.web_trans['web-translation']) || [];
          const same = wt.find(e => e && e['@same'] === 'true') || wt[0];
          const val = same && same.trans && same.trans[0] && same.trans[0].value;
          if (val && hasCn(val)) trs.push({ pos: '', zh: String(val).trim() });
        }
        if (!trs.length) throw new Error('ydj empty');
        const groups = []; const idx = {};
        for (const t of trs) {
          const k = t.pos;
          if (idx[k] === undefined) { idx[k] = groups.length; groups.push({ pos: k, zh: t.zh }); }
          else groups[idx[k]].zh += '，' + t.zh;
        }
        return { w: word, us: e0.usphone || s0.usphone || '', uk: e0.ukphone || s0.ukphone || '', exam: ((j.ec && j.ec.exam_type) || j.exam_type || []).map(e => (typeof e === 'string' ? e : (e.zh || e.en || ''))).filter(Boolean), forms: (w0.wfs || []).map(w => ({ k: w.name || '', v: w.value || '' })).filter(f => f.k && f.v), notes: {}, trans: groups, src: 'youdao' };
      }
      async function fromBing(word) {
        const r = await fetch('https://cn.bing.com/dict/search?q=' + encodeURIComponent(word), { headers: UA, redirect: 'follow' });
        if (!r.ok) throw new Error('bing ' + r.status);
        const html = await r.text();
        const usM = html.match(/美\s*\[([^\]]+)\]/);
        const ukM = html.match(/英\s*\[([^\]]+)\]/);
        const us = usM ? usM[1].trim() : '';
        const uk = ukM ? ukM[1].trim() : '';
        const m = html.match(/<meta name="description" content="([^"]*)"/);
        if (!m) throw new Error('bing meta');
        const desc = m[1].replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
        let body = desc.replace(/^.*?(?:英|美)\[[^\]]*\]，/, '');
        body = body.split('；网络释义')[0].split('网络释义')[0];
        const segs = body.split(/(?=(?:n|v|adj|adv|prep|conj|pron|num|art|int|aux)\.\s)/).map(s => s.trim()).filter(s => s && hasCn(s) && !NOISE.test(s));
        const trans = segs.map(s => {
          const pm = s.match(/^([a-zA-Z]+\.)\s*(.*)$/);
          return pm ? { pos: pm[1], zh: pm[2] } : { pos: '', zh: s };
        }).filter(t => t.pos && t.zh && t.zh.replace(/[^\u4e00-\u9fff]/g, '').length >= 2);
        if (!trans.length) throw new Error('bing empty');
        return { w: word, us, uk, exam: [], forms: [], notes: {}, trans, src: 'bing' };
      }
      async function phoneFromJson(word) {
        const r = await fetch('https://dict.youdao.com/jsonapi?q=' + encodeURIComponent(word) + '&jsonversion=2', { headers: Object.assign({ Referer: 'https://dict.youdao.com/', Origin: 'https://dict.youdao.com' }, UA) });
        if (!r.ok) throw new Error('ydj ' + r.status);
        const j = await r.json();
        const e0 = ((j.ec && j.ec.word) || [])[0] || {};
        const s0 = ((j.simple && j.simple.word) || [])[0] || {};
        const w0 = e0.usphone ? e0 : (s0.usphone ? s0 : e0);
        return {
          us: e0.usphone || s0.usphone || '', uk: e0.ukphone || s0.ukphone || '',
          exam: ((j.ec && j.ec.exam_type) || j.exam_type || []).map(e => (typeof e === 'string' ? e : (e.zh || e.en || ''))).filter(Boolean),
          forms: (w0.wfs || []).map(w => ({ k: w.name || '', v: w.value || '' })).filter(f => f.k && f.v)
        };
      }
      async function fromMt(word) {
        if (word.indexOf('-') > 0) {
          const head = word.split('-').pop();
          if (head && head.length > 2) {
            try {
              const h = await fromYoudaoJson(head);
              if (h.trans && h.trans.length) return { w: word, us: '', uk: '', exam: [], forms: [], notes: {}, trans: h.trans, src: 'youdao' };
            } catch (x) {}
          }
        }
        let zh = '';
        try {
          const r = await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&q=' + encodeURIComponent(word), { headers: UA });
          if (r.ok) { const j = await r.json(); zh = ((j && j[0]) || []).map(x => (x && x[0]) || '').join('').trim(); }
        } catch (x) {}
        if (!zh || !hasCn(zh)) {
          try {
            const r2 = await fetch('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(word) + '&langpair=en|zh-CN', { headers: UA });
            if (r2.ok) { const j2 = await r2.json(); zh = String((j2 && j2.responseData && j2.responseData.translatedText) || '').trim(); }
          } catch (x) {}
        }
        if (!zh || !hasCn(zh) || zh.length > 40) throw new Error('mt empty');
        return { w: word, us: '', uk: '', exam: [], forms: [], notes: {}, trans: [{ pos: '', zh }], src: 'mt' };
      }
      async function lookup(word) {
        let o = null, e = '';
        try { o = await fromYoudaoWeb(word); } catch (x) { e += x.message + ';'; }
        if (o && (!o.us || !o.uk)) {
          try {
            const j = await phoneFromJson(word);
            if (!o.us) o.us = j.us;
            if (!o.uk) o.uk = j.uk;
            if (!o.exam.length && j.exam.length) o.exam = j.exam;
            if (!o.forms.length && j.forms.length) o.forms = j.forms;
          } catch (x) { e += x.message + ';'; }
        }
        if (!o) { try { o = await fromYoudaoJson(word); } catch (x) { e += x.message + ';'; } }
        if (!o) { try { o = await fromBing(word); } catch (x) { e += x.message; } }
        if (!o) { try { o = await fromMt(word); } catch (x) { e += x.message; } }
        return { o, e };
      }
      function poor(o) {
        if (!o || !o.trans || !o.trans.length) return true;
        const all = o.trans.map(t => t.zh).join('');
        if (/[。！？]/.test(all)) return true;
        return all.replace(/[^\u4e00-\u9fff]/g, '').length < 2;
      }
      const first = await lookup(q);
      let out = poor(first.o) ? null : first.o;
      let err = first.e;
      if (!out) {
        for (const c of lemmaCandidates(q)) {
          const r = await lookup(c);
          if (r.o && !poor(r.o)) { out = Object.assign({}, r.o, { w: q }); break; }
          err += r.e;
        }
        if (!out && first.o) out = first.o;
      }
      if (!out) return json({ error: 'upstream', detail: err }, 502, cors);
      out.w = q;
      if (!out.us && !out.uk) {
        for (const c of lemmaCandidates(q)) {
          try { const p = await phoneFromJson(c); if (p.us || p.uk) { out.us = p.us; out.uk = p.uk; break; } } catch (x) {}
        }
      }
      if (env.VIEWS) await env.VIEWS.put(ck, JSON.stringify(out), { expirationTtl: (out.us || out.uk) ? 30 * 86400 : 86400 });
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
        draft: '你是博客「每日英语」的助手。先判断用户意图：①若用户要求"原文/全文/引用/摘录/背诵"某篇已有作品，直接输出该作品原文本身，不要写解说、赏析、介绍或背景铺垫；若无法逐字确认，明确说"无法保证逐字准确"并给出最接近版本或建议权威来源，切勿编造。②若用户要求"写/创作/生成"文章，才产出 Markdown 文章：第一行「# 标题」+正文，真诚有信息量。除所请求内容外不输出多余解释。',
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