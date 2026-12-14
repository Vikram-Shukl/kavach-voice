/* Professional UI system + i18n (14 Dec 2026, vikram's direction):
   layout stays Gemini-dashboard, UI/UX pro tokens, English default,
   language switcher for 11 languages. Fictional data only. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const I18N = require('../i18n.js');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const server = fs.readFileSync(path.join(root, 'server.py'), 'utf8');

test('design tokens: semantic colours, 8pt spacing, radius scale, focus ring', () => {
  for (const token of ['--background:', '--surface:', '--surface-muted:', '--border:',
    '--text-primary:', '--text-secondary:', '--primary:', '--accent:', '--danger:',
    '--space-1:4px', '--space-2:8px', '--space-3:12px', '--space-4:16px',
    '--space-5:24px', '--space-6:32px', '--space-7:48px',
    '--radius-sm:8px', '--radius-md:12px', '--radius-lg:16px', '--radius-full:999px',
    '--focus-ring:']) {
    assert.ok(css.includes(token), 'token present: ' + token);
  }
});

test('typography: Inter + Indic fallbacks, real type scale', () => {
  assert.ok(html.includes('family=Inter'));
  assert.ok(html.includes('Noto+Sans+Bengali') && html.includes('Noto+Sans+Tamil'));
  assert.ok(css.includes('--font-sans:"Inter"'));
  assert.ok(css.includes('.greet-1{font-size:40px;line-height:44px'));
  assert.ok(css.includes('body{font-family:var(--font-sans);font-size:16px;line-height:1.5'));
});

test('component states and active nav, no AI tells in pro layer', () => {
  const pro = css.slice(css.indexOf('PROFESSIONAL UI SYSTEM'), css.indexOf('KOLE JAIN DARK'));
  assert.ok(pro.includes('.btn-primary:hover') && pro.includes('.btn-primary:active'));
  assert.ok(pro.includes('.btn:disabled'));
  assert.ok(pro.includes('.side-item.is-active'));
  assert.ok(pro.includes('.suggest:hover'));
  assert.ok(!/linear-gradient|radial-gradient/.test(pro), 'no gradients in pro layer');
  assert.ok(pro.includes('backdrop-filter:none'), 'glass removed in pro layer');
  assert.ok(css.includes('.orb-core{background:var(--primary)'), 'solid orb, no gradient');
  assert.ok(app.includes("classList.toggle('is-active'"), 'nav active state wired in show()');
});

test('English is the default UI language', () => {
  assert.ok(html.includes('<html lang="en">'));
  assert.ok(html.includes('<option value="en" selected>English</option>'));
  assert.ok(html.includes('>What happened?<') && html.includes('Tell it in your own words'));
  assert.ok(app.includes("var lang = 'en'; /* English is the default UI language */"));
  assert.ok(app.includes("localStorage.getItem('kavach-lang')"), 'saved choice respected');
  assert.ok(app.includes("localStorage.setItem('kavach-lang', lang)"), 'choice persisted');
});

test('language switcher offers all 11 languages', () => {
  assert.equal(I18N.LANGS.length, 11);
  assert.deepEqual(I18N.LANGS.map(l => l.code),
    ['en', 'hi', 'hinglish', 'mr', 'bn', 'ta', 'te', 'kn', 'ml', 'gu', 'pa']);
  for (const l of I18N.LANGS) {
    assert.ok(html.includes('value="' + l.code + '"'), 'option in select: ' + l.code);
  }
  assert.ok(html.includes('id="langSelect"'));
  assert.ok(server.includes('"/i18n.js": "i18n.js"'), 'i18n served by static allowlist');
});

test('every non-en/hi language translates the shell keys', () => {
  const keys = ['brandSub', 'navNewCall', 'navCall', 'navFile', 'navSafety', 'navGuide',
    'navLink', 'navComplaint', 'greet1', 'greet2', 'callSub', 'sugFile', 'sugMoney',
    'sugSafety', 'sugGuide', 'composerPlaceholder', 'callStart', 'callHonest',
    'privacyShort', 'ticketLabel', 'ticketSub', 'step1', 'storyTitle', 'recapTitle',
    'guideTitle', 'done', 'back', 'langLabel'];
  for (const code of ['hinglish', 'mr', 'bn', 'ta', 'te', 'kn', 'ml', 'gu', 'pa']) {
    const dict = I18N.SHELL[code];
    assert.ok(dict, 'dictionary: ' + code);
    for (const k of keys) {
      assert.equal(typeof dict[k], 'string', code + '.' + k + ' translated');
      assert.ok(dict[k].length > 0, code + '.' + k + ' non-empty');
    }
    assert.ok(dict.callHonest.includes('1930') === false, code + ' honest line present');
  }
  assert.notEqual(I18N.SHELL.mr.greet1, I18N.SHELL.bn.greet1);
  assert.equal(I18N.locale('ta'), 'ta-IN');
  assert.equal(I18N.locale('xx'), 'en-IN');
});

test('switching language cannot break core flows (content language guard)', () => {
  assert.ok(app.includes('function contentLang()'));
  assert.ok(!app.includes('ACTIONS[plan[planIndex]][lang]'), 'actions use content language');
  assert.ok(app.includes('I18N.SHELL[lang]'), 'shell overlay merged in t()');
  assert.ok(app.includes("addEventListener('change'"), 'select change wired');
});
