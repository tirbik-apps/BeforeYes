#!/usr/bin/env node
// For programmers: reads terms in the terminal or in a script. Needs nothing installed.
//   node cli.js terms.pdf                 the points with their sentences (.pdf .docx .odt .html .txt, or - for standard input)
//   node cli.js new.txt --old old.txt     what changed between two versions
//   --json   for other programs      --bn   in Bangla      --fail sell,ai   ends with 1 if one of these is found (or gained, with --old)
const fs = require('fs'), BY = require('./read.js'), BW = require('./words.js'), BT = require('./tools.js');
const HELP = fs.readFileSync(__filename, 'utf8').split('\n').slice(2, 6).map(l => l.replace(/^\/\/ ?/, '')).join('\n') + '\n\nNames for --fail: ' + BY.RULES.map(r => r.id).join(' ');
const stop = m => { console.error(m); process.exit(2); };
async function text(f) {
  let b; try { b = fs.readFileSync(f === '-' ? 0 : f); } catch (e) { stop('Cannot read ' + f + ': ' + e.code); } const a = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), head = b.toString('latin1', 0, 1024); let s;
  if (head.includes('%PDF-')) { const w = console.warn; console.warn = () => {}; try { s = await BT.pdf(a); } catch (e) { stop('Cannot read this PDF: ' + e.message); } finally { console.warn = w; } if (s.trim().length < 100) stop('This PDF holds only pictures, no text.'); }
  else if (head.startsWith('PK')) s = await BT.word(a); else s = b.toString('utf8');
  if (/^\s*<(!doctype|html)/i.test(s)) s = s.replace(/<(script|style|noscript|template|svg|nav)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<\/?(?:p|div|li|h\d|br|tr|ul|ol|table|section|article)\b[^>]*>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&(?:#39|rsquo|lsquo|apos);/g, "'").replace(/&(?:quot|ldquo|rdquo);/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  if (!s || !s.trim()) stop('No text in ' + f); return s;
}
(async () => {
  const a = process.argv.slice(2), take = n => { const i = a.indexOf(n); if (i < 0) return null; const v = a.splice(i, 2)[1]; if (!v) stop(n + ' needs a value'); return v; }, flag = n => { const i = a.indexOf(n); if (i < 0) return false; a.splice(i, 1); return true; };
  const old = take('--old'), fail = (take('--fail') || '').split(',').filter(Boolean), json = flag('--json'), t = BW[flag('--bn') ? 'bn' : 'en']; if (flag('--help')) { console.log(HELP); return; } if (a.length !== 1 || a[0].startsWith('--')) stop(HELP);
  for (const f of fail) if (!BY.RULES.some(r => r.id === f)) stop('Unknown name: ' + f);
  // The text comes from somebody else: control characters could play tricks with a terminal.
  const clean = s => s.replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g, ''), one = s => clean(s.replace(/\s+/g, ' ')), raw = await text(a[0]), R = BY.read(raw), quote = x => one(R.text.slice(x.from, x.to)); let ids = R.points.map(p => p.id);
  if (!R.english) console.error(t.ui.notenglish);
  if (old) {
    const d = BT.diff(await text(old), raw); ids = d.gained; if (json) console.log(JSON.stringify(d, null, 2)); else { const n = l => l.map(i => '  ' + t.rule[i][0] + ' [' + i + ']').join('\n') || '  ' + t.ui.nothing; console.log(t.ui.newPoints + '\n' + n(d.gained) + '\n\n' + t.ui.gone + '\n' + n(d.gone)); for (const x of d.edited) console.log('\n- ' + one(x.before) + '\n+ ' + one(x.after)); for (const x of d.removed) console.log('\n- ' + one(x)); for (const x of d.added) console.log('\n+ ' + one(x)); }
  } else if (json) console.log(JSON.stringify({ words: R.words, english: R.english, looks: R.looks, first: BT.first(R), points: R.points.map(p => ({ id: p.id, mark: p.mark, group: p.group, title: t.rule[p.id][0], sentences: p.at.map(quote), facts: p.at[0].facts })), missing: R.missing }, null, 2));
  else { for (const m of ['mind', 'know', 'good']) { const l = R.points.filter(p => p.mark === m); if (l.length) console.log('\n' + t.ui[m] + '\n' + l.map(p => '  ' + t.rule[p.id][0] + ' [' + p.id + ']\n    "' + quote(p.at[0]) + '"').join('\n')); } if (R.missing.length) console.log('\n' + t.ui.notfound + '\n' + R.missing.map(m => '  ' + t.miss[m]).join('\n')); console.log('\n' + t.ui.foot); }
  process.exitCode = fail.some(f => ids.includes(f)) ? 1 : 0;
})();
