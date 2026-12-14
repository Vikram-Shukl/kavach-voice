'use strict';
const test = require('node:test');
const assert = require('node:assert');
const C = require('../core.js');

const FICTIONAL = {
  what_happened: 'Shaadi card file aaya, app dal liya, paise maange gaye',
  incident_date: '2026-12-13', incident_time: '10:30', channel: 'whatsapp',
  category: 'financial', suspect_number: '9000000000', money_lost: 'yes',
  transactions: [{ bank: 'Test Bank', method: 'UPI', ref: '123456789012',
                   date: '2026-12-13', amount: '500' }],
  evidence: ['screenshot', 'sms'], reporter_name: 'Test User', relation: 'self',
  contact_mobile: '9000000001', state: 'Rajasthan', district: 'Udaipur', language: 'hi'
};

test('guided answers build NCRP-order proforma', () => {
  const v = C.validateComplaint(FICTIONAL);
  assert.strictEqual(v.ok, true, v.errors.join(','));
  const p = C.buildProforma(v.answers, 'hi');
  assert.match(p.stamp, /NOT SUBMITTED/);
  assert.ok(p.narrative_ok, 'narrative >= 200 chars: ' + p.narrative_chars);
  const keys = p.fields.map(f => f.key);
  assert.ok(keys.indexOf('incident_date') < keys.indexOf('suspect_number'));
  assert.strictEqual(p.fields.find(f => f.key === 'total').value, '500');
  assert.strictEqual(p.portal_steps.length, 11);
  assert.ok(p.checklist.some(c => c.en.includes('5 MB')));
  assert.ok(p.checklist.some(c => c.en.includes('10 MB')));
});

test('secret fields rejected, never echoed', () => {
  for (const k of ['otp', 'pin', 'password', 'aadhaar_number', 'account_number']) {
    const v = C.validateComplaint({ [k]: '123456' });
    assert.strictEqual(v.ok, false, k);
    assert.ok(v.errors.some(e => e.includes('secret field rejected')), k);
  }
});

test('empty stays empty, attempt narrative honest', () => {
  const v = C.validateComplaint({ money_lost: 'no' });
  assert.strictEqual(v.ok, true);
  const p = C.buildProforma(v.answers, 'en');
  assert.strictEqual(p.fields.find(f => f.key === 'suspect_number').value, '');
  assert.match(p.narrative, /No money was lost/);
});

test('portal-safe narrative strips special chars, mismatch flagged', () => {
  const v = C.validateComplaint({ ...FICTIONAL,
    what_happened: "Test # $ @ ^ * ` ' ~ | ! chars", verified_total: '700' });
  const p = C.buildProforma(v.answers, 'hi');
  assert.ok(!/[#$@^*`'~|!]/.test(p.narrative_portal_safe));
  assert.strictEqual(p.total_mismatch, true);
  assert.match(C.proformaText(p, 'hi'), /NOT SUBMITTED/);
});

test('harassment category maps to Other Cyber Crime, after-portal guidance present', () => {
  const v = C.validateComplaint({ category: 'harassment', channel: 'social',
    what_happened: 'Mujhe online pareshan kiya ja raha hai', money_lost: 'no',
    evidence: ['screenshot', 'chat'], language: 'hi' });
  assert.strictEqual(v.ok, true, v.errors.join(','));
  const p = C.buildProforma(v.answers, 'hi');
  assert.match(p.fields[0].value, /Cyber Bullying\/Stalking\/Sexting/);
  assert.strictEqual(p.after_portal.length, 5);
  assert.match(p.after_portal.join(' '), /FIR nahi hai/);
  assert.match(p.after_portal.join(' '), /Zero FIR/);
  assert.match(p.portal_steps.join(' '), /golden hour/);
  assert.match(p.portal_steps.join(' '), /Women\/Children/);
  assert.match(C.proformaText(p, 'hi'), /Portal ke baad kya/);
});

test('women_children category and suspect_file field in proforma', () => {
  const v = C.validateComplaint({ category: 'women_children',
    suspect_file: 'shaadi-card.apk | SHA-256: abc123', language: 'en' });
  assert.strictEqual(v.ok, true, v.errors.join(','));
  const p = C.buildProforma(v.answers, 'en');
  assert.strictEqual(p.fields[0].value, 'Women/Children Related Crime');
  const sf = p.fields.find(f => f.key === 'suspect_file');
  assert.ok(sf && sf.value.includes('shaadi-card.apk'));
});
