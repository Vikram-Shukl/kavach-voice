/* Meteor shower feature (14 Dec): button, theme cycle + persistence,
   reduced-motion path, and the 1930 strip in normal flow. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const i18n = fs.readFileSync(path.join(root, 'i18n.js'), 'utf8');
const meteorCss = css.slice(css.indexOf('METEOR SHOWER'));

test('meteor button with verbatim Lucide sparkles + i18n label', () => {
  assert.ok(html.includes('id="meteorBtn"'));
  assert.ok(html.includes('lucide-sparkles'));
  assert.ok(html.includes('M11.017 2.814a1 1 0 0 1 1.966 0'), 'verbatim sparkles path');
  assert.ok(html.includes('data-i18n="meteorBtn">Meteor shower<'));
  assert.ok(app.includes("meteorBtn: 'Meteor shower'"), 'en/hi dict');
  assert.ok(i18n.includes("meteorBtn: 'Meteor shower'"), 'hinglish shell');
  assert.ok(html.includes('id="meteorCanvas"') && html.includes('id="themeToast"'));
});

test('themes cycle Kole -> Geist -> Raycast -> Linear, persist in localStorage', () => {
  for (const id of ['kole', 'geist', 'raycast', 'linear']) {
    assert.ok(app.includes("id: '" + id + "'"), 'theme ' + id);
  }
  for (const name of ['Kole dark', 'Geist light', 'Raycast', 'Linear']) {
    assert.ok(app.includes(name), 'toast name ' + name);
  }
  assert.ok(app.includes("(current + 1) % THEMES.length"), 'cycles');
  assert.ok(app.includes("localStorage.setItem('kavach-theme'"), 'persists');
  assert.ok(app.includes("localStorage.getItem('kavach-theme')"), 'restores');
  assert.ok(app.includes("setAttribute('data-theme'"), 'applies');
});

test('each theme follows its real site language', () => {
  assert.ok(css.includes('html[data-theme="geist"]'), 'geist block');
  assert.ok(css.includes('--hair:#EAEAEA'), 'geist hairline');
  assert.ok(css.includes('clip-path:polygon(50% 0,100% 100%,0 100%)'), 'geist triangle mark');
  assert.ok(css.includes('html[data-theme="raycast"]'), 'raycast block');
  assert.ok(css.includes('--canvas:#07080A'), 'raycast charcoal');
  assert.ok(css.includes('#FF6363'), 'raycast warm accent');
  assert.ok(css.includes('border-bottom-width:2px'), 'raycast kbd pills');
  assert.ok(css.includes('html[data-theme="linear"]'), 'linear block');
  assert.ok(css.includes('--canvas:#08090A'), 'linear bg');
  assert.ok(css.includes('#5E6AD2'), 'linear indigo');
});

test('shower sequence: canvas meteors, shake, crack/break, assemble', () => {
  assert.ok(app.includes("getContext('2d')"), 'canvas');
  assert.ok(app.includes('createLinearGradient'), 'meteor trails');
  assert.ok(app.includes('window.gsap.timeline'), 'GSAP timeline choreography');
  assert.ok(app.includes('stagger: 0.08'), 'staggered rebuild');
  assert.ok(app.includes("classList.add('meteor-break')"), 'cracks show');
  assert.ok(html.includes('vendor/gsap.min.js'), 'GSAP vendored locally');
  assert.ok(app.includes('if (reducedMotion() || !window.gsap)'),
    'instant swap if GSAP missing');
  assert.ok(meteorCss.includes('@keyframes meteorShake'));
  assert.ok(meteorCss.includes('body.meteor-break .sidebar'));
  assert.ok(meteorCss.includes('body.meteor-break .main-col'));
  assert.ok(meteorCss.includes('.cracks polyline'), 'crack lines');
  assert.ok(meteorCss.includes('@keyframes meteorAssemble'));
});

test('prefers-reduced-motion: instant swap, no shake', () => {
  assert.ok(app.includes('prefers-reduced-motion: reduce'), 'JS checks');
  assert.ok(app.includes('if (reducedMotion() || !window.gsap) { applyTheme(next, true); return; }'),
    'instant path');
  assert.ok(meteorCss.includes('@media (prefers-reduced-motion:reduce)'));
});

test('1930 strip in normal flow inside main column, cannot clip small print', () => {
  const mainCol = html.indexOf('class="main-col"');
  const strip = html.indexOf('class="emergency-bar"');
  const shellEnd = html.indexOf('</div><!-- /main-col -->');
  assert.ok(mainCol > -1 && strip > mainCol && strip < shellEnd,
    'strip is inside .main-col');
  const flow = css.slice(css.indexOf('1930 strip IN FLOW'));
  assert.ok(flow.includes('.emergency-bar{position:static'), 'not fixed');
  assert.ok(flow.includes('margin:auto auto 14px'), 'bottom-anchored in flow');
  assert.ok(flow.includes('.main-col{padding-bottom:0}'), 'no reserve padding');
  assert.ok(html.includes('href="tel:1930"'), 'still dials 1930');
});
