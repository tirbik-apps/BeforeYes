// The button in the browser (or Alt+Shift+Y, or the menu on marked words): takes the text you see on this page, or only what you marked, and opens it in BeforeYes.
// Without your yes (see below) it has no right to read any page by itself. If the page only links to its terms, those links are shown instead.
async function show(tab, marked) {
  let page = null;
  try {
    const r = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => {
      const s = String(getSelection()), seen = new Set(), links = [];
      for (const a of document.links) { const name = (a.innerText || a.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim(); if (/^https?:/.test(a.href) && name.length < 90 && /\b(?:terms|conditions|privacy|user agreement|licen[sc]e agreement|refund|cancell?ation policy|cookie policy|legal)\b/i.test(name) && !seen.has(a.href.split('#')[0])) { seen.add(a.href.split('#')[0]); links.push({ name, url: a.href }); } }
      return { text: s.length > 400 ? s : document.body.innerText, links: links.slice(0, 12) };
    } });
    page = r[0].result; page.text = String(page.text || '').slice(0, 1000000);
  } catch (e) { if (marked) page = { text: marked, links: [] }; }
  await chrome.storage.session.set({ page });
  await chrome.tabs.create({ url: 'index.html#page', index: tab.index + 1 });
}
chrome.action.onClicked.addListener(tab => show(tab));
chrome.runtime.onInstalled.addListener(() => chrome.contextMenus.create({ id: 'read', title: 'BeforeYes: what does this say?', contexts: ['selection'] }));
chrome.contextMenus.onClicked.addListener((info, tab) => show(tab, info.selectionText));

// Showing by itself. Off until you switch it on in BeforeYes; the browser then asks you for the right to read pages, and you can take it back there.
const EVERY = { origins: ['http://*/*', 'https://*/*'] }, host = u => { try { return new URL(u).hostname; } catch (e) { return ''; } };
let busy = Promise.resolve();
const sync = () => busy = busy.then(async () => {
  const { auto } = await chrome.storage.local.get('auto'), want = !!auto && await chrome.permissions.contains(EVERY), have = (await chrome.scripting.getRegisteredContentScripts({ ids: ['auto'] })).length > 0;
  if (want && !have) await chrome.scripting.registerContentScripts([{ id: 'auto', matches: EVERY.origins, js: ['auto.js'], runAt: 'document_idle' }]); if (!want && have) await chrome.scripting.unregisterContentScripts({ ids: ['auto'] });
}).catch(() => {});
chrome.storage.onChanged.addListener((c, area) => { if (area === 'local' && c.auto) sync(); });
chrome.permissions.onRemoved.addListener(async () => { if (!await chrome.permissions.contains(EVERY)) await chrome.storage.local.set({ auto: false }); });
chrome.runtime.onStartup.addListener(sync);
chrome.runtime.onInstalled.addListener(d => { sync(); if (d.reason === 'install') chrome.tabs.create({ url: 'index.html' }); });
// Only the terms of the site you are on: the same site, or a sister address of it over https (accounts.example.com and www.example.com). Never an address inside your home network.
const site = h => h.split('.').slice(-2).join('.');
function mine(link, page) { try { const l = new URL(link), p = new URL(page); if (l.username || l.password) return false; if (l.origin === p.origin) return true; return l.protocol === 'https:' && !l.port && !/^[\d.]+$|:|^localhost$/.test(l.hostname) && l.hostname.includes('.') && site(l.hostname) === site(p.hostname); } catch (e) { return false; } }
async function terms(link, page) {
  if (!mine(link, page)) return '';
  try { const r = await fetch(link, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(10000) }); if (!r.ok || !mine(r.url, page) || !/^text\/(html|plain)/.test(r.headers.get('content-type') || '') || +r.headers.get('content-length') > 5e6) return ''; return (await r.text()).slice(0, 5e6); } catch (e) { return ''; }
}
chrome.runtime.onMessage.addListener((m, from, answer) => {
  const tab = from.tab, h = tab && host(from.url); if (from.id !== chrome.runtime.id || !tab || from.frameId !== 0 || !h || !m) return;
  (async () => {
    const { auto, off = [], lang } = await chrome.storage.local.get(['auto', 'off', 'lang']), { closed = [] } = await chrome.storage.session.get('closed');
    if (m.do === 'look') {
      if (!auto || off.includes(h) || closed.includes(h)) return null;
      const docs = (await Promise.all((Array.isArray(m.links) ? m.links : []).slice(0, 2).map(l => terms(l, from.url)))).filter(Boolean);
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['read.js', 'words.js', 'tools.js', 'note.js'] }); return { docs, lang: lang === 'bn' || !lang && /^bn/.test(chrome.i18n.getUILanguage()) ? 'bn' : 'en' };
    }
    if (m.do === 'closed') await chrome.storage.session.set({ closed: [...new Set([...closed, h])].slice(-500) });
    if (m.do === 'never') await chrome.storage.local.set({ off: [...new Set([...off, h])].slice(-2000) });
    if (m.do === 'terms' && /^https?:\/\//.test(m.url)) await chrome.tabs.create({ url: m.url, index: tab.index + 1 });
    if (m.do === 'open') { await chrome.storage.session.set({ page: { text: String(m.text || '').slice(0, 1000000), links: [] } }); await chrome.tabs.create({ url: 'index.html#page', index: tab.index + 1 }); }
    return null;
  })().then(answer, () => answer(null)); return true;
});
