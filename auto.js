// Runs by itself on every page, but only after you switched it on. It looks for two things: a page that is terms, or a place where you are about to agree to some.
// Everything stays in the browser. The only thing that is fetched is the terms page itself, from the site you are on.
(() => {
  if (window.BYauto) return; window.BYauto = true;
  const NAME = /\b(?:terms|conditions|privacy|user agreement|licen[sc]e agreement|legal agreement)\b/i, TITLE = /\b(?:terms (?:of|and|&)|terms$|conditions|privacy (?:policy|notice|statement)|user agreement|licen[sc]e agreement|eula)\b/i;
  const AGREE = /\b(?:you|i|i['’]m|we)\b[^.]{0,80}\b(?:agree|accept|consent|acknowledge)|\b(?:agree(?:ing)?|accept(?:ing)?) (?:to|with|the|our)\b/i;
  // "By using this site you agree" stands under every page of many sites. Only a place where you do something counts: a box to tick, or words like sign up, continue, order.
  const ACT = /\b(?:sign(?:ing)?[- ]?(?:up|in)|regist(?:er|ering|ration)|creat(?:e|ing)|join(?:ing)?|continu(?:e|ing)(?! to use)|submit\w*|order\w*|pay\w*|buy\w*|purchas\w+|subscrib\w+|check ?out|log(?:ging)? ?in|click\w*|tapp?\w*|press\w*|select\w*|start\w*|download\w*|install\w*|i (?:have|agree|accept)|i['’]ve)\b/i;
  const seen = e => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden', flat = e => (e.textContent || '').replace(/\s+/g, ' ').trim();
  function find() {
    if ([document.title, ...[...document.querySelectorAll('h1')].slice(0, 3).map(flat)].some(t => t.length < 160 && TITLE.test(t)) && document.body.innerText.length > 1500) return { kind: 'terms' };
    const links = [...document.links].filter(a => /^https?:/.test(a.href) && NAME.test(flat(a)) && flat(a).length < 90);
    for (const a of links.slice(0, 60)) {
      let box = a; for (let i = 0; i < 5 && box; i++, box = box.parentElement) { const t = flat(box); if (t.length > 700) break; if (!AGREE.test(t)) continue; if (!ACT.test(t) && !box.querySelector('input[type=checkbox]')) { if (t.length > 350 || a.closest('footer,[role=contentinfo]')) break; continue; } if (/cookie/i.test(t) && !/sign|account|regist|join|order|pay/i.test(t) || !seen(a)) break;
        const near = links.filter(x => box.contains(x)).sort((x, y) => /privacy/i.test(flat(x)) - /privacy/i.test(flat(y))); return { kind: 'agree', links: [...new Set(near.map(x => x.href.split('#')[0]))].slice(0, 2) }; }
    }
    return null;
  }
  let url = '', done = false, looks = 0, wait = 0;
  async function look() {
    wait = 0; if (location.href.split('#')[0] !== url) { url = location.href.split('#')[0]; done = false; looks = 0; window.BYnote && window.BYnote(null); }
    if (done || looks++ > 40 || !document.body) return; const hit = find(); if (!hit) return; done = true; const here = url;
    try { const r = await chrome.runtime.sendMessage({ do: 'look', links: hit.links || [] }); if (here !== location.href.split('#')[0]) soon(); else if (r && window.BYnote) window.BYnote(hit, r); } catch (e) {} // the extension was renewed or removed while this page was open
  }
  const soon = () => { wait = wait || setTimeout(look, 900); };
  new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true }); addEventListener('popstate', soon); soon();
})();
