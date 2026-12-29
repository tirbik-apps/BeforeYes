// The button in the browser (or Alt+Shift+Y, or the menu on marked words): takes the text you see on this page, or only what you marked, and opens it in BeforeYes.
// It has no right to read any page by itself. If the page only links to its terms, those links are shown instead.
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
