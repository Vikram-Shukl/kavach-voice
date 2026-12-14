/* Gemini-style redesign regression tests (14 Dec 2026):
   composer on home, [hidden] actually hides, no Devanagari letter-spacing,
   Hinglish "install ho gayi" triage. Fictional data only. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../core.js');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

test('home has Gemini-style composer with mic and send', () => {
  assert.ok(html.includes('id="homeStory"'));
  assert.ok(html.includes('id="homeMic"'));
  assert.ok(html.includes('id="homeSend"'));
  assert.ok(app.includes("$('homeSend').addEventListener"));
});

test('[hidden] wins over .btn display (stop-voice bug)', () => {
  assert.ok(css.includes('[hidden]{display:none!important}'));
});

test('no letter-spacing on Devanagari text classes', () => {
  for (const cls of ['.kicker', '.question-kicker', '.blocked-kicker', '.verdict-kicker', '.proforma-label']) {
    const m = css.match(new RegExp('\\' + cls + '\\{[^}]*\\}'));
    assert.ok(m, cls + ' exists');
    assert.ok(!m[0].includes('letter-spacing'), cls + ' must not letter-space Hindi');
  }
});

test('Noto Sans Devanagari loaded with display=swap', () => {
  assert.ok(html.includes('Noto+Sans+Devanagari'));
  assert.ok(html.includes('display=swap'));
});

test('Hinglish install ho gayi is installed, not received', () => {
  const s = C.extract('WhatsApp par shaadi card ki file aayi thi, kholne par install ho gayi, paise nahi kate');
  assert.equal(s.file_action, 'installed');
  assert.ok(C.actionsFor(s).includes('isolate_device'));
});

test('short viewport: dock cannot overlap suggestion cards', () => {
  assert.ok(css.includes('@media (max-height:840px)'), 'short-height compression exists');
  assert.ok(css.includes('body[data-screen="home"] .main-col{padding-bottom:312px}'),
    'main column reserves dock clearance');
  assert.ok(css.includes('.sidebar{overflow-y:auto'), 'sidebar scrolls at short heights');
  assert.ok(css.includes('.side-foot{position:sticky'), 'sidebar footer pinned visible');
});
