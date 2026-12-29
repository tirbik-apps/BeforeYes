// node test.js : rules, words, hostile texts and speed. Needs nothing installed.
const assert = require('assert'), fs = require('fs'), B = require('./read.js'), W = require('./words.js'), T = require('./tools.js');
const ids = s => B.read(s).points.map(p => p.id);
// For every rule: sentences it must find, and look-alikes it must leave alone.
const CASES = {
  renew: [['Your plan renews automatically each month unless you cancel.', 'We will charge you on a recurring basis until you cancel.'], ['The plan will not automatically renew when the year is over.']],
  trial: [['When your free trial ends we will charge the card on file.'], ['You have a right to a trial by jury in the state where you live.']],
  norefund: [['All fees are non-refundable.', 'We do not offer refunds for partial months.'], ['We will refund you in full within 14 days of the order.']],
  price: [['We may change our prices at any time.', 'Subscription fees are subject to change.'], ['We generate reports about the number of visitors each day.']],
  late: [['A late payment fee of $25 applies to every overdue invoice.', 'Overdue amounts bear interest of 2% per month.', 'If you do not pay the rent by the 5th day the landlord may collect a fee of $5.'], ['We may show you content related to your interests and collection of books.']],
  loan: [['If you miss a payment the entire outstanding balance becomes immediately due.', 'A prepayment penalty of 3% applies.'], ['The outstanding quality of the service is important to us.']],
  sell: [['We may sell your personal information to other companies.'], ['We do not sell your personal information to other companies.', 'We never sell your data.', 'You have the right to opt out of the sale of your personal information.', 'You may not sell our data to other people.']],
  share: [['We share your personal information with advertisers and marketing partners.'], ['We do not share your personal information with advertisers.']],
  ads: [['We use what you do to show you personalized ads.'], ['We do not show you targeted advertising of any kind.']],
  track: [['We and our partners use web beacons and tracking pixels on this site.'], ['We do not track you or use tracking pixels on this site.', "We don't track you across the internet."]],
  place: [['We collect your precise location when you use the app.'], ['We do not collect your precise location from the device.']],
  body: [['We may collect biometric identifiers such as faceprints and voiceprints.'], ['We do not collect biometric information about any person.']],
  others: [['We receive information about you from third parties such as data brokers.'], ['We do not receive information about you from third parties.']],
  ai: [['We may use your content to train our machine learning models.'], ['We do not use your content to train artificial intelligence.', 'You may not use the service to train machine learning models.']],
  police: [['We may disclose your information to law enforcement when we get a court order.'], ['You must not disclose the court order to any other person here.', 'We use your data to provide the service and meet our legal obligations.']],
  merge: [['If we are involved in a merger, your information may be transferred to the new owner.'], ['The two teams merged their code last year without any trouble.']],
  keep: [['We may retain your data for 90 days after you delete your account.'], ['Please keep your seat belt on while the car is moving fast.']],
  abroad: [['Your information may be transferred to and stored in other countries.'], ['We cannot transfer money to other countries for you yet.']],
  arbitration: [['Any dispute will be resolved by binding arbitration.'], ['You are not required to arbitrate and may go to court in any case.']],
  class: [['You waive your right to take part in a class action.'], ['The first class of the course starts with an easy action game.']],
  liable: [['We will not be liable for any loss of data.', 'Our total liability shall not exceed the fees you paid.'], ['You are responsible for your own guests at the hotel.']],
  asis: [['The service is provided "as is" without warranties of any kind.'], ['The picture is shown as is the custom in our small town.']],
  law: [['These terms are governed by the laws of England and Wales.'], ['The town is governed by a council of seven people since May.']],
  oneyear: [['Any claim must be brought within one year after it arose.'], ['The shop opened again within one year after the big flood.']],
  pay4us: [['You agree to indemnify and hold us harmless from all claims.'], ['We will defend you when a third party says our product copies theirs.']],
  close: [['We may suspend or terminate your account at any time without notice.'], ['You may close your account at any time in the settings.', 'A customer may withdraw consent and delete their account at any time.']],
  stop: [['We may discontinue the service or any feature at any time without notice.'], ['You are always free to stop using our services at any time.']],
  autopay: [['You authorize us to debit your bank account on each due date.', 'Payments are taken by direct debit on the first day.'], ['We do not authorise anybody to charge you in our name.', 'Report every unauthorized debit from your account to us.']],
  contacts: [['The app may access your contacts, SMS and call logs.', 'We collect your address book when you sign up for the app.'], ['We do not collect your contacts or call history at all.', 'You will receive text messages from us about your order.']],
  family: [['If your repayment is overdue we may contact your family and friends.', 'We may call your references or employer to collect the debt.'], ['We will not contact your family about an unpaid loan.', 'You can invite friends and family to the app for free.']],
  deposit: [['The landlord may deduct the cost of cleaning from the security deposit.', 'The deposit will be forfeited if you cancel.'], ['Your salary is paid by direct deposit; we may deduct taxes.']],
  early: [['If you terminate the lease early you must pay two months of rent as a fee.', 'An early termination fee of $200 applies to this plan.'], ['There is no early termination fee for this plan at all.', 'You may leave early in the morning when the office is closed.']],
  fire: [['You are an at-will employee and can be let go at any time.', 'The employer may terminate the employment immediately without cause.', 'The landlord can evict for nonpayment of rent.'], ['The employee may terminate the employment at any time.', 'The landlord may not evict a tenant without a court order.']],
  enter: [['The landlord may enter the premises at any time for inspection.', 'The owner has the right to enter the flat to make repairs.'], ['The landlord may not enter the premises without your permission.', 'Both of the owners may enter into another agreement later.']],
  repairs: [['The tenant is responsible for all repairs and maintenance.', 'Tenant shall pay for any damage to the property.'], ['The landlord repairs the roof and the pipes in due time.']],
  rival: [['The Employee shall not work for a competitor for 12 months.', 'You agree to a non-compete period of one year.', 'You must not solicit any customer of the company for two years.'], ['You are not prevented from working for a competitor of ours.', 'The project was won by competitive bidding in the spring.']],
  worker: [['All inventions made by the Employee are the sole property of the Company.', 'You hereby assign to us all intellectual property in your work.'], ['Our logo and trademarks remain the property of their respective owners.']],
  payback: [['If you leave within a year you must repay the training costs.', 'We may deduct this amount from your final pay.'], ['We are required to withhold tax from your salary by law here.']],
  overtime: [['The salary includes all hours and no overtime will be paid.', 'You will work extra hours without additional pay.'], ['The office is open for longer hours in the month of June.']],
  probation: [['The first six months are a probationary period.'], ['The problem was solved by the team in a short time again.']],
  leave: [["Either party may end this agreement with 30 days' written notice.", 'The tenant must give two months notice before leaving.', 'The Employee may terminate this contract by giving not less than [30 days] written notice.', 'To terminate this Agreement, the Tenant must give 30-days written notice.'], ['We will give 30 days notice before we change the terms of use.']],
  secret: [['You must not disclose any confidential information of the company.', 'The employee shall keep all trade matters in strict confidence.'], ['We will not disclose your personal confidential records to anybody.']],
  yours: [['You are responsible for keeping your password safe.'], ['We help keep your account safe with a second code for you.']],
  kids: [['You must be at least 13 years old to use the service.'], ['We answer every question in under 13 days at the latest.']],
  content: [['You grant us a worldwide, royalty-free license to use your content.'], ['We grant you a limited license to use the software.']],
  moral: [['You waive all moral rights in what you upload.'], ['You retain all moral rights to your content on the site.', 'Do not post anything that violates the moral rights of others.']],
  change: [['By continuing to use the service after a change you accept the new terms.', 'We may modify these terms at any time.'], ['You can change your profile settings at any time you like.']],
  nosell: [['We do not sell your personal information.', "We don't sell your data to anybody."], ['We may sell your personal data to our partners in trade.']],
  access: [['You have the right to access and delete your personal data.'], ['We reserve the right to remove any content we do not like.', 'If you do this we may terminate your access to your account.']],
  export: [['You can download a copy of your data in the settings.'], ['You may not download the videos of other people from here.', 'You can report alleged infringement by emailing a copy of the information to us.']],
  optout: [['You can opt out of marketing emails at any time.'], ['You cannot opt out of these important service messages now.']],
  refund: [['You will receive a full refund if you cancel within 14 days.'], ['There will be no refund for the days that you did not use.']],
  cancel: [['You may cancel your subscription at any time in the settings.'], ['You may not cancel the subscription during the first year.']],
  notice: [['We will notify you by email before we change these terms.'], ['We may change these terms without notice to you or anyone.']],
  own: [['You retain ownership of the content you upload.'], ['You will not own the software that you download from here.']],
  optarb: [['You may opt out of arbitration by writing to us within 30 days.'], ['There is no way to opt out of the arbitration in this case.']],
};
for (const { id } of B.RULES) { assert(CASES[id], 'no case for ' + id); for (const s of CASES[id][0]) assert(ids(s).includes(id), id + ' misses: ' + s); for (const s of CASES[id][1]) assert(!ids(s).includes(id), id + ' wrongly finds: ' + s); }

// Words: both languages say the same things, nothing is left empty, no word for a rule is missing.
const shape = o => typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().map(k => [k, shape(o[k])])) : 1; assert.deepEqual(shape(W.en), shape(W.bn));
const blanks = o => typeof o === 'object' ? Object.values(o).flatMap(blanks) : [(o.match(/\{\w+\}/g) || []).sort().join()]; assert.deepEqual(blanks(W.en), blanks(W.bn));
for (const l of ['en', 'bn']) { (function full(o) { for (const v of Object.values(o)) if (typeof v === 'object') full(v); else assert(v.trim(), 'empty word'); })(W[l]); for (const r of B.RULES) assert(W[l].rule[r.id] && W[l].group[r.group] && W[l].ui[r.mark]); }
assert(!/\bsafe\b/i.test(JSON.stringify([W.en.ui.count0, W.en.ui.nothingMind])), 'the page must never call a text safe');

// The example shows what it should, and the quote is always the text itself.
const e = B.read(W.example); for (const id of ['renew', 'trial', 'norefund', 'price', 'share', 'ai', 'arbitration', 'class', 'liable', 'close', 'content', 'change', 'nosell', 'cancel']) assert(e.points.some(p => p.id === id), 'example: ' + id);
for (const p of e.points) for (const a of p.at) assert(e.text.slice(a.from, a.to).trim().length > 15);
assert.deepEqual(B.facts('within thirty (30) days, a fee of us$25.50 or tk. 500 and 2.5% interest'), [{ kind: 'time', n: 30, unit: 'day' }, { kind: 'sum', n: '$', unit: '25.50' }, { kind: 'sum', n: '৳', unit: '500' }, { kind: 'part', n: '2.5', unit: '%' }]);
assert.equal(B.sentences('Fees, e.g. $5, apply. Ask Acme Inc. for help.\n1. Start here').map(s => s.text).join('|'), 'Fees, e.g. $5, apply.|Ask Acme Inc. for help.|1. Start here');
assert.equal(B.read('আমরা আপনার তথ্য কারও কাছে বিক্রি করি না। '.repeat(20)).english, false); assert.equal(B.read('Nous ne vendons pas vos informations. '.repeat(20)).english, false); assert.equal(B.read(W.example).english, true);

// Lines cut at the same length (from a PDF or a mail) are joined again, a list and a poem are not.
const wrap = (t, n) => t.split('\n').map(p => { const out = []; let l = ''; for (const w of p.split(' ')) { if ((l + ' ' + w).trim().length > n) { out.push(l); l = w; } else l = (l + ' ' + w).trim(); } return out.concat(l).join('\n'); }).join('\n\n'); const flat = W.example.replace(/\n+/g, '\n');
for (const n of [60, 72, 90]) assert.deepEqual(B.read(wrap(flat, n)).points.map(p => p.id), e.points.map(p => p.id), 'cut at ' + n); assert.equal(B.tidy(W.example), W.example); const poem = 'Roses are red\nViolets are blue\n'.repeat(9); assert.equal(B.tidy(poem), poem);

// The tools: last days, calendar files, letters, comparing, hard words, Word files.
(async () => {
  for (const [id, start, n, unit, want] of [['trial', '2027-01-01', 7, 'day', '2027-01-07'], ['trial', '2027-01-31', 1, 'month', '2027-02-27'], ['renew', '2027-03-01', 24, 'hour', '2027-02-27'], ['refund', '2027-12-25', 14, 'day', '2028-01-07'], ['leave', '2027-03-31', 1, 'month', '2027-02-27'], ['leave', '2028-02-29', 1, 'year', '2027-02-27'], ['optarb', '2027-01-01', 4, 'week', '2027-01-28']]) assert.equal(T.lastDay(id, start, { n, unit }), want, id + start); for (const x of ['', 'x', '2027-99-99']) assert.equal(T.lastDay('trial', x, { n: 1, unit: 'day' }), null);
  const at = id => e.points.find(p => p.id === id), when = (id, t) => { const r = B.read(t), p = r.points.find(x => x.id === id); return p && T.timeOf(p, r.text); };
  assert.equal(T.timeOf(at('trial'), e.text).n, 7); assert.equal(T.timeOf(at('renew'), e.text).unit, 'hour'); assert.equal(T.timeOf(at('optarb'), e.text).n, 30); assert.equal(when('refund', 'You can get a full refund if you ask us in writing.'), null); assert.equal(when('renew', 'Your plan renews automatically every 1 month until you cancel.').guess, true);
  const cal = T.ics('2027-12-31', 'শেষ দিন, "7; 8"', 'x'.repeat(300) + '\nবাংলা'.repeat(30), '20270101T000000Z'); assert(cal.includes('DTSTART;VALUE=DATE:20271231') && cal.includes('DTEND;VALUE=DATE:20280101') && cal.includes('\\,') && cal.includes('\\;')); for (const l of cal.split('\r\n')) assert(Buffer.byteLength(l) <= 75, l); assert(!/[^\r]\n/.test(cal)); assert(cal.replace(/\r\n /g, '').includes('বাংলা'));
  for (const id of T.LETTERS) { const l = T.letter(id, { company: 'Acme $& {missing}', name: 'A\nB', account: '', date: '1 May 2027', quote: 'You may $1 cancel', missing: ['refund'] }); assert(l.text.includes('To: Acme $& {missing}') && l.text.includes('A B') && l.text.includes('[e-mail or customer number]') && !/undefined/.test(l.text), id); if (id !== 'ask') assert(l.text.includes('"You may $1 cancel"')); assert(W.en.ui.letters[id] && W.bn.ui.letters[id]); }
  const v2 = W.example.replace('$9.99', '$12.99').replace('We do not sell your personal information.\n', '').replace('5. Changes', '6. Changes\nWe may sell your personal information to partners.'), d = T.diff(W.example, v2); assert.deepEqual([d.gained, d.gone, d.edited.length, d.added.length, d.removed.length], [['sell'], ['nosell'], 1, 1, 1]); assert.equal(T.words(d.edited[0].before, d.edited[0].after).filter(x => x[1]).map(x => x[0].trim()).join(), '$12.99');
  const none = T.diff('Last updated: 1 May 2026\n' + W.example, 'Last updated: 3 June 2027\n' + W.example.replace(/\n\n/g, '\n')); assert(!none.edited.length && !none.added.length && !none.removed.length);
  const t0 = performance.now(); T.diff(real(1), real(2)); assert(performance.now() - t0 < 6000, 'comparing two long texts is slow');
  assert.deepEqual(T.HARD.filter(k => !W.en.word[k] || !W.bn.word[k]), []); assert.deepEqual(Object.keys(W.en.word).filter(k => !T.HARD.includes(k)), []); assert.deepEqual(T.hard('You waive the warranty. As is, he said.').slice(0, 2), ['waive', 'warranty']); assert(!T.hard('It is as is usual here.').includes('as is'));
  for (const k in T.ASK) { assert(W.en.ui.q[k] && W.bn.ui.q[k]); for (const id of T.ASK[k]) assert(CASES[id], id); } for (const k of T.DAYS) for (const l of ['en', 'bn']) assert(W[l].ui.dayOf[k] && W[l].ui.calendar[k]);
  // Every rule answers at least one question, or it is one of the few that belong to none.
  assert.deepEqual(B.RULES.map(r => r.id).filter(id => !Object.values(T.ASK).flat().includes(id)), ['track', 'place', 'body', 'others', 'kids', 'yours']);
  const buf = b => b.buffer.slice(b.byteOffset, b.byteOffset + b.length), xml = '<w:document><w:body><w:p><w:r><w:t>We may sell your data &amp; more.</w:t></w:r></w:p><w:p><w:del w:id="1"><w:r><w:delText>gone</w:delText></w:r></w:del><w:r><w:t>Second</w:t><w:tab/><w:t>line &lt;b&gt;</w:t></w:r></w:p></w:body></w:document>';
  for (const how of [0, 8]) assert.equal(await T.word(buf(zip({ 'a.txt': 'x', 'word/document.xml': xml }, how))), 'We may sell your data & more.\nSecond line <b>\n'); assert.equal(await T.word(buf(zip({ 'other.xml': xml }, 8))), ''); assert.equal(await T.word(new ArrayBuffer(5)), '');
  assert.equal(await T.word(buf(zip({ 'word/document.xml': ' '.repeat(5e7) }, 8))), '', 'a small file that unpacks to a huge one is refused');
  for (let i = 0; i < 300; i++) { const z = Buffer.from(zip({ 'word/document.xml': xml }, 8)); for (let k = 0; k < 3; k++) z[rnd(z.length)] = rnd(256); try { assert.equal(typeof await T.word(buf(z)), 'string'); } catch (x) { assert(!(x instanceof assert.AssertionError)); } }
  console.log('ALL BEFOREYES TESTS PASSED');
})().catch(x => { console.error(x); process.exit(1); });
function real(k) { return Array.from({ length: 2500 }, (_, i) => 'Clause number ' + i + ' says that party ' + (i * 7 % 13) + ' shall do thing ' + (i % 9 === k ? 'one' : 'two') + ' within ' + (i * k % 40) + ' days.').join('\n'); }
function zip(files, how) { const zlib = require('zlib'), L = [], C = []; let at = 0; for (const k in files) { const n = Buffer.from(k), raw = Buffer.from(files[k]), d = how ? zlib.deflateRawSync(raw) : raw, h = Buffer.alloc(30), c = Buffer.alloc(46); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(how, 8); h.writeUInt32LE(d.length, 18); h.writeUInt32LE(raw.length, 22); h.writeUInt16LE(n.length, 26); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(how, 10); c.writeUInt32LE(d.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(at, 42); L.push(h, n, d); C.push(c, n); at += 30 + n.length + d.length; } const cd = Buffer.concat(C), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(Object.keys(files).length, 8); e.writeUInt16LE(Object.keys(files).length, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(at, 16); return Buffer.concat([...L, cd, e]); }

// Odd input never breaks it.
for (const x of [undefined, null, 0, {}, [], '', ' ', '\n\n', '\0', 'İİİ we may sell your data to partners now', '\u202Ewe may sell your personal data', '<img src=x onerror=alert(1)> we may sell your personal data', '__proto__ constructor toString']) { const r = B.read(x); assert(Array.isArray(r.points)); for (const p of r.points) for (const a of p.at) assert(a.from >= 0 && a.to <= r.text.length && a.to > a.from); }
// Speed: texts made to be slow must still end quickly.
const slow = { words: 'we share your data '.repeat(40000), letters: 'a'.repeat(700000), spaces: ' '.repeat(700000), dots: '. '.repeat(300000), lines: 'we may\n'.repeat(90000), near: ('we may ' + 'collect use share transfer store '.repeat(12)).repeat(1500), not: 'not n\'t never sell '.repeat(35000), quote: '."\')] '.repeat(100000), digits: '1 day $1 1% '.repeat(50000) };
for (const k in slow) { const t = performance.now(); B.read(slow[k]); const ms = performance.now() - t; console.log('  slow text', k, Math.round(ms) + ' ms'); assert(ms < 6000, k + ' takes ' + ms); }

// Made-up long texts: sentences of all rules in any order, every one must be found again at its place.
let seed = +process.env.SEED || 3; const rnd = n => (seed = seed * 48271 % 2147483647) % n; const all = Object.entries(CASES).flatMap(([id, [yes]]) => yes.map(s => [id, s])); const FILL = ['The office is open from nine to five.', 'Section 4. Definitions', 'Words in bold have the meaning given above.', ''];
for (let i = 0; i < 300; i++) { const pick = Array.from({ length: 1 + rnd(25) }, () => all[rnd(all.length)]), t = pick.map(([, s]) => (rnd(2) ? FILL[rnd(4)] + (rnd(2) ? '\n' : ' ') : '') + s).join(rnd(2) ? ' ' : '\n'), r = B.read(t); for (const [id, s] of pick) assert(r.points.some(p => p.id === id && p.at.some(a => s.includes(r.text.slice(a.from, a.to)) || r.text.slice(a.from, a.to).includes(s))), id + ' lost in a long text: ' + s); }

// No file of ours may send anything or make markup out of text.
for (const f of ['read.js', 'words.js', 'page.js', 'tools.js', 'background.js', 'index.html']) assert(!/innerHTML|outerHTML|insertAdjacent|document\.write|\beval\(|new Function|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(fs.readFileSync(__dirname + '/' + f, 'utf8')), f);
assert(!/fetch\(/.test(fs.readFileSync(__dirname + '/page.js', 'utf8') + fs.readFileSync(__dirname + '/background.js', 'utf8') + fs.readFileSync(__dirname + '/tools.js', 'utf8'))); assert.deepEqual(JSON.parse(fs.readFileSync(__dirname + '/manifest.json')).permissions, ['activeTab', 'scripting', 'storage', 'contextMenus']);
// The terminal version: points, comparing, --fail, wrong use, and no control characters from a text.
const run = (args, input) => require('child_process').spawnSync(process.execPath, [__dirname + '/cli.js', ...args], { input: input || '', encoding: 'utf8' }), tmp = fs.mkdtempSync(require('path').join(require('os').tmpdir(), 'beforeyes-')), file = (n, s) => { const f = require('path').join(tmp, n); fs.writeFileSync(f, s); return f; };
try {
  const a = file('a.txt', W.example), b = file('b.txt', W.example.replace('We do not sell', 'We may sell')); let r = run([a]); assert.equal(r.status, 0); assert.match(r.stdout, /charges by itself \[renew\]/); assert.match(run([a, '--bn']).stdout, /টাকা/); assert.equal(run([a, '--fail', 'ai']).status, 1); assert.equal(run([a, '--fail', 'sell']).status, 0); r = run([b, '--old', a, '--fail', 'sell', '--json']); assert.equal(r.status, 1); assert.deepEqual(JSON.parse(r.stdout).gained, ['sell']);
  assert.deepEqual(JSON.parse(run(['-', '--json'], W.example).stdout).points.map(p => p.id), e.points.map(p => p.id)); assert.match(run([file('c.html', '<!doctype html><script>We may sell your data</script><p>All fees are <b>non-refundable</b>.</p>')]).stdout, /"All fees are non-refundable\."/); for (const w of [[], ['nofile'], [a, '--fail', 'xyz'], [a, '--old'], [a, b], ['--strange']]) assert.equal(run(w).status, 2, w.join()); assert.equal(run(['--help']).status, 0); assert(!/[\u001b\u0007]/.test(run([file('d.txt', 'We may sell your \u001b[31mpersonal\u0007 data to partners.')]).stdout));
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
