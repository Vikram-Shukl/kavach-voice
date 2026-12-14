/* Kole Jain dark redesign (14 Dec 2026, vikram sent kolejain.com/resources):
   near-black panels, hairline borders, dense type, list rows + status pills. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const kole = css.slice(css.indexOf('KOLE JAIN DARK'), css.indexOf('1930 strip IN FLOW'));

test('Kole dark tokens: near-black canvas/panels, hairlines, muted grays', () => {
  for (const t of ['--canvas:#1A1A1A', '--panel:#0A0A0A', '--panel-2:#111111',
    '--hair:rgba(255,255,255,.08)', '--tx-2:#A3A3A3', '--accent-green:#22C55E']) {
    assert.ok(kole.includes(t), 'token: ' + t);
  }
  assert.ok(!/linear-gradient|radial-gradient/.test(kole), 'no gradients in Kole layer');
});

test('sidebar workspace header, badges, active row', () => {
  assert.ok(html.includes('brand-mark') && html.includes('brand-dot') && html.includes('brand-chev'));
  assert.ok(html.includes('nav-badge'));
  assert.ok(kole.includes('.side-item.is-active{background:#262626'));
});

test('suggestions are hairline list rows with status pills, composer dark panel', () => {
  assert.equal((html.match(/sug-pill/g) || []).length, 4);
  assert.ok(kole.includes('.suggest-grid{display:block'));
  assert.ok(kole.includes('border-bottom:1px solid var(--hair)'));
  assert.ok(kole.includes('.composer-pill{background:var(--panel-2)'));
});

test('1930 strip is slim dark-red alert row, call screen dark', () => {
  assert.ok(kole.includes('.ticket{width:100%'));
  assert.ok(kole.includes('background:#3B1518'));
  assert.ok(kole.includes('.orb-core{background:#14532D'));
  assert.ok(kole.includes('.wave span{background:var(--accent-green)}'));
});

test('755px: strip space reserved, short-height rhythm, sidebar fits', () => {
  assert.ok(css.includes('.main-col{padding-bottom:92px}'), 'strip reserve');
  assert.ok(css.includes('@media (max-height:700px) and (min-width:901px)'), 'short tier');
  const fix = css.slice(css.indexOf('layout fix 3'));
  assert.ok(fix.includes('.side-item{min-height:36px}'), 'sidebar rows tightened');
  assert.ok(fix.includes('.dock-honest{line-height:1.45}'), 'small print leading');
});
