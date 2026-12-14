/* Greeting in the person's language (14 Dec 2026, vikram): Hindi Namaste,
   English by time of day (IST), Marwadi Khamma Ghani, and so on — then ask
   what happened. No OTP/PIN warning in the greeting or opening lines; the
   safety rule stays internal (never ask, warn only if about to share). */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const C = require(path.join(root, 'core.js'));
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const i18n = fs.readFileSync(path.join(root, 'i18n.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const prompt = fs.readFileSync(path.join(root, 'Incident_Agent_Prompt.txt'), 'utf8');
const workflow = fs.readFileSync(path.join(root, 'dograh', 'workflow.json'), 'utf8');
const kbReadme = fs.readFileSync(path.join(root, 'kb', 'README.md'), 'utf8');

test('greeting: each language greets its own way, then asks what happened', () => {
  const want = {
    hi: 'नमस्ते', hinglish: 'Namaste', marwadi: 'Khamma Ghani',
    pa: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ', bn: 'নমস্কার', mr: 'नमस्कार', gu: 'કેમ છો',
    ta: 'வணக்கம்', te: 'నమస్కారం', kn: 'ನಮಸ್ಕಾರ', ml: 'നമസ്കാരം',
    or: 'ନମସ୍କାର', ur: 'السلام علیکم', bhojpuri: 'Pranam', haryanvi: 'Ram Ram'
  };
  for (const [code, word] of Object.entries(want)) {
    const g = C.greetingFor(code, new Date());
    assert.ok(g.startsWith(word), code + ': ' + g);
    assert.ok(/कवच|ਕਵਚ|Kavach|কবচ|કવચ|கவச்|కవచ్|ಕವಚ್|കവച്|କବଚ|کاوچ/.test(g), code + ' names Kavach');
  }
  // aliases resolve to the same greeting
  assert.equal(C.greetingFor('raj', new Date()), C.greetingFor('marwadi', new Date()));
  assert.equal(C.greetingFor('bho', new Date()), C.greetingFor('bhojpuri', new Date()));
});

test('greeting: English follows time of day in IST, not local time', () => {
  // 04:00 UTC = 09:30 IST (morning), 08:00 UTC = 13:30 IST (afternoon),
  // 15:00 UTC = 20:30 IST (evening)
  assert.match(C.greetingFor('en', new Date('2026-12-14T04:00:00Z')), /^Good morning, I am Kavach\. Tell me, what happened\?$/);
  assert.match(C.greetingFor('en', new Date('2026-12-14T08:00:00Z')), /^Good afternoon,/);
  assert.match(C.greetingFor('en', new Date('2026-12-14T15:00:00Z')), /^Good evening,/);
  // unknown language falls back to the English time-of-day greeting
  assert.match(C.greetingFor('xx', new Date('2026-12-14T04:00:00Z')), /^Good morning,/);
});

test('greeting: no OTP/PIN warning in any greeting or opening line', () => {
  for (const code of Object.keys(C.GREETINGS).concat(['en'])) {
    assert.ok(!/OTP|PIN|password|पासवर्ड/i.test(C.greetingFor(code, new Date())), code);
  }
  for (const src of [app, i18n, html]) {
    for (const line of src.split('\n')) {
      if (/voiceGreeting:|callSub:|lede:/.test(line)) {
        assert.ok(!/OTP|PIN/.test(line), line.trim());
      }
    }
  }
  assert.ok(!prompt.includes('OTP, PIN या पासवर्ड मत बताइए'));
  assert.ok(!workflow.includes('OTP, PIN या पासवर्ड मत बताइए'));
  assert.ok(!workflow.includes('leave out codes and passwords'));
});

test('greeting rule synced in prompt, Dograh pack and KB; safety rule kept internal', () => {
  for (const raw of [prompt, workflow, kbReadme]) {
    const src = raw.replace(/\s+/g, ' ');
    for (const word of ['Khamma Ghani', 'Sat Sri Akal', 'Nomoskar', 'Kem Cho',
      'Vanakkam', 'Assalamualaikum', 'Pranam', 'Ram Ram']) {
      assert.ok(src.includes(word), word);
    }
    assert.match(src, /(no|not add any) OTP\/PIN/i);
    assert.match(src, /never ask/i);
    assert.match(src, /about to share/i);
  }
  // app speaks the language greeting, not a fixed string
  assert.ok(app.includes('C.greetingFor(lang, new Date())'));
  // contextual safety copy stays (privacy note, worksheet, guide)
  assert.ok(app.includes('Never type an OTP, PIN or password'));
});
