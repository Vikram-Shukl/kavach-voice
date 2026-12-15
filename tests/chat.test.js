/* Chat system (15 Dec 2026, vikram: "chat wala system thik kr"):
   bubbles + history, typing indicator shown at once (no silent wait),
   follow-up composer, reply in the language the person wrote in,
   honest offline bubble, double-submit guard. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const C = require(path.join(root, 'core.js'));
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const converse = fs.readFileSync(path.join(root, 'converse.py'), 'utf8');

test('detectLang: reply follows the writer, not the UI switcher', () => {
  assert.equal(C.detectLang('मेरे फोन पर फाइल आई है, खोलूँ क्या?'), 'hi');
  assert.equal(C.detectLang('mere phone par file aayi hai, kholu kya'), 'hinglish');
  assert.equal(C.detectLang('A file came on my phone, should I open it?'), 'en');
  assert.equal(C.detectLang('আমার ফোনে ফাইল এসেছে'), 'bn');
  assert.equal(C.detectLang('என் போனில் கோப்பு வந்தது'), 'ta');
});

test('chat UI: thread, follow-up composer, typing bubble exist', () => {
  assert.match(html, /id="chatThread"/);
  assert.match(html, /id="followForm"/);
  assert.match(html, /id="followText"/);
  assert.match(css, /\.chat-bubble/);
  assert.match(css, /\.chat-typing/);
  assert.match(css, /\.follow-composer/);
});

test('no silent wait: chat shows at once with typing, sends disabled', () => {
  assert.match(app, /if \(!callActive\) show\('recap'\);\s*\n\s*setChatPending\(true\)/);
  assert.match(app, /if \(chatPending\) return;/);
  assert.match(app, /typingBubble\(on\)/);
});

test('history: user, answer and correction become bubbles', () => {
  assert.match(app, /chatBubble\('you', story\)/);
  assert.match(app, /chatBubble\('you', t\(\)\[opt\[1\]\]\)/);
  assert.match(app, /chatBubble\('kavach', recapShown\)/);
  assert.match(app, /recapShown !== lastRecapShown/); /* no duplicate recap */
});

test('follow-up: correction appends and re-runs, helpline once kept', () => {
  assert.match(app, /Update\/correction: /);
  assert.match(app, /prevState\.helpline_said/);
  assert.match(app, /submitStory\(v\)/);
});

test('same language: detected lang sent, recap_user preferred', () => {
  assert.match(app, /language: chatLang/);
  assert.match(app, /geminiRecap\.user \|\| geminiRecap\[recapLang\]/);
  assert.match(converse, /"recap_user"/);
  assert.match(converse, /EXACT language\/script the person wrote in/);
});

test('honest fallback bubble when AI/network fails', () => {
  assert.match(app, /phone par hi bani hai/);
  assert.match(app, /made on your phone itself/);
});
