/* Synthetic SAFE demo files for the Kavach local file checker.
   These are structural look-alikes only: no real app, no real malware,
   nothing executable. A judge can try the checker in 30 seconds.
   Run: node demo-files/make-demo-files.js  -> writes demo-files/out/ */
'use strict';
const fs = require('fs');
const path = require('path');

const CRC_TABLE = (() => {
  const t = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

/* Minimal stored (uncompressed) ZIP. entries: [{name, data, encrypted}] */
function buildZip(entries) {
  const locals = [], centrals = [];
  let offset = 0;
  for (const e of entries) {
    const name = Buffer.from(e.name, 'utf8');
    const data = Buffer.isBuffer(e.data) ? e.data : Buffer.from(String(e.data), 'utf8');
    const crc = crc32(data);
    const flags = e.encrypted ? 0x0001 : 0x0000;
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4);
    lh.writeUInt16LE(flags, 6); lh.writeUInt16LE(0, 8);
    lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(data.length, 18);
    lh.writeUInt32LE(data.length, 22); lh.writeUInt16LE(name.length, 26);
    locals.push(lh, name, data);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4);
    ch.writeUInt16LE(20, 6); ch.writeUInt16LE(flags, 8);
    ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(data.length, 20);
    ch.writeUInt32LE(data.length, 24); ch.writeUInt16LE(name.length, 28);
    ch.writeUInt32LE(offset, 42);
    centrals.push(ch, name);
    offset += 30 + name.length + data.length;
  }
  const cd = Buffer.concat(centrals);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(entries.length, 8); eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cd.length, 12); eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, eocd]);
}

function fakeApk() {
  /* Structure only: manifest text naming dangerous permissions + dummy dex.
     Not installable, contains no code. */
  const manifest = [
    'android.permission.READ_SMS', 'android.permission.RECEIVE_SMS',
    'android.permission.BIND_ACCESSIBILITY_SERVICE',
    'android.permission.SYSTEM_ALERT_WINDOW', 'demo only - not a real app'
  ].join('\n');
  return buildZip([
    { name: 'AndroidManifest.xml', data: manifest },
    { name: 'classes.dex', data: 'dex\n035\0 DEMO ONLY - no code here' },
    { name: 'res/drawable/card.png', data: Buffer.from([0x89,0x50,0x4E,0x47,0x0D,0x0A,0x1A,0x0A]) },
    { name: 'META-INF/MANIFEST.MF', data: 'Manifest-Version: 1.0\n' }
  ]);
}
function encryptedZip() {
  /* Flagged encrypted in the directory; content is plain dummy text.
     Demonstrates the honest "locked file = unknown" verdict. */
  return buildZip([
    { name: 'shaadi-card.pdf', data: 'DEMO locked entry - plain dummy text', encrypted: true }
  ]);
}
function pdfWithJsMarker() {
  return Buffer.from(
    '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R/OpenAction 3 0 R>>endobj\n' +
    '3 0 obj<</S/JavaScript/JS(DEMO marker only - no script)>>endobj\n' +
    'trailer<</Root 1 0 R>>\n%%EOF\n', 'utf8');
}
function cleanPdf() {
  return Buffer.from(
    '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n' +
    '2 0 obj<</Type/Pages/Kids[]/Count 0>>endobj\n' +
    'trailer<</Root 1 0 R>>\n%%EOF\n', 'utf8');
}

function makeAll() {
  const apk = fakeApk();
  return {
    'shaadi-card.apk': apk,                 /* app dressed as a card */
    'shaadi-card.pdf.apk': apk,             /* double-extension trick */
    'card-photo.jpg': apk,                  /* name/magic mismatch */
    'band-file.zip': encryptedZip(),        /* password-locked = unknown */
    'bill.pdf': pdfWithJsMarker(),          /* PDF with JS/OpenAction markers */
    'saaf-card.pdf': cleanPdf(),            /* clean PDF */
    'saaf-note.txt': Buffer.from('Namaste. Yeh ek saaf demo note hai.\n', 'utf8')
  };
}

if (require.main === module) {
  const out = path.join(__dirname, 'out');
  fs.mkdirSync(out, { recursive: true });
  for (const [name, data] of Object.entries(makeAll())) {
    fs.writeFileSync(path.join(out, name), data);
    console.log(name, data.length, 'bytes');
  }
  console.log('Synthetic safe demo files written to', out);
}
module.exports = { buildZip, fakeApk, encryptedZip, pdfWithJsMarker, cleanPdf, makeAll, crc32 };
