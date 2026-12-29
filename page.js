(function () {
  'use strict';
  const $ = id => document.getElementById(id), inside = location.protocol === 'chrome-extension:';
  let lang = /^bn/.test(navigator.language || '') ? 'bn' : 'en', R = null, now = null, note = '', ask = '', other = null, form = { kind: 'cancel', company: '', name: '', account: '' }, tools = new Set(), links = [], shelf = []; const open = new Set(), small = () => matchMedia('(max-width:900px)').matches;
  try { lang = localStorage.getItem('lang') || lang; } catch (e) {} if (!BW[lang] || !BW[lang].ui) lang = 'en';
  const T = () => BW[lang], num = n => lang === 'bn' ? String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]) : String(n);
  const el = (t, p, ...k) => { const n = document.createElement(t); for (const a in p) { if (a === 'on') for (const e in p.on) n.addEventListener(e, p.on[e]); else if (a in n) n[a] = p[a]; else n.setAttribute(a, p[a]); } n.append(...k.filter(x => x != null)); return n; };
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => num(o[k])), say = t => { $('said').textContent = ''; setTimeout(() => { $('said').textContent = t; }, 30); };
  const fact = f => f.kind === 'time' ? num(f.n) + ' ' + T().unit[f.unit][f.n === 1 ? 0 : 1] : f.kind === 'sum' ? f.n + (/^[A-Z]/.test(f.n) ? ' ' : '') + num(f.unit) : num(f.n) + '%';
  const quote = a => R.text.slice(a.from, a.to).replace(/\s+/g, ' ');

  function check(raw, why) {
    note = why || ''; now = null; ask = ''; other = null; hush();
    if (BY.tidy(raw).trim().length < 200) { R = null; draw(); $('start').querySelector('.warn')?.remove(); $('box').before(el('p', { className: 'warn' }, note || T().ui.short)); say(note || T().ui.short); return; }
    R = BY.read(raw); open.clear(); const first = R.points.find(p => p.mark === 'mind'); if (first) open.add(first.id); draw(); scrollTo(0, 0); $('head').focus({ preventScroll: true });
  }
  const allWord = () => T().ui[open.size < R.points.length ? 'all' : 'none'];
  function point(p) {
    const t = T(), [name, means] = t.rule[p.id], a = p.at[0], f = a.facts.map(fact);
    const shown = open.has(p.id), body = el('div', { className: 'body', id: 'd-' + p.id, hidden: !shown }, el('p', {}, means), el('blockquote', { lang: 'en' }, quote(a)), dayBox(p),
      el('button', { type: 'button', 'aria-label': t.ui.where + ': ' + name, on: { click: () => go(p.id, 0, true) } }, t.ui.where + (p.at.length > 1 ? ' (' + fill(t.ui.more, { n: p.at.length - 1 }) + ')' : '')));
    const head = el('button', { type: 'button', id: 'b-' + p.id, 'aria-expanded': String(shown), 'aria-controls': 'd-' + p.id, on: { click: () => { const on = body.hidden; body.hidden = !on; head.setAttribute('aria-expanded', String(on)); if (on) { open.add(p.id); if (!small()) go(p.id, 0, true, true); } else open.delete(p.id); $('all').textContent = allWord(); } } }, el('span', {}, name), f.length ? el('span', { className: 'facts' }, f.slice(0, 3).join(', ')) : null);
    return el('div', { className: 'point', id: 'p-' + p.id }, el('h5', {}, head), body);
  }
  function slip(mark) {
    const t = T(), list = R.points.filter(p => p.mark === mark && (!ask || BT.ASK[ask].includes(p.id))), kids = [el('h3', {}, t.ui[mark])];
    if (!list.length) { if (mark !== 'mind' || ask) return null; kids.push(el('p', { className: 'soft' }, t.ui.nothingMind)); }
    for (const g in t.group) { const l = list.filter(p => p.group === g); if (l.length) kids.push(el('h4', {}, t.group[g]), ...l.map(point)); }
    return el('section', { className: 'copy ' + mark }, ...kids);
  }
  // The last day for a trial, a renewal and the like, and a file for the calendar.
  // Half a character (from a cut emoji) would stop encodeURIComponent.
  const enc = s => encodeURIComponent(s.replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, ''));
  const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); };
  const day = s => new Date(s + 'T00:00:00Z').toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  function save(name, type, text) { const a = el('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  const days = {};
  function dayBox(p) {
    if (!BT.DAYS.includes(p.id)) return null; const t = T(), u = t.ui, time = BT.timeOf(p, R.text); if (!time) return null;
    const out = el('p', { className: 'last' }), put = () => { const d = BT.lastDay(p.id, pick.value, time); days[p.id] = pick.value; if (!d) { out.textContent = ''; b.disabled = true; return; } const over = d < today(); out.textContent = over ? day(d) + '. ' + u.past : u.act.replace('{d}', () => day(d)); b.disabled = over; };
    const pick = el('input', { type: 'date', id: 'day-' + p.id, value: days[p.id] || '', on: { input: put } }), b = el('button', { type: 'button', className: 'solid', on: { click: () => { const d = BT.lastDay(p.id, pick.value, time); if (d) save('beforeyes-' + d + '.ics', 'text/calendar', BT.ics(d, u.calendar[p.id], quote(p.at[0]), new Date().toISOString().replace(/[-:]|\.\d+/g, ''))); } } }, u.save);
    const box = el('div', { className: 'day' }, el('strong', {}, u.day), el('p', { className: 'soft' }, time.guess ? u.other + '.' : u.amount + ': ' + fact(Object.assign({ kind: 'time' }, time)) + '. ' + u.dayHelp), el('div', { className: 'row' }, el('label', { htmlFor: 'day-' + p.id }, u.dayOf[p.id]), pick, b), out); put(); return box;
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
  async function copy(e, what) { const b = e.currentTarget, s = what || asText(); let ok = true; try { await navigator.clipboard.writeText(s); } catch (x) { const a = el('textarea', { value: s }); document.body.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); b.focus(); } b.textContent = ok ? T().ui.copied : T().ui.byhand; say(b.textContent); }
  // Read aloud, only with a voice that is on this device: other voices would send the text away.
  const voice = () => window.speechSynthesis && speechSynthesis.getVoices().find(v => v.localService && v.lang.toLowerCase().startsWith(lang)); let reading = false;
  function hush() { if (window.speechSynthesis) speechSynthesis.cancel(); reading = false; }
  function listen() {
    if (reading) { hush(); return hear(); } const t = T(), v = voice(); if (!v) return; const l = R.points.filter(p => p.mark === 'mind' && (!ask || BT.ASK[ask].includes(p.id))); reading = true;
    [$('head').textContent, ...l.map(p => t.rule[p.id].join('. '))].forEach((s, i) => { const x = new SpeechSynthesisUtterance(s); x.voice = v; x.lang = v.lang; if (i === l.length) x.onend = () => { reading = false; hear(); }; speechSynthesis.speak(x); }); hear();
  }
  function hear() { const b = $('listen'); if (b) { b.hidden = !voice(); b.textContent = reading ? T().ui.quiet : T().ui.listen; } }
  if (window.speechSynthesis) speechSynthesis.onvoiceschanged = hear; addEventListener('pagehide', hush);

  // Texts that the person keeps, in this browser only.
  const base = () => new Promise((ok, no) => { const q = indexedDB.open('beforeyes', 1); q.onupgradeneeded = () => q.result.createObjectStore('texts', { keyPath: 'id' }); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => no(q.error); });
  async function store(way, f) { const db = await base(); try { return await new Promise((ok, no) => { const x = db.transaction('texts', way), q = f(x.objectStore('texts')); x.oncomplete = () => ok(q.result); x.onerror = x.onabort = () => no(x.error); }); } finally { db.close(); } }
  async function shelve() { try { shelf = (await store('readonly', s => s.getAll())).sort((a, b) => b.at - a.at); } catch (e) { shelf = []; } drawShelf(); }
  function drawShelf() {
    const u = T().ui, box = $('shelf'); box.hidden = !shelf.length; box.replaceChildren(el('h2', {}, u.saved), el('p', { className: 'soft' }, u.savedHelp), el('ul', {}, ...shelf.map(x => el('li', {}, el('span', {}, el('strong', {}, x.name), ' ', el('span', { className: 'soft' }, day(x.day))),
      el('button', { type: 'button', 'aria-label': u.open + ': ' + x.name, on: { click: () => { $('box').value = x.text; check(x.text); } } }, u.open),
      el('button', { type: 'button', 'aria-label': u.remove + ': ' + x.name, on: { click: async e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = u.really; return; } try { await store('readwrite', s => s.delete(x.id)); } catch (y) {} await shelve(); say(u.removed1); } } }, u.remove)))));
  }
  const title = () => (R.text.split('\n').find(l => l.trim().length > 3) || '').trim().slice(0, 60);
  function keepBox() {
    const u = T().ui, name = el('input', { id: 'name', maxLength: 80, value: title() }), out = el('p', { className: 'soft', role: 'status' });
    return tool('keep', u.keep, el('div', { className: 'row' }, el('label', { htmlFor: 'name' }, u.keepName), name, el('button', { type: 'button', className: 'solid', id: 'keep', on: { click: async () => { try { await store('readwrite', s => s.put({ id: Date.now() + '-' + Math.random().toString(36).slice(2), name: name.value.trim() || title() || '?', day: today(), at: Date.now(), text: R.text })); out.textContent = u.kept; shelve(); } catch (e) { out.textContent = u.keepFail; } } } }, u.keep)), out);
  }
  // A part of the page that opens on a press and stays open when the page is drawn again.
  function tool(id, name, ...kids) { const d = el('details', { id: 't-' + id, open: tools.has(id), on: { toggle: () => { if (d.open) tools.add(id); else tools.delete(id); } } }, el('summary', {}, name), el('div', { className: 'in' }, ...kids)); return d; }
  function letterBox() {
    const u = T().ui, area = el('textarea', { id: 'letter', rows: 14, lang: 'en', spellcheck: false, 'aria-label': u.letter }), mail = el('a', { className: 'btn', id: 'mail' }, u.mail), of = { cancel: ['cancel', 'renew'], refund: ['refund'], delete: ['access'], copy: ['export', 'access'], ads: ['sell', 'share', 'ads', 'ai'], optarb: ['optarb', 'arbitration'] };
    const put = () => { const p = (of[form.kind] || []).map(k => R.points.find(x => x.id === k)).find(Boolean), q = p && quote(p.at[0]), x = BT.letter(form.kind, { company: form.company, name: form.name, account: form.account, date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), quote: q && q.length < 320 ? q : '', missing: R.missing }); area.value = x.text; mail.href = 'mailto:?subject=' + enc(x.subject) + '&body=' + enc(x.text.replace(/^To:.*\nDate:.*\nSubject:.*\n\n/, '')); };
    area.oninput = () => { mail.href = mail.href.replace(/&body=.*/, '') + '&body=' + enc(area.value); };
    const kind = el('select', { id: 'kind', on: { change: () => { form.kind = kind.value; put(); } } }, ...BT.LETTERS.map(k => el('option', { value: k }, u.letters[k]))); kind.value = form.kind;
    const field = (k, name) => el('p', {}, el('label', { htmlFor: 'f-' + k }, name), el('input', { id: 'f-' + k, value: form[k], maxLength: 200, autocomplete: 'off', on: { input: e => { form[k] = e.target.value; put(); } } })); put();
    return tool('write', u.write, el('p', { className: 'soft' }, u.writeHelp), el('p', {}, el('label', { htmlFor: 'kind' }, u.want), kind), field('company', u.company), field('name', u.myname), field('account', u.account), area, el('div', { className: 'btns' }, el('button', { type: 'button', className: 'solid', id: 'copyletter', on: { click: e => copy(e, area.value) } }, u.copyLetter), mail));
  }
  function hardBox() { const w = BT.hard(R.text), t = T(); return w.length ? tool('hard', t.ui.hard + ' (' + num(w.length) + ')', el('dl', {}, ...w.flatMap(k => [el('dt', { lang: 'en' }, k), el('dd', {}, t.word[k])]))) : null; }

  // Two versions of the same text.
  function compareBox() {
    const u = T().ui, area = el('textarea', { id: 'other', rows: 6, lang: 'en', spellcheck: false, 'aria-label': u.compare, value: other ? other.raw : '' }), out = el('div', { id: 'diff' }), warn = el('p', { className: 'soft', role: 'status' });
    const age = el('select', { id: 'age' }, el('option', { value: 'old' }, u.isOld), el('option', { value: 'new' }, u.isNew)); age.value = other ? other.age : 'old';
    const run = () => { if (BY.tidy(area.value).trim().length < 200) { warn.textContent = u.short; out.replaceChildren(); other = null; return; } warn.textContent = ''; other = { raw: area.value, age: age.value }; out.replaceChildren(changes()); };
    const pick = el('input', { type: 'file', id: 'pick2', accept: $('pick').accept, hidden: true, on: { change: async e => { const f = e.target.files[0]; e.target.value = ''; warn.textContent = u.reading; const x = await textOf(f); warn.textContent = x.why || ''; if (x.text) { area.value = x.text; run(); } } } });
    if (other) out.append(changes()); const kept = shelf.filter(x => x.text !== R.text).slice(0, 8);
    return tool('compare', u.compare, el('p', { className: 'soft' }, u.compareHelp), area, kept.length ? el('div', { className: 'chips' }, ...kept.map(x => el('button', { type: 'button', on: { click: () => { area.value = x.text; run(); } } }, x.name + ' (' + day(x.day) + ')'))) : null, el('div', { className: 'row' }, el('label', { htmlFor: 'age' }, u.older), age, el('button', { type: 'button', on: { click: () => pick.click() } }, u.file), pick, el('button', { type: 'button', className: 'solid', id: 'docompare', on: { click: run } }, u.doCompare)), warn, out);
  }
  function changes() {
    const t = T(), u = t.ui, d = other.age === 'old' ? BT.diff(other.raw, R.text) : BT.diff(R.text, other.raw), some = (l, f) => [...l.slice(0, 40).map(f), l.length > 40 ? el('p', { className: 'soft' }, fill(u.andMore, { n: l.length - 40 })) : null].filter(Boolean);
    if (!d.edited.length && !d.added.length && !d.removed.length) return el('p', { className: 'warn' }, u.same); const names = l => el('ul', {}, ...l.map(id => el('li', {}, t.rule[id][0])));
    return el('div', {}, el('h4', {}, u.changed), ...[[d.gained, u.newPoints, names], [d.gone, u.gone, names]].filter(x => x[0].length).flatMap(([l, h, f]) => [el('h5', {}, h), f(l)]),
      ...(d.edited.length ? [el('h5', {}, u.edited + ' (' + num(d.edited.length) + ')'), ...some(d.edited, x => el('div', { className: 'pair', lang: 'en' }, el('p', {}, el('b', { lang }, u.before + ': '), ...BT.words(x.after, x.before).map(([w, c]) => c ? el('del', {}, w) : w)), el('p', {}, el('b', { lang }, u.after + ': '), ...BT.words(x.before, x.after).map(([w, c]) => c ? el('ins', {}, w) : w))))] : []),
      ...[[d.added, u.added, 'ins'], [d.removed, u.removed, 'del']].filter(x => x[0].length).flatMap(([l, h, tag]) => [el('h5', {}, h + ' (' + num(l.length) + ')'), ...some(l, x => el('p', { className: 'pair', lang: 'en' }, el(tag, {}, x)))]));
  }
  // The points asked for: all, or those that answer one question.
  function askBox() {
    const u = T().ui, b = (k, name) => el('button', { type: 'button', id: 'q-' + (k || 'all'), 'aria-pressed': String(ask === k), on: { click: () => { ask = k; if (k) BT.ASK[k].forEach(id => open.add(id)); draw(); $('q-' + (k || 'all')).focus({ preventScroll: true }); } } }, name);
    return el('section', { id: 'ask' }, el('h3', {}, u.ask), el('div', { className: 'chips' }, b('', u.everything), ...Object.keys(BT.ASK).filter(k => k !== 'bound' || R.points.some(p => p.group === 'deal')).map(k => b(k, u.q[k]))));
  }
  function draw() {
    const t = T(), u = t.ui; document.documentElement.lang = lang; $('lang').textContent = lang === 'en' ? 'বাংলা' : 'English';
    for (const k of ['sub', 'paste', 'hint', 'file', 'example', 'yours', 'foot', 'code']) $(k).textContent = u[k];
    drawShelf(); $('links').hidden = !links.length || !!R; $('links').replaceChildren(el('h2', {}, u.links), el('p', { className: 'soft' }, u.linksHelp), el('ul', {}, ...links.map(l => el('li', {}, el('a', { href: l.url, target: '_blank', rel: 'noopener noreferrer' }, l.name)))));
    $('start').hidden = !!R; $('result').hidden = !R; $('start').querySelector('.warn')?.remove(); if (!R) { $('result').replaceChildren(); return; }
    const n = R.points.filter(p => p.mark === 'mind').length, warn = [note, !R.english && u.notenglish, R.english && !R.looks && u.notlegal, R.cut && u.cut].filter(Boolean), top = BT.first(R), parts = ['mind', 'know', 'good'].map(slip).filter(Boolean);
    $('result').replaceChildren(
      el('div', { className: 'top' }, el('div', {}, el('h2', { id: 'head', tabIndex: -1 }, n ? fill(n === 1 ? u.count1 : u.count, { n }) : u.count0), el('p', {}, fill(u.read, { w: R.words, m: Math.max(1, Math.round(R.words / 230)) }))),
        el('div', { className: 'btns' }, el('button', { type: 'button', id: 'again', on: { click: () => { R = null; note = ''; draw(); $('box').focus(); $('box').select(); } } }, u.again), el('button', { type: 'button', id: 'copy', on: { click: e => copy(e) } }, u.copy), el('button', { type: 'button', id: 'all', on: { click: () => { const on = open.size < R.points.length; open.clear(); if (on) R.points.forEach(p => open.add(p.id)); draw(); $('all').focus({ preventScroll: true }); } } }, allWord()), el('button', { type: 'button', id: 'print', on: { click: () => print() } }, u.print), navigator.share ? el('button', { type: 'button', id: 'share', on: { click: () => navigator.share({ title: 'BeforeYes', text: asText() }).catch(() => {}) } }, u.share) : null, el('button', { type: 'button', id: 'listen', on: { click: listen } }, u.listen))),
      ...warn.map(w => el('p', { className: 'warn' }, w)),
      top.length > 1 && !ask ? el('section', { id: 'first' }, el('h3', {}, u.first), el('ol', {}, ...top.map(id => el('li', {}, el('button', { type: 'button', on: { click: () => { if ($('d-' + id).hidden) $('b-' + id).click(); $('p-' + id).scrollIntoView({ block: 'center' }); $('b-' + id).focus({ preventScroll: true }); } } }, t.rule[id][0]))))) : '', askBox(),
      el('div', { className: 'two' }, el('div', {}, ...parts, ask && !parts.length ? el('section', { className: 'copy' }, el('h3', {}, u.q[ask]), el('p', {}, u.noanswer)) : null,
        R.missing.length && !ask ? el('section', { className: 'copy' }, el('h3', {}, u.notfound), el('p', { className: 'soft' }, u.notfoundWhy), el('ul', { className: 'miss' }, ...R.missing.map(m => el('li', {}, t.miss[m]))), el('p', {})) : null),
        el('section', { id: 'paper' }, el('div', { className: 'bar', id: 'bar' }, el('h3', {}, u.text)), paper())), el('section', { className: 'tools' }, ...[letterBox(), hardBox(), compareBox(), keepBox()].filter(Boolean)));
    hear(); if (now) go(now.id, now.k, false);
  }
  // A saved web page: its text with a line for every block. DOMParser runs nothing and loads nothing.
  function fromHtml(s) {
    const d = new DOMParser().parseFromString(s, 'text/html'), out = []; d.querySelectorAll('script,style,noscript,template,svg,nav').forEach(n => n.remove());
    const walk = n => { for (const c of n.childNodes) { if (c.nodeType === 3) out.push(c.data.replace(/\s+/g, ' ')); else if (c.nodeType === 1) { const b = /^(P|DIV|LI|H\d|BR|TR|UL|OL|TABLE|SECTION|ARTICLE|DT|DD|BLOCKQUOTE)$/.test(c.tagName); if (b) out.push('\n'); walk(c); if (b) out.push('\n'); } } }; if (d.body) walk(d.body); return out.join('');
  }
  // The text of a file: PDF, Word, web page or plain text. `why` says what is wrong with it.
  async function textOf(f) {
    const u = T().ui; if (!f || f.size > 4e7) return { why: u.badfile }; let s = '';
    try {
      const buf = await f.arrayBuffer(), head = new TextDecoder('latin1').decode(buf.slice(0, 1024));
      if (head.includes('%PDF-')) { try { s = await BT.pdf(buf); } catch (e) { return { why: e && e.name === 'PasswordException' ? u.locked : u.badfile }; } if (s.trim().length < 100) return { why: u.scan }; }
      else if (head.startsWith('PK')) s = await BT.word(buf);
      else { const b = new Uint8Array(buf.slice(0, 2)); s = new TextDecoder(b[0] === 255 && b[1] === 254 ? 'utf-16le' : b[0] === 254 && b[1] === 255 ? 'utf-16be' : 'utf-8').decode(buf); if (s.includes('\0') || (s.match(/\ufffd/g) || []).length > s.length / 20) return { why: u.badfile }; if (/^\s*<(!doctype|html|\?xml)|<(body|p|div)[\s>]/i.test(s.slice(0, 5000)) || /html?$/i.test(f.name)) s = fromHtml(s); }
    } catch (e) { return { why: u.badfile }; }
    return s && s.trim() ? { text: BY.tidy(s).trim() } : { why: u.badfile };
  }
  async function load(f) { if (!f) return; const u = T().ui; $('file').textContent = u.reading; $('file').disabled = true; const x = await textOf(f); $('file').disabled = false; $('file').textContent = u.file; if (!x.text) return check('', x.why); $('box').value = x.text; check(x.text); }

  $('lang').onclick = () => { lang = lang === 'en' ? 'bn' : 'en'; try { localStorage.setItem('lang', lang); } catch (e) {} if (inside) { chrome.storage.local.set({ lang }); self(); } const w = $('start').querySelector('.warn'); draw(); if (w && !R) $('box').before(el('p', { className: 'warn' }, T().ui.short)); };
  $('file').onclick = () => $('pick').click(); $('pick').onchange = e => { load(e.target.files[0]); e.target.value = ''; };
  $('example').onclick = () => { $('box').value = BW.example; check(BW.example); };
  let wait; $('box').oninput = e => { clearTimeout(wait); const pasted = /paste|drop/i.test(e.inputType || ''); if (pasted || $('box').value.length > 1500) wait = setTimeout(() => check($('box').value), pasted ? 0 : 900); };
  addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('Files')) e.preventDefault(); }); addEventListener('drop', e => { if (e.dataTransfer.files.length) { e.preventDefault(); load(e.dataTransfer.files[0]); } });
  draw(); shelve();
  // As a browser extension: the switch for showing itself. The browser asks for the right to read pages; without a yes it stays off.
  const EVERY = { origins: ['http://*/*', 'https://*/*'] };
  async function self() {
    const u = T().ui, { auto, off = [] } = await chrome.storage.local.get(['auto', 'off']), on = !!auto && await chrome.permissions.contains(EVERY), had = $('auto').contains(document.activeElement);
    const b = el('button', { type: 'button', id: 'switch', className: on ? '' : 'main', on: { click: async () => { if (on) { await chrome.storage.local.set({ auto: false }); await chrome.permissions.remove(EVERY).catch(() => {}); } else if (await chrome.permissions.request(EVERY).catch(() => false)) { await chrome.storage.local.set({ auto: true }); say(u.autoTabs); } self(); } } }, on ? u.autoNo : u.autoYes);
    $('auto').hidden = false; $('auto').replaceChildren(el('h2', {}, on ? u.autoOnT : u.autoOffT), el('p', { className: 'soft' }, on ? u.autoOn + ' ' + u.autoTabs : u.autoOff), el('div', { className: 'btns' }, b), ...(off.length ? [el('p', { className: 'soft' }, u.autoSites + off.slice(-20).join(', ')), el('div', { className: 'btns' }, el('button', { type: 'button', on: { click: async () => { await chrome.storage.local.set({ off: [] }); self(); } } }, u.autoClear))] : [])); if (had) $('switch').focus();
  }
  if (inside) { chrome.storage.local.set({ lang }); self(); }
  // As a browser extension: the text of the page on which the button was pressed. It is taken once and then forgotten.
  if (inside && location.hash === '#page') chrome.storage.session.get('page').then(x => { chrome.storage.session.remove('page'); history.replaceState(null, '', location.pathname); const s = x.page && x.page.text || ''; links = (x.page && x.page.links || []).filter(l => /^https?:\/\//i.test(l.url)).slice(0, 12); if (!s) return check('', T().ui.nopage); if (links.length && !BY.read(s).looks) return draw(); $('box').value = BY.tidy(s).trim(); check(s); });
  if (!inside && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
