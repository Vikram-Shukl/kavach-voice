/* Regression: live test 14 Dec 2026 — reset on recap screen did not
   return home (native confirm() auto-dismissed), and stale guide text
   was seen (old cached JS). Reset must be an in-page two-step confirm
   that always clears state and shows home; guide must be the current
   taiyaari + 11 steps + 8 after-steps everywhere it renders. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../core.js');

const root = path.join(__dirname, '..');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const serverPy = fs.readFileSync(path.join(root, 'server.py'), 'utf8');

test('reset uses in-page two-step confirm, never native confirm()', () => {
  const codeOnly = appJs.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!/window\.confirm|[^.\w]confirm\(/.test(codeOnly),
    'native confirm() must not gate reset');
  assert.match(appJs, /resetArmed/);
  assert.match(appJs, /resetSure/);
  // second tap clears state and returns home
  const fn = appJs.slice(appJs.indexOf('function resetAll()'));
  assert.match(fn, /state = null/);
  assert.match(fn, /guidedAnswers = null/);
  assert.match(fn, /currentProforma = null/);
  assert.match(fn, /\$\('chipGroups'\)\.textContent = ''/);
  assert.match(fn, /\$\('storyText'\)\.value = ''/);
  assert.match(fn, /show\('home'\)/);
  // language preference is not touched by reset
  assert.ok(!/lang\s*=/.test(fn.slice(0, fn.indexOf("$('resetAll').addEventListener"))),
    'reset must not clear language preference');
});

test('guide renders current 11-step guide, no stale copy anywhere', () => {
  for (const lang of ['hi', 'en']) {
    const g = C.websiteGuide(lang);
    assert.strictEqual(g.prep.length, 5, lang + ' prep');
    assert.strictEqual(g.steps.length, 11, lang + ' steps');
    assert.strictEqual(g.after.length, 8, lang + ' after');
  }
  const stale = ['Report and Track', 'Report & Track'];
  for (const s of stale) {
    assert.ok(!appJs.includes(s), 'stale guide text in app.js: ' + s);
    assert.ok(!indexHtml.includes(s), 'stale guide text in index.html: ' + s);
  }
  // guide screen and proforma both render from the single WEBSITE_GUIDE source
  assert.match(appJs, /fill\('guideSteps', g\.steps\)/);
  assert.match(appJs, /p\.portal_steps \|\| g\.steps/);
});

test('static files served no-cache so deploys never mix old JS', () => {
  assert.match(serverPy, /Cache-Control.*no-cache/);
});
