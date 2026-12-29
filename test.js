// node test.js : rules, words, hostile texts and speed. Needs nothing installed.
const assert = require('assert'), fs = require('fs'), B = require('./read.js'), W = require('./words.js');
const ids = s => B.read(s).points.map(p => p.id);
// For every rule: sentences it must find, and look-alikes it must leave alone.
const CASES = {
  renew: [['Your plan renews automatically each month unless you cancel.', 'We will charge you on a recurring basis until you cancel.'], ['The plan will not automatically renew when the year is over.']],
  trial: [['When your free trial ends we will charge the card on file.'], ['You have a right to a trial by jury in the state where you live.']],
  norefund: [['All fees are non-refundable.', 'We do not offer refunds for partial months.'], ['We will refund you in full within 14 days of the order.']],
  price: [['We may change our prices at any time.', 'Subscription fees are subject to change.'], ['We generate reports about the number of visitors each day.']],
  late: [['A late payment fee of $25 applies to every overdue invoice.', 'Overdue amounts bear interest of 2% per month.'], ['We may show you content related to your interests and collection of books.']],
  loan: [['If you miss a payment the entire outstanding balance becomes immediately due.', 'A prepayment penalty of 3% applies.'], ['The outstanding quality of the service is important to us.']],
  sell: [['We may sell your personal information to other companies.'], ['We do not sell your personal information to other companies.', 'We never sell your data.', 'You have the right to opt out of the sale of your personal information.', 'You may not sell our data to other people.']],
  share: [['We share your personal information with advertisers and marketing partners.'], ['We do not share your personal information with advertisers.']],
  ads: [['We use what you do to show you personalized ads.'], ['We do not show you targeted advertising of any kind.']],
  track: [['We and our partners use web beacons and tracking pixels on this site.'], ['We do not track you or use tracking pixels on this site.']],
  place: [['We collect your precise location when you use the app.'], ['We do not collect your precise location from the device.']],
  body: [['We may collect biometric identifiers such as faceprints and voiceprints.'], ['We do not collect biometric information about any person.']],
  others: [['We receive information about you from third parties such as data brokers.'], ['We do not receive information about you from third parties.']],
  ai: [['We may use your content to train our machine learning models.'], ['We do not use your content to train artificial intelligence.', 'You may not use the service to train machine learning models.']],
  police: [['We may disclose your information to law enforcement when we get a court order.'], ['You must not disclose the court order to any other person here.']],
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
  close: [['We may suspend or terminate your account at any time without notice.'], ['You may close your account at any time in the settings.']],
  stop: [['We may discontinue the service or any feature at any time without notice.'], ['You are always free to stop using our services at any time.']],
  yours: [['You are responsible for keeping your password safe.'], ['We help keep your account safe with a second code for you.']],
  kids: [['You must be at least 13 years old to use the service.'], ['We answer every question in under 13 days at the latest.']],
  content: [['You grant us a worldwide, royalty-free license to use your content.'], ['We grant you a limited license to use the software.']],
  moral: [['You waive all moral rights in what you upload.'], ['You retain all moral rights to your content on the site.']],
  change: [['By continuing to use the service after a change you accept the new terms.', 'We may modify these terms at any time.'], ['You can change your profile settings at any time you like.']],
  nosell: [['We do not sell your personal information.', "We don't sell your data to anybody."], ['We may sell your personal data to our partners in trade.']],
  access: [['You have the right to access and delete your personal data.'], ['We reserve the right to remove any content we do not like.']],
  export: [['You can download a copy of your data in the settings.'], ['You may not download the videos of other people from here.']],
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

// Odd input never breaks it.
for (const x of [undefined, null, 0, {}, [], '', ' ', '\n\n', '\0', 'İİİ we may sell your data to partners now', '\u202Ewe may sell your personal data', '<img src=x onerror=alert(1)> we may sell your personal data', '__proto__ constructor toString']) { const r = B.read(x); assert(Array.isArray(r.points)); for (const p of r.points) for (const a of p.at) assert(a.from >= 0 && a.to <= r.text.length && a.to > a.from); }
// Speed: texts made to be slow must still end quickly.
const slow = { words: 'we share your data '.repeat(40000), letters: 'a'.repeat(700000), spaces: ' '.repeat(700000), dots: '. '.repeat(300000), lines: 'we may\n'.repeat(90000), near: ('we may ' + 'collect use share transfer store '.repeat(12)).repeat(1500), not: 'not n\'t never sell '.repeat(35000), quote: '."\')] '.repeat(100000), digits: '1 day $1 1% '.repeat(50000) };
for (const k in slow) { const t = performance.now(); B.read(slow[k]); const ms = performance.now() - t; console.log('  slow text', k, Math.round(ms) + ' ms'); assert(ms < 6000, k + ' takes ' + ms); }

// Made-up long texts: sentences of all rules in any order, every one must be found again at its place.
let seed = +process.env.SEED || 3; const rnd = n => (seed = seed * 48271 % 2147483647) % n; const all = Object.entries(CASES).flatMap(([id, [yes]]) => yes.map(s => [id, s])); const FILL = ['The office is open from nine to five.', 'Section 4. Definitions', 'Words in bold have the meaning given above.', ''];
for (let i = 0; i < 300; i++) { const pick = Array.from({ length: 1 + rnd(25) }, () => all[rnd(all.length)]), t = pick.map(([, s]) => (rnd(2) ? FILL[rnd(4)] + (rnd(2) ? '\n' : ' ') : '') + s).join(rnd(2) ? ' ' : '\n'), r = B.read(t); for (const [id, s] of pick) assert(r.points.some(p => p.id === id && p.at.some(a => s.includes(r.text.slice(a.from, a.to)) || r.text.slice(a.from, a.to).includes(s))), id + ' lost in a long text: ' + s); }

// No file of ours may send anything or make markup out of text.
for (const f of ['read.js', 'words.js', 'page.js', 'background.js', 'index.html']) assert(!/innerHTML|outerHTML|insertAdjacent|document\.write|\beval\(|new Function|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(fs.readFileSync(__dirname + '/' + f, 'utf8')), f);
assert(!/fetch\(/.test(fs.readFileSync(__dirname + '/page.js', 'utf8') + fs.readFileSync(__dirname + '/background.js', 'utf8'))); assert.deepEqual(JSON.parse(fs.readFileSync(__dirname + '/manifest.json')).permissions, ['activeTab', 'scripting', 'storage']);
console.log('ALL BEFOREYES TESTS PASSED');
