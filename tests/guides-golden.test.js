/* Scam guides + Golden Hour (15 Dec 2026, learned from alternatives:
   Cyberakshak-style guides, DigiKavach-style SOS golden hour). */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../core.js');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

test('8 scam guides, each red flags + what to do, en and hi', () => {
  const en = C.scamGuides('en'), hi = C.scamGuides('hi');
  assert.equal(en.length, 8);
  assert.deepEqual(en.map(g => g.id),
    ['upi-collect', 'digital-arrest', 'kyc', 'loan-app', 'sextortion', 'fake-job', 'courier', 'qr']);
  for (const g of [...en, ...hi]) {
    assert.ok(g.title.length > 3, g.id + ' title');
    assert.ok(g.flags.length >= 3, g.id + ' flags');
    assert.ok(g.do.length >= 3, g.id + ' do');
  }
  assert.notEqual(en[1].title, hi[1].flags[0]);
  assert.ok(hi[0].do[0].includes('PIN'));
  /* fallback: unknown lang gets English body */
  assert.equal(C.scamGuides('ta')[0].title, en[0].title);
});

test('golden hour phases and steps', () => {
  assert.equal(C.goldenHour('en', 5).phase, 'within');
  assert.equal(C.goldenHour('en', 60).phase, 'within');
  assert.equal(C.goldenHour('en', 61).phase, 'after');
  assert.equal(C.goldenHour('en', 2880).phase, 'after');
  assert.equal(C.goldenHour('en', null).phase, 'unknown');
  assert.equal(C.goldenHour('en', -5).phase, 'unknown');
  const hi = C.goldenHour('hi', 10);
  assert.ok(hi.steps[0].includes('1930'));
  assert.equal(hi.steps.length, 4);
  assert.ok(C.goldenHour('en', 10).message.includes('first hour'));
});

test('nav row, guides screen, golden hour box wired', () => {
  assert.ok(html.includes('id="goScamGuides"'));
  assert.ok(html.includes('data-i18n="navGuides"'));
  assert.ok(html.includes('id="screen-guides"'));
  assert.ok(html.includes('id="guidesList"'));
  assert.ok(html.includes('id="goldenHour"'));
  assert.ok(html.includes('data-gh-min="30"'));
  assert.ok(app.includes("$('goScamGuides').addEventListener"));
  assert.ok(app.includes('renderGuides()'));
  assert.ok(app.includes('renderGoldenHour()'));
  assert.ok(app.includes("guides: 'goScamGuides'"));
  /* golden hour only in money flow */
  assert.ok(app.includes("var moneyFlow = !st || st.money_lost === 'yes'"));
  /* tickable checklist */
  assert.ok(app.includes("cb.type = 'checkbox'"));
  /* no innerHTML with guide text: textContent via el() */
  assert.ok(!app.includes('guidesList.innerHTML'));
});

test('guides/golden styles present, mobile safe', () => {
  for (const cls of ['.guides-list', '.guide-card', '.guide-sum', '.golden-hour', '.gh-steps', '.gh-check'])
    assert.ok(css.includes(cls), cls);
  assert.ok(css.includes('.gh-when .seg-btn{flex:1 1 100%}'), 'mobile chips stack');
});
