// The button in the browser: takes the text you see on this page (or only what you marked) and opens it in BeforeYes. It has no right to read any page by itself.
chrome.action.onClicked.addListener(async tab => {
  let page = '';
  try { const r = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => { const s = String(getSelection()); return s.length > 400 ? s : document.body.innerText; } }); page = String(r[0].result || '').slice(0, 1000000); } catch (e) {}
  await chrome.storage.session.set({ page });
  await chrome.tabs.create({ url: 'index.html#page', index: tab.index + 1 });
});
