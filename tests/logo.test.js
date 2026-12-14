const assert = require('assert');
const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const deck = fs.readFileSync('deck.html', 'utf8');
const server = fs.readFileSync('server.py', 'utf8');
for (const f of ['assets/logo-original.png','assets/logo.png','assets/logo-tile-192.png',
  'assets/logo-tile-512.png','assets/favicon.ico','assets/favicon-16.png',
  'assets/favicon-32.png','assets/favicon-48.png','assets/apple-touch-icon.png']) {
  assert.ok(fs.existsSync(f) && fs.statSync(f).size > 100, f);
  if (!f.endsWith('logo-original.png')) assert.ok(server.includes('/' + f), 'served ' + f);
}
assert.ok(html.includes('class="brand-logo" src="assets/logo.png"'));
assert.ok(html.includes('class="call-logo" src="assets/logo-tile-192.png"'));
assert.ok(html.includes('rel="apple-touch-icon"'));
assert.ok(!html.includes('data:image/svg+xml'), 'shield favicon gone');
assert.ok(deck.includes('class="cover-logo" src="assets/logo-tile-512.png"'));
console.log('logo.test.js ok');
