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

  /* Strict amount for typed fields (worksheet/complaint): plain digits
     with optional Indian/Western comma grouping and up to 2 decimals.
     Letters, signs, exponents, double dots are rejected, never salvaged
     by stripping characters ("1e5" must not become 15, "-500" not 500). */
  function parseAmountStrict(v) {
    if (typeof v === 'number') return (isFinite(v) && v >= 0 && v <= 100000000) ? v : null;
    var s = String(v == null ? '' : v).trim().replace(/^(?:₹|rs\.?)\s*/i, '');
    if (!s) return null;
    if (!/^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})*,\d{3})(?:\.\d{1,2})?$/.test(s)) return null;
    var n = parseFloat(s.replace(/,/g, ''));
    return (isFinite(n) && n >= 0 && n <= 100000000) ? n : null;
  }

  function extractAmounts(t) {
    var out = [];
    /* Digit boundaries: never carve an "amount" out of a phone number,
       UTR or account number (10-12 digit runs). */
    var re = /(?:₹|rs\.?|rupees?|रुपये|रुपया)?\s*(?<!\d)(\d{2,7}(?:\.\d{1,2})?)(?!\d)(?:\s*(?:₹|rs\.?|rupees?|रुपये|रुपया))?/g, m;
    while ((m = re.exec(t)) !== null) {
      var before = t.slice(Math.max(0, m.index - 22), m.index);
      if (/(utr|ref|reference|account|a\/c|phone|mobile|number|नंबर|खाता)\D{0,6}$/.test(before)) continue;
      var ctx = t.slice(Math.max(0, m.index - 22), m.index + m[0].length + 22);
      if (/₹|rs|rupee|रुपय|माँग|मांग|कट|भेज|debit|deduct|kat|kate|bhej|manga|maange|paid|sent|lost|गए|गये/.test(ctx)) {
        out.push({ value: parseFloat(m[1]), index: m.index });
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
    debit: ['कट गए','कट गये','कटे हैं','कटे दिख','कटौती दिख','कटौती हुई','कटौती है','kat gaye','kat gaya','kate hain','kate hai','kat gya','paise kate','debit ho',
      'debited','बैंक में ₹','bank mein ₹','bank me ₹','पैसे कट','paise kat','amount deducted','deducted'],
    sentMoney: ['भेज दिए','भेज दिया','भेजे हैं','bhej diye','bhej diya','transfer kar diye','transfer kiya',
      'paid kar diya','पैसे भेज','paise bhej diye','sent the money','i paid','i sent','जमा कर दिए'],
    pending: ['pending','पेंडिंग','अटका है','atka hai','processing mein'],
    installed: ['इंस्टॉल किया','इंस्टॉल कर','इंस्टॉल हो','install kiya','install kar liya','install kar diya','install kiya tha','install ho gayi','install ho gaya','install ho gya','installed','ऐप डाल लिया','ऐप डाला','app dal liya','app daal liya',
      'डाउनलोड करके खोला','download karke khola','apk','ऐप चला','app chala','permission de di','परमिशन दे दी'],
    notInstalled: ['ऐप नहीं डाला','नहीं डाला','nahi dala','nahi daala','did not install','didn\'t install','not installed','install nahi'],
    opened: ['खोला था','खोला','खोली','khola','opened','open kiya','open kar liya','सिर्फ़ खोला','सिर्फ खोला','bas khola','फ़ाइल खोली','file kholi'],
    notOpened: ['खोला नहीं','नहीं खोला','khola nahi','nahi khola','kholi nahi','nahi kholi','file nahi kholi','open nahi kiya','open nahi','khola hi nahi','kholi hi nahi','did not open','didn\'t open','not opened','खोली नहीं','नहीं खोली'],
    received: ['मिला','मिली','आया','आयी','आया था','mila','mili','aaya','received','कार्ड आया','फ़ाइल आई','file aayi','मैसेज आया','message aaya','भेजा था','bheja tha'],
    accountMisuse: ['मेरे नंबर से','mere number se','मेरे अकाउंट से मैसेज','मेरे नाम से मैसेज','messages from my number',
      'message ja rahe','मैसेज जा रहे','फ़ाइल जा रही','file ja rahi','whatsapp hack','व्हाट्सएप हैक','account hack',
      'अकाउंट हैक','मेरे नंबर से भी','log keh rahe','लोग कह रहे हैं मेरे'],
    lockedOut: ['whatsapp नहीं खुल','व्हाट्सएप नहीं खुल','खुल ही नहीं रहा','khul hi nahi','lost access to whatsapp',
      'whatsapp open nahi','अकाउंट में घुस नहीं','login nahi ho raha','लॉगिन नहीं हो रहा','access chala gaya','एक्सेस चला गया'],
    credential: ['otp बता दिया','otp दिया','otp bata diya','otp de diya','otp bhi bata','otp bhi de diya','code bhi bata','code bhi de diya','pin bhi bata','password bhi bata','कोड बता दिया','code bata diya','code de diya',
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
      disputed_fields: [], confirmed_fields: [], amounts_seen: [],
      helpline_said: false /* once-only: set when the 1930+bank line is given */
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

  /* Spoken helpline is always English digits, one by one. Display text
     may show 1930; anything sent to TTS goes through spokenText(). */
  var SPOKEN_HELPLINE = 'one nine three zero';
  function spokenText(text) {
    return String(text == null ? '' : text).replace(/1930/g, SPOKEN_HELPLINE);
  }

  /* Greeting in the person's own language, then ask what happened.
     No OTP/PIN warning in the greeting: the safety rule stays internal
     (never ask for a code; warn only if the person is about to share
     one or asks). English greeting follows the time of day in IST. */
  var GREETINGS = {
    hi: 'नमस्ते, मैं कवच हूँ। आराम से बताइए, क्या हुआ?',
    hinglish: 'Namaste, main Kavach hoon. Aaram se bataiye, kya hua?',
    marwadi: 'Khamma Ghani, main Kavach hoon. Aaram su batao, kai hoyo?',
    pa: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ, ਮੈਂ ਕਵਚ ਹਾਂ। ਆਰਾਮ ਨਾਲ ਦੱਸੋ, ਕੀ ਹੋਇਆ?',
    bn: 'নমস্কার, আমি কবচ। আরাম করে বলুন, কী হয়েছে?',
    mr: 'नमस्कार, मी कवच आहे. निवांत सांगा, काय झालं?',
    gu: 'કેમ છો, હું કવચ છું. નિરાંતે કહો, શું થયું?',
    ta: 'வணக்கம், நான் கவச். நிதானமாகச் சொல்லுங்கள், என்ன நடந்தது?',
    te: 'నమస్కారం, నేను కవచ్. నెమ్మదిగా చెప్పండి, ఏమైంది?',
    kn: 'ನಮಸ್ಕಾರ, ನಾನು ಕವಚ್. ನಿಧಾನವಾಗಿ ಹೇಳಿ, ಏನಾಯಿತು?',
    ml: 'നമസ്കാരം, ഞാൻ കവച് ആണ്. സാവധാനം പറയൂ, എന്താണ് സംഭവിച്ചത്?',
    or: 'ନମସ୍କାର, ମୁଁ କବଚ। ଧୀରେ କୁହନ୍ତୁ, କଣ ହେଲା?',
    ur: 'السلام علیکم، میں کاوچ ہوں۔ آرام سے بتائیے، کیا ہوا؟',
    bhojpuri: 'Pranam, hum Kavach bani. Aaram se batain, ka bhail?',
    haryanvi: 'Ram Ram, main Kavach su. Aaram te batao, ke hoya?'
  };
  var GREETING_ALIASES = { raj: 'marwadi', rajasthani: 'marwadi', marwari: 'marwadi',
    bho: 'bhojpuri', hry: 'haryanvi', odia: 'or', punjabi: 'pa', bengali: 'bn',
    marathi: 'mr', gujarati: 'gu', tamil: 'ta', telugu: 'te', kannada: 'kn',
    malayalam: 'ml', urdu: 'ur', hindi: 'hi', english: 'en' };
  function istHour(date) {
    var d = date instanceof Date ? date : new Date();
    return Math.floor(((d.getUTCHours() * 60 + d.getUTCMinutes() + 330) % 1440) / 60);
  }
  function greetingFor(lang, date) {
    var code = String(lang || 'en').toLowerCase();
    code = GREETING_ALIASES[code] || code;
    if (code === 'en') {
      var h = istHour(date);
      var part = h < 12 ? 'Good morning' : (h < 17 ? 'Good afternoon' : 'Good evening');
      return part + ', I am Kavach. Tell me, what happened?';
    }
    return GREETINGS[code] || greetingFor('en', date);
  }

  /* ---------- ordered, deduplicated actions ---------- */
  var ACTION_ORDER = ['end_coercion','call_1930_bank','bank_credential','change_password',
    'isolate_device','whatsapp_recovery','whatsapp_linked','warn_contacts','two_step',
    'opened_check','dont_open_verify','preserve_evidence','report_suspect','general_safe'];

  function actionsFor(s) {
    var set = {};
    function add(id) { set[id] = true; }
    /* Understand first: 1930 only when money actually debited/lost or
       live threat/coercion. File/harassment/link and credential-only
       cases never get the helpline unless money loss emerges. */
    /* Once only: after the helpline instruction has been given once
       (whole case understood + recap), the action list never repeats it.
       A genuinely new money-loss fact resets helpline_said (see
       applyCorrection/applyAnswer), as does the user asking again. */
    if (s.ongoing_threat === 'yes') add('end_coercion');
    if (!s.helpline_said && (s.ongoing_threat === 'yes' || s.money_lost === 'yes'))
      add('call_1930_bank');
    if (s.credential_exposure === 'banking') add('bank_credential');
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
    return s.ongoing_threat === 'yes' || s.money_lost === 'yes'; /* credential-only: secure account, no 1930 interrupt */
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

  var ANSWER_FIELD = { q_money: 'money_lost', q_file: 'file_action',
    q_account: 'account_misuse', q_credential: 'credential_exposure' };
  function applyAnswer(s, qid, value) {
    var n = JSON.parse(JSON.stringify(s)); n.revision = (s.revision || 1) + 1;
    if (qid === 'q_money') {
      if (value === 'yes' && s.money_lost !== 'yes') n.helpline_said = false; /* new money-loss fact */
      n.money_lost = value;
    }
    if (qid === 'q_file') n.file_action = value;
    if (qid === 'q_account') { n.account_misuse = value; if (value === 'yes' && n.access === 'unknown') n.access = 'available'; }
    if (qid === 'q_credential') n.credential_exposure = value;
    /* A button answer is the person's own word: mark it confirmed so a
       later follow-up re-extraction cannot silently undo it (F01). */
    var field = ANSWER_FIELD[qid];
    if (field) {
      n.confirmed_fields = n.confirmed_fields || [];
      if (n.confirmed_fields.indexOf(field) === -1) n.confirmed_fields.push(field);
    }
    return n;
  }

  /* F01: follow-up messages re-extract the whole story, which used to
     wipe chip corrections and button answers. Confirmed fields survive
     unless the follow-up text itself clearly states a different fact
     (a genuinely new fact still wins, e.g. "500 rupaye kat gaye"). */
  function preserveCorrections(prev, next, followText) {
    if (!prev || !next) return next;
    var n = JSON.parse(JSON.stringify(next));
    var confirmed = (prev.confirmed_fields || []).slice();
    if (!confirmed.length && !prev.helpline_said) return n;
    var follow = extract(followText || '');
    var definite = function (field, v) {
      if (v == null || v === 'unknown') return false;
      if (field === 'ongoing_threat') return v === 'yes';
      return true;
    };
    confirmed.forEach(function (field) {
      if (definite(field, follow[field]) && follow[field] !== prev[field]) {
        n[field] = follow[field]; /* new fact stated by the person */
      } else {
        n[field] = prev[field];
      }
    });
    n.confirmed_fields = confirmed;
    if (n.money_lost === 'no') { n.reported_debit_inr = null; n.verified_total_inr = null; }
    if (n.account_misuse === 'no' && confirmed.indexOf('account_misuse') !== -1) n.access = 'unknown';
    /* Helpline once-only survives follow-ups; only a brand-new
       money-loss fact (was not yes, now yes) may say it once more. */
    if (prev.helpline_said &&
        !(n.money_lost === 'yes' && prev.money_lost !== 'yes'))
      n.helpline_said = true;
    return n;
  }

  /* User correction supersedes extraction; returns new state (approval cleared by caller). */
  function applyCorrection(s, field, value) {
    var n = JSON.parse(JSON.stringify(s)); n.revision = (s.revision || 1) + 1;
    if (['file_action','account_misuse','money_lost','speaker_role','access','credential_exposure','ongoing_threat'].indexOf(field) === -1) return n;
    if (field === 'money_lost' && value === 'yes' && s.money_lost !== 'yes')
      n.helpline_said = false; /* genuinely new money-loss fact: may say it once */
    n[field] = value;
    n.confirmed_fields = n.confirmed_fields || [];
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
    var allowed = ['file_action', 'account_misuse', 'money_lost', 'helpline_said'];
    Object.keys(payload).forEach(function (k) { if (allowed.indexOf(k) === -1) errors.push('extra field rejected: ' + k); });
    ['file_action', 'account_misuse', 'money_lost'].forEach(function (k) { if (!(k in payload)) errors.push('missing field: ' + k); });
    if ('helpline_said' in payload && typeof payload.helpline_said !== 'boolean') errors.push('invalid helpline_said');
    if ('file_action' in payload && FILE_ACTIONS.indexOf(payload.file_action) === -1) errors.push('invalid file_action');
    ['account_misuse', 'money_lost'].forEach(function (k) {
      if (k in payload && YES_NO.indexOf(payload[k]) === -1) errors.push('invalid ' + k);
    });
    if (errors.length) return { ok: false, errors: errors };
    var state = { file_action: payload.file_action, account_misuse: payload.account_misuse,
      money_lost: payload.money_lost, ongoing_threat: 'unknown', access: 'unknown', credential_exposure: 'unknown',
      helpline_said: payload.helpline_said === true };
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
    var sum = 0, count = 0, invalid = 0;
    (transactions || []).forEach(function (tx) {
      var raw = tx && tx.amount != null ? String(tx.amount).trim() : '';
      if (!raw) return;
      var v = parseAmountStrict(raw);
      if (v == null) { invalid++; return; }
      if (v > 0) { sum += v; count++; }
    });
    var verifiedRaw = verifiedTotal == null ? '' : String(verifiedTotal).trim();
    var verified = verifiedRaw ? parseAmountStrict(verifiedRaw) : null;
    return { sum: Math.round(sum * 100) / 100, count: count, verified: verified,
             invalid: invalid, verified_invalid: !!verifiedRaw && verified == null,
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
    if (a.contact_mobile) {
      var mob = a.contact_mobile.replace(/[\s-]/g, '').replace(/^\+91/, '').replace(/^0/, '');
      if (!/^[6-9]\d{9}$/.test(mob)) errors.push('invalid contact_mobile');
    }
    ['incident_date'].forEach(function (k) {
      if (a[k] && !validPastDate(a[k])) errors.push('invalid ' + k);
    });
    if (a.verified_total && parseAmountStrict(a.verified_total) == null)
      errors.push('invalid verified_total');
    var txs = payload.transactions || [];
    if (!Array.isArray(txs) || txs.length > 20) { errors.push('invalid transactions'); txs = []; }
    a.transactions = txs.map(function (tx, i) {
      Object.keys(tx || {}).forEach(function (k) {
        if (isSecretKey(k)) errors.push('secret field rejected: transactions.' + k);
      });
      tx = tx || {};
      var amount = String(tx.amount || '').trim();
      if (amount && parseAmountStrict(amount) == null)
        errors.push('invalid transaction amount: ' + (i + 1));
      var txDate = String(tx.date || '').trim();
      if (txDate && !validPastDate(txDate)) errors.push('invalid transaction date: ' + (i + 1));
      return { bank: String(tx.bank || '').trim(), method: String(tx.method || '').trim(),
        ref: String(tx.ref || '').trim(), date: txDate,
        amount: amount };
    });
    var ev = payload.evidence || [];
    var kinds = ['screenshot','bank_statement','chat','call_recording','sms','email_copy','receipt','url','other'];
    if (!Array.isArray(ev) || ev.some(function (e) { return kinds.indexOf(e) === -1; })) errors.push('invalid evidence');
    a.evidence = Array.isArray(ev) ? ev.filter(function (e) { return kinds.indexOf(e) !== -1; }) : [];
    a.consent_n8n = payload.consent_n8n === true;
    return errors.length ? { ok: false, errors: errors } : { ok: true, errors: [], answers: a };
  }
  function amt(v) { var n = parseAmountStrict(v); return n == null ? 0 : n; }
  function validPastDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '').trim());
    if (!m) return false;
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    if (d.getFullYear() !== +m[1] || d.getMonth() !== +m[2] - 1 || d.getDate() !== +m[3]) return false;
    var today = new Date(); today.setHours(23, 59, 59, 999);
    return d <= today;
  }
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
  /* Website registration guide: prep + 11 steps + after-steps.
     Single source for the app guide screen and the proforma output. */
  var WEBSITE_GUIDE = {
    "hi": {
      "prep": [
        "अपना मोबाइल फ़ोन पास रखें — वही नंबर जो आपके पास हो, क्योंकि OTP उसी पर आएगा।",
        "पहचान पत्र (ID) की साफ़ फोटो तैयार रखें। यह सिर्फ़ सरकारी पोर्टल पर अपलोड होगा, कवच में नहीं।",
        "सबूत तैयार रखें: screenshot, chat, SMS, बैंक statement या रसीद — जो भी आपके पास है।",
        "पैसे गए हों तो हर लेन-देन का 12 अंकों का UTR नंबर, रकम, समय और बैंक का नाम बैंक रिकॉर्ड देखकर लिख लें।",
        "पैसे गए हों तो पहले 1–2 घंटे सबसे कीमती हैं (golden hour): सबसे पहले 1930 पर कॉल करें और अपने बैंक को भी बताएँ, फिर वेबसाइट पर शिकायत करें।"
      ],
      "steps": [
        "फ़ोन या कंप्यूटर के browser में खुद टाइप करके cybercrime.gov.in खोलें। किसी के भेजे हुए link से मत खोलें, और नाम अक्षर-अक्षर ध्यान से देखें — मिलते-जुलते नाम वाली नकली website भी होती हैं।",
        "Website पर “Register a Complaint” वाला बटन दबाएँ।",
        "सही वाला विकल्प चुनें: पैसे गए हों तो “Financial Fraud”; गंदे message, पीछा करना (stalking), fake profile या hacking हो तो “Other Cyber Crime”; महिलाओं/बच्चों से जुड़ा sexual content हो तो “Women/Children” वाला हिस्सा।",
        "शर्तें पढ़कर “I Accept” दबाएँ, फिर नीचे जाकर “I Understand” दबाएँ।",
        "अपना राज्य (state) चुनें, अपना नाम और मोबाइल नंबर लिखें, “Get OTP” दबाएँ। SMS में आया OTP और तस्वीर में दिखे अक्षर (captcha) भरकर “Login” दबाएँ। याद रखें: OTP सिर्फ़ इस सरकारी website पर भरना है — किसी इंसान को कभी मत बताइए, बैंक या पुलिस भी OTP नहीं माँगते।",
        "“Incident Details” भरें: घटना का प्रकार (category), घटना की तारीख़ और समय, जगह या platform (जैसे WhatsApp, Instagram), और क्या हुआ अपने शब्दों में। कवच proforma का विवरण यहाँ copy करके paste कर सकते हैं। सबूत की फाइलें भी यहीं upload करें।",
        "पैसे गए हों तो हर लेन-देन का 12 अंकों का UTR नंबर, रकम और बैंक का नाम अलग-अलग भरें। एक से ज़्यादा लेन-देन हों तो सब लिखें।",
        "“Suspect Details” में संदिग्ध का नंबर, नाम या profile link पता हो तो लिखें। पता न हो तो खाली छोड़ दें — यह हिस्सा वैकल्पिक (optional) है, कुछ बनाया हुआ मत लिखें।",
        "अपनी जानकारी (नाम, पता, मोबाइल) भरें और पहचान पत्र (ID) की फोटो upload करें। ID सिर्फ़ इसी सरकारी पोर्टल पर upload करें, किसी और को मत भेजें।",
        "“Preview” में सब कुछ ध्यान से पढ़कर जाँच लें। कुछ गलत हो तो पीछे जाकर सुधारें। सब सही हो तो “I Agree” पर टिक करके “Confirm & Submit” दबाएँ।",
        "शिकायत जमा होते ही acknowledgement number मिलेगा। उसे नोट कर लें और screenshot भी ले लें — यही आपकी शिकायत का नंबर है, आगे हर जगह यही काम आएगा।"
      ],
      "after": [
        "आपकी शिकायत आपके राज्य/केंद्र-शासित प्रदेश की पुलिस को भेजी जाती है।",
        "स्थिति देखने के लिए cybercrime.gov.in पर “Track Your Complaint” में अपना मोबाइल नंबर और acknowledgement number डालें।",
        "Acknowledgement number FIR नहीं है — यह सिर्फ़ शिकायत मिलने का नंबर है।",
        "हर मामले में थाने जाकर soft copy जमा करना ज़रूरी नहीं है। लेकिन FIR के लिए थाने जाएँ जब: रकम बड़ी हो, परेशान किया जा रहा हो, संदिग्ध की पहचान पता हो, बैंक refund के लिए FIR माँगे, या पोर्टल पर सुनवाई न हो रही हो। साथ ले जाएँ: acknowledgement का printout, पहचान पत्र, सबूत (print या फ़ोन में) और बैंक statement।",
        "Zero FIR किसी भी थाने में दर्ज हो सकती है (BNSS धारा 173) — घटना दूसरे इलाके की हो तब भी। थाने में अधिकारी का नाम लिख लें और FIR की copy ज़रूर लें।",
        "कुछ राज्यों में तय रकम से ऊपर e-Zero FIR अपने आप बन जाती है। ऐसा हो तो 3 दिन के अंदर थाने जाकर उसे नियमित FIR कराना होता है। अपने राज्य का नियम पोर्टल या थाने से confirm कर लें।",
        "1930 पर पहले कॉल की हो तो वही acknowledgement ID इस्तेमाल करके पोर्टल पर शिकायत पूरी करें — दूसरी नई शिकायत मत बनाएँ।",
        "बाद में नया सबूत मिले तो acknowledgement number के साथ उसे जोड़ें या थाने को दें, ताकि वह आपकी ही शिकायत में जुड़े।"
      ],
      "source": "यह जानकारी 14 Dec 2026 को जाँची गई; live portal (cybercrime.gov.in) पर दिखने वाला form ही अंतिम है। यह सामान्य जानकारी है, कानूनी सलाह नहीं।"
    },
    "en": {
      "prep": [
        "Keep your mobile phone with you — the number you have in hand, because the OTP will come to it.",
        "Keep a clear photo of your ID ready. It is uploaded only on the official portal, never in Kavach.",
        "Keep evidence ready: screenshots, chat, SMS, bank statement or receipts — whatever you have.",
        "If money was lost, note each transaction's 12-digit UTR number, amount, time and bank name from your bank record.",
        "If money was lost, the first 1-2 hours matter most (golden hour): call 1930 first and tell your bank, then register on the website."
      ],
      "steps": [
        "Type cybercrime.gov.in yourself in your phone or computer browser. Do not open it from a link someone sent, and check the name letter by letter — look-alike fake websites exist.",
        "Tap the “Register a Complaint” button on the website.",
        "Choose the right option: money lost = “Financial Fraud”; abusive messages, stalking, fake profile or hacking = “Other Cyber Crime”; sexual content involving women/children = the “Women/Children” section.",
        "Read the terms and tap “I Accept”, then scroll down and tap “I Understand”.",
        "Choose your state, write your name and mobile number, tap “Get OTP”. Enter the OTP from the SMS and the letters shown in the picture (captcha), then tap “Login”. Remember: the OTP is entered only on this official website — never tell it to any person; banks and police never ask for OTP.",
        "Fill “Incident Details”: the category, incident date and time, place or platform (such as WhatsApp, Instagram), and what happened in your own words. You can copy the narrative from the Kavach proforma and paste it here. Upload evidence files here too.",
        "If money was lost, enter each transaction's 12-digit UTR number, amount and bank name separately. If there are several transactions, enter them all.",
        "In “Suspect Details”, write the suspect's number, name or profile link if you know it. If you do not know, leave it blank — this part is optional; never invent anything.",
        "Fill your own details (name, address, mobile) and upload a photo of your ID. Upload ID only on this official portal, never send it to anyone else.",
        "Read everything carefully in “Preview”. If something is wrong, go back and fix it. When all is correct, tick “I Agree” and tap “Confirm & Submit”.",
        "When the complaint is submitted you will get an acknowledgement number. Note it down and take a screenshot too — this is your complaint number and you will need it everywhere later."
      ],
      "after": [
        "Your complaint is sent to the police of your state/UT.",
        "To see the status, open “Track Your Complaint” on cybercrime.gov.in and enter your mobile number and acknowledgement number.",
        "The acknowledgement number is NOT an FIR — it only proves your complaint was received.",
        "Submitting a soft copy at a police station is not compulsory in every case. But go to the police station for an FIR when: the amount is large, you are being harassed, the suspect is identifiable, the bank asks for an FIR for a refund, or the portal complaint is not being acted on. Take with you: acknowledgement printout, ID, evidence (print or on your phone) and bank statement.",
        "A Zero FIR can be registered at any police station (BNSS section 173), even if the incident happened in another area. Note the officer's name and always take a copy of the FIR.",
        "In some states an e-Zero FIR is auto-created above a threshold amount. If that happens, visit the police station within 3 days to convert it into a regular FIR. Confirm your state's rule on the portal or at the station.",
        "If you already called 1930, complete the complaint on the portal using that same acknowledgement ID — do not create a second complaint.",
        "If you find new evidence later, add it with your acknowledgement number or give it to the police station so it joins your same complaint."
      ],
      "source": "Checked 14 Dec 2026; the live form on cybercrime.gov.in is the final authority. This is general information, not legal advice."
    }
  };
  /* Scam guides (learned from Cyberakshak-style guide libraries):
     8 common scams, red flags + what to do. English + Hindi;
     other UI languages fall back to English body text. */
  var SCAM_GUIDES = [
    { id: 'upi-collect',
      en: { title: 'UPI collect request', flags: ['Someone sends a collect request and says “approve to receive money”', 'A QR code is sent for “refund” or “prize”', 'You are asked to enter your UPI PIN to get money'],
        do: ['Reject the request. PIN is only for sending money, never for receiving.', 'If money left, call 1930 and your bank at once.', 'Block the number and save screenshots.'] },
      hi: { title: 'UPI collect request', flags: ['कोई collect request भेजकर कहता है “approve करो, पैसे मिलेंगे”', '“Refund” या “इनाम” के लिए QR भेजा जाता है', 'पैसे पाने के लिए UPI PIN डालने को कहा जाता है'],
        do: ['Request reject करें। PIN सिर्फ़ पैसे भेजने पर लगता है, पाने पर कभी नहीं।', 'पैसे कट गए हों तो तुरंत 1930 और बैंक को कॉल करें।', 'नंबर block करें और screenshot संभालकर रखें।'] } },
    { id: 'digital-arrest',
      en: { title: 'Digital arrest', flags: ['A “police/CBI officer” on video call says you are under digital arrest', 'You are told not to disconnect or tell family', 'Money is demanded to “clear your name”'],
        do: ['Disconnect the call. Real police never arrest on video call or demand money.', 'Do not pay. Tell a family member.', 'If money was sent, call 1930 and your bank. Report on cybercrime.gov.in.'] },
      hi: { title: 'Digital arrest', flags: ['Video call पर “पुलिस/CBI अधिकारी” कहता है आप digital arrest में हैं', 'Call काटने और परिवार को बताने से मना किया जाता है', '“नाम साफ़ करने” के लिए पैसे माँगे जाते हैं'],
        do: ['Call काट दें। असली पुलिस video call पर गिरफ़्तार नहीं करती, पैसे नहीं माँगती।', 'पैसे न भेजें। परिवार को बताएँ।', 'पैसे गए हों तो 1930 और बैंक को कॉल करें। cybercrime.gov.in पर शिकायत करें।'] } },
    { id: 'kyc',
      en: { title: 'Fake KYC update', flags: ['SMS/call says account will close today, update KYC now', 'A link or app download is sent for KYC', 'OTP, PIN or full card number is asked'],
        do: ['Do not open the link. Banks never ask OTP/PIN for KYC.', 'Open your bank app yourself or visit the branch.', 'If you shared a code, call your bank at once and change passwords.'] },
      hi: { title: 'फ़र्ज़ी KYC update', flags: ['SMS/call आता है कि खाता आज बंद होगा, KYC अभी update करो', 'KYC के लिए link या app download भेजा जाता है', 'OTP, PIN या पूरा card नंबर माँगा जाता है'],
        do: ['Link न खोलें। बैंक KYC के लिए OTP/PIN कभी नहीं माँगता।', 'खुद बैंक का app खोलें या शाखा जाएँ।', 'कोड बता दिया हो तो तुरंत बैंक को कॉल करें और password बदलें।'] } },
    { id: 'loan-app',
      en: { title: 'Loan app trap', flags: ['Instant loan with no documents, money arrives before you agree', 'App asks contacts/photos access', 'Threats and morphed photos when you refuse to repay many times more'],
        do: ['Do not pay extra. Save chats, numbers and screenshots.', 'Report on cybercrime.gov.in and to your bank; call 1930 if money was taken.', 'Tell family. If threatened, call 112.'] },
      hi: { title: 'Loan app का जाल', flags: ['बिना कागज़ instant loan, हाँ कहने से पहले पैसे आ जाते हैं', 'App contacts/photos की permission माँगता है', 'कई गुना वसूली पर धमकी और morphed photo भेजे जाते हैं'],
        do: ['अतिरिक्त पैसे न दें। Chat, नंबर और screenshot संभालकर रखें।', 'cybercrime.gov.in और बैंक में शिकायत करें; पैसे कटे हों तो 1930 कॉल करें।', 'परिवार को बताएँ। धमकी हो तो 112 कॉल करें।'] } },
    { id: 'sextortion',
      en: { title: 'Sextortion / blackmail', flags: ['A stranger video-calls and records you', 'Money is demanded or the video will be sent to contacts', 'Demands keep rising after every payment'],
        do: ['Do not pay. Payment never stops it.', 'Save proof (screenshots, profile link, number), then block and report.', 'Report on cybercrime.gov.in; women can call 181, danger means 112.'] },
      hi: { title: 'Sextortion / blackmail', flags: ['अनजान व्यक्ति video call करके recording कर लेता है', 'पैसे न दिए तो video contacts को भेजने की धमकी मिलती है', 'हर payment के बाद माँग बढ़ती जाती है'],
        do: ['पैसे न दें। Payment से यह कभी नहीं रुकता।', 'सबूत संभालें (screenshot, profile link, नंबर), फिर block और report करें।', 'cybercrime.gov.in पर शिकायत करें; महिला हेल्पलाइन 181, खतरा हो तो 112।'] } },
    { id: 'fake-job',
      en: { title: 'Fake job / task scam', flags: ['Easy online job, small payment first to “unlock” earnings', 'Registration or training fee before any interview', 'Salary screenshots in a Telegram/WhatsApp group'],
        do: ['Real employers do not take fees from candidates. Stop paying.', 'Save chats and payment proofs.', 'If money went, call 1930 and your bank; report on cybercrime.gov.in.'] },
      hi: { title: 'फ़र्ज़ी नौकरी / task scam', flags: ['आसान online job, कमाई “unlock” करने को पहले छोटा payment', 'Interview से पहले registration या training fee', 'Telegram/WhatsApp group में salary के screenshot'],
        do: ['असली कंपनी उम्मीदवार से fee नहीं लेती। Payment रोक दें।', 'Chat और payment के सबूत संभालकर रखें।', 'पैसे गए हों तो 1930 और बैंक को कॉल करें; cybercrime.gov.in पर शिकायत करें।'] } },
    { id: 'courier',
      en: { title: 'Courier / parcel scam', flags: ['“Your parcel has drugs/illegal items” call from fake customs/police', 'You are kept on call and told to transfer money for verification', 'A fake courier link asks payment for redelivery'],
        do: ['Disconnect. Customs/police do not settle on phone calls.', 'Check parcel status only on the courier’s official site/app, typed by you.', 'If money was sent, call 1930 and your bank.'] },
      hi: { title: 'Courier / parcel scam', flags: ['फ़र्ज़ी customs/पुलिस का call: “आपके parcel में drugs/ग़ैरकानूनी सामान है”', 'Call पर रखकर verification के नाम पर पैसे transfer कराए जाते हैं', 'फ़र्ज़ी courier link redelivery के पैसे माँगता है'],
        do: ['Call काट दें। Customs/पुलिस phone पर मामला नहीं निपटाते।', 'Parcel की जानकारी खुद टाइप करके courier की आधिकारिक site/app पर देखें।', 'पैसे गए हों तो 1930 और बैंक को कॉल करें।'] } },
    { id: 'qr',
      en: { title: 'QR code scam', flags: ['Buyer sends QR and says scan to receive payment', 'Scanning shows your PIN screen', 'QR pasted over a shop’s real QR'],
        do: ['Scanning a QR and entering PIN always sends money. Refuse.', 'Check the name shown before any payment.', 'If money left, call 1930 and your bank at once.'] },
      hi: { title: 'QR code scam', flags: ['ख़रीदार QR भेजकर कहता है scan करो, payment मिलेगा', 'Scan करते ही PIN डालने की screen आती है', 'दुकान के असली QR पर दूसरा QR चिपकाया होता है'],
        do: ['QR scan करके PIN डालना हमेशा पैसे भेजना होता है। मना कर दें।', 'Payment से पहले screen पर दिखा नाम जाँचें।', 'पैसे कट गए हों तो तुरंत 1930 और बैंक को कॉल करें।'] } }
  ];
  function scamGuides(lang) {
    var hi = lang === 'hi';
    return SCAM_GUIDES.map(function (g) {
      var d = hi ? g.hi : g.en;
      return { id: g.id, title: d.title, flags: d.flags.slice(), do: d.do.slice() };
    });
  }

  /* Golden Hour (learned from DigiKavach-style SOS): the first
     60 minutes after a debit matter most for freezing money. */
  var GOLDEN_HOUR = {
    en: { title: 'Golden Hour — first 60 minutes',
      within: 'You are inside the first hour. Every minute counts for freezing the money — do these now, in order.',
      after: 'The first hour has passed. Recovery is harder, not impossible — still do every step now.',
      unknown: 'If money left within the last hour, treat this as the Golden Hour and move fast.',
      steps: ['Call 1930 from a trusted phone and note the acknowledgement number.',
        'Call your bank: ask to freeze/block the transaction and raise a dispute.',
        'Save proof: bank SMS, UTR/transaction ID, screenshots, the scammer’s number.',
        'Do not delete chats or call logs.',
        'File on cybercrime.gov.in with the same acknowledgement ID.'] },
    hi: { title: 'Golden Hour — पहला 1 घंटा',
      within: 'आप पहले घंटे के अंदर हैं। पैसे freeze कराने में हर मिनट कीमती है — ये कदम अभी, इसी क्रम में करें।',
      after: 'पहला घंटा निकल गया। पैसे वापस मिलना कठिन है, नामुमकिन नहीं — फिर भी सारे कदम अभी करें।',
      unknown: 'पैसे पिछले एक घंटे में गए हों तो इसे Golden Hour मानकर तेज़ी से आगे बढ़ें।',
      steps: ['किसी सुरक्षित फ़ोन से 1930 पर कॉल करें और acknowledgement नंबर लिख लें।',
        'बैंक को कॉल करें: transaction freeze/block और dispute दर्ज कराएँ।',
        'सबूत संभालें: बैंक SMS, UTR/transaction ID, screenshot, ठग का नंबर।',
        'Chat या call log न मिटाएँ।',
        'उसी acknowledgement ID से cybercrime.gov.in पर शिकायत करें।'] }
  };
  function goldenHour(lang, minutesSinceDebit) {
    var g = lang === 'hi' ? GOLDEN_HOUR.hi : GOLDEN_HOUR.en;
    var phase = 'unknown';
    if (typeof minutesSinceDebit === 'number' && isFinite(minutesSinceDebit) && minutesSinceDebit >= 0)
      phase = minutesSinceDebit <= 60 ? 'within' : 'after';
    return { title: g.title, phase: phase, message: g[phase], steps: g.steps.slice() };
  }

  function websiteGuide(lang) { return lang === 'en' ? WEBSITE_GUIDE.en : WEBSITE_GUIDE.hi; }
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
      portal_prep: websiteGuide(lang).prep,
      portal_steps: websiteGuide(lang).steps,
      after_portal: websiteGuide(lang).after,
      guide_source: websiteGuide(lang).source,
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
    lines.push('', hi ? 'तैयारी — पहले यह तैयार रखें:' : 'Preparation — keep these ready first:');
    (p.portal_prep || []).forEach(function (x) { lines.push('- ' + x); });
    lines.push('', hi ? 'Website पर शिकायत कैसे register करें (cybercrime.gov.in):' : 'How to register the complaint on the website (cybercrime.gov.in):');
    p.portal_steps.forEach(function (s, i) { lines.push((i + 1) + '. ' + s); });
    lines.push('', hi ? 'उसके बाद क्या होगा? (Portal ke baad kya?):' : 'What happens after that? (After the portal):');
    (p.after_portal || []).forEach(function (s2) { lines.push('- ' + s2); });
    if (p.guide_source) lines.push('', p.guide_source);
    lines.push('', p.report_suspect_note, p.portal_url, p.stamp);
    return lines.join('\n');
  }

  /* Mark the one-time helpline instruction as given; returns new state. */
  function markHelplineSaid(s) {
    var n = JSON.parse(JSON.stringify(s || {})); n.helpline_said = true; return n;
  }

  /* Detect the language the person actually wrote in, so the reply
     matches them, not the UI switcher. Script first, then Roman Hindi. */
  function detectLang(text) {
    var x = String(text || '');
    var scripts = [[/[\u0900-\u097F]/,'hi'],[/[\u0980-\u09FF]/,'bn'],
      [/[\u0A00-\u0A7F]/,'pa'],[/[\u0A80-\u0AFF]/,'gu'],
      [/[\u0B00-\u0B7F]/,'or'],[/[\u0B80-\u0BFF]/,'ta'],
      [/[\u0C00-\u0C7F]/,'te'],[/[\u0C80-\u0CFF]/,'kn'],
      [/[\u0D00-\u0D7F]/,'ml'],[/[\u0600-\u06FF]/,'ur']];
    for (var i=0;i<scripts.length;i++) if (scripts[i][0].test(x)) return scripts[i][1];
    var low = ' ' + x.toLowerCase().replace(/[^a-z ]/g,' ') + ' ';
    var hindi = [' mera ',' meri ',' mere ',' mujhe ',' maine ',' nahi ',' hai ',' hain ',
      ' gaya ',' gayi ',' aaya ',' aayi ',' paisa ',' paise ',' rupaye ',' khola ',
      ' kholi ',' bheja ',' bhej ',' kya ',' karu ',' kaise ',' phone par ',' whatsapp par '];
    var hits = hindi.filter(function(w){ return low.indexOf(w) > -1; }).length;
    if (hits >= 2) return 'hinglish';
    return 'en';
  }

  return { extract: extract, detectLang: detectLang, actionsFor: actionsFor, isEmergency: isEmergency,
    markHelplineSaid: markHelplineSaid,
    spokenText: spokenText, SPOKEN_HELPLINE: SPOKEN_HELPLINE,
    greetingFor: greetingFor, GREETINGS: GREETINGS,
    validateComplaint: validateComplaint, draftNarrative: draftNarrative,
    buildProforma: buildProforma, proformaText: proformaText, websiteGuide: websiteGuide,
    scamGuides: scamGuides, goldenHour: goldenHour,
    clarifyingQuestions: clarifyingQuestions, applyAnswer: applyAnswer, applyCorrection: applyCorrection,
    preserveCorrections: preserveCorrections, parseAmountStrict: parseAmountStrict,
    validPastDate: validPastDate,
    recap: recap, validateProposeCase: validateProposeCase,
    checksumWords: checksumWords, decodeChecksum: decodeChecksum, reconcile: reconcile,
    extractAmounts: function (s) { return extractAmounts(norm(s)); },
    FILE_ACTIONS: FILE_ACTIONS, YES_NO: YES_NO, ACTION_ORDER: ACTION_ORDER };
});
