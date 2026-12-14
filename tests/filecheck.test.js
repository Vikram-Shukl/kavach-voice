'use strict';
const test = require('node:test');
const assert = require('node:assert');
const FC = require('../filecheck.js');
const demo = require('../demo-files/make-demo-files.js');

const ids = r => r.signals.map(s => s.id);
const analyze = (name, buf) =>
  FC.analyzeFile({ name, size: buf.length, bytes: new Uint8Array(buf) });

test('fake wedding-card APK: strong verdict, SMS + accessibility permissions', () => {
  const r = analyze('shaadi-card.apk', demo.fakeApk());
  assert.strictEqual(r.verdict, 'strong');
  assert.strictEqual(r.facts.is_apk, true);
  assert.ok(ids(r).includes('exec_ext'));
  assert.ok(ids(r).includes('perm_READ_SMS'));
  assert.ok(ids(r).includes('perm_BIND_ACCESSIBILITY_SERVICE'));
  assert.ok(r.facts.permissions.includes('RECEIVE_SMS'));
});

test('double extension card.pdf.apk is a high signal', () => {
  const r = analyze('shaadi-card.pdf.apk', demo.fakeApk());
  assert.strictEqual(r.verdict, 'strong');
  assert.ok(ids(r).includes('double_ext'));
});

test('name/magic mismatch: apk bytes named .jpg, hidden app named .pdf', () => {
  const a = analyze('card-photo.jpg', demo.fakeApk());
  assert.ok(ids(a).includes('magic_mismatch'));
  assert.ok(ids(a).includes('hidden_apk'));
  assert.strictEqual(a.verdict, 'strong');
  const b = analyze('shaadi-card.pdf', demo.fakeApk());
  assert.ok(ids(b).includes('magic_mismatch'));
  assert.strictEqual(b.verdict, 'strong');
});

test('encrypted zip: verdict unknown, never safe, password warning present', () => {
  const r = analyze('band-file.zip', demo.encryptedZip());
  assert.strictEqual(r.verdict, 'unknown');
  assert.strictEqual(r.facts.encrypted, true);
  const enc = r.signals.find(s => s.id === 'encrypted');
  assert.ok(enc && /पासवर्ड/.test(enc.hi) && /password/i.test(enc.en));
  assert.match(r.verdict_text.hi, /चेक नहीं हो पाया/);
});

test('encrypted flag wins even with innocent name and clean content', () => {
  const zip = demo.buildZip([{ name: 'photo.jpg', data: 'dummy', encrypted: true }]);
  assert.strictEqual(analyze('photos.zip', zip).verdict, 'unknown');
});

test('PDF with JavaScript/OpenAction markers flagged; clean PDF clean', () => {
  const bad = analyze('bill.pdf', demo.pdfWithJsMarker());
  assert.ok(ids(bad).includes('pdf_JavaScript'));
  assert.ok(ids(bad).includes('pdf_OpenAction'));
  assert.strictEqual(bad.verdict, 'strong');
  const good = analyze('saaf-card.pdf', demo.cleanPdf());
  assert.strictEqual(good.verdict, 'none');
  assert.match(good.verdict_text.hi, /गारंटी नहीं/);
});

test('clean text file: no signs, honest not-a-guarantee wording', () => {
  const r = analyze('saaf-note.txt', Buffer.from('Namaste, kal milte hain.\n'));
  assert.strictEqual(r.verdict, 'none');
  assert.strictEqual(r.signals.length, 0);
});

test('script tricks: hidden powershell, download link, long base64', () => {
  const bat = analyze('card.bat',
    Buffer.from('@echo off\npowershell -windowstyle hidden -enc AAAA\n'));
  assert.strictEqual(bat.verdict, 'strong');
  assert.ok(ids(bat).some(i => i.startsWith('script_')));
  const txt = analyze('note.txt',
    Buffer.from('yeh download karo http://example.invalid/app.apk jaldi\n'));
  assert.ok(ids(txt).some(i => i.startsWith('script_')));
  const b64 = analyze('data.txt', Buffer.from('A'.repeat(400)));
  assert.ok(ids(b64).some(i => i.startsWith('script_')));
});

test('RTL override and invisible chars in name', () => {
  const rtl = analyze('card\u202Efdp.apk', demo.cleanPdf());
  assert.ok(ids(rtl).includes('rtl_name'));
  const zw = analyze('shaadi\u200Bcard.pdf', demo.cleanPdf());
  assert.ok(ids(zw).includes('invisible_name'));
});

test('office macro + external link inside docx zip', () => {
  const docx = demo.buildZip([
    { name: 'word/document.xml', data: '<w:document/>' },
    { name: 'word/vbaProject.bin', data: 'dummy' },
    { name: 'word/_rels/document.xml.rels',
      data: '<Relationship TargetMode="External" Target="http://example.invalid/x"/>' }
  ]);
  const r = analyze('invoice.docx', docx);
  assert.ok(ids(r).includes('office_macro'));
  assert.ok(ids(r).includes('office_external'));
  assert.strictEqual(r.verdict, 'strong');
});

test('zip path traversal and inner executable', () => {
  const zip = demo.buildZip([
    { name: '../evil.txt', data: 'x' },
    { name: 'setup.exe', data: 'MZ dummy' }
  ]);
  const r = analyze('photos.zip', zip);
  assert.ok(ids(r).includes('zip_traversal'));
  assert.ok(ids(r).includes('inner_exec'));
});

test('appended data after PNG and PDF end', () => {
  const png = Buffer.concat([
    Buffer.from([0x89,0x50,0x4E,0x47,0x0D,0x0A,0x1A,0x0A]),
    Buffer.from('....IEND....'), Buffer.alloc(500, 7)]);
  assert.ok(ids(analyze('photo.png', png)).includes('png_appended'));
  const pdf = Buffer.concat([demo.cleanPdf(), Buffer.alloc(3000, 9)]);
  assert.ok(ids(analyze('card.pdf', pdf)).includes('pdf_appended'));
});

test('PE executable named as document: mismatch + strong', () => {
  const pe = Buffer.alloc(512);
  pe.write('MZ', 0); pe.writeUInt32LE(128, 0x3C); pe.write('PE\0\0', 128);
  const r = analyze('report.pdf', pe);
  assert.strictEqual(r.detected, 'pe');
  assert.ok(ids(r).includes('magic_mismatch'));
  assert.strictEqual(r.verdict, 'strong');
});

test('empty file and long name are low signals only', () => {
  const empty = analyze('card.pdf', Buffer.alloc(0));
  assert.ok(ids(empty).includes('empty'));
  assert.notStrictEqual(empty.verdict, 'strong');
  const long = analyze('a'.repeat(90) + '.pdf', demo.cleanPdf());
  assert.ok(ids(long).includes('long_name'));
});

test('sha256 hash matches known value, async', async () => {
  const h = await FC.sha256Hex(new TextEncoder().encode('abc'));
  assert.strictEqual(h,
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});

test('every signal has simple Hindi and English text', () => {
  for (const [name, buf] of Object.entries(demo.makeAll())) {
    const r = analyze(name, buf);
    for (const s of r.signals) {
      assert.ok(s.hi.length > 10 && s.en.length > 10, name + ':' + s.id);
      assert.ok(['high', 'med', 'low'].includes(s.level));
    }
    assert.ok(FC.VERDICTS[r.verdict], name);
  }
});

test('demo fixtures: expected verdict per file', () => {
  const expect = {
    'shaadi-card.apk': 'strong', 'shaadi-card.pdf.apk': 'strong',
    'card-photo.jpg': 'strong', 'band-file.zip': 'unknown',
    'bill.pdf': 'strong', 'saaf-card.pdf': 'none', 'saaf-note.txt': 'none'
  };
  for (const [name, buf] of Object.entries(demo.makeAll()))
    assert.strictEqual(analyze(name, buf).verdict, expect[name], name);
});
