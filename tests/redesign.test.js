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

test('structural no-overlap: composer in flow, never fixed over cards', () => {
  assert.ok(css.includes('min-height:100dvh'), 'main column is 100dvh flex column');
  assert.ok(css.includes('.main-col{flex:1;min-width:0;margin-left:var(--side-w);display:flex;flex-direction:column;'));
  const dock = css.match(/\.composer-dock\{display:none;[^}]*\}/);
  assert.ok(dock, 'composer dock rule exists');
  assert.ok(!dock[0].includes('position:fixed'), 'composer must not be fixed over content');
  assert.ok(dock[0].includes('margin:auto auto 0'), 'composer pinned by margin-top:auto');
  assert.ok(!css.includes('padding-bottom:312px'), 'no padding-hack clearance left');
  assert.ok(html.indexOf('class="composer-dock"') > html.indexOf('</main>'),
    'composer lives inside the main column flow');
  assert.ok(html.indexOf('class="composer-dock"') < html.indexOf('<footer'),
    'composer before footer, inside main-col');
  assert.ok(css.includes('.sidebar{overflow:hidden}'), 'sidebar itself never scrolls');
  assert.ok(css.includes('.side-nav{flex:1 1 auto;min-height:0;overflow-y:auto'),
    'only the nav list scrolls, between brand and footer');
  assert.ok(css.includes('.side-foot{position:static;margin-top:0}'),
    'footer in normal flow, never sticky over nav rows');
});
