/* Lucide icons + human microcopy (14 Dec 2026, vikram: icons and text
   also looked AI-generic, take them from real websites) + two layout
   fixes from the 1920x755 live check. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const I18N = require(path.join(root, 'i18n.js'));

test('icons: verbatim Lucide set, licence noted, no hand-drawn paths left', () => {
  assert.ok(html.includes('Icons: Lucide (lucide.dev), ISC licence'));
  for (const name of ['phone', 'phone-call', 'phone-off', 'mic', 'mic-off',
    'arrow-up', 'file-search', /* shield-check retired: vikram logo is the brand mark */ 'file-warning',
    'heart-handshake', 'life-buoy', 'book-open', 'globe', 'link-2',
    'file-text', 'languages', 'chevrons-up-down', 'plus', 'menu', 'x',
    'check', 'download', 'arrow-left', 'arrow-right',
    'volume-2', 'upload' /* square stop icon retired: orb tap is barge-in now */, 'share-2', 'printer', 'credit-card',
    'external-link']) {
    assert.ok(html.includes('lucide-' + name), 'icon: ' + name);
  }
  // dynamic icons (copy / trash / check) in app.js, also verbatim Lucide
  for (const name of ['copy', 'trash-2', 'check']) {
    assert.ok(app.includes("'" + name + "'") || app.includes(name + ':'), 'js icon: ' + name);
  }
  assert.ok(app.includes('Lucide icons (ISC licence)'));
  // the old hand-drawn shield / phone / mic paths are gone
  assert.ok(!html.includes('M24 2 44 9'), 'old shield path');
  assert.ok(!html.includes('M5 4h4l2 5-2.5 1.5'), 'old phone path');
  assert.ok(!html.includes('M12 3a3 3 0 0 1 3 3v5'), 'old mic path');
  // every inline svg is a Lucide icon
  const svgs = html.match(/<svg[^>]*>/g) || [];
  assert.ok(svgs.length >= 60, 'icon count ' + svgs.length);
  for (const tag of svgs) assert.ok(tag.includes('lucide-'), tag);
  // no emoji anywhere in the shell
  assert.ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(html), 'no emoji');
});

test('text: plain human microcopy, no AI greeting', () => {
  assert.ok(html.includes('>What happened?<'));
  assert.ok(html.includes('Tell it in your own words. Kavach works out the first step.'));
  assert.ok(!html.includes('Talk to Kavach — what happened?'));
  assert.ok(!app.includes("greet1: 'Namaste'"));
  for (const s of ['Check a file', 'Women safety', 'Filing guide',
    'Check a link', 'Complaint form', 'A file came on WhatsApp',
    'Check it before you open it', 'Money left my account',
    'Call 1930 first', 'Someone is troubling me', 'Save proof, then report',
    'File the complaint', 'cybercrime.gov.in, step by step',
    'Describe what happened…']) {
    assert.ok(html.includes(s) || app.includes(s), 'copy: ' + s);
  }
  // safety facts untouched
  for (const s of ['1930', '112', '181', 'NOT SUBMITTED']) {
    assert.ok(html.includes(s) || app.includes(s), 'fact: ' + s);
  }
  // no OTP/PIN warning in greeting/opening lines (vikram, 14 Dec);
  // contextual safety copy stays in the privacy note
  assert.ok(!app.includes('Never share an OTP, PIN or password'));
  assert.ok(app.includes('Never type an OTP, PIN or password'));
});

test('suggestion sub-lines exist in every shell language', () => {
  for (const code of Object.keys(I18N.SHELL)) {
    for (const key of ['sugFileSub', 'sugMoneySub', 'sugSafetySub',
      'sugGuideSub', 'sugFilePill', 'sugGuidePill']) {
      assert.ok(I18N.SHELL[code][key], code + '.' + key);
    }
    assert.ok(!I18N.SHELL[code].back.includes('←'), code + ' back has no arrow glyph');
  }
});

test('layout: composer in flow, no strip to clear at short heights', () => {
  assert.ok(css.includes('.main-col{padding-bottom:18px}'));
  assert.ok(!css.includes('.emergency-bar'));
  assert.ok(css.includes('@media (max-height:840px) and (min-width:901px)'));
  assert.ok(css.includes('.suggest{min-height:52px'));
});

test('layout fix: sidebar footer in flow, nav scrolls alone (no overlap)', () => {
  const fix = css.slice(css.indexOf('Sidebar overlap fix'));
  assert.ok(fix.includes('.sidebar{overflow:hidden}'));
  assert.ok(fix.includes('.side-nav{flex:1 1 auto;min-height:0;overflow-y:auto'));
  assert.ok(fix.includes('.side-foot{position:static;margin-top:0}'));
});
