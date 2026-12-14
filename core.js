/* Kavach Voice V4 — deterministic triage engine (UMD: browser + Node tests).
   No network, no model, no secrets. User correction always outranks extraction. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.KavachCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var FILE_ACTIONS = ['received', 'opened', 'installed', 'unknown'];
  var YES_NO = ['yes', 'no', 'unknown'];

  function norm(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[₹,]/g, function (m) { return m === '₹' ? ' ₹ ' : ''; })
      .replace(/\s+/g, ' ').trim();
  }
  function has(t, list) { return list.some(function (p) { return t.indexOf(p) !== -1; }); }

  /* ---------- amounts: digits + Hindi/Hinglish number words ---------- */
  var NUM = { 'एक':1,'दो':2,'तीन':3,'चार':4,'पाँच':5,'पांच':5,'छह':6,'सात':7,'आठ':8,'नौ':9,'दस':10,
    'बीस':20,'तीस':30,'चालीस':40,'पचास':50,'साठ':60,'सत्तर':70,'अस्सी':80,'नब्बे':90,
    'ek':1,'do':2,'teen':3,'char':4,'paanch':5,'panch':5,'chhah':6,'saat':7,'aath':8,'nau':9,'das':10,
    'bees':20,'pachaas':50,'pachas':50 };
  var MULT = { 'सौ':100,'हज़ार':1000,'हजार':1000,'लाख':100000,'sau':100,'hazaar':1000,'hazar':1000,'lakh':100000,'thousand':1000,'hundred':100 };

  function extractAmounts(t) {
    var out = [];
    var re = /(?:₹|rs\.?|rupees?|रुपये|रुपया)?\s*(\d{2,7})(?:\s*(?:₹|rs\.?|rupees?|रुपये|रुपया))?/g, m;
    while ((m = re.exec(t)) !== null) {
      var ctx = t.slice(Math.max(0, m.index - 22), m.index + m[0].length + 22);
      if (/₹|rs|rupee|रुपय|माँग|मांग|कट|भेज|debit|kat|bhej|manga|paid|sent|lost|गए|गये/.test(ctx)) {
        out.push({ value: parseInt(m[1], 10), index: m.index });
      }
    }
    var words = t.split(/[^a-z\u0900-\u097F]+/).filter(Boolean);
    for (var i = 0; i < words.length; i++) {
      if (NUM[words[i]] != null && MULT[words[i + 1]] != null) {
        out.push({ value: NUM[words[i]] * MULT[words[i + 1]], index: t.indexOf(words[i]) });
        i++;
      } else if (MULT[words[i]] != null && words[i] !== 'सौ' && words[i] !== 'sau') {
        /* bare "हज़ार" alone is too ambiguous; skip */
      }
    }
    /* dedupe same value+near index */
    return out.filter(function (a, i) {
      return !out.some(function (b, j) { return j < i && b.value === a.value && Math.abs(b.index - a.index) < 30; });
    }).sort(function (a, b) { return a.index - b.index; });
  }

  /* ---------- signal patterns (Hindi / Hinglish / English) ---------- */
  var P = {
    coercion: ['digital arrest','डिजिटल अरेस्ट','गिरफ़्तार','गिरफ्तार','arrest kar','arrest ho','जेल भेज','jail bhej',
      'कॉल काटी तो','कॉल काटा तो','call kaati to','call mat kaato','कॉल मत काटो','फोन मत काटो','disconnect mat',
      'स्क्रीन शेयर','screen share','screenshare','धमकी दे','धमका','dhamki','वरना केस','case kar denge','केस कर देंगे',
      'पुलिस केस','police case','cbi officer','सीबीआई','video call par raho','वीडियो कॉल पर रहो','do not disconnect',
      'अभी पैसे भेजो वरना','abhi paise bhejo warna','pay now or','warrant'],
    requested: ['माँगे','मांगे','माँगा','मांगा','माँग रहे','मांग रहे','mange','manga','maange','demanded','demand kar',
      'asked for money','पैसे माँग','पैसे मांग','paise mang','रकम माँग'],
    notSent: ['भेजे नहीं','नहीं भेजे','नहीं भेजा','भेजा नहीं','bheje nahi','nahi bheje','did not send','didn\'t send',
      'not sent','पैसे नहीं गए','पैसे नहीं गये','paise nahi gaye','कोई कटौती नहीं','कटौती नहीं है','no debit','नहीं कटा','नहीं कटे'],
    debit: ['कट गए','कट गये','कटे हैं','कटे दिख','कटौती दिख','कटौती हुई','कटौती है','kat gaye','kat gaya','debit ho',
      'debited','बैंक में ₹','bank mein ₹','bank me ₹','पैसे कट','paise kat','amount deducted','deducted'],
    sentMoney: ['भेज दिए','भेज दिया','भेजे हैं','bhej diye','bhej diya','transfer kar diye','transfer kiya',
      'paid kar diya','पैसे भेज','paise bhej diye','sent the money','i paid','i sent','जमा कर दिए'],
    pending: ['pending','पेंडिंग','अटका है','atka hai','processing mein'],
    installed: ['इंस्टॉल किया','इंस्टॉल कर','install kiya','installed','ऐप डाल लिया','ऐप डाला','app dal liya','app daal liya',
      'डाउनलोड करके खोला','download karke khola','apk','ऐप चला','app chala','permission de di','परमिशन दे दी'],
    notInstalled: ['ऐप नहीं डाला','नहीं डाला','nahi dala','nahi daala','did not install','didn\'t install','not installed','install nahi'],
    opened: ['खोला था','खोला','खोली','khola','opened','open kiya','open kar liya','सिर्फ़ खोला','सिर्फ खोला','bas khola','फ़ाइल खोली','file kholi'],
    notOpened: ['खोला नहीं','नहीं खोला','khola nahi','nahi khola','did not open','didn\'t open','not opened','खोली नहीं'],
    received: ['मिला','मिली','आया','आयी','आया था','mila','mili','aaya','received','कार्ड आया','फ़ाइल आई','file aayi','मैसेज आया','message aaya','भेजा था','bheja tha'],
    accountMisuse: ['मेरे नंबर से','mere number se','मेरे अकाउंट से मैसेज','मेरे नाम से मैसेज','messages from my number',
      'message ja rahe','मैसेज जा रहे','फ़ाइल जा रही','file ja rahi','whatsapp hack','व्हाट्सएप हैक','account hack',
      'अकाउंट हैक','मेरे नंबर से भी','log keh rahe','लोग कह रहे हैं मेरे'],
    lockedOut: ['whatsapp नहीं खुल','व्हाट्सएप नहीं खुल','खुल ही नहीं रहा','khul hi nahi','lost access to whatsapp',
      'whatsapp open nahi','अकाउंट में घुस नहीं','login nahi ho raha','लॉगिन नहीं हो रहा','access chala gaya','एक्सेस चला गया'],
    credential: ['otp बता दिया','otp दिया','otp bata diya','otp de diya','कोड बता दिया','code bata diya','code de diya',
      'pin बता','pin bata','password bata','पासवर्ड बता','password share','पासवर्ड दे दिया','banking code','बैंक का कोड',
      'shared the otp','shared my otp','otp share kar','cvv बता','cvv bata'],
    credentialNo: ['otp नहीं बताया','otp nahi bataya','कोड नहीं दिया','did not share','नहीं बताया','nahi bataya'],
    helper: ['मेरे पापा','मेरी मम्मी','मेरी माँ','मेरे पिता','मेरी मां','mere papa','meri mummy','meri maa','my father',
      'my mother','my parent','पापा के साथ हुआ','मम्मी के साथ हुआ','उनके साथ हुआ','unke saath hua','मेरे दादा','मेरी दादी',
      'मेरे चाचा','मेरी बहन के साथ','मेरे भाई के साथ']
  };

  function extract(story) {
    var t = norm(story);
    var s = {
      revision: 1, language: /[\u0900-\u097F]/.test(t) ? 'hi' : 'en',
      speaker_role: 'unknown', ongoing_threat: 'unknown',
      file_action: 'unknown', account_misuse: 'unknown', access: 'unknown',
      credential_exposure: 'unknown', money_lost: 'unknown',
      payment_context: 'unclear',
      requested_amount_inr: null, reported_debit_inr: null, verified_total_inr: null,
      disputed_fields: [], confirmed_fields: [], amounts_seen: []
    };
    if (!t) return s;

    if (has(t, P.helper)) s.speaker_role = 'helper';
    else if (has(t, ['मुझे','मेरे साथ','mere saath','i received','i opened','i lost','मेरा'])) s.speaker_role = 'self';

    if (has(t, P.coercion)) s.ongoing_threat = 'yes';

    /* file action: negation first, then installed > opened > received */
    var inst = has(t, P.installed) && !has(t, P.notInstalled);
    var open = has(t, P.opened) && !has(t, P.notOpened);
    if (inst) s.file_action = 'installed';
    else if (open) s.file_action = 'opened';
    else if (has(t, P.received) || has(t, P.notOpened)) s.file_action = 'received';

    if (has(t, P.lockedOut)) { s.access = 'locked_out'; s.account_misuse = 'yes'; }
    else if (has(t, P.accountMisuse)) { s.account_misuse = 'yes'; s.access = 'available'; }
    if (has(t, ['मेरे नंबर से नहीं','mere number se nahi','मैसेज नहीं गए मेरे'])) s.account_misuse = 'no';

    if (has(t, P.credential) && !has(t, P.credentialNo)) {
      s.credential_exposure = has(t, ['otp','pin','cvv','बैंक','bank']) ? 'banking' : 'password';
    } else if (has(t, P.credentialNo)) s.credential_exposure = 'none';

    /* money: requested != lost; a later debit report escalates over earlier denial */
    var amounts = extractAmounts(t);
    s.amounts_seen = amounts.map(function (a) { return a.value; });
    var requested = has(t, P.requested);
    var debit = has(t, P.debit);
    var sent = has(t, P.sentMoney) && !has(t, P.notSent);
    if (requested && amounts.length) s.requested_amount_inr = amounts[0].value;
    if (debit || sent) {
      s.money_lost = 'yes';
      s.payment_context = sent ? 'deceived' : 'unauthorized';
      var lossAmounts = amounts.filter(function (a) { return a.value !== s.requested_amount_inr || amounts.length > 1; });
      var distinct = [];
      (lossAmounts.length ? lossAmounts : amounts).forEach(function (a) {
        if (distinct.indexOf(a.value) === -1) distinct.push(a.value);
      });
      if (distinct.length === 1) s.reported_debit_inr = distinct[0];
      else if (distinct.length > 1) {
        s.disputed_fields.push('amount');
        s.reported_debit_inr = null; /* never pick/average a conflicting figure */
      }
    } else if (has(t, P.notSent) || (requested && has(t, ['नहीं','nahi','not']))) {
      s.money_lost = 'no';
    } else if (has(t, P.pending)) {
      s.money_lost = 'unknown'; s.payment_context = 'unclear';
    }
    return s;
  }

  /* ---------- ordered, deduplicated actions ---------- */
  var ACTION_ORDER = ['end_coercion','call_1930_bank','bank_credential','change_password',
    'isolate_device','whatsapp_recovery','whatsapp_linked','warn_contacts','two_step',
    'opened_check','dont_open_verify','preserve_evidence','report_suspect','general_safe'];

  function actionsFor(s) {
    var set = {};
    function add(id) { set[id] = true; }
    if (s.ongoing_threat === 'yes') add('end_coercion');
    if (s.money_lost === 'yes') add('call_1930_bank');
    if (s.credential_exposure === 'banking') { add('bank_credential'); if (s.money_lost !== 'yes') add('call_1930_bank'); }
    if (s.credential_exposure === 'password' || s.credential_exposure === 'banking') add('change_password');
    if (s.file_action === 'installed') add('isolate_device');
    if (s.account_misuse === 'yes' && s.access === 'locked_out') { add('whatsapp_recovery'); add('warn_contacts'); }
    else if (s.account_misuse === 'yes') { add('whatsapp_linked'); add('warn_contacts'); add('two_step'); }
    if (s.file_action === 'opened') add('opened_check');
    if (s.file_action === 'received' && s.account_misuse !== 'yes') { add('dont_open_verify'); add('report_suspect'); }
    if (s.file_action !== 'unknown' || s.account_misuse === 'yes' || s.money_lost === 'yes') add('preserve_evidence');
    if (!Object.keys(set).length) add('general_safe');
    return ACTION_ORDER.filter(function (id) { return set[id]; });
  }

  function isEmergency(s) {
    return s.ongoing_threat === 'yes' || s.money_lost === 'yes' || s.credential_exposure === 'banking';
  }

  /* At most 2 routine questions, one at a time, only if the answer changes the action.
     Emergency first: no routine question before urgent guidance. */
  function clarifyingQuestions(s) {
    if (isEmergency(s)) return [];
    var q = [];
    if (s.money_lost === 'unknown') q.push('q_money');
    if (s.file_action === 'unknown' && s.account_misuse === 'unknown') q.push('q_file');
    if (s.account_misuse === 'unknown' && q.length < 2 && s.file_action !== 'unknown') q.push('q_account');
    if (s.credential_exposure === 'unknown' && q.length < 2 && s.file_action === 'opened') q.push('q_credential');
    return q.slice(0, 2);
  }

  function applyAnswer(s, qid, value) {
    var n = JSON.parse(JSON.stringify(s)); n.revision = (s.revision || 1) + 1;
    if (qid === 'q_money') n.money_lost = value;
    if (qid === 'q_file') n.file_action = value;
    if (qid === 'q_account') { n.account_misuse = value; if (value === 'yes' && n.access === 'unknown') n.access = 'available'; }
    if (qid === 'q_credential') n.credential_exposure = value;
    return n;
  }

  /* User correction supersedes extraction; returns new state (approval cleared by caller). */
  function applyCorrection(s, field, value) {
    var n = JSON.parse(JSON.stringify(s)); n.revision = (s.revision || 1) + 1;
    if (['file_action','account_misuse','money_lost','speaker_role','access','credential_exposure','ongoing_threat'].indexOf(field) === -1) return n;
    n[field] = value;
    if (n.confirmed_fields.indexOf(field) === -1) n.confirmed_fields.push(field);
    if (field === 'money_lost' && value === 'no') { n.reported_debit_inr = null; n.verified_total_inr = null; }
    if (field === 'account_misuse' && value === 'no') n.access = 'unknown';
    return n;
  }

  /* ---------- recap: max 2 sentences, separates claim vs observation ---------- */
  function recap(s, lang) {
    var hi = lang !== 'en', parts = [];
    if (s.speaker_role === 'helper') parts.push(hi ? 'यह घटना आपके परिवार के सदस्य के साथ हुई, आप उनकी मदद कर रहे हैं' : 'This happened to your family member; you are helping them');
    if (s.ongoing_threat === 'yes') parts.push(hi ? 'कोई आपको धमका रहा है या दबाव डाल रहा है' : 'someone is threatening or pressuring you');
    if (s.file_action === 'installed') parts.push(hi ? (s.speaker_role==='helper'?'उन्होंने संदिग्ध ऐप इंस्टॉल किया':'आपने संदिग्ध ऐप इंस्टॉल किया') : (s.speaker_role==='helper'?'they installed a suspicious app':'you installed a suspicious app'));
    else if (s.file_action === 'opened') parts.push(hi ? 'आपने फ़ाइल खोली, ऐप इंस्टॉल नहीं किया' : 'you opened the file but did not install an app');
    else if (s.file_action === 'received') parts.push(hi ? 'एक संदिग्ध फ़ाइल मिली' : 'a suspicious file was received');
    if (s.account_misuse === 'yes' && s.access === 'locked_out') parts.push(hi ? 'आप अपने अकाउंट में नहीं जा पा रहे' : 'you cannot get into your account');
    else if (s.account_misuse === 'yes') parts.push(hi ? (s.speaker_role==='helper'?'उनके नंबर से ऐसे मैसेज गए जो उन्होंने नहीं भेजे':'आपके नंबर से ऐसे मैसेज गए जो आपने नहीं भेजे') : 'messages went from the number that were not sent by its owner');
    if (s.credential_exposure === 'banking' || s.credential_exposure === 'password') parts.push(hi ? 'आपने कोई कोड या पासवर्ड साझा किया (वह यहाँ नहीं लिखा जाएगा)' : 'you shared a code or password (it will not be written here)');
    var money = '';
    if (s.requested_amount_inr != null && s.money_lost === 'no')
      money = hi ? '₹' + s.requested_amount_inr.toLocaleString('en-IN') + ' माँगे गए थे, लेकिन आपने भेजे नहीं।'
                 : '₹' + s.requested_amount_inr.toLocaleString('en-IN') + ' was demanded, but you did not send it.';
    else if (s.money_lost === 'yes' && s.disputed_fields.indexOf('amount') !== -1)
      money = hi ? 'पैसे कटे हैं, लेकिन रकम के दो अलग आँकड़े हैं, इसलिए सही रकम अभी तय नहीं है।'
                 : 'Money was debited, but two different figures were mentioned, so the correct amount is not settled yet.';
    else if (s.money_lost === 'yes')
      money = hi ? 'बैंक से पैसे कटे या भेजे गए दिख रहे हैं' + (s.reported_debit_inr ? ' (करीब ₹' + s.reported_debit_inr.toLocaleString('en-IN') + ', अभी जाँचना बाकी है)' : '') + '।'
                 : 'Money appears debited or sent' + (s.reported_debit_inr ? ' (about ₹' + s.reported_debit_inr.toLocaleString('en-IN') + ', still to verify)' : '') + '.';
    else if (s.money_lost === 'no') money = hi ? 'अभी तक पैसे जाने की बात नहीं है।' : 'So far, no money is reported lost.';
    var first = parts.length ? parts.join(hi ? ', और ' : ', and ') + (hi ? '।' : '.') : (hi ? 'आपकी बात अभी पूरी तरह साफ़ नहीं है, और यह ठीक है।' : 'Your account is not fully clear yet, and that is okay.');
    return money ? first + ' ' + money : first;
  }

  /* ---------- propose_case allowlist (mirrored server-side) ---------- */
  function validateProposeCase(payload) {
    var errors = [];
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return { ok: false, errors: ['payload must be an object'] };
    var allowed = ['file_action', 'account_misuse', 'money_lost'];
    Object.keys(payload).forEach(function (k) { if (allowed.indexOf(k) === -1) errors.push('extra field rejected: ' + k); });
    allowed.forEach(function (k) { if (!(k in payload)) errors.push('missing field: ' + k); });
    if ('file_action' in payload && FILE_ACTIONS.indexOf(payload.file_action) === -1) errors.push('invalid file_action');
    ['account_misuse', 'money_lost'].forEach(function (k) {
      if (k in payload && YES_NO.indexOf(payload[k]) === -1) errors.push('invalid ' + k);
    });
    if (errors.length) return { ok: false, errors: errors };
    var state = { file_action: payload.file_action, account_misuse: payload.account_misuse,
      money_lost: payload.money_lost, ongoing_threat: 'unknown', access: 'unknown', credential_exposure: 'unknown' };
    return { ok: true, errors: [], actions: actionsFor(state), review_required: true };
  }

  /* ---------- offline three-word checksum: 4 x 3 x 3 = 36 combos, reversible,
     contains no name, amount, credential or incident text ---------- */
  var WORDS = {
    file_action: { received: 'मिला', opened: 'खोला', installed: 'डाला', unknown: 'अनजान' },
    account_misuse: { yes: 'फैला', no: 'शांत', unknown: 'धुंधला' },
    money_lost: { yes: 'कटा', no: 'बचा', unknown: 'लटका' }
  };
  function checksumWords(s) {
    return [WORDS.file_action[s.file_action] || WORDS.file_action.unknown,
            WORDS.account_misuse[s.account_misuse] || WORDS.account_misuse.unknown,
            WORDS.money_lost[s.money_lost] || WORDS.money_lost.unknown];
  }
  function decodeChecksum(words) {
    function rev(map, w) { for (var k in map) if (map[k] === w) return k; return null; }
    if (!Array.isArray(words) || words.length !== 3) return null;
    var f = rev(WORDS.file_action, words[0]), a = rev(WORDS.account_misuse, words[1]), m = rev(WORDS.money_lost, words[2]);
    if (!f || !a || !m) return null;
    return { file_action: f, account_misuse: a, money_lost: m };
  }

  /* ---------- worksheet reconciliation ---------- */
  function reconcile(transactions, verifiedTotal) {
    var sum = 0, count = 0;
    (transactions || []).forEach(function (tx) {
      var v = parseFloat(String(tx && tx.amount != null ? tx.amount : '').replace(/[^0-9.]/g, ''));
      if (!isNaN(v) && v > 0) { sum += v; count++; }
    });
    var verified = verifiedTotal == null || verifiedTotal === '' ? null : parseFloat(String(verifiedTotal).replace(/[^0-9.]/g, ''));
    if (verified != null && isNaN(verified)) verified = null;
    return { sum: Math.round(sum * 100) / 100, count: count, verified: verified,
             mismatch: verified != null && count > 0 && Math.abs(sum - verified) > 0.005,
             difference: verified != null ? Math.round((sum - verified) * 100) / 100 : null };
  }

  /* ---------- guided complaint proforma (mirror of complaint.py) ----------
     Confirmed answers only; empty stays empty; secrets rejected by key name.
     Preparation only, stamped NOT SUBMITTED. NCRP checklist checked
     14 Dec 2026; live portal form is final authority. */
  var COMPLAINT_KEYS = ['what_happened','incident_date','incident_time','channel','category',
    'suspect_number','suspect_name','suspect_url','suspect_file','money_lost','transactions','verified_total',
    'payment_context','evidence','reporter_name','victim_name','relation','contact_mobile',
    'state','district','place','language','consent_n8n'];
  var SECRET_PARTS = ['otp','pin','password','passcode','cvv','aadhaar','aadhar','pan_card',
    'id_number','account_number','card_number','secret'];
  function isSecretKey(k) { var lk = String(k).toLowerCase();
    return SECRET_PARTS.some(function (p) { return lk.indexOf(p) !== -1; }); }
  function validateComplaint(payload) {
    var errors = [];
    if (!payload || typeof payload !== 'object' || Array.isArray(payload))
      return { ok: false, errors: ['payload must be an object'] };
    Object.keys(payload).forEach(function (k) {
      if (isSecretKey(k)) errors.push('secret field rejected: ' + k);
      else if (COMPLAINT_KEYS.indexOf(k) === -1) errors.push('extra field rejected: ' + k);
    });
    var a = {};
    COMPLAINT_KEYS.forEach(function (k) {
      if (k === 'transactions' || k === 'evidence' || k === 'consent_n8n') return;
      a[k] = payload[k] == null ? '' : String(payload[k]).trim().slice(0, 2000);
    });
    if (['call','whatsapp','sms','email','app','social','website','other',''].indexOf(a.channel) === -1) errors.push('invalid channel');
    if (['financial','account','attempt','harassment','women_children','other',''].indexOf(a.category) === -1) errors.push('invalid category');
    if (['yes','no','unknown',''].indexOf(a.money_lost) === -1) errors.push('invalid money_lost');
    var txs = payload.transactions || [];
    if (!Array.isArray(txs) || txs.length > 20) { errors.push('invalid transactions'); txs = []; }
    a.transactions = txs.map(function (tx) {
      Object.keys(tx || {}).forEach(function (k) {
        if (isSecretKey(k)) errors.push('secret field rejected: transactions.' + k);
      });
      tx = tx || {};
      return { bank: String(tx.bank || '').trim(), method: String(tx.method || '').trim(),
        ref: String(tx.ref || '').trim(), date: String(tx.date || '').trim(),
        amount: String(tx.amount || '').trim() };
    });
    var ev = payload.evidence || [];
    var kinds = ['screenshot','bank_statement','chat','call_recording','sms','email_copy','receipt','url','other'];
    if (!Array.isArray(ev) || ev.some(function (e) { return kinds.indexOf(e) === -1; })) errors.push('invalid evidence');
    a.evidence = Array.isArray(ev) ? ev.filter(function (e) { return kinds.indexOf(e) !== -1; }) : [];
    a.consent_n8n = payload.consent_n8n === true;
    return errors.length ? { ok: false, errors: errors } : { ok: true, errors: [], answers: a };
  }
  function amt(v) { var n = parseFloat(String(v || '').replace(/[^0-9.]/g, '')); return isNaN(n) ? 0 : n; }
  function draftNarrative(a, lang) {
    var hi = lang !== 'en', parts = [];
    if (a.what_happened) parts.push(a.what_happened.replace(/[.।]+$/, ''));
    var when = [a.incident_date, a.incident_time].filter(Boolean).join(' ');
    if (when) parts.push(hi ? 'Yeh ghatna ' + when + ' (IST) ko hui' : 'This incident happened on ' + when + ' (IST)');
    var ch = { call:'phone call', whatsapp:'WhatsApp', sms:'SMS', email:'email', app:'ek app',
      social:'social media', website:'ek website', other:'anya madhyam' }[a.channel];
    if (ch) parts.push(hi ? 'Sampark ' + ch + ' ke dwara hua' : 'Contact was made through ' + ch);
    if (a.suspect_number) parts.push(hi ? 'Samne dikha number ' + a.suspect_number + ' tha' : 'The displayed number was ' + a.suspect_number);
    if (a.suspect_name) parts.push(hi ? 'Usne apna naam ' + a.suspect_name + ' bataya' : 'The person claimed the name ' + a.suspect_name);
    var txs = (a.transactions || []).filter(function (t) { return amt(t.amount) > 0; });
    if (a.money_lost === 'yes' && txs.length) {
      var total = txs.reduce(function (s, t) { return s + amt(t.amount); }, 0);
      parts.push(hi ? 'Mere khate se kul ' + total.toLocaleString('en-IN') + ' rupaye kate ya gaye, jiska vivaran len-den wale hisse mein diya hai'
                    : 'A total of ' + total.toLocaleString('en-IN') + ' rupees was debited or lost from my account, as detailed in the transaction section');
    } else if (a.money_lost === 'no') {
      parts.push(hi ? 'Mere paise nahi gaye, yeh sirf koshish hui thi' : 'No money was lost; this was only an attempt');
    }
    if (a.evidence && a.evidence.length)
      parts.push(hi ? 'Mere paas isse jude saboot surakshit hain jo main portal par upload karunga ya karungi'
                    : 'I have kept the related evidence safe and will upload it on the portal');
    parts.push(hi ? 'Kripya iski jaanch karke uchit karwai karein' : 'Please investigate this and take appropriate action');
    return parts.filter(Boolean).join('. ') + '.';
  }
  var AFTER_HI = [
        'Acknowledgement number FIR nahi hai. Portal ki shikayat aapke rajya/kendra-shasit pradesh ki police ko jaati hai. Acknowledgement PDF/number sambhalkar rakhein aur portal par Track Your Complaint se sthiti dekhein.',
        'Har case mein thane jaakar soft copy jama karana compulsory nahi hai. Lekin FIR ke liye acknowledgement printout, pehchan patra, saboot (print/phone) aur bank statement lekar najdeeki cyber police station ya sthaniya thane jayein — khaaskar badi rakam, pareshan karne (harassment), ya pehchan wale suspect ke case mein. Bank refund ke liye bhi FIR maangi ja sakti hai.',
        'Zero FIR kisi bhi thane mein darj ho sakti hai (BNSS dhara 173) — ghatna dusre kshetra ki ho tab bhi. Adhikari ka naam likh lein aur FIR ki copy lein.',
        'Kuch rajyon mein nishchit rakam se upar e-Zero FIR apne aap banti hai; wahan 3 din ke andar thane jaakar use niyamit FIR karana hota hai. Apne rajya ka niyam portal/thane se confirm karein.',
        'Yeh samanya jaankari hai, kanooni salah nahi. (Srot: cybercrime.gov.in aur sarvajanik margdarshan, 14 Dec 2026 ko janchा gaya; live portal hi antim adhikar hai.)'
      ];
  var AFTER_EN = [
        'The acknowledgement number is NOT an FIR. A portal complaint goes to your state/UT police. Keep the acknowledgement PDF/number safe and check status with Track Your Complaint on the portal.',
        'Submitting a soft copy at a police station is not compulsory in every case. But for an FIR, take the acknowledgement printout, ID, evidence (print/phone) and bank statement to the nearest cyber police station or local police station — especially for large amounts, harassment, or a known suspect. A bank may also ask for an FIR for a refund.',
        'A Zero FIR can be registered at any police station (BNSS section 173), even if the incident happened elsewhere. Note the officer\u2019s name and take a copy of the FIR.',
        'In some states an e-Zero FIR is auto-created above a threshold amount; there you must visit the police station within 3 days to convert it into a regular FIR. Confirm your state\u2019s rule on the portal/at the station.',
        'This is general information, not legal advice. (Sources: cybercrime.gov.in and public guidance, checked 14 Dec 2026; the live portal is the final authority.)'
      ];
  function buildProforma(a, lang) {
    var hi = lang !== 'en';
    var narrative = draftNarrative(a, lang);
    var safe = narrative.replace(/[#$@^*`'~|!]/g, '');
    var txs = a.transactions || [];
    var total = txs.reduce(function (s, t) { return s + amt(t.amount); }, 0);
    var verified = amt(a.verified_total) || null;
    function f(key, lh, le, value, stage) {
      return { key: key, label_hi: lh, label_en: le, value: value || '', stage: stage };
    }
    var fields = [
      f('category','घटना का प्रकार','Incident category',
        { financial:'Financial fraud', account:'Account misuse', attempt:'Attempt only', harassment:'Other Cyber Crime > Online and Social Media Related Crime > Cyber Bullying/Stalking/Sexting', women_children:'Women/Children Related Crime', other:'Other' }[a.category] || '', 1),
      f('channel','कैसे हुआ (माध्यम)','Channel', a.channel, 1),
      f('incident_date','घटना की तारीख़','Incident date', a.incident_date, 2),
      f('incident_time','घटना का समय (IST)','Incident time (IST)', a.incident_time, 2),
      f('place','जगह / शहर','Place / city', a.place, 2),
      f('state','राज्य','State', a.state, 2),
      f('district','ज़िला','District', a.district, 2),
      f('narrative','घटना का विवरण (200+ अक्षर)','Incident details (200+ characters)', safe, 2)
    ];
    txs.forEach(function (t, i) {
      fields.push(f('tx' + (i+1) + '_bank','लेन-देन ' + (i+1) + ': बैंक/वॉलेट/मर्चेंट','Transaction ' + (i+1) + ': Bank/Wallet/Merchant', t.bank, 2));
      fields.push(f('tx' + (i+1) + '_ref','लेन-देन ' + (i+1) + ': Transaction ID / UTR','Transaction ' + (i+1) + ': Transaction ID / UTR', t.ref, 2));
      fields.push(f('tx' + (i+1) + '_date','लेन-देन ' + (i+1) + ': तारीख़','Transaction ' + (i+1) + ': Date', t.date, 2));
      fields.push(f('tx' + (i+1) + '_amount','लेन-देन ' + (i+1) + ': रकम (₹)','Transaction ' + (i+1) + ': Amount (₹)', t.amount, 2));
    });
    if (txs.length) fields.push(f('total','कुल रकम (जोड़)','Total amount', total ? total.toLocaleString('en-IN') : '', 2));
    fields.push(f('suspect_number','संदिग्ध का मोबाइल नंबर','Suspect mobile number', a.suspect_number, 3));
    fields.push(f('suspect_name','संदिग्ध का बताया नाम','Suspect claimed name', a.suspect_name, 3));
    fields.push(f('suspect_url','संदिग्ध वेबसाइट / सोशल मीडिया','Suspect website / social handle', a.suspect_url, 3));
    if (a.suspect_file) fields.push(f('suspect_file','संदिग्ध फ़ाइल (नाम + SHA-256)','Suspect file (name + SHA-256)', a.suspect_file, 3));
    fields.push(f('reporter_name','शिकायत करने वाले का नाम','Complainant name', a.reporter_name, 2));
    fields.push(f('relation','पीड़ित से रिश्ता','Relation with victim', a.relation, 2));
    fields.push(f('victim_name','पीड़ित का नाम','Victim name', a.victim_name, 2));
    fields.push(f('contact_mobile','संपर्क मोबाइल नंबर','Contact mobile number', a.contact_mobile, 2));
    return {
      ok: true, stamp: 'NOT SUBMITTED / जमा नहीं हुई',
      source_note: 'NCRP checklist checked 14 Dec 2026; the live form on cybercrime.gov.in is the final authority.',
      fields: fields, narrative: narrative, narrative_portal_safe: safe,
      narrative_chars: safe.length, narrative_ok: safe.length >= 200,
      transactions_total: total, verified_total: verified,
      total_mismatch: !!(verified && txs.length && Math.abs(total - verified) > 0.005),
      checklist: [
        { hi: 'पहचान पत्र की फोटो/स्कैन (Voter ID, ड्राइविंग लाइसेंस, पासपोर्ट, PAN या आधार) — .jpeg/.jpg/.png, 5 MB तक। यह सिर्फ़ सरकारी पोर्टल पर अपलोड करें, कवच में नहीं।',
          en: 'Photo/scan of ID (Voter ID, driving licence, passport, PAN or Aadhaar) — .jpeg/.jpg/.png, up to 5 MB. Upload only on the official portal, never in Kavach.' },
        { hi: 'सबूत की फाइलें — हर फाइल 10 MB तक (पोर्टल के फॉर्म में सीमा अलग दिखे तो वही मानें)। स्क्रीनशॉट, बैंक स्टेटमेंट, चैट, SMS, रसीद।',
          en: 'Evidence files — up to 10 MB each (if the portal form shows a different limit, follow the form). Screenshots, bank statement, chat, SMS, receipts.' },
        { hi: 'वित्तीय धोखाधड़ी में: बैंक/वॉलेट का नाम, 12 अंकों का Transaction ID/UTR, लेन-देन की तारीख़ और रकम — बैंक रिकॉर्ड देखकर।',
          en: 'For financial fraud: bank/wallet name, 12-digit Transaction ID/UTR, transaction date and amount — from your bank record.' },
        { hi: 'संदिग्ध का नंबर, ईमेल, वेबसाइट या सोशल मीडिया — अगर पता हो। यह वैकल्पिक है।',
          en: 'Suspect number, email, website or social handle — if known. This is optional.' }
      ],
      portal_steps: hi ? [
        'Paisa gaya hai to pehle 1-2 ghante sabse keemti hain (golden hour): sabse pehle 1930 par call karein, UTR, rakam, samay aur bank ka naam taiyaar rakhein. 1930 par pehle call ki ho to wahi acknowledgement ID se portal par shikayat poori karein — dusri shikayat na banayein.',
        'Browser mein khud type karke cybercrime.gov.in kholein. Kisi message ke link se kabhi na kholein.',
        'Register a Complaint chunein. Paisa gaya hai to Financial Fraud; pareshan/bullying ke liye Other Cyber Crime > Online and Social Media Related Crime > Cyber Bullying/Stalking/Sexting ya Fake/Impersonating Profile. Women/Children wala hissa khaas taur par sexual content (CP/RGR) ke liye hai, jahan kuch categories mein anonymous report hota hai (woh track nahi hota).',
        'I Accept, phir I Understand dabayein. Apna rajya chunein.',
        'Apna mobile number daalkar Get OTP karein, captcha bharkar Login karein. OTP kisi ko na batayein.',
        'Incident Details bharein: category, ghatna ki tareekh-samay, jagah/platform, vivaran (proforma se copy karein, 200+ akshar). Paisa gaya ho to har len-den ka 12-ankon ka UTR aur rakam alag-alag bharein.',
        'Suspect Details: jo pata hai wahi bharein, na pata ho to khaali chhodein — yeh vaikalpik hai.',
        'Complainant Details bharein aur pehchan patra portal par hi upload karein. Saboot bhi yahin upload karein; file seema form mein dekhkar maanein.',
        'Preview mein sab dhyaan se padhein. Galat ho to peeche jaakar sudhaarein.',
        'I Agree karke Confirm & Submit karein.',
        'Acknowledgement number/PDF sambhalkar rakhein. Yeh FIR nahi hai — sthiti Track Your Complaint se dekhein.'
      ] : [
        'If money was lost, the first 1-2 hours matter most (golden hour): call 1930 first, keeping UTR, amount, time and bank name ready. If you already called 1930, complete the complaint on the portal with that same acknowledgement ID — do not create a second complaint.',
        'Type cybercrime.gov.in yourself in the browser. Never open it from a message link.',
        'Choose Register a Complaint. Money lost: Financial Fraud. Harassment/bullying: Other Cyber Crime > Online and Social Media Related Crime > Cyber Bullying/Stalking/Sexting or Fake/Impersonating Profile. The Women/Children section is specifically for sexual content (CP/RGR), where some categories allow anonymous reporting (which cannot be tracked).',
        'Tap I Accept, then I Understand. Choose your state.',
        'Enter your mobile number, tap Get OTP, fill the captcha and Login. Tell the OTP to no one.',
        'Fill Incident Details: category, incident date/time, place/platform, description (copy from the proforma, 200+ characters). If money was lost, enter each transaction\u2019s 12-digit UTR and amount separately.',
        'Suspect Details: fill only what you know; leave blank if unknown — this is optional.',
        'Fill Complainant Details and upload your ID on the portal itself. Upload evidence here too; follow the file limit shown in the form.',
        'Read the Preview carefully. Go back and fix anything wrong.',
        'Tick I Agree and Confirm & Submit.',
        'Keep the acknowledgement number/PDF safe. It is not an FIR — check status with Track Your Complaint.'
      ],
      after_portal: hi ? AFTER_HI : AFTER_EN,
      portal_url: 'https://cybercrime.gov.in',
      report_suspect_note: hi
        ? 'सिर्फ़ कोशिश हुई और पैसे नहीं गए तो पोर्टल पर Report Suspect रास्ता देखें।'
        : 'If it was only an attempt and no money was lost, see the Report Suspect route on the portal.'
    };
  }
  function proformaText(p, lang) {
    var hi = lang !== 'en';
    var lines = [p.stamp, 'Kavach complaint proforma — preparation only', p.source_note, ''];
    p.fields.forEach(function (fld) {
      lines.push((hi ? fld.label_hi : fld.label_en) + ': ' + (fld.value || '—'));
    });
    lines.push('', 'Checklist / दस्तावेज़:');
    p.checklist.forEach(function (c) { lines.push('- ' + (hi ? c.hi : c.en)); });
    lines.push('', 'Portal par bharne ka tareeka / How to file:');
    p.portal_steps.forEach(function (s, i) { lines.push((i + 1) + '. ' + s); });
    lines.push('', 'Portal ke baad kya? / After the portal:');
    (p.after_portal || []).forEach(function (s2) { lines.push('- ' + s2); });
    lines.push('', p.report_suspect_note, p.portal_url, p.stamp);
    return lines.join('\n');
  }

  return { extract: extract, actionsFor: actionsFor, isEmergency: isEmergency,
    validateComplaint: validateComplaint, draftNarrative: draftNarrative,
    buildProforma: buildProforma, proformaText: proformaText,
    clarifyingQuestions: clarifyingQuestions, applyAnswer: applyAnswer, applyCorrection: applyCorrection,
    recap: recap, validateProposeCase: validateProposeCase,
    checksumWords: checksumWords, decodeChecksum: decodeChecksum, reconcile: reconcile,
    extractAmounts: function (s) { return extractAmounts(norm(s)); },
    FILE_ACTIONS: FILE_ACTIONS, YES_NO: YES_NO, ACTION_ORDER: ACTION_ORDER };
});
