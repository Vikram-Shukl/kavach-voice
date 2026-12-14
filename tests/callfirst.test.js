/* Call-first redesign regression tests (14 Dec 2026): home hero is a
   calling agent (orb + huge Call button), composer demoted to secondary,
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

test('home hero is call-first: orb + huge Call shuru karein button', () => {
  assert.ok(html.includes('class="call-hero"'));
  assert.ok(html.includes('class="call-orb"'));
  assert.ok(html.includes('id="startCall"'));
  assert.ok(html.includes('Call शुरू करें'));
  assert.ok(html.includes('कवच से बात कीजिए'));
  assert.ok(app.includes("$('startCall').addEventListener('click', startCall)"));
});

test('composer is secondary, collapsed below the call hero', () => {
  const heroAt = html.indexOf('call-hero');
  const composerAt = html.indexOf('composer-wrap');
  const choicesAt = html.indexOf('class="choices"');
  assert.ok(heroAt > -1 && composerAt > heroAt && choicesAt > composerAt);
  assert.ok(html.includes('<details class="composer-wrap">'));
  assert.ok(html.includes('id="homeStory"')); // typing still works
});

test('call screen: connecting, timer, waveform, captions, controls', () => {
  for (const id of ['screen-call', 'callStatus', 'callTimer', 'callWave',
    'capKavach', 'capYou', 'callMute', 'callEnd', 'callBarge', 'callType', 'callPlan']) {
    assert.ok(html.includes('id="' + id + '"'), id);
  }
  assert.ok(html.includes('कवच से जुड़ रहे हैं'));
  assert.ok(css.includes('.call-end'));
  assert.ok(css.includes('background:var(--red)'));
  assert.ok(app.includes("setCallState('connecting')"));
  assert.ok(app.includes("setCallState('listening')"));
  assert.ok(app.includes("setCallState('speaking')"));
});

test('honest label: browser call demo, never a PSTN claim', () => {
  assert.ok(html.includes('Browser call demo'));
  assert.ok(app.includes('Browser call demo'));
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
