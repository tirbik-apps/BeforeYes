// Everything around the reading: questions, last days, letters, comparing two versions, hard words, and getting the text out of files. No network anywhere.
(function (root) {
  'use strict';
  const BY = root.BY || require('./read.js');
  // Which points answer which question, and which points to look at first.
  const ASK = { cancel: ['cancel', 'leave', 'renew', 'early', 'trial'], back: ['refund', 'norefund', 'deposit'], pay: ['price', 'trial', 'renew', 'autopay', 'late', 'early', 'loan', 'payback'], who: ['sell', 'nosell', 'share', 'family', 'police', 'merge', 'abroad', 'ads'], delete: ['access', 'keep', 'export', 'optout'], trouble: ['arbitration', 'optarb', 'class', 'liable', 'oneyear', 'pay4us', 'law', 'asis'], block: ['close', 'fire', 'stop', 'change', 'notice'], mine: ['content', 'own', 'ai', 'moral', 'worker', 'contacts'], bound: ['rival', 'secret', 'worker', 'payback', 'overtime', 'repairs', 'enter', 'probation', 'leave', 'pay4us', 'loan'] };
  const FIRST = ['family', 'contacts', 'sell', 'autopay', 'loan', 'trial', 'renew', 'payback', 'fire', 'rival', 'deposit', 'early', 'body', 'norefund', 'arbitration', 'worker', 'ai', 'share', 'pay4us', 'content', 'close', 'liable'];
  const first = R => { const at = p => FIRST.indexOf(p.id); return R.points.filter(p => p.mark === 'mind' && at(p) >= 0).sort((a, b) => at(a) - at(b)).slice(0, 3).map(p => p.id); };

  // The last day. Counted from a start (a trial of 7 days that starts on the 1st ends with the 7th) or back from a day (24 hours before the renewal).
  const BEFORE = { renew: 1, leave: 1 }, DAYS = ['trial', 'renew', 'refund', 'optarb', 'leave'];
  function add(d, n, unit) { const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); if (unit === 'month' || unit === 'year') { const day = x.getUTCDate(); x.setUTCDate(1); x.setUTCMonth(x.getUTCMonth() + n * (unit === 'year' ? 12 : 1)); x.setUTCDate(Math.min(day, new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate())); } else x.setUTCDate(x.getUTCDate() + (unit === 'hour' ? Math.sign(n) * Math.ceil(Math.abs(n) / 24) : n * (unit === 'week' ? 7 : 1))); return x; }
  function lastDay(id, start, time) { const d = new Date(start + 'T00:00:00Z'); if (isNaN(d)) return null; const t = time || { n: 2, unit: 'day' }; const x = BEFORE[id] ? add(add(d, -t.n, t.unit), -1, 'day') : add(add(d, t.n, t.unit), -1, 'day'); return isNaN(x) ? null : x.toISOString().slice(0, 10); }
  // The time that belongs to the last day, never a price period such as "per month".
  function timeOf(p, text) { for (const a of p.at) { const s = text.slice(a.from, a.to).toLowerCase(); for (const f of a.facts) if (f.kind === 'time' && !(p.id === 'trial' && f.unit === 'hour') && !new RegExp('(?:per|every|each|/) ?(?:' + f.n + ' )?' + f.unit).test(s)) return f; }
    // "A free trial of 7 days" usually stands in a sentence of its own.
    if (p.id === 'trial') for (const m of text.toLowerCase().matchAll(/[^.\n]{0,60}\btrial\b[^.\n]{0,60}/g)) { const f = BY.facts(m[0]).find(x => x.kind === 'time' && x.unit !== 'hour' && x.unit !== 'year'); if (f) return f; }
    return p.id === 'renew' ? { n: 2, unit: 'day', guess: true } : null; }
  const esc = s => String(s).replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
  function ics(day, title, note, stamp) {
    const d = day.replace(/-/g, ''), e = add(new Date(day + 'T00:00:00Z'), 1, 'day').toISOString().slice(0, 10).replace(/-/g, ''); let h = 0; for (const c of day + title) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    // Lines longer than 75 bytes are folded, as the calendar standard asks.
    const fold = l => { const enc = new TextEncoder(); let out = '', n = 0; for (const c of l) { const b = enc.encode(c).length; if (n + b > 73) { out += '\r\n '; n = 1; } out += c; n += b; } return out; };
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BeforeYes//EN', 'BEGIN:VEVENT', 'UID:' + h.toString(36) + '-' + d + '@beforeyes', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + d, 'DTEND;VALUE=DATE:' + e, 'SUMMARY:' + esc(title), 'DESCRIPTION:' + esc(note), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(title), 'TRIGGER:-PT15H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].map(fold).join('\r\n');
  }

  // Letters are in English, because the company has to understand them. `o`: company, name, account, date, quote, missing.
  const LETTERS = {
    cancel: ['Cancellation', 'I cancel my subscription or contract with you as of the earliest possible date. Please do not renew it and do not charge me again.\n\nPlease confirm in writing the date on which it ends, and that no further payment will be taken.'],
    refund: ['Request for a refund', 'I ask you to refund what I paid. Reason: [write the reason and the date and amount of the payment].\n\nPlease send the money back the same way it was paid, and confirm this in writing. If you refuse, please tell me which rule you rely on.'],
    delete: ['Request to delete my personal data', 'Please delete the personal data you hold about me, and tell the companies you gave it to that they should delete it as well.\n\nIf you must keep some of it, please tell me which data, why, and for how long. Please confirm in writing when it is done.'],
    copy: ['Request for a copy of my personal data', 'Please send me a copy of the personal data you hold about me, in a common file format. Please also tell me what you use it for, whom you gave it to, and how long you keep it.'],
    ads: ['Do not sell or share my personal data', 'Please stop selling my personal data and stop sharing it for advertising, and do not use it to choose ads for me or to train AI models.\n\nPlease confirm in writing when this takes effect.'],
    optarb: ['Opt-out of arbitration', 'I reject the arbitration agreement and the class action waiver in your terms. I do not agree to settle disputes by arbitration.\n\nPlease confirm in writing that you have received this.'],
    ask: ['Questions before I agree', 'Before I agree to your terms I would like to know the following:\n\n{missing}\n\nPlease answer in writing.'],
  };
  const MISSING = { refund: 'When and how do I get my money back?', cancel: 'How can I cancel or close my account, and does it cost anything?', access: 'How can I see and delete the data you hold about me?', notice: 'How long before a change of the terms or the price will you tell me?', nosell: 'Do you sell my data, or give it to others for advertising?' };
  function letter(id, o) {
    const [subject, body] = LETTERS[id], b = (v, blank) => (v || '').replace(/\s+/g, ' ').trim().slice(0, 200) || '[' + blank + ']';
    let text = body.replace('{missing}', () => (o.missing && o.missing.length ? o.missing : Object.keys(MISSING)).map((m, i) => i + 1 + '. ' + MISSING[m]).join('\n'));
    if (o.quote && id !== 'ask') text += '\n\nYour terms say: "' + o.quote + '"';
    return { subject, text: 'To: ' + b(o.company, 'company') + '\nDate: ' + o.date + '\nSubject: ' + subject + '\n\nHello,\n\n' + text + '\n\nMy account: ' + b(o.account, 'e-mail or customer number') + '\n\nRegards\n' + b(o.name, 'your name') };
  }

  // Two versions of a text, sentence by sentence. Dates of the version itself do not count as a change.
  const norm = s => s.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/^\W*(?:\d+(?:\.\d+)*[.)]?|\(?[a-z]\))\s+/, '').replace(/\s+/g, ' ').trim();
  const bag = s => new Set(norm(s).match(/[\p{L}\p{N}$€£৳%.,']+/gu) || []), near = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return 2 * n / (a.size + b.size || 1); };
  function diff(oldRaw, newRaw) {
    const A = BY.read(oldRaw), B = BY.read(newRaw), take = R => { const seen = new Map(); for (const s of BY.sentences(R.text)) { const k = norm(s.text); if (k.length > 12 && !/^(?:last )?(?:updated|modified|revised|effective)(?: date| on)?\b.{0,40}\d{4}\W*$/.test(k) && !seen.has(k)) seen.set(k, s.text); } return seen; };
    const a = take(A), b = take(B), out = [...a].filter(([k]) => !b.has(k)).map(x => x[1]), inn = [...b].filter(([k]) => !a.has(k)).map(x => x[1]), edited = [], added = [];
    const O = out.slice(0, 1500).map(t => ({ t, w: bag(t) })), used = new Set();
    for (const t of inn.slice(0, 1500)) { const w = bag(t); let best = -1, top = 0.6; O.forEach((o, i) => { if (used.has(i)) return; const m = near(o.w, w); if (m > top) { top = m; best = i; } }); if (best >= 0) { used.add(best); edited.push({ before: O[best].t, after: t }); } else added.push(t); }
    const ids = R => new Set(R.points.map(p => p.id)), x = ids(A), y = ids(B);
    return { gained: B.points.filter(p => !x.has(p.id)).map(p => p.id), gone: A.points.filter(p => !y.has(p.id)).map(p => p.id), edited, added: added.concat(inn.slice(1500)), removed: out.filter((t, i) => !used.has(i)) };
  }
  // The words of b that a does not have, in order: [text, changed].
  function words(a, b) {
    const x = a.split(/(?<=\s)/).slice(0, 400), y = b.split(/(?<=\s)/).slice(0, 400), k = s => s.trim().toLowerCase(), T = Array.from({ length: x.length + 1 }, () => new Uint16Array(y.length + 1));
    for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) T[i][j] = k(x[i]) === k(y[j]) ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
    const out = []; let i = 0, j = 0; while (j < y.length) { if (i < x.length && k(x[i]) === k(y[j])) { out.push([y[j], false]); i++; j++; } else if (i < x.length && T[i + 1][j] >= T[i][j + 1]) i++; else { out.push([y[j], true]); j++; } } return out;
  }

  // Hard words that really stand in the text, the first ones first.
  const HARD = { arbitration: 'arbitrat\\w+', indemnify: 'indemnif\\w+|indemnity|hold harmless', liability: 'liability|liable', waive: 'waive[sd]?|waiver', perpetual: 'perpetual(?:ly)?|in perpetuity', irrevocable: 'irrevocabl[ey]', 'royalty-free': 'royalty[- ]free', sublicense: 'sub-?licens\\w+', 'third party': 'third[- ]part(?:y|ies)', affiliate: 'affiliates?', jurisdiction: 'jurisdiction', 'governing law': 'governing law|governed by', 'class action': 'class[- ]actions?', warranty: 'warrant(?:y|ies)', 'as is': 'as[- ]is(?=["”\', ])(?= ?["”\',]| and| basis| without)', biometric: 'biometrics?', 'legitimate interest': 'legitimate (?:business )?interests?', 'pro rata': 'pro[- ]?rata|prorated', collateral: 'collateral', guarantor: 'guarantors?', forfeit: 'forfeit\\w*', 'in default': 'in default|event of default', severability: 'severab\\w+', 'force majeure': 'force majeure', notwithstanding: 'notwithstanding', 'sole discretion': 'sole (?:and absolute )?discretion', 'consequential damages': 'consequential', anonymized: 'anonymi[sz]ed|de-?identified|pseudonymi[sz]ed', retention: 'retention', 'liquidated damages': 'liquidated damages', lessee: 'lessees?', lessor: 'lessors?', 'non-compete': 'non-?compet\\w+', 'moral rights': 'moral rights' };
  const hard = text => Object.keys(HARD).map(k => [k, text.search(new RegExp('\\b(?:' + HARD[k] + ')', 'i'))]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1]).map(x => x[0]);

  // Word files (.docx, .odt) are zip files. Only the one part with the text is unpacked, and never more than 40 MB of it.
  async function unzip(buf, want) {
    const v = new DataView(buf), n = buf.byteLength; let e = -1; for (let i = n - 22; i >= Math.max(0, n - 66000); i--) if (v.getUint32(i, true) === 0x06054b50) { e = i; break; } if (e < 0) return null;
    let at = v.getUint32(e + 16, true); const dec = new TextDecoder();
    for (let i = v.getUint16(e + 10, true); i > 0 && at + 46 <= n && v.getUint32(at, true) === 0x02014b50; i--) {
      const len = v.getUint16(at + 28, true), name = dec.decode(new Uint8Array(buf, at + 46, len)), how = v.getUint16(at + 10, true), size = v.getUint32(at + 20, true), from = v.getUint32(at + 42, true);
      if (want.includes(name)) {
        const s = from + 30 + v.getUint16(from + 26, true) + v.getUint16(from + 28, true), raw = new Uint8Array(buf, s, size); if (how === 0) return dec.decode(raw); if (how !== 8) return null;
        const rd = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), parts = []; let all = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; all += value.length; if (all > 4e7) { rd.cancel(); return null; } parts.push(value); }
        return new TextDecoder().decode(await new Blob(parts).arrayBuffer());
      }
      at += 46 + len + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
    }
    return null;
  }
  async function word(buf) {
    const xml = await unzip(buf, ['word/document.xml', 'content.xml']); if (!xml) return ''; const un = s => s.replace(/&#(x?)([0-9a-f]+);/gi, (m, h, d) => { const c = parseInt(d, h ? 16 : 10); return c > 0 && c < 0x110000 ? String.fromCodePoint(c) : ''; }).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
    const body = xml.replace(/<w:del [\s\S]*?<\/w:del>/g, '').replace(/<w:instrText[\s\S]*?<\/w:instrText>/g, ''); return un(body.replace(/<(?:w:tab|text:tab|text:s)\b[^>]*>/g, ' ').replace(/<(?:w:br|w:cr|text:line-break)\b[^>]*>/g, '\n').replace(/<\/(?:w:p|text:p|text:h)>/g, '\n').replace(/<[^>]*>/g, ''));
  }

  // A PDF knows only words with a place on the page. A larger gap between two lines is a new paragraph; running heads and page numbers go away.
  function pdfText(pages) {
    const P = pages.map(items => { const L = []; let c = null; for (const i of items) { if (i.str === undefined) continue; const y = i.transform[5], h = Math.abs(i.transform[3]) || i.height || 10, x = i.transform[4]; if (!c || Math.abs(c.y - y) > h * 0.5) { c = { y, h, x, end: x, t: '' }; L.push(c); } else if (i.str.trim() && x - c.end > h * 0.2 && !/\s$/.test(c.t)) c.t += ' '; c.t += i.str; if (i.str.trim()) { c.end = x + (i.width || 0); c.h = Math.max(c.h, h); } } return L.filter(l => l.t.trim()); });
    const count = new Map(), key = l => l.t.trim().replace(/\d+/g, '#'); if (P.length > 2) for (const L of P) for (const k of new Set([...L.slice(0, 2), ...L.slice(-2)].map(key))) count.set(k, (count.get(k) || 0) + 1);
    let out = '', last = null;
    for (const L of P) { const body = L.filter((l, i) => !(i < 2 || i > L.length - 3) || (count.get(key(l)) || 0) < Math.max(3, P.length * 0.5)).filter(l => !/^\W*(?:page )?\d{1,4}(?: (?:of|\/) \d+)?\W*$/i.test(l.t)), gaps = body.slice(1).map((l, i) => body[i].y - l.y).filter(g => g > 0).sort((a, b) => a - b), usual = gaps[Math.floor(gaps.length / 2)] || 14, wide = Math.max(0, ...body.map(l => l.end));
      body.forEach((l, i) => { const t = l.t.trim().replace(/\s+/g, ' '), p = body[i - 1] || last, gap = i ? p.y - l.y : 0, fresh = !p || gap > usual * 1.35 || gap < 0 && i > 0 || Math.abs(p.h - l.h) > 1.5 || /^(?:[-•▪●*]|\(?(?:\d{1,2}(?:\.\d+)*|[a-z]|[ivx]{1,4})[.)]) /i.test(t) || /[.:;!?]["”)]?$/.test(p.t.trim()) && p.end < wide * 0.85; if (!out) out = t; else if (fresh && !(i === 0 && /^[a-z]/.test(t))) out += (gap > usual * 1.35 ? '\n\n' : '\n') + t; else out = /[a-z]-$/.test(out) && /^[a-z]/.test(t) ? out.slice(0, -1) + t : out + ' ' + t; });
      last = body[body.length - 1] || last; }
    return out;
  }
  // Mozilla's pdf.js, kept in this folder and loaded only when a PDF is opened.
  async function pdf(buf) {
    const lib = await import('./vendor/pdf.min.mjs'); lib.GlobalWorkerOptions.workerSrc = typeof document === 'object' ? new URL('vendor/pdf.worker.min.mjs', document.baseURI).href : require('url').pathToFileURL(__dirname + '/vendor/pdf.worker.min.mjs').href;
    const doc = await lib.getDocument({ data: new Uint8Array(buf), useSystemFonts: true, disableFontFace: true, verbosity: 0 }).promise, pages = []; try { for (let i = 1; i <= Math.min(doc.numPages, 400); i++) { const p = await doc.getPage(i); pages.push((await p.getTextContent()).items); p.cleanup(); } } finally { await doc.loadingTask.destroy(); } return pdfText(pages);
  }
  const BT = { ASK, first, DAYS, lastDay, timeOf, ics, letter, LETTERS: Object.keys(LETTERS), diff, words, hard, HARD: Object.keys(HARD), word, pdf, pdfText };
  if (typeof module === 'object') module.exports = BT; else root.BT = BT;
})(typeof window === 'object' ? window : globalThis);
