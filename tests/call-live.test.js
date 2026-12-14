/* Gemini Live call screen + Dograh headless integration (14 Dec 2026):
   full-screen dark orb stage, one bottom pill, Anika via Dograh widget
   when present, honest browser-voice fallback, best Hindi voice pick.
   No Gemini TTS anywhere — vikram said no. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

test('call screen is Gemini Live style: orb, captions, one pill', () => {
  for (const cls of ['gem-orb', 'gem-blob-a', 'gem-blob-b', 'gem-blob-c',
    'gem-core', 'call-pill', 'call-dock']) {
    assert.ok(html.includes(cls), cls);
  }
  const layer = css.slice(css.indexOf('GEMINI LIVE CALL'));
  assert.ok(layer.includes('#screen-call{position:fixed;inset:0'));
  assert.ok(layer.includes('data-call-state="listening"'));
  assert.ok(layer.includes('data-call-state="speaking"'));
  assert.ok(layer.includes('data-call-state="thinking"'));
  assert.ok(layer.includes('.call-pill{'));
  assert.ok(app.includes("thinking: t().callThinking"));
  /* orb tap is the barge-in button */
  assert.ok(html.includes('class="gem-orb-wrap" id="callBarge"'));
});

test('Dograh headless embed integrated with honest fallback', () => {
  /* verbatim generated bootstrap: widget reads data-dograh-* attrs */
  assert.ok(html.includes('dograh-widget.js?token='), 'widget reads token from src');
  assert.ok(html.includes('data-dograh-trigger-id'));
  assert.ok(html.includes('data-dograh-api-endpoint", "https://api.dograh.com"'));
  assert.ok(html.includes('data-dograh-environment", "production"'));
  assert.ok(app.includes('window.DograhWidget'));
  assert.ok(app.includes('w.start()'), 'start from click handler path');
  assert.ok(app.includes('w.end()'));
  assert.ok(app.includes('dograhFallback'), 'fallback exists');
  assert.ok(app.includes('callWidgetFail'), 'honest fallback line');
  assert.ok(app.includes('callMuteNA'), 'no fake mute in Dograh mode');
  assert.ok(html.includes('id="dograhRow"'), 'sidebar honesty row');
  assert.ok(html.includes('app.dograh.com/workflow/16115'));
});

test('no Gemini voice; browser fallback picks best Hindi voice', () => {
  assert.ok(!app.includes('/api/speak'), 'no Gemini TTS endpoint call');
  assert.ok(!html.includes('gemini-tts'));
  assert.ok(app.includes('function bestVoice'));
  assert.ok(app.includes('voiceschanged'));
  assert.ok(app.includes('u.rate = 0.95'));
});

test('Dograh callbacks, error surfacing, diagnostics (docs timing rule)', () => {
  for (const cb of ['onCallStart', 'onCallConnected', 'onCallDisconnected',
    'onCallEnd', 'onStatusChange', 'onError']) {
    assert.ok(app.includes(cb), cb);
  }
  assert.ok(app.includes("window.addEventListener('load', registerDograh)"));
  assert.ok(app.includes("' Dograh: ' + reason"), 'actual error surfaced');
  assert.ok(app.includes('widget not loaded'), 'not-loaded reason surfaced');
  assert.ok(html.includes('id="callDiag"'), 'diagnostics line');
  assert.ok(app.includes('function dograhDiag()'));
  /* start() synchronous in click path: no await before it */
  const start = app.slice(app.indexOf('function startCall()'));
  const code = start.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(code.indexOf('w.start()') < code.indexOf('setTimeout'),
    'start before any setTimeout');
  assert.ok(!/await[^;]*w\.start/.test(app));
});
