/* Regression tests for bugs found in the 15 Dec 2026 full bug hunt.
   Fictional data only. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../core.js');
const I = require('../i18n.js');
const root = path.join(__dirname, '..');

test('bug: "file kholi nahi" is received, never opened', () => {
  const s = C.extract('WhatsApp par shaadi card ki file aayi, 5000 maange lekin bheje nahi, file kholi nahi');
  assert.equal(s.file_action, 'received');
  assert.equal(s.money_lost, 'no');
  assert.ok(!C.recap(s, 'en').includes('you opened'));
});

test('bug: Hinglish open-negation variants', () => {
  for (const story of ['maine file nahi kholi', 'open nahi kiya file ko', 'file kholi hi nahi']) {
    assert.equal(C.extract(story).file_action, 'received', story);
  }
});

test('bug: "install kar liya" is installed', () => {
  assert.equal(C.extract('install kar liya tha app').file_action, 'installed');
});

test('bug: "otp bhi bata diya" is credential exposure', () => {
  const s = C.extract('paise kat gaye 500, otp bhi bata diya');
  assert.equal(s.credential_exposure, 'banking');
  assert.equal(s.money_lost, 'yes');
});

test('bug: "500 rupaye kate hain" is a debit with amount', () => {
  const s = C.extract('500 rupaye kate hain bank se');
  assert.equal(s.money_lost, 'yes');
  assert.equal(s.reported_debit_inr, 500);
});

test('bug: "amount deducted 1500" keeps the amount', () => {
  const s = C.extract('amount deducted 1500 from account');
  assert.equal(s.money_lost, 'yes');
  assert.equal(s.reported_debit_inr, 1500);
});

test('bug: every shell language has the same keys as hinglish', () => {
  const base = Object.keys(I.SHELL.hinglish);
  for (const [lang, dict] of Object.entries(I.SHELL)) {
    assert.deepEqual(base.filter((k) => !(k in dict)), [], lang);
  }
});

test('bug: /favicon.ico route exists (browsers request it at root)', () => {
  const server = fs.readFileSync(path.join(root, 'server.py'), 'utf8');
  assert.ok(server.includes('"/favicon.ico": "assets/favicon.ico"'));
});

test('bug: voice failure counted once (onerror then onend)', () => {
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  assert.ok(app.includes('if (!failed) { failed = true; voiceFail(); }'));
  assert.ok(app.includes('if (!got && !failed && voiceMode'));
});

test('bug: mobile composer placeholder ellipsises, not hard-clips', () => {
  const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  assert.ok(css.includes('.composer-pill textarea{text-overflow:ellipsis}'));
});

test('bug: Meteor button overlapped Complaint form at short heights', () => {
  const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  const fix = css.slice(css.indexOf('Sidebar overlap fix'));
  assert.ok(fix.includes('.sidebar{overflow:hidden}'), 'sidebar never scrolls');
  assert.ok(fix.includes('overflow-y:auto'), 'nav list scrolls in its own region');
  assert.ok(fix.includes('.side-foot{position:static'), 'footer not sticky over nav');
});
