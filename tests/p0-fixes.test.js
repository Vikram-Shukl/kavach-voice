/* ChatGPT review P0 fixes (16 Dec 2026): F01 corrections preserved,
   F02 question/buttons match, F07/S06 comprehensive reset, F09/F10
   complaint back/validation, F12 strict amounts, F13 honest clipboard.
   Fictional data only. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const C = require(path.join(root, 'core.js'));
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

test('F01: chip correction survives an unrelated follow-up', () => {
  let s = C.extract('WhatsApp par shaadi card ki file aayi hai, kholi nahi');
  s = C.applyCorrection(s, 'money_lost', 'no');
  s = C.applyCorrection(s, 'file_action', 'received');
  const full = 'WhatsApp par shaadi card ki file aayi hai\nUpdate/correction: aur kya karu, samajh nahi aa raha';
  const next = C.preserveCorrections(s, C.extract(full), 'aur kya karu, samajh nahi aa raha');
  assert.equal(next.money_lost, 'no');
  assert.equal(next.file_action, 'received');
  assert.deepEqual(next.confirmed_fields.sort(), ['file_action', 'money_lost']);
});

test('F01: button answer is confirmed and survives follow-up', () => {
  let s = C.extract('kisi ne call karke paise mange');
  s = C.applyAnswer(s, 'q_money', 'no');
  assert.ok(s.confirmed_fields.includes('money_lost'));
  const next = C.preserveCorrections(s, C.extract('kisi ne call karke paise mange\nUpdate: number block kar du kya'),
    'number block kar du kya');
  assert.equal(next.money_lost, 'no');
});

test('F01: a genuinely new fact in the follow-up still wins', () => {
  let s = C.extract('file aayi hai');
  s = C.applyCorrection(s, 'money_lost', 'no');
  const next = C.preserveCorrections(s,
    C.extract('file aayi hai\nUpdate/correction: abhi 500 rupaye kat gaye'),
    'abhi 500 rupaye kat gaye');
  assert.equal(next.money_lost, 'yes');
});

test('F01: helpline once-only survives follow-ups', () => {
  let s = C.extract('5000 rupaye kat gaye');
  s = C.markHelplineSaid(s);
  const next = C.preserveCorrections(s, C.extract('5000 rupaye kat gaye\nUpdate: bank ko bhi batau kya'),
    'bank ko bhi batau kya');
  assert.equal(next.helpline_said, true);
  assert.ok(!C.actionsFor(next).includes('call_1930_bank'));
});

test('F01/F02 wiring: follow-up preserves, Gemini cannot overwrite confirmed, question is deterministic', () => {
  assert.match(app, /preserveCorrections\(prevState, state, story\)/);
  assert.match(app, /function maySet\(k\) \{ return confirmed\.indexOf\(k\) === -1; \}/);
  assert.match(app, /\$\('questionText'\)\.textContent = qLang\[qid\];/);
  assert.ok(!app.includes('geminiQuestion || qLang'));
});

test('F12: strict amount parsing rejects salvaged garbage', () => {
  assert.equal(C.parseAmountStrict('5000'), 5000);
  assert.equal(C.parseAmountStrict('5,000'), 5000);
  assert.equal(C.parseAmountStrict('5,00,000'), 500000);
  assert.equal(C.parseAmountStrict('500.50'), 500.5);
  assert.equal(C.parseAmountStrict('₹ 5000'), 5000);
  for (const bad of ['1e5', '-500', '500abc', '1.2.3', 'abc', '', '50,00', '5 000', '+500'])
    assert.equal(C.parseAmountStrict(bad), null, bad);
});

test('F12: reconcile counts invalid amounts instead of inventing sums', () => {
  const r = C.reconcile([{ amount: '5000' }, { amount: '1e5' }, { amount: '' }], 'abc');
  assert.equal(r.sum, 5000);
  assert.equal(r.count, 1);
  assert.equal(r.invalid, 1);
  assert.equal(r.verified, null);
  assert.equal(r.verified_invalid, true);
});

test('F12: phone/UTR digit runs are not carved into amounts', () => {
  const s = C.extract('mera number 9876543210 hai, UTR 123456789012, 500 rupaye kat gaye');
  assert.equal(s.money_lost, 'yes');
  assert.equal(s.reported_debit_inr, 500);
  assert.ok(!s.amounts_seen.includes(9876543));
  assert.ok(!s.amounts_seen.includes(1234567));
});

test('F10: complaint validation rejects bad amount/mobile/future date', () => {
  const bad = C.validateComplaint({
    contact_mobile: '12345', incident_date: '2999-01-01',
    transactions: [{ bank: 'X', amount: '1e5', date: '2999-01-01' }],
    verified_total: 'abc',
  });
  assert.equal(bad.ok, false);
  assert.ok(bad.errors.some((e) => e.includes('contact_mobile')));
  assert.ok(bad.errors.some((e) => e.includes('incident_date')));
  assert.ok(bad.errors.some((e) => e.includes('transaction amount')));
  assert.ok(bad.errors.some((e) => e.includes('verified_total')));
  const good = C.validateComplaint({
    contact_mobile: '+91 98765 43210', incident_date: '2026-12-10',
    transactions: [{ bank: 'X', amount: '5,000', date: '2026-12-10' }],
  });
  assert.equal(good.ok, true, JSON.stringify(good.errors));
});

test('F09/F10 wiring: back saves, tx saved by block, stale blocks removed, validation stops advance', () => {
  assert.match(app, /saveGuided\(q, readGuided\(q\)\);\s*\n\s*guidedIndex--; renderGuided\(\);/);
  assert.match(app, /guidedAnswers\.transactions\[idx\] = guidedAnswers\.transactions\[idx\] \|\| \{\};/);
  assert.ok(!app.includes('guidedAnswers.transactions.push(tx)'));
  assert.match(app, /removeTxBlocksAfter\(guidedIndex\);\s*\n\s*guidedAnswers\.transactions = \[\];/);
  assert.match(app, /function guidedValueError\(q, value\)/);
  assert.match(app, /if \(a\.money_lost !== 'yes'\) a\.transactions = \[\];/);
});

test('F07/S06 wiring: reset clears case state and rendered data, keeps language/theme', () => {
  for (const needle of ['greetedOnce = false', 'ghMinutes = null; ghDone = {};',
    "guidedAnswers = null", "currentProforma = null", "$('lcInput').value = ''",
    "$('questionBox').hidden = true", 'n8nArmed = false', 'renderSafety();',
    "$('followText').value = ''"])
    assert.ok(app.includes(needle), needle);
});

test('F13 wiring: clipboard success is never faked', () => {
  assert.match(app, /ok = document\.execCommand\('copy'\) === true/);
  assert.match(app, /if \(ok\) done\(\); else fail\(\);/);
  assert.ok(!app.includes('writeText(msg).then(done, done)'));
  assert.ok(!app.includes('writeText(fld.value).then(done, done)'));
  assert.match(app, /copyFail:/);
});
