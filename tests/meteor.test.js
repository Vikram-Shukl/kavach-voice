/* Meteor shower feature (14 Dec): button, theme cycle + persistence,
   reduced-motion path, and the red strip removed completely. */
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
  assert.ok(app.includes('createRadialGradient'), 'glow/flash gradients');
  assert.ok(app.includes('spawnCrack'), 'cracks propagate from impacts');
  assert.ok(app.includes('sc.rings'), 'shockwave rings');
  assert.ok(app.includes('sc.smoke'), 'smoke puffs');
  assert.ok(app.includes('sc.debris'), 'tumbling debris');
  assert.ok(app.includes('devicePixelRatio'), 'DPR-aware canvas');
  assert.ok(app.includes("globalCompositeOperation = 'lighter'"), 'additive hot layer');
  assert.ok(app.includes('window.gsap.timeline'), 'GSAP timeline choreography');
  assert.ok(app.includes('stagger: 0.07'), 'staggered rebuild');
  assert.ok(app.includes("ease: 'back.out(1.35)'"), 'overshoot settle');
  assert.ok(app.includes("ease: 'power2.in'"), 'gravity drop');
  assert.ok(app.includes('sc.shake'), 'impact-proportional shake');
  assert.ok(html.includes('vendor/gsap.min.js'), 'GSAP vendored locally');
  assert.ok(app.includes('if (reducedMotion() || !window.gsap)'),
    'instant swap if GSAP missing');
  assert.ok(meteorCss.includes('#meteorCanvas'), 'canvas overlay');
  assert.ok(!css.includes('.cracks polyline'), 'no static crack overlay');
});

test('prefers-reduced-motion: instant swap, no shake', () => {
  assert.ok(app.includes('prefers-reduced-motion: reduce'), 'JS checks');
  assert.ok(app.includes('if (reducedMotion() || !window.gsap) { applyTheme(next, true); return; }'),
    'instant path');
  assert.ok(meteorCss.includes('@media (prefers-reduced-motion:reduce)'));
});

test('red strip removed completely; 1930 only in money flow + guide', () => {
  assert.ok(!html.includes('emergency-bar'), 'no strip element');
  assert.ok(!html.includes('class="ticket"'), 'no ticket element');
  assert.ok(!css.includes('.emergency-bar'), 'no strip CSS');
  assert.ok(!css.includes('.ticket{'), 'no ticket CSS');
  assert.ok(!app.includes('ticketLabel'), 'no ticket i18n keys');
  assert.ok(!i18n.includes('ticketLabel'), 'no ticket shell keys');
  assert.ok(html.includes('id="screen-emergency"'), 'money-loss screen stays');
  assert.ok(html.includes('href="tel:1930"'), '1930 dials inside the flow');
  assert.ok(css.includes('.main-col{padding-bottom:18px}'), 'small bottom padding, no reserve');
});
