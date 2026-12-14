/* Kavach local file checker (UMD: browser + Node tests).
   Pure static analysis on THIS device only. The file is never executed,
   never uploaded, never sent anywhere. No VirusTotal, no network at all.
   Honest limit: an encrypted/password file cannot be inspected inside —
   verdict is "unknown", never "safe". This is not an antivirus. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.KavachFileCheck = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MAX_BYTES = 25 * 1024 * 1024; /* UI cap: read in slices, never more */

  var VERDICTS = {
    strong:  { hi: 'खतरे के मजबूत संकेत', en: 'Strong signs of danger' },
    some:    { hi: 'कुछ संकेत मिले', en: 'Some warning signs found' },
    none:    { hi: 'कोई संकेत नहीं मिला — यह सुरक्षा की गारंटी नहीं है',
               en: 'No signs found — this is not a guarantee of safety' },
    unknown: { hi: 'बंद फ़ाइल — अंदर चेक नहीं हो पाया',
               en: 'Locked file — the inside could not be checked' }
  };

  var EXEC_EXT = ['apk','exe','scr','bat','cmd','ps1','vbs','js','jse','wsf','wsh',
    'jar','msi','com','pif','hta','lnk','dll','elf','dmg','pkg','deb','sh'];
  var DOC_EXT = ['pdf','doc','docx','xls','xlsx','ppt','pptx','txt','rtf','odt'];
  var IMG_EXT = ['jpg','jpeg','png','gif','webp','bmp'];
  var ZIP_EXT = ['zip','apk','jar','docx','xlsx','pptx','epub','odt','ods','odp'];

  var DANGEROUS_PERMS = [
    ['READ_SMS', 'SMS पढ़ने की इजाज़त', 'permission to read SMS'],
    ['RECEIVE_SMS', 'SMS आने पर पढ़ने की इजाज़त (OTP चुराने में काम आती है)', 'permission to read incoming SMS (used to steal OTPs)'],
    ['SEND_SMS', 'आपके नंबर से SMS भेजने की इजाज़त', 'permission to send SMS from your number'],
    ['BIND_ACCESSIBILITY_SERVICE', 'Accessibility इजाज़त — स्क्रीन देखकर खुद बटन दबा सकता है', 'Accessibility permission — can see the screen and tap buttons itself'],
    ['SYSTEM_ALERT_WINDOW', 'दूसरे ऐप के ऊपर नकली स्क्रीन दिखाने की इजाज़त', 'permission to draw fake screens over other apps'],
    ['REQUEST_INSTALL_PACKAGES', 'और ऐप डालने की इजाज़त', 'permission to install more apps'],
    ['READ_CONTACTS', 'संपर्क सूची पढ़ने की इजाज़त', 'permission to read your contacts'],
    ['RECORD_AUDIO', 'माइक से सुनने की इजाज़त', 'permission to listen through the microphone'],
    ['CALL_PHONE', 'आपके फोन से कॉल करने की इजाज़त', 'permission to make calls from your phone']
  ];

  function extOf(name) {
    var m = /\.([A-Za-z0-9]{1,10})$/.exec(String(name || '').trim());
    return m ? m[1].toLowerCase() : '';
  }
  function extChain(name) {
    var parts = String(name || '').trim().toLowerCase().split('.');
    return parts.length > 1 ? parts.slice(1) : [];
  }
  function startsWith(bytes, sig, off) {
    off = off || 0;
    if (bytes.length < off + sig.length) return false;
    for (var i = 0; i < sig.length; i++) if (bytes[off + i] !== sig[i]) return false;
    return true;
  }
  function ascii(bytes, start, len) {
    var s = '', end = Math.min(bytes.length, start + len);
    for (var i = start; i < end; i++) s += String.fromCharCode(bytes[i]);
    return s;
  }
  /* Latin-1 view for marker search + a null-stripped view so UTF-16LE
     strings (Android binary manifest) are also searchable. */
  function textViews(bytes) {
    var raw = '', stripped = '', n = Math.min(bytes.length, 4 * 1024 * 1024);
    for (var i = 0; i < n; i++) {
      raw += String.fromCharCode(bytes[i]);
      if (bytes[i] !== 0) stripped += String.fromCharCode(bytes[i]);
    }
    return [raw, stripped];
  }
  function entropy(bytes) {
    if (!bytes.length) return 0;
    var counts = new Array(256).fill(0), n = Math.min(bytes.length, 1024 * 1024);
    for (var i = 0; i < n; i++) counts[bytes[i]]++;
    var h = 0;
    for (var j = 0; j < 256; j++) {
      if (!counts[j]) continue;
      var p = counts[j] / n;
      h -= p * Math.log2(p);
    }
    return Math.round(h * 100) / 100;
  }

  function detectMagic(bytes) {
    if (startsWith(bytes, [0x50,0x4B,0x03,0x04]) || startsWith(bytes, [0x50,0x4B,0x05,0x06]) ||
        startsWith(bytes, [0x50,0x4B,0x07,0x08])) return 'zip';
    if (ascii(bytes, 0, 5) === '%PDF-') return 'pdf';
    if (startsWith(bytes, [0x4D,0x5A])) {
      var peOff = bytes.length > 0x40
        ? (bytes[0x3C] | (bytes[0x3D] << 8) | (bytes[0x3E] << 16) | (bytes[0x3F] << 24)) : 0;
      if (peOff > 0 && peOff < bytes.length - 4 && ascii(bytes, peOff, 4) === 'PE\0\0') return 'pe';
      return 'mz';
    }
    if (startsWith(bytes, [0x7F,0x45,0x4C,0x46])) return 'elf';
    if (ascii(bytes, 0, 4) === 'Rar!') return 'rar';
    if (startsWith(bytes, [0x37,0x7A,0xBC,0xAF,0x27,0x1C])) return '7z';
    if (startsWith(bytes, [0x89,0x50,0x4E,0x47])) return 'png';
    if (startsWith(bytes, [0xFF,0xD8,0xFF])) return 'jpeg';
    if (ascii(bytes, 0, 4) === 'GIF8') return 'gif';
    if (ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WEBP') return 'webp';
    if (ascii(bytes, 4, 4) === 'ftyp') return 'mp4';
    if (startsWith(bytes, [0xD0,0xCF,0x11,0xE0])) return 'ole';
    if (startsWith(bytes, [0x1F,0x8B])) return 'gzip';
    return 'unknown';
  }
  var MAGIC_FAMILY = { zip:'zip', pdf:'pdf', pe:'exe', mz:'exe', elf:'exe',
    rar:'archive', '7z':'archive', png:'image', jpeg:'image', gif:'image',
    webp:'image', mp4:'video', ole:'office-old', gzip:'archive', unknown:'unknown' };
  function expectedFamily(ext) {
    if (ZIP_EXT.indexOf(ext) !== -1) return 'zip';
    if (ext === 'pdf') return 'pdf';
    if (['exe','scr','dll','com','msi'].indexOf(ext) !== -1) return 'exe';
    if (IMG_EXT.indexOf(ext) !== -1) return 'image';
    if (['rar','7z','gz'].indexOf(ext) !== -1) return 'archive';
    if (['doc','xls','ppt'].indexOf(ext) !== -1) return 'office-old';
    if (['mp4','mov','mkv'].indexOf(ext) !== -1) return 'video';
    return null;
  }

  /* ZIP central directory: names, flags (bit 0 = encrypted), sizes.
     Reads structure only; entry data is never decompressed or run. */
  function parseZip(bytes) {
    var out = { entries: [], encrypted: false, totalUncompressed: 0, ok: false };
    var scan = Math.min(bytes.length, 65557), eocd = -1;
    for (var i = bytes.length - 22; i >= Math.max(0, bytes.length - scan); i--) {
      if (bytes[i] === 0x50 && bytes[i+1] === 0x4B && bytes[i+2] === 0x05 && bytes[i+3] === 0x06) { eocd = i; break; }
    }
    if (eocd < 0) return out;
    function u16(o) { return bytes[o] | (bytes[o+1] << 8); }
    function u32(o) { return (bytes[o] | (bytes[o+1] << 8) | (bytes[o+2] << 16) | (bytes[o+3] << 24)) >>> 0; }
    var count = u16(eocd + 10), cdOff = u32(eocd + 16), p = cdOff;
    for (var e = 0; e < count && p + 46 <= bytes.length; e++) {
      if (!(bytes[p] === 0x50 && bytes[p+1] === 0x4B && bytes[p+2] === 0x01 && bytes[p+3] === 0x02)) break;
      var flags = u16(p + 8), comp = u32(p + 20), uncomp = u32(p + 24);
      var nameLen = u16(p + 28), extraLen = u16(p + 30), commentLen = u16(p + 32);
      var name = '';
      try { name = new TextDecoder('utf-8').decode(bytes.subarray(p + 46, p + 46 + nameLen)); }
      catch (err) { name = ascii(bytes, p + 46, nameLen); }
      if (flags & 1) out.encrypted = true;
      out.totalUncompressed += uncomp;
      out.entries.push({ name: name, encrypted: !!(flags & 1),
        compressed: comp, uncompressed: uncomp });
      p += 46 + nameLen + extraLen + commentLen;
    }
    out.ok = out.entries.length > 0;
    return out;
  }

  function analyzeFile(input) {
    var name = String((input && input.name) || '');
    var bytes = (input && input.bytes) || new Uint8Array(0);
    if (!(bytes instanceof Uint8Array)) bytes = new Uint8Array(bytes);
    var size = (input && input.size != null) ? input.size : bytes.length;
    var ext = extOf(name), chain = extChain(name);
    var signals = [];
    function sig(id, level, hi, en) { signals.push({ id: id, level: level, hi: hi, en: en }); }

    /* ---- naam ke tricks ---- */
    if (/[\u202A-\u202E\u2066-\u2069]/.test(name))
      sig('rtl_name', 'high',
        'फ़ाइल के नाम में छिपा हुआ उल्टा-अक्षर कोड है — नाम कुछ और दिखता है, फ़ाइल कुछ और है। यह धोखे की पहचान है।',
        'The name hides a direction-flip code — it looks like one file type but is another. A known deception trick.');
    if (/[\u200B-\u200D\uFEFF]/.test(name))
      sig('invisible_name', 'med',
        'नाम में अदृश्य अक्षर छिपे हैं — नाम को असली जैसा दिखाने की कोशिश हो सकती है।',
        'Invisible characters are hidden in the name — it may be dressed up to look genuine.');
    if (chain.length >= 2) {
      var prev = chain[chain.length - 2];
      if ((DOC_EXT.indexOf(prev) !== -1 || IMG_EXT.indexOf(prev) !== -1) &&
          (EXEC_EXT.indexOf(ext) !== -1 || ZIP_EXT.indexOf(ext) !== -1))
        sig('double_ext', 'high',
          'नाम में दो पहचान हैं: .' + prev + ' के बाद .' + ext + ' — कार्ड/फोटो जैसा दिखाकर ऐप या प्रोग्राम छिपाया गया है।',
          'The name has two identities: .' + prev + ' then .' + ext + ' — an app or program dressed as a card/photo.');
      else if (chain.length >= 3)
        sig('many_dots', 'low',
          'नाम में कई बिंदु हैं — असली पहचान आख़िरी वाला .' + ext + ' है।',
          'The name has many dots — the real identity is the last part, .' + ext + '.');
    }
    if (/\s+\.[A-Za-z0-9]+$/.test(name) || /\s{2,}/.test(name))
      sig('space_trick', 'med',
        'नाम में खाली जगह से असली पहचान .' + ext + ' दूर छिपाई गई लगती है।',
        'Spaces in the name push the real identity .' + ext + ' out of sight.');
    if (name.length > 80)
      sig('long_name', 'low',
        'नाम बहुत लंबा है — असली पहचान .' + ext + ' आख़िर में छिप सकती है।',
        'The name is very long — the real identity .' + ext + ' can hide at the end.');
    var isExecExt = EXEC_EXT.indexOf(ext) !== -1;
    if (isExecExt)
      sig('exec_ext', ext === 'apk' || ext === 'exe' || ext === 'scr' ? 'high' : 'med',
        'यह .' + ext + ' फ़ाइल है — यानी चलने वाला ऐप/प्रोग्राम, कार्ड या फोटो नहीं। अनजान भेजने वाले का ऐप कभी न डालें।',
        'This is a .' + ext + ' file — a runnable app/program, not a card or photo. Never install an app from an unknown sender.');

    /* ---- andar asal mein kya hai (magic bytes) ---- */
    var magic = detectMagic(bytes), family = MAGIC_FAMILY[magic];
    var expected = expectedFamily(ext);
    var mismatch = !!(expected && family !== 'unknown' && expected !== family);
    if (mismatch)
      sig('magic_mismatch', 'high',
        'नाम .' + ext + ' कहता है, लेकिन अंदर की असली पहचान अलग है (' + magic.toUpperCase() + ')। नाम झूठ बोल रहा है — ऐसी फ़ाइल न खोलें।',
        'The name says .' + ext + ' but the inside is really ' + magic.toUpperCase() + '. The name is lying — do not open it.');
    if (size === 0)
      sig('empty', 'low', 'फ़ाइल खाली है (0 बाइट) — इसमें कुछ नहीं है।',
        'The file is empty (0 bytes) — there is nothing inside.');

    var views = textViews(bytes), raw = views[0], stripped = views[1];
    function contains(s) { return raw.indexOf(s) !== -1 || stripped.indexOf(s) !== -1; }

    /* ---- ZIP / APK / Office ---- */
    var zip = null, isApk = false, permissions = [], encrypted = false;
    if (magic === 'zip') {
      zip = parseZip(bytes);
      encrypted = zip.encrypted;
      var names = zip.entries.map(function (e) { return e.name; });
      var hasManifest = names.indexOf('AndroidManifest.xml') !== -1;
      var hasDex = names.some(function (n) { return /^classes\d*\.dex$/.test(n); });
      isApk = hasManifest && hasDex;
      if (isApk && ext !== 'apk')
        sig('hidden_apk', 'high',
          'नाम कुछ और है, लेकिन अंदर पूरा Android ऐप है (AndroidManifest + classes.dex)। यह कार्ड/दस्तावेज़ बिल्कुल नहीं है।',
          'The name says one thing, but inside is a full Android app (AndroidManifest + classes.dex). Not a card or document at all.');
      else if (isApk)
        sig('is_apk', 'med',
          'अंदर Android ऐप की पूरी बनावट है — यह शादी का कार्ड या फोटो नहीं, डालने वाला ऐप है।',
          'Inside is a complete Android app structure — an installable app, not a wedding card or photo.');
      if (isApk) {
        DANGEROUS_PERMS.forEach(function (perm) {
          if (contains(perm[0])) {
            permissions.push(perm[0]);
            sig('perm_' + perm[0], 'high',
              'ऐप ' + perm[1] + ' माँगता है। शादी के कार्ड को इसकी कोई ज़रूरत नहीं होती।',
              'The app asks for ' + perm[2] + '. A wedding card never needs this.');
          }
        });
        var nativeLibs = names.filter(function (n) { return /^lib\/.+\.so$/.test(n); });
        if (nativeLibs.length)
          sig('native_libs', 'low',
            'ऐप में ' + nativeLibs.length + ' अंदरूनी कोड लाइब्रेरी (.so) हैं — आम कार्ड ऐप में नहीं होतीं।',
            'The app carries ' + nativeLibs.length + ' native code libraries (.so) — unusual for a card app.');
      }
      if (names.some(function (n) { return /(^|\/)\.\.\//.test(n) || /^\//.test(n) || /^[A-Za-z]:/.test(n); }))
        sig('zip_traversal', 'high',
          'बंद फ़ाइल के अंदर ऐसे रास्ते हैं जो बाहर निकलकर दूसरी जगह लिख सकते हैं — यह हमले की पहचान है।',
          'Entries inside point outside the folder — a known attack pattern.');
      var innerExec = names.filter(function (n) {
        return /\.(exe|scr|bat|ps1|vbs|msi|apk)$/i.test(n) && !isApk;
      });
      if (innerExec.length)
        sig('inner_exec', 'med',
          'बंद फ़ाइल के अंदर चलने वाली फ़ाइल छिपी है: ' + innerExec[0] + '।',
          'A runnable file is hidden inside: ' + innerExec[0] + '.');
      if (names.some(function (n) { return /vbaProject\.bin$/i.test(n); }))
        sig('office_macro', 'high',
          'दस्तावेज़ में मैक्रो (अपने आप चलने वाला कोड) है। मैक्रो चालू करने को कहे तो बिल्कुल न करें।',
          'The document contains macros (code that runs itself). Never enable macros if asked.');
      if (names.some(function (n) { return /\.rels$/i.test(n); }) &&
          (contains('TargetMode="External"') || contains("TargetMode='External'")))
        sig('office_external', 'med',
          'दस्तावेज़ बाहर की वेबसाइट से कुछ लाने की कोशिश करता है — खोले बिना ही शक की वजह है।',
          'The document tries to fetch something from an outside website — reason for suspicion before opening.');
      if (zip.totalUncompressed > 50 * 1024 * 1024 && size > 0 &&
          zip.totalUncompressed / size > 100)
        sig('zip_bomb', 'med',
          'खुलने पर यह फ़ाइल अपने आकार से 100 गुना से ज़्यादा फैलती है — डिवाइस अटक सकता है। न खोलें।',
          'Opened, this file expands to over 100x its size — it can jam the device. Do not open.');
      if (encrypted)
        sig('encrypted', 'high',
          'फ़ाइल पासवर्ड से बंद है, इसलिए अंदर क्या है यह चेक ही नहीं हो पाया। बंद फ़ाइल को सुरक्षित कभी न समझें — ऑनलाइन स्कैनर भी बंद फ़ाइल के अंदर नहीं देख पाते। पासवर्ड भेजने वाला मैसेज ही खतरे का संकेत है।',
          'The file is password-locked, so the inside could not be checked at all. Never treat a locked file as safe — online scanners cannot see inside locked files either. A message sending the password is itself a warning sign.');
    }

    /* ---- PDF ---- */
    if (magic === 'pdf') {
      var pdfMarks = [
        ['/JavaScript', 'high', 'PDF में JavaScript कोड है — साधारण कार्ड/बिल PDF में नहीं होता।',
          'The PDF contains JavaScript code — ordinary card/bill PDFs do not.'],
        ['/OpenAction', 'med', 'PDF खुलते ही अपने आप कुछ करने को तैयार है।',
          'The PDF is set to do something automatically when opened.'],
        ['/Launch', 'high', 'PDF किसी प्रोग्राम को चलाने की कोशिश करता है।',
          'The PDF tries to launch a program.'],
        ['/EmbeddedFile', 'med', 'PDF के अंदर दूसरी फ़ाइल छिपी है।',
          'Another file is embedded inside the PDF.'],
        ['/SubmitForm', 'med', 'PDF आपकी जानकारी कहीं भेजने को तैयार है।',
          'The PDF is ready to send your information somewhere.']
      ];
      pdfMarks.forEach(function (m) {
        if (contains(m[0])) sig('pdf_' + m[0].slice(1), m[1], m[2], m[3]);
      });
      var eof = raw.lastIndexOf('%%EOF');
      if (eof !== -1 && bytes.length - (eof + 5) > 1024)
        sig('pdf_appended', 'med',
          'PDF के अंत के बाद भी ' + Math.round((bytes.length - eof - 5) / 1024) + ' KB छिपा डेटा है।',
          'There is ' + Math.round((bytes.length - eof - 5) / 1024) + ' KB of hidden data after the PDF end.');
    }

    /* ---- purana Office (OLE) macro ---- */
    if (magic === 'ole' && (contains('VBA') || contains('_VBA_PROJECT')))
      sig('ole_macro', 'high',
        'पुराने Office दस्तावेज़ में मैक्रो कोड है। मैक्रो चालू न करें।',
        'This old Office document contains macro code. Do not enable macros.');

    /* ---- script / text ---- */
    var scriptExt = ['bat','cmd','ps1','vbs','js','jse','wsf','wsh','hta','sh','html','htm'].indexOf(ext) !== -1;
    var textLike = scriptExt || ['txt','log','csv'].indexOf(ext) !== -1 || magic === 'unknown';
    if (textLike && size > 0 && size < 5 * 1024 * 1024) {
      var low = raw.toLowerCase();
      var scriptMarks = [
        [/powershell(\.exe)?\s+.*(-enc|-encodedcommand|-windowstyle\s+hidden|-w\s+hidden)/, 'high',
          'छिपकर PowerShell चलाने का आदेश है — यह आम फ़ाइल में नहीं होता।',
          'It runs PowerShell hidden/encoded — never present in an ordinary file.'],
        [/\b(invoke-expression|iex)\s*\(/, 'high',
          'इंटरनेट से आया कोड सीधे चलाने का आदेश है।',
          'It runs code fetched from the internet directly.'],
        [/(certutil\s+.*-urlcache|bitsadmin\s+\/transfer|mshta\s+https?:)/, 'high',
          'चुपके से फ़ाइल डाउनलोड करने का पुराना हमलावर तरीका है।',
          'A classic attacker trick to download files quietly.'],
        [/\b(curl|wget)\b[^\n]*\|\s*(sh|bash)/, 'high',
          'इंटरनेट से कोड लाकर सीधे चलाने का आदेश है।',
          'It downloads code from the internet and runs it immediately.'],
        [/(eval\s*\(|document\.write\s*\(|atob\s*\()/, 'med',
          'कोड छिपाकर चलाने के निशान हैं (eval/document.write)।',
          'Signs of hidden code being run (eval/document.write).'],
        [/(createobject|shell\.application|wscript\.shell)/, 'med',
          'Windows के अंदरूनी आदेश चलाने के निशान हैं।',
          'Signs of running internal Windows commands.'],
        [/https?:\/\/[^\s"'<>]+\.(exe|apk|scr|bat|ps1|msi)\b/, 'med',
          'अंदर किसी ऐप/प्रोग्राम को डाउनलोड करने का लिंक है। लिंक न खोलें।',
          'It contains a link to download an app/program. Do not open the link.'],
        [/[A-Za-z0-9+/=]{300,}/, 'med',
          'बहुत लंबा छिपा हुआ कोड (base64) है — असली काम छिपाया गया है।',
          'A very long block of hidden code (base64) — the real work is concealed.'],
        [/(currentversion\\run|reg\s+add\s+.*\\run)/, 'med',
          'कंप्यूटर शुरू होते ही खुद चलने की तैयारी के निशान हैं।',
          'Signs of setting itself to run at every computer start.']
      ];
      scriptMarks.forEach(function (m, idx) {
        if (m[0].test(low)) sig('script_' + idx, m[1], m[2], m[3]);
      });
    }

    /* ---- image ke peeche chhupa data ---- */
    if (magic === 'png') {
      var iend = raw.indexOf('IEND');
      if (iend !== -1 && bytes.length - (iend + 8) > 64)
        sig('png_appended', 'med',
          'फोटो के अंत के बाद भी छिपा डेटा जुड़ा है — फोटो के भेस में कुछ और हो सकता है।',
          'Hidden data is attached after the photo ends — something else may wear a photo\u2019s face.');
    }
    if (magic === 'jpeg') {
      var eoi = raw.lastIndexOf('\xFF\xD9');
      if (eoi !== -1 && bytes.length - (eoi + 2) > 1024)
        sig('jpg_appended', 'med',
          'फोटो के अंत के बाद भी छिपा डेटा जुड़ा है।',
          'Hidden data is attached after the photo ends.');
    }

    /* ---- entropy: packed/unknown binary ---- */
    var ent = entropy(bytes);
    if (ent > 7.5 && size > 0 && size < 200 * 1024 &&
        (magic === 'pe' || magic === 'elf' || magic === 'mz' || magic === 'unknown') && !encrypted)
      sig('high_entropy', 'med',
        'फ़ाइल का अंदरूनी हिस्सा बहुत ज़्यादा उलझा/पैक किया हुआ है (entropy ' + ent + ') — असली काम छिपाया गया लगता है।',
        'The inside is heavily scrambled/packed (entropy ' + ent + ') — the real work looks concealed.');

    var score = 0, hasHigh = false;
    signals.forEach(function (s) {
      score += s.level === 'high' ? 3 : s.level === 'med' ? 2 : 1;
      if (s.level === 'high' && s.id !== 'encrypted') hasHigh = true;
    });
    var verdict;
    if (encrypted) verdict = 'unknown';
    else if (hasHigh || score >= 5) verdict = 'strong';
    else if (score >= 2) verdict = 'some';
    else verdict = 'none';

    return {
      name: name, size: size, ext: ext, detected: magic, family: family,
      verdict: verdict, verdict_text: VERDICTS[verdict], score: score,
      signals: signals,
      facts: {
        is_apk: isApk, is_executable: isExecExt || family === 'exe' || isApk,
        encrypted: encrypted, permissions: permissions,
        zip_entries: zip ? zip.entries.length : 0,
        entropy: ent, mismatch: mismatch
      }
    };
  }

  /* SHA-256 for the complaint record. Browser: WebCrypto. Node: crypto. */
  function sha256Hex(bytes) {
    if (!(bytes instanceof Uint8Array)) bytes = new Uint8Array(bytes);
    if (typeof module === 'object' && module.exports) {
      try {
        return Promise.resolve(require('crypto').createHash('sha256')
          .update(Buffer.from(bytes)).digest('hex'));
      } catch (e) { /* fall through */ }
    }
    var subtle = (typeof crypto !== 'undefined' && crypto.subtle) ||
      (typeof self !== 'undefined' && self.crypto && self.crypto.subtle);
    if (!subtle) return Promise.resolve('');
    return subtle.digest('SHA-256', bytes).then(function (buf) {
      return Array.from(new Uint8Array(buf)).map(function (b) {
        return b.toString(16).padStart(2, '0');
      }).join('');
    }).catch(function () { return ''; });
  }

  return { analyzeFile: analyzeFile, sha256Hex: sha256Hex,
    VERDICTS: VERDICTS, MAX_BYTES: MAX_BYTES, _parseZip: parseZip,
    _detectMagic: detectMagic, _entropy: entropy };
});
