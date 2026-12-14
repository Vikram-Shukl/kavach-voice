/* Gemini dashboard shell + call-first regression tests (14 Dec 2026):
   sidebar + greeting + suggestion cards + composer pill with Call,
   in-call screen with timer/waveform/captions/mute/barge-in/end-call,
   honest browser-call label. Fictional data only. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

test('Gemini shell: sidebar, nayi call, nav, status + language at bottom', () => {
  for (const id of ['sidebar', 'navNewCall', 'navCall', 'goFileCheck', 'goSafety',
    'goGuide', 'goLinkCheck', 'goWorksheet', 'modeBadge', 'langSelect', 'hamburger']) {
    assert.ok(html.includes('id="' + id + '"'), id);
  }
  assert.ok(html.includes('New call'));
  assert.ok(html.includes('हिन्दी (Hindi)'), 'Hindi in language switcher');
  assert.ok(css.includes('.sidebar{position:fixed'));
  assert.ok(css.includes('@media (max-width:900px)'));
  assert.ok(app.includes("$('navNewCall').addEventListener('click', function () { startCall(); })"));
  assert.ok(app.includes("$('hamburger').addEventListener"));
});

test('home: What happened? heading + 4 suggestion rows + composer pill with Call', () => {
  assert.ok(html.includes('>What happened?<'));
  assert.ok(html.includes('Tell it in your own words. Kavach works out the first step.'));
  for (const id of ['sugFile', 'goEmergency', 'sugSafety', 'sugGuide']) {
    assert.ok(html.includes('id="' + id + '"'), id);
  }
  assert.ok(html.includes('class="composer-dock"'));
  assert.ok(html.includes('class="composer-call" id="startCall"'));
  assert.ok(html.includes('Start call'));
  assert.ok(html.includes('id="homeStory"')); // typing still works
  assert.ok(app.includes("$('startCall').addEventListener('click', startCall)"));
  assert.ok(css.includes('body[data-screen="home"] .composer-dock{display:block}'));
});

test('link/number check screen wired, local heuristics', () => {
  for (const id of ['screen-linkcheck', 'lcInput', 'lcCheck', 'lcVerdict', 'lcSignals']) {
    assert.ok(html.includes('id="' + id + '"'), id);
  }
  assert.ok(app.includes('function checkLink'));
  assert.ok(app.includes("$('goLinkCheck').addEventListener"));
});

test('call screen: connecting, timer, waveform, captions, controls', () => {
  for (const id of ['screen-call', 'callStatus', 'callTimer', 'callWave',
    'capKavach', 'capYou', 'callMute', 'callEnd', 'callBarge', 'callType', 'callPlan']) {
    assert.ok(html.includes('id="' + id + '"'), id);
  }
  assert.ok(html.includes('Connecting to Kavach'));
  assert.ok(app.includes('कवच से जुड़ रहे हैं'), 'Hindi connecting label in dict');
  assert.ok(css.includes('.call-end'));
  assert.ok(css.includes('background:var(--red)'));
  assert.ok(app.includes("setCallState('connecting')"));
  assert.ok(app.includes("setCallState('listening')"));
  assert.ok(app.includes("setCallState('speaking')"));
});

test('honest label: browser call, never a PSTN claim', () => {
  assert.ok(html.includes('This call runs in your browser, not on a phone line'));
  assert.ok(app.includes('browser में चलती है, phone line पर नहीं'), 'Hindi honest label in dict');
  assert.ok(app.includes('This call runs in your browser, not on a phone line'));
  assert.ok(!html.includes('phone number par call karein'));
});

test('call wiring: barge-in cancels TTS, mute stops recognition, end call stops voice', () => {
  assert.ok(app.includes("$('callBarge').addEventListener"));
  assert.ok(app.includes("$('callMute').addEventListener"));
  assert.ok(app.includes("$('callEnd').addEventListener"));
  assert.ok(app.includes('function endCall'));
  assert.ok(app.includes('renderCallPlan'));
});

test('typography fixes kept: Noto Devanagari, no Hindi letter-spacing', () => {
  assert.ok(html.includes('Noto+Sans+Devanagari'));
  for (const cls of ['.call-status', '.cap', '.call-honest']) {
    const m = css.match(new RegExp('\\' + cls + '\\{[^}]*\\}'));
    assert.ok(m, cls);
    assert.ok(!m[0].includes('letter-spacing'), cls);
  }
});
