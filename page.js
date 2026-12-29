(function () {
  'use strict';
  const $ = id => document.getElementById(id), inside = location.protocol === 'chrome-extension:';
  let lang = /^bn/.test(navigator.language || '') ? 'bn' : 'en', R = null, now = null, note = ''; const open = new Set(), small = () => matchMedia('(max-width:900px)').matches;
  try { lang = localStorage.getItem('lang') || lang; } catch (e) {} if (!BW[lang] || !BW[lang].ui) lang = 'en';
  const T = () => BW[lang], num = n => lang === 'bn' ? String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]) : String(n);
  const el = (t, p, ...k) => { const n = document.createElement(t); for (const a in p) { if (a === 'on') for (const e in p.on) n.addEventListener(e, p.on[e]); else if (a in n) n[a] = p[a]; else n.setAttribute(a, p[a]); } n.append(...k.filter(x => x != null)); return n; };
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => num(o[k])), say = t => { $('said').textContent = ''; setTimeout(() => { $('said').textContent = t; }, 30); };
  const fact = f => f.kind === 'time' ? num(f.n) + ' ' + T().unit[f.unit][f.n === 1 ? 0 : 1] : f.kind === 'sum' ? f.n + (/^[A-Z]/.test(f.n) ? ' ' : '') + num(f.unit) : num(f.n) + '%';
  const quote = a => R.text.slice(a.from, a.to).replace(/\s+/g, ' ');

  function check(raw, why) {
    note = why || ''; now = null;
    if (BY.tidy(raw).trim().length < 200) { R = null; draw(); $('start').querySelector('.warn')?.remove(); $('box').before(el('p', { className: 'warn' }, note || T().ui.short)); say(note || T().ui.short); return; }
    R = BY.read(raw); open.clear(); const first = R.points.find(p => p.mark === 'mind'); if (first) open.add(first.id); draw(); scrollTo(0, 0); $('head').focus({ preventScroll: true });
  }
  const allWord = () => T().ui[open.size < R.points.length ? 'all' : 'none'];
  function point(p) {
    const t = T(), [name, means] = t.rule[p.id], a = p.at[0], f = a.facts.map(fact);
    const shown = open.has(p.id), body = el('div', { className: 'body', id: 'd-' + p.id, hidden: !shown }, el('p', {}, means), el('blockquote', { lang: 'en' }, quote(a)),
      el('button', { type: 'button', 'aria-label': t.ui.where + ': ' + name, on: { click: () => go(p.id, 0, true) } }, t.ui.where + (p.at.length > 1 ? ' (' + fill(t.ui.more, { n: p.at.length - 1 }) + ')' : '')));
    const head = el('button', { type: 'button', id: 'b-' + p.id, 'aria-expanded': String(shown), 'aria-controls': 'd-' + p.id, on: { click: () => { const on = body.hidden; body.hidden = !on; head.setAttribute('aria-expanded', String(on)); if (on) { open.add(p.id); if (!small()) go(p.id, 0, true, true); } else open.delete(p.id); $('all').textContent = allWord(); } } }, el('span', {}, name), f.length ? el('span', { className: 'facts' }, f.slice(0, 3).join(', ')) : null);
    return el('div', { className: 'point', id: 'p-' + p.id }, el('h5', {}, head), body);
  }
  function slip(mark) {
    const t = T(), list = R.points.filter(p => p.mark === mark), kids = [el('h3', {}, t.ui[mark])];
    if (!list.length) { if (mark !== 'mind') return null; kids.push(el('p', { className: 'soft' }, t.ui.nothingMind)); }
    for (const g in t.group) { const l = list.filter(p => p.group === g); if (l.length) kids.push(el('h4', {}, t.group[g]), ...l.map(point)); }
    return el('section', { className: 'copy ' + mark }, ...kids);
  }
  // The whole text with every found place marked. A place that lies in an earlier one is not marked twice.
  function paper() {
    const box = el('div', { id: 'text', tabIndex: 0, role: 'region', 'aria-label': T().ui.text, lang: 'en' }), rank = { mind: 0, know: 1, good: 2 };
    const all = R.points.flatMap(p => p.at.map(a => ({ from: a.from, to: a.to, mark: p.mark }))).sort((a, b) => a.from - b.from || rank[a.mark] - rank[b.mark] || b.to - a.to); let at = 0;
    for (const m of all) { if (m.from < at) continue; box.append(R.text.slice(at, m.from), el('mark', { className: m.mark, 'data-from': m.from, 'data-to': m.to }, R.text.slice(m.from, m.to))); at = m.to; }
    box.append(R.text.slice(at)); return box;
  }
  function go(id, k, jump, quiet) {
    const p = R.points.find(x => x.id === id); if (!p) return; now = { id, k: (k + p.at.length) % p.at.length };
    const a = p.at[now.k], t = T(), M = [...$('text').querySelectorAll('mark')]; M.forEach(m => m.classList.remove('now'));
    const m = M.filter(m => +m.dataset.from <= a.from).pop(); if (m) { m.classList.add('now'); if (jump) { const box = $('text'); box.scrollTop += m.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 3; if (small()) $('paper').scrollIntoView(); } }
    const many = p.at.length > 1;
    $('bar').replaceChildren(el('h3', {}, t.rule[id][0]), many ? el('span', {}, fill(t.ui.of, { a: now.k + 1, b: p.at.length })) : '', ...(many ? [-1, 1].map(d => el('button', { type: 'button', id: d < 0 ? 'prev' : 'next', on: { click: () => { go(id, now.k + d, true); $(d < 0 ? 'prev' : 'next').focus({ preventScroll: true }); } } }, d < 0 ? t.ui.prev : t.ui.next)) : []),
      el('button', { type: 'button', id: 'back', on: { click: () => { const q = $('p-' + id); q.scrollIntoView(); $('b-' + id).focus({ preventScroll: true }); } } }, t.ui.back));
    if (jump && !quiet) say(t.rule[id][0] + '. ' + quote(a));
  }
  function asText() {
    const t = T(); return ['mind', 'know', 'good'].map(m => { const l = R.points.filter(p => p.mark === m); return l.length ? t.ui[m] + '\n' + l.map(p => '- ' + t.rule[p.id][0] + '. ' + t.rule[p.id][1] + '\n  "' + quote(p.at[0]) + '"').join('\n') : ''; }).filter(Boolean).join('\n\n') + '\n\n' + t.ui.foot;
  }
  async function copy(e) { const b = e.currentTarget; let ok = true; try { await navigator.clipboard.writeText(asText()); } catch (x) { const a = el('textarea', { value: asText() }); document.body.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); b.focus(); } b.textContent = ok ? T().ui.copied : T().ui.byhand; say(b.textContent); }
  function draw() {
    const t = T(), u = t.ui; document.documentElement.lang = lang; $('lang').textContent = lang === 'en' ? 'বাংলা' : 'English';
    for (const k of ['sub', 'paste', 'hint', 'file', 'example', 'yours', 'foot', 'code']) $(k).textContent = u[k];
    $('start').hidden = !!R; $('result').hidden = !R; $('start').querySelector('.warn')?.remove(); if (!R) { $('result').replaceChildren(); return; }
    const n = R.points.filter(p => p.mark === 'mind').length, warn = [note, !R.english && u.notenglish, R.english && !R.looks && u.notlegal, R.cut && u.cut].filter(Boolean);
    $('result').replaceChildren(
      el('div', { className: 'top' }, el('div', {}, el('h2', { id: 'head', tabIndex: -1 }, n ? fill(n === 1 ? u.count1 : u.count, { n }) : u.count0), el('p', {}, fill(u.read, { w: R.words, m: Math.max(1, Math.round(R.words / 230)) }))),
        el('div', { className: 'btns' }, el('button', { type: 'button', id: 'again', on: { click: () => { R = null; note = ''; draw(); $('box').focus(); $('box').select(); } } }, u.again), el('button', { type: 'button', id: 'copy', on: { click: copy } }, u.copy), el('button', { type: 'button', id: 'all', on: { click: () => { const on = open.size < R.points.length; open.clear(); if (on) R.points.forEach(p => open.add(p.id)); draw(); $('all').focus({ preventScroll: true }); } } }, allWord()), el('button', { type: 'button', id: 'print', on: { click: () => print() } }, u.print))),
      ...warn.map(w => el('p', { className: 'warn' }, w)),
      el('div', { className: 'two' }, el('div', {}, ...['mind', 'know', 'good'].map(slip).filter(Boolean),
        R.missing.length ? el('section', { className: 'copy' }, el('h3', {}, u.notfound), el('p', { className: 'soft' }, u.notfoundWhy), el('ul', { className: 'miss' }, ...R.missing.map(m => el('li', {}, t.miss[m]))), el('p', {})) : null),
        el('section', { id: 'paper' }, el('div', { className: 'bar', id: 'bar' }, el('h3', {}, u.text)), paper())));
    if (now) go(now.id, now.k, false);
  }
  // A saved web page: its text with a line for every block. DOMParser runs nothing and loads nothing.
  function fromHtml(s) {
    const d = new DOMParser().parseFromString(s, 'text/html'), out = []; d.querySelectorAll('script,style,noscript,template,svg,nav').forEach(n => n.remove());
    const walk = n => { for (const c of n.childNodes) { if (c.nodeType === 3) out.push(c.data.replace(/\s+/g, ' ')); else if (c.nodeType === 1) { const b = /^(P|DIV|LI|H\d|BR|TR|UL|OL|TABLE|SECTION|ARTICLE|DT|DD|BLOCKQUOTE)$/.test(c.tagName); if (b) out.push('\n'); walk(c); if (b) out.push('\n'); } } }; if (d.body) walk(d.body); return out.join('');
  }
  async function load(f) { if (!f) return; let s = ''; try { if (f.size < 2e7) s = await f.text(); } catch (e) {} if (!s || s.includes('\0') || /^%PDF|^PK/.test(s)) return check('', T().ui.badfile); if (/^\s*<(!doctype|html|\?xml)|<(body|p|div)[\s>]/i.test(s.slice(0, 5000)) || /html?$/i.test(f.name)) s = fromHtml(s); $('box').value = BY.tidy(s).trim(); check($('box').value); }

  $('lang').onclick = () => { lang = lang === 'en' ? 'bn' : 'en'; try { localStorage.setItem('lang', lang); } catch (e) {} const w = $('start').querySelector('.warn'); draw(); if (w && !R) $('box').before(el('p', { className: 'warn' }, T().ui.short)); };
  $('file').onclick = () => $('pick').click(); $('pick').onchange = e => { load(e.target.files[0]); e.target.value = ''; };
  $('example').onclick = () => { $('box').value = BW.example; check(BW.example); };
  let wait; $('box').oninput = e => { clearTimeout(wait); const pasted = /paste|drop/i.test(e.inputType || ''); if (pasted || $('box').value.length > 1500) wait = setTimeout(() => check($('box').value), pasted ? 0 : 900); };
  addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('Files')) e.preventDefault(); }); addEventListener('drop', e => { if (e.dataTransfer.files.length) { e.preventDefault(); load(e.dataTransfer.files[0]); } });
  draw();
  // As a browser extension: the text of the page on which the button was pressed. It is taken once and then forgotten.
  if (inside && location.hash === '#page') chrome.storage.session.get('page').then(x => { chrome.storage.session.remove('page'); history.replaceState(null, '', location.pathname); const s = x.page || ''; if (!s) return check('', T().ui.nopage); $('box').value = BY.tidy(s).trim(); check(s); });
  if (!inside && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
