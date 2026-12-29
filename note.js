// The small note in the corner. auto.js asks for it only on pages where it is needed. The page cannot read it or press its buttons.
(() => {
  if (window.BYnote) return; let host = null; const gone = () => { if (host) host.remove(); host = null; };
  const el = (t, p, ...k) => { const n = document.createElement(t); for (const a in p) if (a === 'click') n.addEventListener('click', e => { if (e.isTrusted) p.click(e); }); else n[a] = p[a]; n.append(...k.filter(Boolean)); return n; };
  const CSS = `:host{all:initial!important;display:block!important;position:fixed!important;inset:auto 16px 16px auto!important;margin:0!important;padding:0!important;border:0!important;background:none!important;overflow:visible!important;z-index:2147483647!important;width:360px!important;max-width:calc(100vw - 32px)!important}
*{box-sizing:border-box}.b{color-scheme:light dark;--s:#fff;--i:#23161b;--m:#66545b;--e:#94808a;--k:#7a1533;--l:#ddd2d6;--p:#fbe3e9;background:var(--s);color:var(--i);border:1px solid var(--e);border-top:5px solid var(--k);border-radius:4px;padding:14px 16px;font:15px/1.5 "Segoe UI","Noto Sans Bengali","Nirmala UI",system-ui,sans-serif;text-align:left;max-height:min(70vh,520px);overflow:auto}
@media(prefers-color-scheme:dark){.b{--s:#21181c;--i:#f3e9ed;--m:#bfaab2;--e:#8b7680;--k:#a92c56;--l:#3b2d33;--p:#4a1f2d}}
h2{font-size:18px;line-height:1.3;margin:0}p{margin:2px 0 0;color:var(--m)}details{border-top:1px solid var(--l)}summary{cursor:pointer;padding:10px 0;font-weight:600}blockquote{margin:0 0 10px;padding:8px 12px;background:var(--p);font-family:Georgia,serif}.l{margin:10px 0 0}
.r{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}button{font:inherit;font-weight:600;min-height:44px;padding:8px 14px;border-radius:6px;border:1px solid var(--e);background:var(--s);color:var(--i);cursor:pointer}button.k{background:var(--k);border-color:var(--k);color:#fff}:focus-visible{outline:3px solid #c43d63;outline-offset:2px}`;
  const LINES = 'p,div,li,h1,h2,h3,h4,h5,h6,br,tr,ul,ol,table,section,article,dt,dd';
  const words = html => { const d = new DOMParser().parseFromString(html, 'text/html'); d.querySelectorAll('script,style,noscript,template,svg,nav,header,footer,form').forEach(n => n.remove()); d.querySelectorAll(LINES).forEach(n => n.after('\n')); return d.body ? d.body.textContent : ''; };
  window.BYnote = (hit, r) => {
    gone(); if (!hit) return; const t = BW[r.lang], u = t.ui, num = n => r.lang === 'bn' ? String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]) : String(n), ask = m => { try { chrome.runtime.sendMessage(m).catch(() => {}); } catch (e) {} };
    const parts = (hit.kind === 'terms' ? [document.body.innerText] : r.docs.map(words)).filter(s => { const x = BY.read(s.slice(0, 400000)); return x.english && x.looks; }), text = parts.join('\n\n').slice(0, 1000000);
    const R = parts.length ? BY.read(text) : null; if (!R && hit.kind === 'terms') return; const n = R ? R.points.filter(p => p.mark === 'mind').length : 0, first = R ? BT.first(R) : [];
    host = document.createElement('div'); const root = host.attachShadow({ mode: 'closed' }), close = () => { ask({ do: 'closed' }); gone(); };
    const top = R ? (n === 1 ? u.count1 : n ? u.count.replace('{n}', num(n)) : u.count0) : u.autoUnread;
    const box = el('div', { className: 'b', lang: r.lang }, el('h2', {}, top), el('p', {}, hit.kind === 'agree' ? u.autoAgree + (R && parts.length < hit.links.length ? ' ' + u.autoPart : '') : u.autoTerms), R ? el('div', { className: 'l' }, ...first.map(id => { const p = R.points.find(x => x.id === id); return el('details', {}, el('summary', {}, t.rule[id][0]), el('blockquote', { lang: 'en' }, R.text.slice(p.at[0].from, p.at[0].to).replace(/\s+/g, ' '))); })) : null,
      el('div', { className: 'r' }, R ? el('button', { className: 'k', click: () => ask({ do: 'open', text }) }, u.autoAll) : hit.links.length ? el('button', { className: 'k', click: () => ask({ do: 'terms', url: hit.links[0] }) }, u.autoOpen) : null, el('button', { click: close }, u.autoClose), el('button', { click: () => { ask({ do: 'never' }); gone(); } }, u.autoNever)));
    box.setAttribute('role', 'complementary'); box.setAttribute('aria-label', 'BeforeYes'); const css = document.createElement('style'); css.textContent = CSS; root.append(css, box); box.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    document.documentElement.append(host); try { host.popover = 'manual'; host.showPopover(); } catch (e) {} // so that it also lies above a sign-up window
  };
})();
