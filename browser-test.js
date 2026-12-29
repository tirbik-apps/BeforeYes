// PW=<path to playwright-core> node browser-test.js : a pretend visitor, then the browser extension in Playwright's own Chromium (or CHROMIUM=<path>). PICS=1 renews docs/.
const { chromium } = require(process.env.PW || 'playwright-core'), assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), W = require('./words.js');
const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', webmanifest: 'application/manifest+json' };
// A new Chrome profile tries an empty Windows password once, which can lock the account; this note makes it skip that.
const profile = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'quiet-browser-')); fs.writeFileSync(path.join(d, 'Local State'), '{"password_manager":{"os_password_blank":false,"os_password_last_changed":"15000000000000000"}}'); return d; };
const wipe = d => { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch (e) {} };
const NASTY = '<img src=x onerror=window.HIT=1> We may sell your personal data to <script>window.HIT=1</script> partners. "><svg onload=window.HIT=1> We may suspend your account at any time without notice. javascript:window.HIT=1 ${window.HIT=1} {{HIT}} ';
(async () => {
  const srv = http.createServer((q, r) => { const u = q.url.split('?')[0]; if (u === '/terms') { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end('<title>Terms</title><h1>Terms of use</h1><p>' + W.example.replace(/\n/g, '</p><p>') + '</p>'); } const f = path.join(__dirname, u === '/' ? 'index.html' : path.normalize(u)); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'Content-Type': MIME[f.split('.').pop()] || 'text/plain' }); r.end(b); }); }); await new Promise(d => srv.listen(0, '127.0.0.1', d)); const U = 'http://127.0.0.1:' + srv.address().port;
  let dir = profile(), c = await chromium.launchPersistentContext(dir, { channel: process.env.CHANNEL || 'chrome', headless: true, permissions: ['clipboard-read', 'clipboard-write'] }); c.setDefaultTimeout(15000);
  try {
    const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); p.on('dialog', d => { errs.push('dialog'); d.dismiss(); }); p.on('request', r => { if (!r.url().startsWith(U)) errs.push('outside: ' + r.url()); });
    const lang = async l => { if (await p.getAttribute('html', 'lang') !== l) await p.click('#lang'); };
    await p.goto(U); await lang('en');
    // Paste with real keys, as people do.
    await p.evaluate(t => navigator.clipboard.writeText(t), W.example); await p.click('#box'); await p.keyboard.press('Control+V'); await p.waitForSelector('#head'); assert.match(await p.textContent('#head'), /^\d+ things/); assert.equal(await p.evaluate(() => document.activeElement.id), 'head');
    // Every point: opens, its quote is really in the text, and "show" brings the right mark into view.
    const ids = await p.$$eval('.point', l => l.map(x => x.id.slice(2))); assert(ids.length > 18); assert.equal(await p.locator('.body:visible').count(), 1);
    for (const id of ids) { const b = p.locator('#b-' + id); if (await b.getAttribute('aria-expanded') === 'false') await b.press('Enter'); assert.equal(await b.getAttribute('aria-expanded'), 'true'); const q = await p.textContent('#d-' + id + ' blockquote'); assert(W.example.replace(/\s+/g, ' ').includes(q), q); await p.click('#d-' + id + ' button');
      const m = await p.evaluate(() => { const n = document.querySelectorAll('#text .now'), t = document.getElementById('text').getBoundingClientRect(), b = n[0] && n[0].getBoundingClientRect(); return { n: n.length, s: n[0] && n[0].textContent.replace(/\s+/g, ' '), seen: b && b.bottom > t.top && b.top < t.bottom }; }); assert(m.n === 1 && m.seen && (m.s.includes(q) || q.includes(m.s)), id + JSON.stringify(m)); }
    assert.equal(await p.textContent('#all'), 'Close all'); await p.click('#all'); assert.equal(await p.locator('.body:visible').count(), 0); await p.click('#all'); assert.equal(await p.locator('.body:visible').count(), ids.length);
    await p.click('#copy'); await p.waitForFunction(() => document.getElementById('copy').textContent === 'Copied'); assert.match(await p.evaluate(() => navigator.clipboard.readText()), /renews automatically every month/);
    await lang('bn'); assert.match(await p.textContent('#head'), /^ভেবে দেখার মতো [০-৯]+টা কথা$/); assert.equal(await p.locator('.body:visible').count(), ids.length); assert.equal(await p.locator('#text .now').count(), 1);
    await p.reload(); assert.equal(await p.getAttribute('html', 'lang'), 'bn'); await lang('en');
    // Next and previous go round through all the places of one point.
    await p.fill('#box', 'These terms count. ' + 'We may change our prices at any time. Some other words stand here.\n'.repeat(5) + 'You agree to the terms. '.repeat(70)); await p.waitForSelector('#head'); await p.click('#d-price button'); for (const n of [2, 3, 4, 5, 1]) { await p.click('#next'); assert.equal(await p.textContent('#bar span'), n + ' of 5'); assert.equal(await p.evaluate(() => document.activeElement.id), 'next'); } await p.click('#prev'); assert.equal(await p.textContent('#bar span'), '5 of 5');
    // Too short, not English, not terms, markup, files.
    await p.click('#again'); await p.fill('#box', ''); await p.evaluate(() => navigator.clipboard.writeText('hello')); await p.click('#box'); await p.keyboard.press('Control+V'); assert.match(await p.textContent('.warn'), /too short/); await p.keyboard.press('Control+V'); assert.equal(await p.locator('.warn').count(), 1);
    const file = async (name, text) => { await p.setInputFiles('#pick', { name, mimeType: 'text/plain', buffer: Buffer.from(text) }); await p.waitForSelector(/pdf/.test(name) ? '.warn' : '#head'); }, back = async () => { if (await p.locator('#again').count()) await p.click('#again'); };
    await file('bn.txt', 'আমরা আপনার তথ্য কারও কাছে বিক্রি করি না। '.repeat(20)); assert.match(await p.textContent('.warn'), /not look English/); await back();
    await file('story.txt', 'The dog ran to the house and the cat sat on the wall of the garden. '.repeat(20)); assert.match(await p.textContent('.warn'), /not look like terms/); await back();
    await file('terms.pdf', '%PDF-1.7 ' + 'x'.repeat(900)); assert.match(await p.textContent('.warn'), /cannot be read/); await back();
    await file('nasty.txt', NASTY.repeat(4)); assert.equal(await p.locator('main img, main script, main svg').count(), 0); assert(await p.locator('#p-sell').count()); await back();
    await file('nasty.html', '<!doctype html><body><script>window.HIT=1</script><img src="' + U + '/no" onerror="window.HIT=1"><div>We may sell your personal data.</div><ul><li>All payments are non-refundable.</li><li>We may change these terms at any time.</li></ul>' + '<p>These terms are an agreement with you and us.</p>'.repeat(9)); assert.deepEqual(await p.$$eval('.mind .point', l => l.map(x => x.id)), ['p-norefund', 'p-sell', 'p-change']); await back();
    assert.equal(await p.evaluate(() => window.HIT || 0), 0);
    // The page itself forbids sending: even a planted script could not.
    assert.equal(await p.evaluate(() => fetch('/read.js').then(() => 'sent', () => 'stopped')), 'stopped'); assert(errs.some(e => /Content Security Policy|Refused/i.test(e))); errs.length = 0;
    // Looks: no sideways scrolling, big enough buttons, readable colours, every control named; all widths, both languages, light and dark.
    for (const w of [320, 390, 820, 1280]) for (const l of ['en', 'bn']) for (const colorScheme of ['light', 'dark']) { await p.setViewportSize({ width: w, height: 800 }); await p.emulateMedia({ colorScheme }); await p.goto(U); await lang(l); for (const step of ['start', 'result']) { if (step === 'result') { await p.click('#example'); await p.click('#all'); }
      const o = await p.evaluate(() => { const lum = c => { const a = c.match(/[\d.]+/g).slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; }, bg = e => { for (; e; e = e.parentElement) { const b = getComputedStyle(e).backgroundColor; if (!/^rgba\(.*, 0\)$|transparent/.test(b)) return b; } return 'rgb(255,255,255)'; }, low = [];
        for (const e of document.querySelectorAll('body *')) { if (![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) || !e.getClientRects().length || /SCRIPT|STYLE/.test(e.tagName)) continue; const a = lum(getComputedStyle(e).color), b = lum(bg(e)), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05); if (k < 4.5) low.push(e.tagName + '.' + e.className + ' ' + k.toFixed(2)); }
        const c = [...document.querySelectorAll('button,textarea')].filter(e => e.offsetParent); return { low, wide: document.documentElement.scrollWidth - innerWidth, small: c.filter(e => e.getBoundingClientRect().height < 43).length, nameless: c.filter(e => !(e.getAttribute('aria-label') || e.textContent.trim() || e.labels && e.labels.length)).length, left: /\{\w+\}|undefined|NaN|\[object/.test(document.body.innerText) }; });
      assert.deepEqual(o, { low: [], wide: 0, small: 0, nameless: 0, left: false }, [w, l, colorScheme, step, JSON.stringify(o)].join(' ')); } }
    console.log('looks ok');
    // On a phone "show" leads to the text and "back" to the point again.
    await p.setViewportSize({ width: 390, height: 800 }); await p.click('#d-liable button'); const inView = s => p.locator(s).evaluate(e => { const b = e.getBoundingClientRect(); return b.top >= -5 && b.top < innerHeight; }); assert(await inView('#text .now')); await p.click('#back'); assert(await inView('#p-liable')); assert.equal(await p.evaluate(() => document.activeElement.id), 'b-liable');
    assert.deepEqual(errs, []);
    if (process.env.PICS) { fs.mkdirSync(__dirname + '/docs', { recursive: true }); await p.emulateMedia({ colorScheme: 'light' }); for (const [l, f] of [['en', 'page'], ['bn', 'page-bn']]) { await p.setViewportSize({ width: 1280, height: 900 }); await p.goto(U); await lang(l); await p.click('#example'); await p.click('#b-arbitration'); await p.evaluate(() => { document.activeElement.blur(); scrollTo(0, 0); }); await p.screenshot({ path: __dirname + '/docs/' + f + '.png' }); } }
    console.log('page ok');
  } finally { await c.close(); wipe(dir); }
  if (process.env.NOEXT) { srv.close(); return console.log('extension not tested'); }
  // The extension: press its button on a page with terms, and on a page that no extension may read.
  // Playwright cannot press a button in the browser's bar, so its event is fired. The right to read (activeTab) comes only with a real press:
  // as it is, the page must therefore NOT be readable. A copy that may read this test's own address then shows that the reading works.
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'beforeyes-')); for (const f of ['index.html', 'page.css', 'page.js', 'read.js', 'words.js', 'background.js', 'icon.svg', 'manifest.webmanifest']) fs.copyFileSync(path.join(__dirname, f), path.join(copy, f)); fs.cpSync(path.join(__dirname, 'icons'), path.join(copy, 'icons'), { recursive: true });
  fs.writeFileSync(path.join(copy, 'manifest.json'), JSON.stringify({ ...JSON.parse(fs.readFileSync(path.join(__dirname, 'manifest.json'))), host_permissions: ['http://127.0.0.1/*'] }));
  for (const [from, may] of [[__dirname, false], [copy, true]]) {
    dir = profile(); c = await chromium.launchPersistentContext(dir, { ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : { channel: 'chromium' }), headless: !process.env.CHROMIUM, args: ['--disable-extensions-except=' + from, '--load-extension=' + from, ...(process.env.CHROMIUM ? ['--headless=new'] : [])] }); c.setDefaultTimeout(15000);
    try {
      const sw = c.serviceWorkers()[0] || await c.waitForEvent('serviceworker'), t = await c.newPage(), press = async () => { const [n] = await Promise.all([c.waitForEvent('page'), sw.evaluate(async u => { const tab = (await chrome.tabs.query({})).find(x => x.id === u) || (await chrome.tabs.query({ active: true, lastFocusedWindow: true }))[0]; chrome.action.onClicked.dispatch(tab); })]); await n.waitForSelector('#head, .warn'); return n; };
      await t.goto(U + '/terms'); let n = await press();
      if (!may) assert.match(await n.textContent('.warn'), /could not be read|পড়া যায়নি/);
      else {
        assert(await n.locator('.point').count() > 18); assert.deepEqual(await sw.evaluate(() => chrome.storage.session.get()), {}, 'the text is forgotten'); await n.reload(); assert.equal(await n.locator('#head').count(), 0); await n.close();
        // Only what is marked, if enough is marked.
        await t.bringToFront(); await t.evaluate(() => { const a = [...document.querySelectorAll('p')], r = document.createRange(); r.setStartBefore(a.find(x => /^4\. If/.test(x.textContent))); r.setEndAfter(a[a.length - 1]); getSelection().removeAllRanges(); getSelection().addRange(r); }); n = await press(); assert.equal(await n.locator('#p-renew').count(), 0); assert.equal(await n.locator('#p-arbitration').count(), 1);
      }
    } finally { await c.close(); wipe(dir); }
  }
  wipe(copy); srv.close(); console.log('extension ok');
  console.log('ALL BROWSER TESTS PASSED');
})().catch(e => { console.error(String(e.stack || e).slice(0, 1500)); process.exit(1); });
