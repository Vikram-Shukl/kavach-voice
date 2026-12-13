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

  return { extract: extract, actionsFor: actionsFor, isEmergency: isEmergency,
    clarifyingQuestions: clarifyingQuestions, applyAnswer: applyAnswer, applyCorrection: applyCorrection,
    recap: recap, validateProposeCase: validateProposeCase,
    checksumWords: checksumWords, decodeChecksum: decodeChecksum, reconcile: reconcile,
    extractAmounts: function (s) { return extractAmounts(norm(s)); },
    FILE_ACTIONS: FILE_ACTIONS, YES_NO: YES_NO, ACTION_ORDER: ACTION_ORDER };
});
