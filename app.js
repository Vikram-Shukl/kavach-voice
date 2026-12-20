/* Kavach Voice — UI logic. User strings via textContent only. Nothing is
   auto-sent/submitted. Story text goes to /api/converse only when served
   over http(s); the badge always shows the real mode (Gemini live/offline). */
(function () {
  'use strict';
  var C = window.KavachCore;
  var $ = function (id) { return document.getElementById(id); };

  var T = {
    hi: {
      brandSub: 'साइबर प्राथमिक सहायता · सरकारी सेवा नहीं है', langLabel: 'भाषा', meteorBtn: 'Meteor shower',
      step1: 'बताएँ', step2: 'जाँचें', step3: 'पहला कदम', step4: 'शिकायत',
      kicker: 'एक-एक कदम',
      hero1: 'कवच से', hero2: 'बात कीजिए',
      callSub: 'यह जानना ज़रूरी नहीं कि फ्रॉड किस तरह का है। बस बताइए क्या हुआ।',
      callStart: 'Call शुरू करें', callName: 'कवच',
      callHonest: 'यह call browser में चलती है, phone line पर नहीं। आवाज़ browser की speech service से cloud पर जा सकती है।',
      typeInstead: 'लिखकर बताना है?', callMute: 'Mute', callEnd: 'Call खत्म करें',
      callType: 'लिखकर बताएँ', capKavach: 'कवच', capYou: 'आप',
      callConnecting: 'कवच से जुड़ रहे हैं…', callListening: 'सुन रहा है — बोलिए',
      callSpeaking: 'बोल रहा है', callMuted: 'Mute है — mic बंद है', callThinking: 'सोच रहा है…',
      dograhRow: 'Anika आवाज़ तैयार · browser fallback',
      callDograh: 'Anika जुड़ गई है — बोलिए, क्या हुआ?',
      callWidgetFail: 'Anika voice नहीं जुड़ पाई, इसलिए browser की आवाज़ से बात हो रही है।',
      callMuteNA: 'Anika call में mute का button नहीं है। बात रोकनी हो तो call खत्म कीजिए।',
      callEnded: 'Call खत्म हो गई',
      callNoMic: 'यहाँ mic नहीं मिल रहा। नीचे लिखकर बताइए, वही काफी है।',
      callPlanT: 'पहला कदम', callSeeSteps: 'कदम देखें',
      lede: 'मैं कवच हूँ, एक AI सहायक। बस बताइए क्या हुआ।',
      greet1: 'क्या हुआ?', greet2: 'अपने शब्दों में बताइए। पहला कदम कवच निकाल देगा।',
      navNewCall: 'नई call', navCall: 'Call करें', navFile: 'फ़ाइल जाँचें',
      navSafety: 'महिला सुरक्षा', navGuide: 'शिकायत guide', navLink: 'Link जाँचें',
      navComplaint: 'शिकायत form', navGuides: 'Scam guides',
      guidesKicker: 'Scam guides', guidesTitle: 'चाल पहचानें, फँसने से पहले',
      guidesLede: 'आठ आम ठगी। किसी एक को खोलकर खतरे के संकेत और क्या करना है, देखें। आपके साथ हो चुका है तो कवच को बताएँ — पहला कदम पहले।',
      guideFlags: 'खतरे के संकेत', guideDo: 'क्या करें',
      ghWhenQ: 'पैसे कब गए?', ghWithin: '1 घंटे के अंदर', ghDay: '1–24 घंटे पहले',
      ghMore: 'एक दिन से ज़्यादा', ghUnknown: 'पता नहीं',
      ghProgress: function (a, b) { return a + ' / ' + b + ' कदम हो गए'; },
      sugFile: 'WhatsApp पर फ़ाइल आई है', sugMoney: 'खाते से पैसे गए हैं',
      sugSafety: 'कोई परेशान कर रहा है', sugGuide: 'शिकायत दर्ज करें',
      sugFileSub: 'खोलने से पहले जाँच लें', sugMoneySub: 'पहले 1930 पर call करें',
      sugSafetySub: 'पहले सबूत, फिर report', sugGuideSub: 'cybercrime.gov.in, कदम-दर-कदम',
      sugFilePill: 'जाँचें', sugMoneyPill: '1930', sugSafetyPill: '112 · 181', sugGuidePill: '11 कदम',
      composerPlaceholder: 'बताइए क्या हुआ…',
      privacyShort: 'Gemini live: लिखी बात server और Gemini को जाती है। Offline: सब इसी device पर। OTP, PIN या पासवर्ड कभी मत लिखिए।',
      lcKicker: 'Link जाँचें', lcTitle: 'यह link खोलना ठीक है?',
      lcLede: 'Link, नंबर या UPI ID यहाँ चिपकाइए। कवच बनावट के संकेत देखेगा — कुछ भी बाहर नहीं भेजा जाएगा, link खोला भी नहीं जाएगा।',
      lcLabel: 'Link / नंबर / UPI ID', lcCheck: 'जाँच करें',
      lcLimit: 'यह सिर्फ़ बनावट के संकेत हैं, सुरक्षा की गारंटी नहीं। बैंक या सरकारी काम के लिए हमेशा खुद आधिकारिक website/app खोलें, आए हुए link से नहीं।',
      lcToStory: 'मेरे साथ कुछ हो चुका है',
      lcStrong: 'खतरे के मजबूत संकेत — मत खोलिए', lcSome: 'कुछ संकेत मिले — सावधान रहें',
      lcNone: 'कोई संकेत नहीं मिला — फिर भी गारंटी नहीं',
      lcEmpty: 'पहले link, नंबर या UPI ID लिखिए।',
      c1t: 'लिखकर बताएँ', c1s: 'अपने शब्दों में, बिना बोले',
      c2t: 'अभी मदद चाहिए', c2s: 'धमकी मिल रही है या पैसे कटे हैं — पहले यह',
      c3t: 'शिकायत तैयार करें', c3s: 'निजी वर्कशीट भरें, जमा आप खुद करेंगे',
      privacyNote: 'कोई खाता नहीं। ऊपर का बैज बताता है कि Gemini live है या Offline मदद। Gemini live होने पर आपकी लिखी बात समझने के लिए सर्वर और Gemini को जाती है; Offline में सब इसी डिवाइस पर होता है। OTP, PIN या पासवर्ड कभी मत लिखिए।',
      storyTitle: 'क्या हुआ?',
      storyHint: 'जैसे किसी अपने को बताते हैं, वैसे लिखिए। नाम, नंबर, OTP या पासवर्ड मत लिखिए। कोई जल्दी नहीं।',
      storyLabel: 'आपकी बात',
      storyPlaceholder: 'जैसे: मामा के नंबर से शादी का कार्ड आया…',
      micBtn: 'बोलकर लिखें',
      voiceBtn: 'बोलकर बताएँ', stopVoice: 'रोकें',
      voiceNote: 'यह ब्राउज़र में आवाज़ से बातचीत है, फ़ोन कॉल नहीं। आवाज़ ब्राउज़र की सेवा से क्लाउड पर जा सकती है। रोकने के लिए “रोकें” दबाएँ।',
      voiceGreeting: 'नमस्ते, मैं कवच हूँ। आराम से बताइए, क्या हुआ?',
      voiceMore: 'और कुछ?',
      voiceFail: 'आवाज़ साफ़ नहीं आई। नीचे लिखकर बताइए, या button इस्तेमाल कीजिए।',
      modeLive: 'Gemini live', modeOffline: 'Offline मदद',
      thinking: 'पढ़ रहे हैं…',
      chatToday: 'आज', chatCopy: 'Copy करें', chatCopied: 'Copy हो गया',
      chatRetry: 'फिर कोशिश करें', chatLatest: 'नया संदेश',
      chatEmptyTitle: 'बात यहीं से शुरू होगी',
      chatEmptySub: 'जो हुआ, अपने शब्दों में लिखिए। या नीचे से एक शुरुआत चुनिए।',
      followPlaceholder: 'कुछ जोड़ें या सुधारें…',
      attachFile: 'फ़ाइल जाँचें', dictate: 'बोलकर लिखें',
      starterFile: 'WhatsApp पर शादी का कार्ड आया है, खोला नहीं है',
      starterMoney: 'मेरे खाते से पैसे कट गए हैं',
      starterTrouble: 'कोई मुझे बार-बार परेशान कर रहा है',
      hintPrefix: 'पहला कदम: ',
      micWarn: 'ध्यान दें: बोलकर लिखना आपके ब्राउज़र की सेवा है और आवाज़ क्लाउड पर जा सकती है। लिखना हमेशा इसी डिवाइस पर रहता है।',
      micListening: 'सुन रहे हैं… बोलिए। फिर से दबाकर रोकें।',
      micError: 'बोलकर लिखना नहीं हो पाया। कोई बात नहीं — लिखकर बताइए, वही काफी है।',
      examplesTitle: 'समझ नहीं आ रहा कहाँ से शुरू करें? एक उदाहरण चुनें। सब काल्पनिक हैं।',
      storySubmit: 'आगे बढ़ें', back: 'वापस', backHome: 'शुरुआत पर जाएँ', backStory: 'अपनी बात बदलें',
      emKicker: 'पहले यह कीजिए', emTitle: 'अभी, इसी वक़्त',
      emCoercion: 'धमकी वाली कॉल अभी काट दीजिए। स्क्रीन शेयर हो रही है तो बंद कीजिए। दबाव में पैसे बिल्कुल न भेजें। असली पुलिस या बैंक ऐसे पैसे नहीं माँगते।',
      emMoney: 'किसी दूसरे सुरक्षित फ़ोन से अभी 1930 पर कॉल कीजिए और अपने बैंक को भी बताइए। कागज़-पत्तर बाद में — पहले यह कॉल।',
      emCredential: 'आपने कोड साझा किया है, इसलिए बैंक को अभी बताना सबसे ज़रूरी है। किसी सुरक्षित फ़ोन से बैंक के आधिकारिक नंबर पर कॉल कीजिए। वह कोड यहाँ मत लिखिए।',
      emGeneral: 'अगर कोई धमका रहा है तो कॉल काट दीजिए और पैसे न भेजें। अगर पैसे कटे हैं तो किसी सुरक्षित फ़ोन से 1930 और अपने बैंक को अभी बताइए।',
      call1930: '1930 पर कॉल करें',
      emNote: '1930 भारत की राष्ट्रीय साइबर हेल्पलाइन है। बैंक का नंबर अपने कार्ड के पीछे से या बैंक की आधिकारिक वेबसाइट से लें — आए हुए मैसेज का नंबर नहीं। पैसे वापस मिलने की गारंटी कोई नहीं दे सकता, पर जल्दी बताने से मदद मिलती है।',
      emResume: 'हो गया। आगे बढ़ें',
      recapTitle: 'क्या मैंने ठीक समझा?', readAloud: 'सुनें',
      oneQuestion: 'एक सवाल',
      q_money: 'क्या आपके खाते से पैसे कटे या आपने भेजे?',
      q_file: 'वह फ़ाइल या ऐप आपने खोला या डाला था?',
      q_account: 'क्या आपके नंबर या अकाउंट से ऐसे मैसेज गए जो आपने नहीं भेजे?',
      q_credential: 'क्या आपने कोई कोड या पासवर्ड किसी को बताया था? (कोड यहाँ मत लिखिए)',
      fixTitle: 'कुछ ग़लत है? सुधार लें',
      fixNote: 'बात बदलते ही कदम भी बदल जाएँगे।',
      chipFile: 'फ़ाइल या ऐप', chipAccount: 'आपका अकाउंट', chipMoney: 'पैसे',
      chipRole: 'यह किसके साथ हुआ?',
      v_received: 'सिर्फ़ मिली', v_opened: 'खोली', v_installed: 'ऐप डाला', v_unknown: 'पता नहीं',
      v_yes: 'हाँ', v_no: 'नहीं',
      v_self: 'मेरे साथ', v_helper: 'परिवार के सदस्य के साथ',
      checksum: function (w) { return 'तीन शब्दों का कोड: ' + w.join(' · ') + ' — इसमें नाम, रकम या कोई निजी जानकारी नहीं है। किसी अपने को यही तीन शब्द बताकर स्थिति समझा सकते हैं।'; },
      recapConfirm: 'हाँ। पहला कदम बताइए',
      why: 'क्यों', howCheck: 'कैसे जाँचें',
      blockedKicker: 'दूसरा रास्ता',
      blockedDone: 'इस रास्ते से हो गया', blockedSkip: 'यह कदम छोड़ें',
      done: 'कर लिया', cantDo: 'यह नहीं हो पा रहा', fixFact: 'बात सुधारें',
      seePlan: 'सारे कदम देखें',
      notResolved: 'सभी कदम हो जाने का मतलब यह नहीं कि मामला सुलझ गया। बैंक या पोर्टल की पुष्टि ही असली पुष्टि है।',
      progress: function (a, b) { return 'कदम ' + a + ' / ' + b; },
      afterTitle: 'अब क्या?',
      afterLede: 'शिकायत करना आपकी मर्ज़ी है। जब मन तैयार हो, तब करें।',
      afterWsSub: 'निजी वर्कशीट — कुछ भी अपने आप जमा नहीं होगा',
      familyT: 'परिवार से मदद माँगें', familyS: 'सिर्फ़ “मुझे कॉल करो” वाला संदेश — कोई निजी जानकारी नहीं',
      againT: 'फिर से शुरू करें', againS: 'इस device का सब मिट जाएगा',
      familyKicker: 'परिवार की मदद', familyTitle: 'पहले संदेश देख लें',
      familyLede: 'यह संदेश अपने आप नहीं जाएगा। आप खुद चुनेंगे किसे भेजना है। इसमें आपकी घटना, रकम या कोई निजी जानकारी नहीं है।',
      familyMsg: 'नमस्ते, मुझे एक ज़रूरी बात में आपकी मदद चाहिए। क्या आप मुझे कॉल कर सकते हैं? धन्यवाद।',
      familyShare: 'किसी को भेजें', familyCopy: 'संदेश copy करें',
      familyCopied: 'कॉपी हो गया। अब जिसे चाहें, उसे खुद भेजें। ध्यान रहे, कॉपी किया हुआ संदेश क्लिपबोर्ड में रह सकता है।',
      familyShareFail: 'यहाँ से भेजना नहीं खुला। “संदेश कॉपी करें” दबाकर खुद भेज दें।',
      wsTitle: 'शिकायत form',
      wsLede: 'यह शिकायत तैयार करता है, जमा नहीं करता। जो पक्का नहीं, वह खाली छोड़ दें।',
      wsWarn: 'इसमें OTP, PIN, पासवर्ड या पूरा खाता नंबर कभी न लिखें।',
      wsSecPerson: 'आप और घटना', wsSecMoney: 'पैसे का हिसाब', wsSecSuspect: 'संदिग्ध जानकारी और सबूत',
      fReporter: 'शिकायत करने वाले का नाम', fRelation: 'पीड़ित से रिश्ता',
      fVictim: 'पीड़ित का नाम (अगर अलग है)', fContact: 'संपर्क नंबर (अपना)',
      fDate: 'घटना की तारीख़', fTime: 'समय (IST)', fPlace: 'जगह / शहर',
      fChannel: 'कैसे हुआ', fCategory: 'घटना का प्रकार', fBank: 'बैंक / वॉलेट का नाम',
      fTimeline: 'क्या-क्या हुआ, क्रम से',
      wsMoneyNote: 'माँगी गई रकम और कटी हुई रकम अलग-अलग हैं। हर लेन-देन बैंक रिकॉर्ड देखकर लिखें।',
      txAdd: 'एक लेन-देन जोड़ें', fVerified: 'जाँची हुई कुल रकम (₹)', fPayCtx: 'पैसे कैसे गए',
      txBank: 'बैंक / वॉलेट', txMethod: 'तरीका (UPI/कार्ड…)', txRef: 'रेफरेंस / UTR', txDate: 'तारीख़', txAmount: 'रकम (₹)',
      txRemove: 'हटाएँ',
      reconcileOk: function (sum) { return 'लेन-देन का जोड़: ₹' + sum + ' — जाँची कुल रकम से मेल खाता है।'; },
      reconcileSum: function (sum) { return 'लेन-देन का जोड़: ₹' + sum + '। बैंक रिकॉर्ड से जाँचकर कुल रकम लिखें।'; },
      reconcileMismatch: function (sum, diff) { return 'ध्यान दें: लेन-देन का जोड़ ₹' + sum + ' है, जाँची कुल रकम से ₹' + diff + ' का अंतर है। दोनों फिर से जाँचें — कोई आँकड़ा अपने आप नहीं बदला जाएगा।'; },
      fSuspect: 'दिखा हुआ नंबर / नाम (जैसा दिखा)', fEvidence: 'सबूत क्या-क्या संभालकर रखा है',
      fNarrative: 'शिकायत का विवरण (अपने शब्दों में)',
      narrativeHint: function (n) { return n >= 200 ? 'अक्षर: ' + n + ' — पोर्टल की न्यूनतम लंबाई (200) पूरी है।' : 'अक्षर: ' + n + ' / 200 — पोर्टल पर विवरण कम से कम 200 अक्षरों का चाहिए। क्या हुआ, कब हुआ, कैसे पता चला — इतना लिखना काफी है।'; },
      wsReview: 'मैंने सब जाँच लिया है। यह सिर्फ़ तैयारी है, शिकायत जमा नहीं हुई है।',
      reviewHint: 'डाउनलोड से पहले ऊपर वाला बॉक्स टिक करें। कुछ बदलते ही जाँच फिर से करनी होगी।',
      reviewNeeded: 'पहले सब जाँचकर ऊपर वाला बॉक्स टिक करें, फिर डाउनलोड होगा।',
      wsExport: 'TXT download करें', wsPrint: 'Print या PDF',
      wsExportNote: 'डाउनलोड की हुई फ़ाइल पर “जमा नहीं हुई” लिखा रहेगा। फ़ाइल आपके डिवाइस पर रहेगी — उसे संभालकर रखें।',
      handoffT: 'सरकारी site पर जमा करें',
      handoffS: 'आधिकारिक पोर्टल पर लॉगिन, पहचान और सबूत अपलोड आप खुद करेंगे। कवच आपकी ओर से कुछ जमा नहीं करता।',
      handoffBtn: 'cybercrime.gov.in खोलें',
      suspectNote: 'अगर सिर्फ़ कोशिश हुई और पैसे नहीं गए, तो पोर्टल पर “Report Suspect” वाला रास्ता भी देखें।',
      resetAll: 'सब मिटा दें',
      resetConfirm: 'सब मिटा दें? आपकी लिखी बात और शीट दोनों हट जाएँगी। डाउनलोड की हुई फ़ाइलें नहीं हटेंगी।',
      resetSure: 'पक्का? सब मिट जाएगा — हाँ, मिटाकर फिर शुरू करें',
      footer: 'कवच एक स्वतंत्र AI सहायक है — बैंक, पुलिस या सरकार नहीं। मार्गदर्शन सामान्य जानकारी है, कानूनी सलाह नहीं।',
      examples: [
        'मामा के नंबर से शादी का कार्ड आया। मैंने ऐप डाल लिया। अब लोग कह रहे हैं मेरे नंबर से भी वही फ़ाइल जा रही है। किसी ने पाँच हज़ार माँगे थे, मैंने भेजे नहीं।',
        'मुझे शादी का कार्ड मिला, खोला नहीं।',
        'उसने कहा कि अगर कॉल काटी तो गिरफ़्तार करेंगे।',
        'WhatsApp नहीं खुल रहा।'
      ],
      exportHead: 'कवच — शिकायत तैयारी शीट (जमा नहीं हुई / NOT SUBMITTED)',
      exportNote: 'यह निजी तैयारी है। असली शिकायत cybercrime.gov.in पर खुद जमा करें।',
      guidedKicker: 'शिकायत form', guidedNext: 'आगे', guidedSkip: 'छोड़ें',
      guidedBack: 'पिछला सवाल',
      guidedPrivacy: 'OTP, PIN, पासवर्ड या पहचान पत्र यहाँ कभी नहीं माँगा जाएगा। जवाब इसी डिवाइस पर रहते हैं, जब तक आप खुद n8n वाला बटन न दबाएँ।',
      guidedProgress: function (a, b) { return 'सवाल ' + a + ' / ' + b; },
      wsGuided: 'सवालों के जवाब दें', wsProforma: 'Form देखें',
      wsGuidedNote: 'सवाल-जवाब में कवच एक-एक सवाल पूछेगा और अंत में पोर्टल के क्रम में तैयार proforma देगा।',
      proformaKicker: 'आपका form', proformaTitle: 'Portal में copy करने के लिए तैयार',
      proformaLede: 'हर खाना पोर्टल के उसी क्रम में है। Copy दबाकर पोर्टल के उसी खाने में paste करें। खाली खाना मतलब जानकारी नहीं है — कुछ बनाया नहीं गया है।',
      copyBtn: 'Copy', copied: 'कॉपी हो गया', copyFail: 'Copy नहीं हुआ — text चुनकर खुद copy करें', emptyField: '— खाली (पता नहीं)',
      narrativeEditT: 'विवरण बदलें', narrativeApply: 'Form update करें',
      checklistT: 'यह तैयार रखें',
      portalStepsT: 'cybercrime.gov.in पर शिकायत',
      proformaDownload: 'TXT download करें',
      n8nT: 'n8n से बनाना है?',
      n8nS: 'यह वैकल्पिक है। बटन दबाने पर ही आपके जवाब सर्वर के ज़रिए n8n workflow को जाएँगे, वहाँ कुछ सहेजा नहीं जाएगा। न दबाएँ तो सब इसी डिवाइस पर रहेगा।',
      n8nBtn: 'n8n से बनाओ',
      n8nWorking: 'n8n को भेज रहे हैं…',
      n8nOk: 'n8n से proforma बन गया। ऊपर वाला proforma उसी से आया है।',
      n8nLocal: 'n8n उपलब्ध नहीं है, इसलिए proforma इसी डिवाइस पर बना है। कोई जानकारी बाहर नहीं गई।',
      n8nConfirm: 'आपके जवाब सर्वर के ज़रिए n8n workflow को जाएँगे। वहाँ कुछ सहेजा नहीं जाएगा। भेजें?',
      n8nSure: 'हाँ, भेजकर proforma बनाओ',
      backWorksheet: 'Form पर वापस',
      stageLabel: function (n) { return 'चरण ' + n; },
      c4t: 'फ़ाइल चेक करो', c4s: 'अनजान फ़ाइल आई है? खोले बिना यहीं जाँचें',
      fcKicker: 'फ़ाइल जाँचें', fcTitle: 'खोलने से पहले फ़ाइल जाँच लें',
      fcLocalBadge: 'जाँच इसी device पर होती है। फ़ाइल कहीं भेजी नहीं जाती, खोली भी नहीं जाती।',
      fcLede: 'फ़ाइल चुनिए। कवच नाम और अंदर की बनावट देखकर खतरे के संकेत बताएगा। पासवर्ड से बंद फ़ाइल के अंदर कोई नहीं देख सकता — ऑनलाइन स्कैनर भी नहीं — इसलिए बंद फ़ाइल का जवाब हमेशा “पता नहीं” होगा, “सुरक्षित” कभी नहीं।',
      fcDropMain: 'फ़ाइल यहाँ रखें, या दबाकर चुनें',
      fcDropSub: '25 MB तक · फ़ाइल खोली या चलाई नहीं जाएगी',
      fcReading: 'फ़ाइल पढ़ रहे हैं… यह इसी डिवाइस पर हो रहा है।',
      fcTooBig: 'यह फ़ाइल 25 MB से बड़ी है, इसलिए यहाँ जाँच नहीं होगी। उसे खोलें भी मत — भेजने वाले से दूसरे माध्यम से पूछें।',
      fcError: 'फ़ाइल पढ़ी नहीं जा सकी। कोई बात नहीं — उसे खोलें मत, और अपनी बात बताकर आगे बढ़ें।',
      fcVerdictKicker: 'नतीजा', fcSignalsT: 'क्या मिला',
      fcNoSignals: 'कोई संकेत नहीं मिला। फिर भी अनजान भेजने वाले की फ़ाइल न खोलें — यह जाँच एंटीवायरस नहीं है और सुरक्षा की गारंटी नहीं देती।',
      fcLimitNote: 'यह जाँच सिर्फ़ बनावट और नाम के संकेत देखती है, फ़ाइल चलाकर नहीं देखती। बंद (पासवर्ड वाली) फ़ाइल के अंदर क्या है, यह कोई स्कैनर नहीं बता सकता।',
      fcInstalledQ: 'क्या आपने यह फ़ाइल खोलकर ऐप डाल (install) लिया था?',
      fcToPlan: 'मेरा अगला कदम बताइए',
      fcToComplaint: 'शिकायत में फ़ाइल का नाम और hash डालें',
      fcAgain: 'एक और फ़ाइल जाँचें',
      fcHashLabel: 'SHA-256 hash (शिकायत के लिए): ',
      fcSizeLabel: function (kb) { return kb + ' KB'; },
      fcEvidenceNote: function (name, hash, verdict) {
        return 'संदिग्ध फ़ाइल: ' + name + ' | SHA-256: ' + hash + ' | कवच स्थानीय जाँच: ' + verdict;
      },
      c5t: 'गंदे message / परेशान कर रहा है',
      c5s: 'धमकी, गंदी फोटो या बार-बार परेशान करना — पहले सुरक्षा, फिर शिकायत',
      sfKicker: 'पहले सुरक्षा। इसमें आपकी कोई ग़लती नहीं है।',
      sfTitle: 'कोई परेशान कर रहा है',
      sfAdvice: [
        'जवाब मत दीजिए। बहस या माफ़ी से परेशान करने वाला नहीं रुकता।',
        'पहले सबूत संभालिए: बिना crop किए screenshot लें जिसमें message, username/profile link और date/time साफ़ दिखे। गायब होने वाले content की screen recording करें। Chat delete मत कीजिए।',
        'सबूत के बाद उसी platform पर report और block कीजिए।',
        'फोटो leak करने की धमकी पर भी पैसा बिल्कुल मत दीजिए — पैसा देने से धमकी बंद नहीं होती, बढ़ती है। पैसा माँगा या गया हो तो 1930 पर भी बताएँ।',
        'तुरंत खतरा लगे तो 112, महिला हेल्पलाइन 181।'
      ],
      sfCall112: 'अभी 112 पर call करें', sfCall181: 'महिला हेल्पलाइन 181',
      sfAnonNote: 'गुमनाम (anonymous) शिकायत सिर्फ़ कुछ श्रेणियों में होती है — ख़ास तौर पर Women/Children हिस्से में sexual content से जुड़ी रिपोर्ट में, और वह track नहीं होती। Cyber bullying, stalking, sexting या fake profile आमतौर पर Other Cyber Crime में जाता है।',
      sfQuestionsT: 'शिकायत के लिए कुछ सवाल',
      sfToProforma: 'मेरी शिकायत बनाइए',
      sfNcwNote: 'अगर पुलिस सुनवाई न करे तो राष्ट्रीय महिला आयोग (NCW) — ncw.nic.in — पर भी शिकायत कर सकते हैं। जानकारी के लिए: BNS धारा 78 (पीछा करना/stalking), 79 और 351 (धमकी) — यह कानूनी सलाह नहीं है।',
      afterPortalT: 'जमा करने के बाद',
      c6t: 'शिकायत दर्ज करें',
      c6s: 'cybercrime.gov.in पर एक-एक कदम, और उसके बाद क्या होगा',
      guideKicker: 'शिकायत guide',
      guideTitle: 'शिकायत दर्ज करें',
      guideLede: 'शिकायत आप खुद cybercrime.gov.in पर जमा करेंगे। नीचे एक-एक कदम दिया है — धीरे-धीरे, बिना जल्दबाज़ी। कवच आपकी ओर से कुछ जमा नहीं करता।',
      guideOtpWarn: 'OTP सिर्फ़ सरकारी website पर भरना है। किसी इंसान को OTP कभी मत बताइए — बैंक या पुलिस OTP नहीं माँगते।',
      guidePrepT: 'यह तैयार रखें',
      guideBtn: 'शिकायत के कदम देखें',
      guideTypeNote: 'बेहतर है browser में खुद cybercrime.gov.in टाइप करके खोलें, ताकि नाम पक्का रहे।',
      sfQ: {
        platform: 'कहाँ परेशान कर रहा है?',
        since: 'कब से हो रहा है?',
        what: 'क्या भेजा / क्या किया? (जो लागू हो चुनें)',
        fake: 'क्या यह fake profile लगता है?',
        leak: 'क्या फोटो/वीडियो leak करने की धमकी दी?',
        money: 'क्या पैसे माँगे या गए?'
      },
      sfOpt: {
        whatsapp: 'WhatsApp', instagram: 'Instagram', facebook: 'Facebook',
        telegram: 'Telegram', call_sms: 'Call / SMS', other: 'अन्य',
        today: 'आज से', days: 'कुछ दिनों से', weeks: 'हफ़्तों से', months: 'महीनों से',
        gande_msg: 'गंदे message', photo_video: 'गंदी photo/video', dhamki: 'धमकी',
        baar_baar: 'बार-बार message/call', fake_profile: 'मेरे नाम की fake profile'
      },
      sfSummary: function (parts) { return 'मुझे ऑनलाइन परेशान किया जा रहा है। ' + parts.join(' '); }
    },
    en: {
      brandSub: 'Cyber first aid · Not a government service', langLabel: 'Language', meteorBtn: 'Meteor shower',
      step1: 'Describe', step2: 'Check', step3: 'First step', step4: 'Complaint',
      kicker: 'One step at a time',
      hero1: 'Talk to', hero2: 'Kavach',
      callSub: 'No need to know what kind of fraud it is. Just say what happened.',
      callStart: 'Start call', callName: 'Kavach',
      callHonest: 'This call runs in your browser, not on a phone line. Your voice may go to the cloud through the browser\u2019s speech service.',
      typeInstead: 'Prefer to type?', callMute: 'Mute', callEnd: 'End call',
      callType: 'Type instead', capKavach: 'Kavach', capYou: 'You',
      callConnecting: 'Connecting to Kavach…', callListening: 'Listening — go ahead',
      callSpeaking: 'Speaking', callMuted: 'Muted — mic is off', callThinking: 'Thinking…',
      dograhRow: 'Anika voice ready · browser fallback',
      callDograh: 'Anika is connected — go ahead, what happened?',
      callWidgetFail: 'Anika voice could not connect, so this call is using the browser voice.',
      callMuteNA: 'There is no mute button in a Anika call. End the call to stop.',
      callEnded: 'Call ended',
      callNoMic: 'The mic is not available here. Type below instead — it works the same.',
      callPlanT: 'Your first step', callSeeSteps: 'See the steps',
      lede: 'I am Kavach, an AI assistant. Just say what happened.',
      greet1: 'What happened?', greet2: 'Tell it in your own words. Kavach works out the first step.',
      navNewCall: 'New call', navCall: 'Call', navFile: 'Check a file',
      navSafety: 'Women safety', navGuide: 'Filing guide', navLink: 'Check a link',
      navComplaint: 'Complaint form', navGuides: 'Scam guides',
      guidesKicker: 'Scam guides', guidesTitle: 'Know the trick before it reaches you',
      guidesLede: 'Eight common scams. Open one to see the warning signs and what to do. If it already happened to you, tell Kavach instead — first step first.',
      guideFlags: 'Warning signs', guideDo: 'What to do',
      ghWhenQ: 'When did the money leave?', ghWithin: 'Within 1 hour', ghDay: '1–24 hours ago',
      ghMore: 'More than a day', ghUnknown: 'Don’t know',
      ghProgress: function (a, b) { return a + ' / ' + b + ' steps done'; },
      sugFile: 'A file came on WhatsApp', sugMoney: 'Money left my account',
      sugSafety: 'Someone is troubling me', sugGuide: 'File the complaint',
      sugFileSub: 'Check it before you open it', sugMoneySub: 'Call 1930 first',
      sugSafetySub: 'Save proof, then report', sugGuideSub: 'cybercrime.gov.in, step by step',
      sugFilePill: 'Check', sugMoneyPill: '1930', sugSafetyPill: '112 · 181', sugGuidePill: '11 steps',
      composerPlaceholder: 'Describe what happened…',
      privacyShort: 'Gemini live: what you type goes to the server and Gemini. Offline: it stays on this device. Never type an OTP, PIN or password.',
      lcKicker: 'Check a link', lcTitle: 'Is this link safe to open?',
      lcLede: 'Paste the link, number or UPI ID. Kavach checks how it is built. Nothing leaves this device and the link is never opened.',
      lcLabel: 'Link / number / UPI ID', lcCheck: 'Check',
      lcLimit: 'These are only structural signs, not a safety guarantee. For bank or government work, always open the official website/app yourself, never from a received link.',
      lcToStory: 'Something already happened to me',
      lcStrong: 'Strong danger signs — do not open', lcSome: 'Some warning signs — be careful',
      lcNone: 'No warning signs found — still no guarantee',
      lcEmpty: 'First write the link, number or UPI ID.',
      c1t: 'Type what happened', c1s: 'In your own words, without speaking',
      c2t: 'I need help now', c2s: 'Threats, or money already gone',
      c3t: 'Prepare a complaint', c3s: 'Fill a private worksheet; you submit it yourself',
      privacyNote: 'No account, no sign-up. The badge in the sidebar shows if Gemini is live. Offline, everything stays on this device. Never type an OTP, PIN or password.',
      storyTitle: 'What happened?',
      storyHint: 'Write it like you would tell a friend. Leave out names, numbers, OTPs and passwords. No hurry.',
      storyLabel: 'What happened',
      storyPlaceholder: 'Example: A wedding card came from my uncle\u2019s number…',
      micBtn: 'Dictate',
      voiceBtn: 'Talk instead', stopVoice: 'Stop',
      voiceNote: 'Voice runs in your browser, not on a phone line. Audio may go to the cloud through the browser\u2019s speech service.',
      voiceGreeting: 'Hello, I am Kavach. Tell me, what happened.',
      voiceMore: 'Anything else?',
      voiceFail: 'I could not hear that. Type it below, or use the buttons.',
      modeLive: 'Gemini live', modeOffline: 'Offline help',
      thinking: 'Reading what you wrote…',
      chatToday: 'Today', chatCopy: 'Copy', chatCopied: 'Copied',
      chatRetry: 'Try again', chatLatest: 'New message',
      chatEmptyTitle: 'Your conversation starts here',
      chatEmptySub: 'Write what happened in your own words, or pick a starting point below.',
      followPlaceholder: 'Add or correct something…',
      attachFile: 'Check a file', dictate: 'Dictate',
      starterFile: 'A wedding card file came on WhatsApp, I have not opened it',
      starterMoney: 'Money was debited from my account',
      starterTrouble: 'Someone keeps troubling me again and again',
      hintPrefix: 'First step: ',
      micWarn: 'Dictation is your browser\u2019s service. Your voice may go to the cloud. Typing stays on this device.',
      micListening: 'Listening. Tap again to stop.',
      micError: 'Dictation did not work. Typing is fine.',
      examplesTitle: 'Not sure how to start? Pick an example. All fictional.',
      storySubmit: 'Continue', back: 'Back', backHome: 'Back to start', backStory: 'Edit what I wrote',
      emKicker: 'Do this first', emTitle: 'Right now',
      emCoercion: 'End the threatening call now. If your screen is being shared, stop it. Do not send money under pressure. Real police or banks never demand money like this.',
      emMoney: 'From another trusted phone, call 1930 now and also tell your bank. Paperwork later — this call first.',
      emCredential: 'You shared a code, so telling your bank now matters most. Call the bank\u2019s official number from a trusted phone. Do not write that code here.',
      emGeneral: 'If someone is threatening you, end the call and do not pay. If money was debited, call 1930 and your bank now from a trusted phone.',
      call1930: 'Call 1930',
      emNote: '1930 is India\u2019s national cyber helpline. Take your bank\u2019s number from the back of your card or the bank\u2019s official website — never from the suspicious message. No one can guarantee a refund, but reporting early helps.',
      emResume: 'Done. Continue',
      recapTitle: 'Did I get this right?', readAloud: 'Read aloud',
      oneQuestion: 'One question',
      q_money: 'Was money debited from your account, or did you send any?',
      q_file: 'Did you open that file, or install an app?',
      q_account: 'Did messages go from your number or account that you did not send?',
      q_credential: 'Did you tell anyone a code or password? (Do not write the code here)',
      fixTitle: 'Got something wrong? Fix it',
      fixNote: 'Change a fact and the steps change with it.',
      chipFile: 'The file or app', chipAccount: 'Your account', chipMoney: 'Money',
      chipRole: 'Who did it happen to?',
      v_received: 'Only received', v_opened: 'Opened it', v_installed: 'Installed app', v_unknown: 'Not sure',
      v_yes: 'Yes', v_no: 'No',
      v_self: 'Me', v_helper: 'A family member',
      checksum: function (w) { return 'Three-word code: ' + w.join(' · ') + ' — it holds no name, amount or private detail. You can tell a family member these three words to explain the situation.'; },
      recapConfirm: 'Yes. Show my first step',
      why: 'Why', howCheck: 'How to check',
      blockedKicker: 'Another way to do this',
      blockedDone: 'Done that way', blockedSkip: 'Skip this step',
      done: 'Done', cantDo: 'I can\u2019t do this', fixFact: 'Fix a fact',
      seePlan: 'See all steps',
      notResolved: 'Finishing every step does not mean the case is resolved. Only the bank\u2019s or portal\u2019s confirmation counts.',
      progress: function (a, b) { return 'Step ' + a + ' / ' + b; },
      afterTitle: 'What next?',
      afterLede: 'Filing a complaint is your choice. Do it when you are ready.',
      afterWsSub: 'Private worksheet — nothing is submitted automatically',
      familyT: 'Ask family for help', familyS: 'A short “please call me” message. No private details.',
      againT: 'Start over', againS: 'Clears everything on this device',
      familyKicker: 'Family help', familyTitle: 'Check the message first',
      familyLede: 'This message is not sent automatically. You choose who receives it. It contains no incident, amount or private detail.',
      familyMsg: 'Hello, I need your help with something important. Could you please call me? Thank you.',
      familyShare: 'Send to someone', familyCopy: 'Copy message',
      familyCopied: 'Copied. Now send it yourself to whoever you choose. Note: copied text can stay in your clipboard.',
      familyShareFail: 'Sharing did not open here. Tap “Copy the message” and send it yourself.',
      wsTitle: 'Complaint form',
      wsLede: 'This prepares your complaint. It does not file it. Leave anything you are unsure of blank.',
      wsWarn: 'Never write an OTP, PIN, password or full account number here.',
      wsSecPerson: 'You and the incident', wsSecMoney: 'Money details', wsSecSuspect: 'Suspect details and evidence',
      fReporter: 'Name of person filing', fRelation: 'Relation to victim',
      fVictim: 'Victim\u2019s name (if different)', fContact: 'Your contact number',
      fDate: 'Date of incident', fTime: 'Time (IST)', fPlace: 'Place / city',
      fChannel: 'How it happened', fCategory: 'Type of incident', fBank: 'Bank / wallet name',
      fTimeline: 'What happened, in order',
      wsMoneyNote: 'Amount demanded and amount debited are different things. Write each transaction from your bank record.',
      txAdd: 'Add a transaction', fVerified: 'Verified total amount (₹)', fPayCtx: 'How the money went',
      txBank: 'Bank / wallet', txMethod: 'Method (UPI/card…)', txRef: 'Reference / UTR', txDate: 'Date', txAmount: 'Amount (₹)',
      txRemove: 'Remove',
      reconcileOk: function (sum) { return 'Transactions add up to ₹' + sum + ' — matches your verified total.'; },
      reconcileSum: function (sum) { return 'Transactions add up to ₹' + sum + '. Check your bank record and write the verified total.'; },
      reconcileMismatch: function (sum, diff) { return 'Please check: transactions add up to ₹' + sum + ', which differs from your verified total by ₹' + diff + '. Recheck both — no figure will be changed for you.'; },
      fSuspect: 'Displayed number / name (as shown)', fEvidence: 'Evidence you have kept safe',
      fNarrative: 'Complaint narrative (your own words)',
      narrativeHint: function (n) { return n >= 200 ? 'Characters: ' + n + ' — the portal minimum (200) is met.' : 'Characters: ' + n + ' / 200 — the portal needs a narrative of at least 200 characters. What happened, when, and how you found out is enough.'; },
      wsReview: 'I have checked everything. This is only preparation; no complaint has been submitted.',
      reviewHint: 'Tick the box above before downloading. Any edit means checking again.',
      reviewNeeded: 'Please check everything and tick the box above first, then it will download.',
      wsExport: 'Download TXT', wsPrint: 'Print or PDF',
      wsExportNote: 'The downloaded file will say “NOT SUBMITTED”. It stays on your device — keep it safe.',
      handoffT: 'File it on the official site',
      handoffS: 'On the official portal, you do the login, identity check and evidence upload yourself. Kavach submits nothing for you.',
      handoffBtn: 'Open cybercrime.gov.in',
      suspectNote: 'If it was only an attempt and no money was lost, also look at the “Report Suspect” route on the portal.',
      resetAll: 'Clear everything',
      resetConfirm: 'Clear everything? Your account and worksheet will both be removed. Downloaded files will not be deleted.',
      resetSure: 'Sure? Everything will be cleared — yes, clear and start again',
      footer: 'Kavach is an independent AI assistant, not a bank, the police or the government. This is general guidance, not legal advice.',
      examples: [
        'A wedding card came from my uncle\u2019s number. I installed the app. Now people say the same file is going from my number. Someone demanded five thousand; I did not send it.',
        'I received a wedding card. I did not open it.',
        'He said if I cut the call they will arrest me.',
        'WhatsApp is not opening.'
      ],
      exportHead: 'Kavach — Complaint preparation worksheet (NOT SUBMITTED)',
      exportNote: 'This is private preparation. File the real complaint yourself at cybercrime.gov.in.',
      guidedKicker: 'Complaint form', guidedNext: 'Next', guidedSkip: 'Skip',
      guidedBack: 'Previous question',
      guidedPrivacy: 'OTP, PIN, password or ID will never be asked here. Answers stay on this device unless you yourself tap the n8n button.',
      guidedProgress: function (a, b) { return 'Question ' + a + ' / ' + b; },
      wsGuided: 'Answer questions', wsProforma: 'See the form',
      wsGuidedNote: 'One question at a time. At the end you get the form in the same order as the portal.',
      proformaKicker: 'Your form', proformaTitle: 'Ready to copy into the portal',
      proformaLede: 'Every field is in the portal\u2019s order. Tap Copy and paste into the same field on the portal. An empty field means the information is not known — nothing was invented.',
      copyBtn: 'Copy', copied: 'Copied', copyFail: 'Copy failed — select the text and copy it yourself', emptyField: '— blank (not known)',
      narrativeEditT: 'Edit the description', narrativeApply: 'Update the form',
      checklistT: 'Keep these ready',
      portalStepsT: 'Filing on cybercrime.gov.in',
      proformaDownload: 'Download TXT',
      n8nT: 'Build this with n8n?',
      n8nS: 'This is optional. Only when you tap the button do your answers go through the server to the n8n workflow, where nothing is stored. If you do not tap it, everything stays on this device.',
      n8nBtn: 'Build with n8n',
      n8nWorking: 'Sending to n8n…',
      n8nOk: 'Proforma made by n8n. The proforma above came from it.',
      n8nLocal: 'n8n is not available, so the proforma was made on this device. Nothing was sent out.',
      n8nConfirm: 'Your answers will go through the server to the n8n workflow. Nothing is stored there. Send?',
      n8nSure: 'Yes, send and build the proforma',
      backWorksheet: 'Back to the form',
      stageLabel: function (n) { return 'Stage ' + n; },
      c4t: 'Check a file', c4s: 'Check it without opening it',
      fcKicker: 'Check a file', fcTitle: 'Check the file before you open it',
      fcLocalBadge: 'Checked on this device only. The file is not uploaded and not opened.',
      fcLede: 'Choose the file. Kavach looks at its name and inner structure and reports danger signs. Nobody can see inside a password-locked file — online scanners cannot either — so a locked file always gets “unknown”, never “safe”.',
      fcDropMain: 'Drop the file here, or tap to pick one',
      fcDropSub: 'Up to 25 MB · the file will not be opened or run',
      fcReading: 'Reading the file… this happens on this device only.',
      fcTooBig: 'This file is over 25 MB, so it will not be checked here. Do not open it either — verify the sender another way.',
      fcError: 'The file could not be read. That is okay — do not open it, and tell what happened instead.',
      fcVerdictKicker: 'Result', fcSignalsT: 'What we found',
      fcNoSignals: 'No signs found. Still, do not open a file from an unknown sender — this check is not an antivirus and gives no guarantee of safety.',
      fcLimitNote: 'This check reads structure and name signs only; it never runs the file. What is inside a locked (password) file, no scanner can tell.',
      fcInstalledQ: 'Did you open this file and install the app?',
      fcToPlan: 'Show my next step',
      fcToComplaint: 'Add file name and hash to the complaint',
      fcAgain: 'Check another file',
      fcHashLabel: 'SHA-256 hash (for the complaint): ',
      fcSizeLabel: function (kb) { return kb + ' KB'; },
      fcEvidenceNote: function (name, hash, verdict) {
        return 'Suspect file: ' + name + ' | SHA-256: ' + hash + ' | Kavach local check: ' + verdict;
      },
      c5t: 'Someone is troubling me',
      c5s: 'Threats, obscene photos or repeated harassment — safety first, then complaint',
      sfKicker: 'Safety first. This is not your fault.',
      sfTitle: 'Someone is troubling you',
      sfAdvice: [
        'Do not reply. Arguments or apologies do not stop a harasser.',
        'Save evidence first: uncropped screenshots showing the message, username/profile link and date/time. Screen-record disappearing content. Do not delete the chat.',
        'After saving evidence, report and block on that platform.',
        'Even under a photo-leak threat, never pay — paying makes threats grow, not stop. If money was demanded or lost, also call 1930.',
        'Immediate danger: 112. Women helpline: 181.'
      ],
      sfCall112: 'Call 112 now', sfCall181: 'Women helpline 181',
      sfAnonNote: 'Anonymous reporting exists only in some categories — mainly sexual-content reports in the Women/Children section, and those cannot be tracked. Cyber bullying, stalking, sexting or fake profiles usually go under Other Cyber Crime.',
      sfQuestionsT: 'A few questions for the complaint',
      sfToProforma: 'Build my complaint',
      sfNcwNote: 'If the police do not listen, you can also complain to the National Commission for Women (NCW) at ncw.nic.in. For information: BNS section 78 (stalking), 79 and 351 (threats) — this is not legal advice.',
      afterPortalT: 'After you file',
      c6t: 'File the complaint',
      c6s: 'cybercrime.gov.in, step by step',
      guideKicker: 'Filing guide',
      guideTitle: 'File the complaint',
      guideLede: 'You submit the complaint yourself on cybercrime.gov.in. Every step is below, one at a time — slowly, no hurry. Kavach submits nothing for you.',
      guideOtpWarn: 'The OTP is entered only on the official website. Never tell the OTP to any person — banks and police never ask for OTP.',
      guidePrepT: 'Keep these ready',
      guideBtn: 'See the filing steps',
      guideTypeNote: 'Better to type cybercrime.gov.in yourself in the browser, so the name is certain.',
      sfQ: {
        platform: 'Where is the harassment happening?',
        since: 'Since when?',
        what: 'What was sent / done? (choose all that apply)',
        fake: 'Does it look like a fake profile?',
        leak: 'Was there a threat to leak photos/videos?',
        money: 'Was money demanded or lost?'
      },
      sfOpt: {
        whatsapp: 'WhatsApp', instagram: 'Instagram', facebook: 'Facebook',
        telegram: 'Telegram', call_sms: 'Call / SMS', other: 'Other',
        today: 'Since today', days: 'For a few days', weeks: 'For weeks', months: 'For months',
        gande_msg: 'Abusive messages', photo_video: 'Obscene photo/video', dhamki: 'Threats',
        baar_baar: 'Repeated messages/calls', fake_profile: 'Fake profile in my name'
      },
      sfSummary: function (parts) { return 'I am being harassed online. ' + parts.join(' '); }
    }
  };

  /* One action at a time: what, why, how to check, and a DIFFERENT route if blocked. */
  var ACTIONS = {
    end_coercion: {
      hi: { t: 'धमकी वाली कॉल अभी काटिए', w: 'दबाव में लिया गया फ़ैसला सबसे ख़तरनाक होता है। असली पुलिस या बैंक फ़ोन पर पैसे नहीं माँगते।', c: 'कॉल कट गई है और स्क्रीन शेयर बंद है। अब कोई आपको देख या सुन नहीं रहा।', b: 'कॉल काटना मुश्किल लग रहा है? फ़ोन को हवाई जहाज़ मोड (airplane mode) पर डाल दीजिए, या किसी अपने के पास जाकर फ़ोन उन्हें दे दीजिए। पैसे किसी हाल में न भेजें।' },
      en: { t: 'End the threatening call now', w: 'A decision taken under pressure is the most dangerous. Real police or banks never demand money on a call.', c: 'The call has ended and screen sharing is off. No one can see or hear you now.', b: 'Hard to cut the call? Put the phone on airplane mode, or hand the phone to someone you trust nearby. Do not send money in any case.' } },
    call_1930_bank: {
      hi: { t: '1930 और अपने बैंक को अभी कॉल कीजिए', w: 'जितनी जल्दी बैंक को पता चलेगा, पैसे रोकने की संभावना उतनी बढ़ेगी। यह काम कागज़ों से पहले है।', c: 'बैंक ने आपकी शिकायत दर्ज करके कोई संदर्भ नंबर दिया है — वह लिखकर रखिए।', b: 'ऐप नहीं खुल रहा? बैंक के कार्ड के पीछे छपा नंबर किसी दूसरे फ़ोन से मिलाइए। वह भी न हो तो नज़दीकी बैंक शाखा जाइए और वहाँ से 1930 पर कॉल कीजिए। आए हुए मैसेज का नंबर कभी न मिलाएँ।' },
      en: { t: 'Call 1930 and your bank right now', w: 'The sooner the bank knows, the better the chance of stopping the money. This comes before paperwork.', c: 'The bank has registered your complaint and given a reference number — write it down.', b: 'App not opening? Dial the number printed on the back of your bank card from another phone. If that fails, go to the nearest bank branch and call 1930 from there. Never dial a number from the suspicious message.' } },
    bank_credential: {
      hi: { t: 'बैंक को बताइए कि कोड साझा हुआ है', w: 'कोड जानने वाला आपके खाते तक पहुँच सकता है। बैंक खाता सुरक्षित कर सकता है।', c: 'बैंक ने पुष्टि की है कि खाता सुरक्षित किया गया या नया पासवर्ड तय हुआ।', b: 'बैंक का नंबर नहीं मिल रहा? कार्ड के पीछे का नंबर देखें, या शाखा जाकर आमने-सामने बताएँ। किसी अनजान नंबर पर फिर से कोड न बताएँ।' },
      en: { t: 'Tell your bank a code was shared', w: 'Whoever knows the code may reach your account. The bank can secure it.', c: 'The bank has confirmed the account is secured or a new password is set.', b: 'Cannot find the bank\u2019s number? Check the back of your card, or visit a branch and tell them in person. Never share a code again with an unknown number.' } },
    change_password: {
      hi: { t: 'किसी सुरक्षित फ़ोन से पासवर्ड बदलिए', w: 'वही पासवर्ड दूसरी जगह भी हो सकता है। बदलने से पुराना पासवर्ड बेकार हो जाता है।', c: 'नए पासवर्ड से लॉगिन हो रहा है और पुराने से नहीं।', b: 'लॉगिन नहीं हो रहा? उस सेवा की आधिकारिक “पासवर्ड भूल गए” प्रक्रिया इस्तेमाल कीजिए। किसी की मदद के नाम पर स्क्रीन शेयर या कोड न दें।' },
      en: { t: 'Change the password from a trusted phone', w: 'The same password may be used elsewhere. Changing it makes the old one useless.', c: 'You can log in with the new password, and not with the old one.', b: 'Cannot log in? Use that service\u2019s official “forgot password” process. Never share your screen or a code with anyone offering help.' } },
    isolate_device: {
      hi: { t: 'संदिग्ध फ़ोन का इंटरनेट बंद कीजिए, दूसरे फ़ोन से काम कीजिए', w: 'वह ऐप आपके फ़ोन से जानकारी भेज सकता है। इंटरनेट बंद करने से यह रुकता है, और सबूत भी बना रहता है।', c: 'उस फ़ोन में हवाई जहाज़ मोड चालू है या वाई-फ़ाई/डेटा बंद है। बैंक और ज़रूरी काम दूसरे फ़ोन से हो रहे हैं।', b: 'इंटरनेट बंद करना नहीं आ रहा? फ़ोन ही बंद करके रख दीजिए और किसी अपने के फ़ोन से आगे के कदम कीजिए। फ़ोन को मिटाएँ (reset) नहीं — सबूत चला जाएगा।' },
      en: { t: 'Turn off the suspect phone\u2019s internet; use another phone', w: 'That app may send information from your phone. Cutting the internet stops that, and keeps evidence intact.', c: 'Airplane mode is on, or Wi-Fi/data is off on that phone. Banking and important work happen on another phone.', b: 'Cannot turn off the internet? Switch the phone off completely and use a family member\u2019s phone for the next steps. Do not reset the phone — evidence would be lost.' } },
    whatsapp_recovery: {
      hi: { t: 'WhatsApp की आधिकारिक रिकवरी से अकाउंट वापस लीजिए', w: 'अकाउंट आपके हाथ में नहीं है, इसलिए लिंक किए डिवाइस देखने वाला कदम अभी संभव नहीं। आधिकारिक रास्ता ही सुरक्षित है।', c: 'आप अपने नंबर से फिर लॉगिन कर पा रहे हैं। उसके बाद दो-चरण सत्यापन (two-step verification) चालू कीजिए।', b: 'रिकवरी भी नहीं हो रही? पहले किसी दूसरे फ़ोन से अपने परिचितों को बता दीजिए कि आपके नंबर से आए मैसेज न खोलें। फिर किसी भरोसेमंद व्यक्ति के साथ बैठकर रिकवरी फिर कोशिश कीजिए। किसी को OTP न दें।' },
      en: { t: 'Recover WhatsApp through its official process', w: 'The account is not in your hands, so checking linked devices is not possible right now. The official route is the safe one.', c: 'You can log in with your number again. Then turn on two-step verification.', b: 'Recovery not working either? First, from another phone, warn your contacts not to open messages from your number. Then try recovery again sitting with someone you trust. Give your OTP to no one.' } },
    whatsapp_linked: {
      hi: { t: 'WhatsApp में लिंक किए डिवाइस जाँचिए', w: 'कोई और डिवाइस जुड़ा हो तो वही मैसेज भेज रहा हो सकता है। अनजान डिवाइस हटाने से यह रुकता है।', c: 'सूची में सिर्फ़ आपके अपने डिवाइस हैं, अनजान कोई नहीं।', b: 'WhatsApp नहीं खुल रहा? यह कदम छोड़िए — किसी दूसरे फ़ोन से परिचितों को चेतावनी दीजिए और आधिकारिक अकाउंट रिकवरी का रास्ता लीजिए।' },
      en: { t: 'Check linked devices in WhatsApp', w: 'Another linked device may be sending those messages. Removing unknown devices stops it.', c: 'The list shows only your own devices, nothing unknown.', b: 'WhatsApp not opening? Skip this step — warn your contacts from another phone and use the official account recovery route.' } },
    warn_contacts: {
      hi: { t: 'परिचितों को दूसरे माध्यम से चेतावनी दीजिए', w: 'आपके नंबर से गई फ़ाइल आपके अपनों को भी फँसा सकती है। समय पर चेतावनी उन्हें बचा सकती है।', c: 'कुछ परिचितों ने पुष्टि की है कि वे वह फ़ाइल नहीं खोलेंगे।', b: 'सबको बताना मुश्किल है? पहले उन्हीं को कॉल कीजिए जिनके बारे में पता है कि मैसेज गया। वह फ़ाइल आगे न भेजें — सिर्फ़ मुँह से बताएँ।' },
      en: { t: 'Warn your contacts through another channel', w: 'The file sent from your number can trap your own people too. A timely warning can save them.', c: 'A few contacts have confirmed they will not open that file.', b: 'Hard to reach everyone? Call first those you know received the message. Do not forward the file — just tell them in words.' } },
    two_step: {
      hi: { t: 'दो-चरण सत्यापन (two-step verification) चालू कीजिए', w: 'इसके बाद सिर्फ़ OTP से कोई आपका अकाउंट नहीं ले पाएगा — एक और गुप्त PIN लगेगा।', c: 'सेटिंग में दो-चरण सत्यापन चालू दिख रहा है। PIN किसी को न बताएँ।', b: 'सेटिंग नहीं मिल रही? यह कदम बाद के लिए छोड़ दीजिए और किसी भरोसेमंद व्यक्ति के साथ बैठकर कीजिए। तब तक कोई कोड किसी को न दें।' },
      en: { t: 'Turn on two-step verification', w: 'After this, an OTP alone cannot take your account — a secret PIN is also needed.', c: 'Settings show two-step verification is on. Tell the PIN to no one.', b: 'Cannot find the setting? Leave this for later and do it sitting with someone you trust. Until then, give no code to anyone.' } },
    opened_check: {
      hi: { t: 'जाँचिए कि कुछ चला या अनुमति दी गई थी', w: 'फ़ाइल खोलना और ऐप इंस्टॉल करना अलग बातें हैं। अगर कुछ इंस्टॉल नहीं हुआ और कोई कोड नहीं दिया, तो ख़तरा आमतौर पर कम होता है — पर पक्का कोई नहीं कह सकता।', c: 'फ़ोन की ऐप सूची में कोई अनजान नया ऐप नहीं है। Android पर Play Protect से जाँच भी कर सकते हैं।', b: 'जाँच करना नहीं आ रहा? फ़ोन किसी भरोसेमंद व्यक्ति या अधिकृत सर्विस सेंटर पर दिखाइए। तब तक बैंक का काम दूसरे फ़ोन से कीजिए और वह फ़ाइल आगे न भेजें।' },
      en: { t: 'Check whether anything ran or was allowed', w: 'Opening a file and installing an app are different things. If nothing installed and no code was shared, risk is usually lower — but no one can promise certainty.', c: 'The app list shows no unknown new app. On Android you can also run a Play Protect check.', b: 'Cannot check yourself? Show the phone to someone you trust or an authorised service centre. Until then, do banking on another phone and do not forward that file.' } },
    dont_open_verify: {
      hi: { t: 'फ़ाइल न खोलें, भेजने वाले से दूसरे माध्यम से पूछें', w: 'फ़ाइल खोले बिना ख़तरा आमतौर पर नहीं बढ़ता। परिचित का नंबर भी किसी और के हाथ में हो सकता है।', c: 'आपने भेजने वाले से कॉल या आमने-सामने पुष्टि कर ली है कि उन्होंने भेजा था या नहीं।', b: 'भेजने वाले से संपर्क नहीं हो रहा? फ़ाइल को ऐसे ही छोड़ दीजिए और न खोलें, न आगे भेजें। संदेह बना रहे तो पोर्टल पर “Report Suspect” देखें।' },
      en: { t: 'Do not open the file; verify the sender another way', w: 'Without opening it, the risk usually does not grow. Even a familiar number can be in someone else\u2019s hands.', c: 'You have confirmed by call or in person whether the sender really sent it.', b: 'Cannot reach the sender? Leave the file as it is — do not open or forward it. If suspicion remains, look at “Report Suspect” on the portal.' } },
    preserve_evidence: {
      hi: { t: 'सबूत संभालकर रखिए, मिटाइए नहीं', w: 'मैसेज, समय और बैंक रिकॉर्ड ही शिकायत की नींव हैं। फ़ाइल खोले बिना स्क्रीनशॉट ले सकते हैं।', c: 'स्क्रीनशॉट और बैंक SMS सुरक्षित जगह पर हैं, और कुछ मिटाया नहीं गया।', b: 'स्क्रीनशॉट लेना नहीं आ रहा? फ़ोन वैसे ही रखिए और किसी अपने से मदद लीजिए। जल्दबाज़ी में कुछ डिलीट न करें।' },
      en: { t: 'Keep the evidence safe; do not delete', w: 'Messages, times and bank records are the foundation of a complaint. You can screenshot without opening the file.', c: 'Screenshots and bank SMS are in a safe place, and nothing was deleted.', b: 'Cannot take a screenshot? Keep the phone as it is and take help from someone you trust. Do not delete anything in a hurry.' } },
    report_suspect: {
      hi: { t: 'चाहें तो “Report Suspect” से कोशिश की जानकारी दें', w: 'पैसे नहीं गए, फिर भी यह जानकारी दूसरों को बचा सकती है। यह आपकी मर्ज़ी है, ज़रूरी नहीं।', c: 'आपने तय कर लिया है कि जानकारी देनी है या नहीं।', b: 'पोर्टल समझ नहीं आ रहा? इसे छोड़ दीजिए — आपकी सुरक्षा के लिए ऊपर वाला कदम ही मुख्य है। बाद में किसी अपने के साथ कर सकते हैं।' },
      en: { t: 'If you wish, report the attempt via “Report Suspect”', w: 'No money was lost, but this information can protect others. It is your choice, not a duty.', c: 'You have decided whether to report it or not.', b: 'Portal feels confusing? Skip it — the step above is what protects you. You can do this later with someone you trust.' } },
    general_safe: {
      hi: { t: 'अभी कोई जोखिम भरा कदम न उठाएँ', w: 'आपकी बात से कोई पक्का ख़तरा साफ़ नहीं हुआ, और यह ठीक है। अनजान लिंक न खोलें, कोई कोड न बताएँ, दबाव में पैसे न भेजें।', c: 'आपने कोई फ़ाइल नहीं खोली, कोई कोड नहीं दिया और कोई पैसे नहीं भेजे।', b: 'मन में संदेह बना है? किसी भरोसेमंद व्यक्ति को बात बताइए, या 1930 पर सलाह के लिए कॉल कीजिए।' },
      en: { t: 'Take no risky step right now', w: 'No clear danger is established from your account, and that is okay. Do not open unknown links, share any code, or send money under pressure.', c: 'You have opened no file, shared no code and sent no money.', b: 'Still uneasy? Tell someone you trust, or call 1930 for advice.' } }
  };

  var I18N = window.KavachI18n || { LANGS: [], SHELL: {}, isSupported: function () { return false; }, locale: function () { return 'en-IN'; } };
  var lang = 'en'; /* English is the default UI language */
  try {
    var savedLang = window.localStorage && localStorage.getItem('kavach-lang');
    if (savedLang && I18N.isSupported(savedLang)) lang = savedLang;
    var urlLang = new URLSearchParams(location.search).get('lang');
    if (urlLang && I18N.isSupported(urlLang)) lang = urlLang;
  } catch (e) { /* private mode: stay on English default */ }
  function contentLang() { return (lang === 'hi' || lang === 'hinglish') ? 'hi' : 'en'; }
  var state = null;          /* extracted/corrected incident state */
  var approved = false;      /* recap approval; cleared on any correction */
  var plan = [];             /* ordered action ids */
  var planIndex = 0;
  var planStatus = {};       /* id -> done | blocked-done | skipped */
  var questionsLeft = [];
  var emergencyReturn = 'recap';
  var mode = 'offline_deterministic'; /* badge shows the REAL mode, always */
  var geminiRecap = null, geminiQuestion = null, geminiHint = '';
  var chatLang = null, chatPending = false, lastRecapShown = '', fullStory = '';
  var chatLastWho = null, chatLastAt = 0, chatLastDay = '', chatUnread = 0;
  var chatSpeakingBtn = null;
  function chatTime(d) {
    return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
  function chatNearBottom() {
    var box = $('chatThread'); if (!box) return true;
    var r = box.getBoundingClientRect();
    return r.bottom < window.innerHeight + 260;
  }
  function chatScrollLatest(force) {
    var box = $('chatThread'); if (!box) return;
    var last = box.lastElementChild; if (!last) return;
    if (force || chatNearBottom()) {
      chatUnread = 0; updateChatJump();
      var reduce = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      last.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'end' });
    } else {
      chatUnread++; updateChatJump();
    }
  }
  function updateChatJump() {
    var b = $('chatJump'); if (!b) return;
    b.hidden = chatUnread < 1;
    if (chatUnread >= 1)
      b.querySelector('.chat-jump-text').textContent =
        t().chatLatest + (chatUnread > 1 ? ' (' + chatUnread + ')' : '');
  }
  function chatIcon(paths) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none');
    s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '1.75');
    s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
    s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'ic');
    paths.forEach(function (d) {
      var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', d); s.appendChild(p);
    });
    return s;
  }
  /* F13: honest clipboard. done() fires only when a copy actually
     succeeded; otherwise fail() so the UI never claims "Copied". */
  function copyText(text, done, fail) {
    fail = fail || function () {};
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy') === true; } catch (e) { ok = false; }
      ta.remove();
      if (ok) done(); else fail();
    }
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  }
  function chatActions(text) {
    var bar = el('div', 'chat-actions');
    var copy = el('button', 'chat-act'); copy.type = 'button';
    copy.setAttribute('aria-label', t().chatCopy); copy.title = t().chatCopy;
    copy.appendChild(chatIcon(['M8 8h12v12H8z', 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2']));
    copy.addEventListener('click', function () {
      copyText(text, function () {
        copy.classList.add('is-done');
        copy.setAttribute('aria-label', t().chatCopied); copy.title = t().chatCopied;
        setTimeout(function () {
          copy.classList.remove('is-done');
          copy.setAttribute('aria-label', t().chatCopy); copy.title = t().chatCopy;
        }, 1600);
      }, function () {
        copy.setAttribute('aria-label', t().copyFail); copy.title = t().copyFail;
        setTimeout(function () {
          copy.setAttribute('aria-label', t().chatCopy); copy.title = t().chatCopy;
        }, 2600);
      });
    });
    var read = el('button', 'chat-act'); read.type = 'button';
    read.setAttribute('aria-label', t().readAloud); read.title = t().readAloud;
    read.appendChild(chatIcon(['M11 5 6 9H3v6h3l5 4z', 'M15.5 8.5a5 5 0 0 1 0 7', 'M18.4 5.6a9 9 0 0 1 0 12.8']));
    read.addEventListener('click', function () {
      if (chatSpeakingBtn === read && window.speechSynthesis) {
        speechSynthesis.cancel(); chatSpeakingBtn = null;
        read.classList.remove('is-done'); return;
      }
      if (chatSpeakingBtn) chatSpeakingBtn.classList.remove('is-done');
      chatSpeakingBtn = read; read.classList.add('is-done');
      speak(text, function () {
        if (chatSpeakingBtn === read) chatSpeakingBtn = null;
        read.classList.remove('is-done');
      }, chatLang);
    });
    bar.appendChild(copy); bar.appendChild(read);
    return bar;
  }
  function chatStarterChips(sendNow) {
    var wrap = el('div', 'chat-starters');
    [['starterFile'], ['starterMoney'], ['starterTrouble']].forEach(function (k) {
      var text = t()[k[0]];
      var b = el('button', 'chat-chip', text); b.type = 'button';
      b.addEventListener('click', function () {
        if (sendNow) { $('storyText').value = text; submitStory(); }
        else {
          var ta = $('homeStory'); ta.value = text;
          ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus();
        }
      });
      wrap.appendChild(b);
    });
    return wrap;
  }
  function renderChatEmpty() {
    var box = $('chatThread'); if (!box) return;
    box.textContent = '';
    chatLastWho = null; chatLastAt = 0; chatLastDay = ''; chatUnread = 0;
    updateChatJump();
    var empty = el('div', 'chat-empty'); empty.id = 'chatEmpty';
    var av = document.createElement('img');
    av.src = 'assets/logo-tile-192.png'; av.alt = ''; av.className = 'chat-empty-logo';
    empty.appendChild(av);
    empty.appendChild(el('p', 'chat-empty-title', t().chatEmptyTitle));
    empty.appendChild(el('p', 'chat-empty-sub', t().chatEmptySub));
    empty.appendChild(chatStarterChips(true));
    box.appendChild(empty);
  }
  function chatBubble(who, text, opts) {
    var box = $('chatThread'); if (!box || !text) return null;
    opts = opts || {};
    var empty = $('chatEmpty'); if (empty) empty.remove();
    var now = new Date();
    var day = now.toDateString();
    if (day !== chatLastDay) {
      chatLastDay = day; chatLastWho = null;
      var sep = el('div', 'chat-day');
      sep.appendChild(el('span', null, t().chatToday));
      box.appendChild(sep);
    }
    var grouped = who === chatLastWho && (now - chatLastAt) < 120000;
    var prev = box.querySelector('.chat-row:last-of-type');
    var row = el('div', 'chat-row chat-' + who + (grouped ? ' is-grouped' : ''));
    if (who === 'kavach') {
      var av = document.createElement('img');
      av.src = 'assets/logo-tile-192.png'; av.alt = ''; av.className = 'chat-avatar';
      row.appendChild(av);
      if (grouped && prev) {
        prev.classList.add('grouped-next');
        var prevAv = prev.querySelector('.chat-avatar');
        if (prevAv) prevAv.classList.add('is-hidden');
      }
    }
    var col = el('div', 'chat-col');
    var bubble = el('div', 'chat-bubble');
    bubble.appendChild(el('span', 'chat-text', text));
    var meta = el('span', 'chat-meta');
    meta.appendChild(el('span', 'chat-time', chatTime(now)));
    if (who === 'you') {
      var ticks = el('span', 'chat-ticks' + (chatPending ? ' is-sending' : ''),
        chatPending ? '✓' : '✓✓');
      ticks.setAttribute('aria-hidden', 'true');
      meta.appendChild(ticks);
    }
    bubble.appendChild(meta);
    col.appendChild(bubble);
    if (who === 'kavach') col.appendChild(chatActions(text));
    if (opts.retry) {
      var retry = el('button', 'chat-retry', t().chatRetry); retry.type = 'button';
      retry.addEventListener('click', function () { retryConverse(row); });
      col.appendChild(retry);
    }
    row.appendChild(col);
    box.appendChild(row);
    chatLastWho = who; chatLastAt = now.getTime();
    chatScrollLatest(who === 'you');
    return row;
  }
  function typingBubble(on) {
    var old = $('chatTyping'); if (old) old.remove();
    if (!on) return;
    var empty = $('chatEmpty'); if (empty) empty.remove();
    var box = $('chatThread');
    var prev = box.querySelector('.chat-row:last-of-type');
    var grouped = chatLastWho === 'kavach';
    var row = el('div', 'chat-row chat-kavach' + (grouped ? ' is-grouped' : ''));
    row.id = 'chatTyping';
    var av = document.createElement('img');
    av.src = 'assets/logo-tile-192.png'; av.alt = ''; av.className = 'chat-avatar';
    row.appendChild(av);
    if (grouped && prev) {
      var prevAv = prev.querySelector('.chat-avatar');
      if (prevAv) prevAv.classList.add('is-hidden');
    }
    var b = el('div', 'chat-bubble chat-typing');
    b.setAttribute('aria-label', t().thinking);
    var dots = el('span', 'chat-dots');
    dots.appendChild(el('span')); dots.appendChild(el('span')); dots.appendChild(el('span'));
    b.appendChild(dots);
    b.appendChild(el('span', 'chat-typing-text', t().thinking));
    row.appendChild(b); box.appendChild(row);
    chatScrollLatest(true);
  }
  function setChatPending(on) {
    chatPending = on; typingBubble(on);
    if (on) {
      var rows = document.querySelectorAll('.chat-you .chat-ticks');
      var last = rows[rows.length - 1];
      if (last) { last.classList.add('is-sending'); last.textContent = '✓'; }
    }
    if (!on) {
      document.querySelectorAll('.chat-ticks.is-sending').forEach(function (tk) {
        tk.classList.remove('is-sending'); tk.textContent = '✓✓';
      });
    }
    ['homeSend','storySubmit'].forEach(function(id){
      if ($(id)) $(id).disabled = on;
    });
    syncFollowSend();
  }
  function syncFollowSend() {
    var ta = $('followText'), btn = $('followSend');
    if (!ta || !btn) return;
    btn.disabled = chatPending || !ta.value.trim();
  }
  var revision = 0, voiceMode = false, voiceFails = 0, voiceAskedMore = false;
  var callActive = false, callMuted = false, callTimerId = null, callSecs = 0, callConnectId = null;

  function setMode(m) {
    mode = m === 'gemini_live' ? 'gemini_live' : 'offline_deterministic';
    var b = $('modeBadge');
    b.textContent = mode === 'gemini_live' ? t().modeLive : t().modeOffline;
    b.classList.toggle('is-live', mode === 'gemini_live');
  }
  if (/^https?:$/.test(location.protocol) && window.fetch) {
    fetch('/health').then(function (r) { return r.json(); })
      .then(function (h) { setMode(h && h.gemini_configured ? 'gemini_live' : 'offline_deterministic'); })
      .catch(function () { setMode('offline_deterministic'); });
  }

  function t() {
    var base = T[contentLang()];
    var shell = I18N.SHELL[lang];
    if (!shell) return base;
    var merged = {}; Object.keys(base).forEach(function (k) { merged[k] = base[k]; });
    Object.keys(shell).forEach(function (k) { merged[k] = shell[k]; });
    return merged;
  }
  /* Spoken greeting in the selected language (English: time of day, IST).
     No OTP/PIN warning in the greeting; that rule stays internal. */
  var greetedOnce = false; /* greet only the first turn of a case */
  function voiceGreeting() {
    return (C && C.greetingFor) ? C.greetingFor(lang, new Date()) : t().voiceGreeting;
  }
  function greetOnceSpeak(done) {
    if (greetedOnce) { if (done) done(); return; }
    greetedOnce = true;
    speak(voiceGreeting(), done);
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* Lucide icons (ISC licence), paths verbatim from lucide-static. */
  var ICON_PATHS = {
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    'trash-2': '<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    check: '<path d="M20 6 9 17l-5-5"/>'
  };
  function icon(name) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'lucide lucide-' + name + ' ic');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.75');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = ICON_PATHS[name] || '';
    return svg;
  }

  /* ---------- language ---------- */
  function applyLang() {
    if (typeof resetArmed !== 'undefined' && resetArmed) disarmReset();
    document.documentElement.lang = lang === 'hinglish' ? 'hi' : lang;
    document.title = 'Kavach — What happened?';
    $('brandSub').textContent = t().brandSub;
    var sel = $('langSelect'); if (sel && sel.value !== lang) sel.value = lang;
    try { localStorage.setItem('kavach-lang', lang); } catch (e) {}
    document.querySelectorAll('[data-i18n]').forEach(function (n) {
      var v = t()[n.getAttribute('data-i18n')];
      if (typeof v === 'string') n.textContent = v;
    });
    $('storyText').placeholder = t().storyPlaceholder;
    if ($('homeStory')) $('homeStory').placeholder = t().composerPlaceholder;
    if ($('followText')) $('followText').placeholder = t().followPlaceholder;
    if ($('followAttach')) {
      $('followAttach').setAttribute('aria-label', t().attachFile);
      $('followAttach').title = t().attachFile;
    }
    if ($('followMic')) {
      $('followMic').setAttribute('aria-label', t().dictate);
      $('followMic').title = t().dictate;
    }
    if ($('homeStarters')) {
      $('homeStarters').textContent = '';
      $('homeStarters').appendChild(chatStarterChips(false));
    }
    if ($('chatEmpty')) renderChatEmpty();
    $('familyMsg').textContent = t().familyMsg;
    renderExamples(); setMode(mode);
    updateNarrativeHint(); updateReconcile(); renderTxLabels();
    if (state) renderRecap(false);
    if (typeof fcResult !== 'undefined' && fcResult && $('screen-filecheck').classList.contains('is-on')) renderFileCheck();
    if ($('screen-safety').classList.contains('is-on')) renderSafety();
    renderGuide();
    if ($('screen-guides').classList.contains('is-on')) renderGuides();
    if (!$('goldenHour').hidden) renderGoldenHour();
    if (plan.length) renderAction();
    if (guidedQueue.length && $('screen-guided').classList.contains('is-on')) renderGuided();
    if (currentProforma && $('screen-proforma').classList.contains('is-on') && guidedAnswers) {
      var v = C.validateComplaint(guidedAnswers);
      renderProforma(C.buildProforma(v.ok ? v.answers : guidedAnswers, contentLang()));
    }
  }
  if ($('langSelect')) $('langSelect').addEventListener('change', function () {
    if (I18N.isSupported(this.value)) { lang = this.value; applyLang(); }
  });

  /* ---------- screens ---------- */
  var STEP_OF = { home: 1, call: 1, story: 1, emergency: 1, recap: 2, action: 3, after: 4, family: 4, worksheet: 4, guided: 4, proforma: 4, filecheck: 2, safety: 1, guide: 4, linkcheck: 2, guides: 1 };
  function show(name) {
    document.body.setAttribute('data-screen', name);
    ['home', 'call', 'story', 'emergency', 'recap', 'action', 'after', 'family', 'worksheet', 'guided', 'proforma', 'filecheck', 'safety', 'guide', 'linkcheck', 'guides'].forEach(function (s) {
      $('screen-' + s).classList.toggle('is-on', s === name);
    });
    var step = STEP_OF[name];
    document.querySelectorAll('#stepList li').forEach(function (li) {
      var n = Number(li.getAttribute('data-step'));
      li.classList.toggle('is-on', n === step);
      li.classList.toggle('is-done', n < step);
    });
    var NAV_OF = { home: 'navCall', call: 'navCall', story: 'navCall', emergency: 'navCall',
      recap: 'navCall', action: 'navCall', after: 'goWorksheet', family: 'goWorksheet',
      worksheet: 'goWorksheet', guided: 'goWorksheet', proforma: 'goWorksheet',
      filecheck: 'goFileCheck', safety: 'goSafety', guide: 'goGuide', linkcheck: 'goLinkCheck', guides: 'goScamGuides' };
    document.querySelectorAll('.side-item').forEach(function (b) {
      var on = b.id === NAV_OF[name];
      b.classList.toggle('is-active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    var h = document.querySelector('#screen-' + name + ' h1, #screen-' + name + ' h2');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
  document.querySelectorAll('[data-back]').forEach(function (b) {
    b.addEventListener('click', function () { show(b.getAttribute('data-back')); });
  });
  if ($('goStory')) $('goStory').addEventListener('click', function () { show('story'); });
  /* home composer (Gemini-style): type on home, send goes straight to triage */
  function homeSend() {
    var v = $('homeStory').value.trim();
    if (!v) { show('story'); $('storyText').focus(); return; }
    $('storyText').value = v;
    submitStory();
  }
  $('homeSend').addEventListener('click', homeSend);
  $('homeStory').addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
      e.preventDefault(); homeSend();
    }
  });
  $('homeMic').addEventListener('click', function () { startCall(); });
  $('goEmergency').addEventListener('click', function () { openEmergency(null, 'home'); });
  $('goWorksheet').addEventListener('click', function () { startGuided(); });
  $('goFileCheck').addEventListener('click', function () { show('filecheck'); });
  $('goSafety').addEventListener('click', function () { renderSafety(); show('safety'); });
  $('afterWorksheet').addEventListener('click', function () { prefillWorksheet(); startGuided(); });
  $('afterFamily').addEventListener('click', function () { show('family'); });
  $('afterAgain').addEventListener('click', resetAll);
  /* ---------- website guide (prep + 11 steps + after) ---------- */
  var guideReturn = 'home';
  function renderGuide() {
    var g = C.websiteGuide(contentLang());
    var fill = function (id, items) {
      var box = $(id); if (!box) return; box.textContent = '';
      items.forEach(function (x) { box.appendChild(el('li', null, x)); });
    };
    fill('guidePrep', g.prep); fill('guideSteps', g.steps); fill('guideAfter', g.after);
    if ($('guideSource')) $('guideSource').textContent = g.source;
  }
  function openGuide(from) { guideReturn = from; renderGuide(); show('guide'); }
  $('goGuide').addEventListener('click', function () { openGuide('home'); });
  $('afterGuide').addEventListener('click', function () { openGuide('after'); });
  $('actionGuide').addEventListener('click', function () { openGuide('action'); });
  $('proformaGuide').addEventListener('click', function () { openGuide('proforma'); });
  $('guideBack').addEventListener('click', function () { show(guideReturn); });

  /* ---------- Gemini shell: sidebar, drawer, suggestions ---------- */
  function closeDrawer() {
    $('sidebar').classList.remove('open'); $('scrim').hidden = true;
    $('hamburger').setAttribute('aria-expanded', 'false');
  }
  $('hamburger').addEventListener('click', function () {
    var open = $('sidebar').classList.toggle('open');
    $('scrim').hidden = !open;
    $('hamburger').setAttribute('aria-expanded', String(open));
  });
  $('scrim').addEventListener('click', closeDrawer);
  if ($('sideClose')) $('sideClose').addEventListener('click', closeDrawer);
  document.querySelectorAll('.side-item, .new-call').forEach(function (b) {
    b.addEventListener('click', closeDrawer);
  });
  $('navNewCall').addEventListener('click', function () { startCall(); });
  $('navCall').addEventListener('click', function () { startCall(); });
  $('sugFile').addEventListener('click', function () { show('filecheck'); });
  $('sugSafety').addEventListener('click', function () { renderSafety(); show('safety'); });
  $('sugGuide').addEventListener('click', function () { openGuide('home'); });
  $('goLinkCheck').addEventListener('click', function () { show('linkcheck'); });
  /* scam guides: 8 cards, expandable, textContent only */
  function renderGuides() {
    var box = $('guidesList'); if (!box || !C.scamGuides) return;
    box.textContent = '';
    C.scamGuides(contentLang()).forEach(function (g, i) {
      var card = el('details', 'guide-card');
      var sum = el('summary', 'guide-sum');
      sum.appendChild(el('span', 'guide-no mono', '0' + (i + 1)));
      sum.appendChild(el('span', 'guide-name', g.title));
      card.appendChild(sum);
      var body = el('div', 'guide-body');
      body.appendChild(el('h3', 'h3', t().guideFlags));
      var ul = el('ul', 'check-list');
      g.flags.forEach(function (f) { ul.appendChild(el('li', null, f)); });
      body.appendChild(ul);
      body.appendChild(el('h3', 'h3', t().guideDo));
      var ol = el('ol', 'plan-list guide-steps');
      g.do.forEach(function (d) { ol.appendChild(el('li', null, d)); });
      body.appendChild(ol);
      card.appendChild(body);
      box.appendChild(card);
    });
  }
  $('goScamGuides').addEventListener('click', function () { renderGuides(); show('guides'); });

  /* Golden Hour checklist in the money-loss emergency flow */
  var ghMinutes = null, ghDone = {};
  function renderGoldenHour() {
    var box = $('goldenHour'); if (!box || !C.goldenHour) return;
    var g = C.goldenHour(contentLang(), ghMinutes);
    $('ghTitle').textContent = g.title;
    $('ghWhenQ').textContent = t().ghWhenQ;
    var labels = [t().ghWithin, t().ghDay, t().ghMore, t().ghUnknown];
    box.querySelectorAll('[data-gh-min]').forEach(function (b, i) {
      b.textContent = labels[i];
      var v = b.getAttribute('data-gh-min');
      b.classList.toggle('is-on', (v === '' && ghMinutes === null) ||
        (v !== '' && Number(v) === ghMinutes));
    });
    $('ghMsg').textContent = g.message;
    var list = $('ghSteps'); list.textContent = '';
    g.steps.forEach(function (step, i) {
      var li = el('li', 'gh-step' + (ghDone[i] ? ' is-done' : ''));
      var lab = el('label', 'gh-check');
      var cb = document.createElement('input');
      cb.type = 'checkbox'; cb.checked = !!ghDone[i];
      cb.setAttribute('aria-label', step);
      cb.addEventListener('change', function () {
        ghDone[i] = cb.checked;
        li.classList.toggle('is-done', cb.checked);
        var done = g.steps.filter(function (_, j) { return ghDone[j]; }).length;
        $('ghProgress').textContent = t().ghProgress(done, g.steps.length);
      });
      lab.appendChild(cb);
      lab.appendChild(el('span', null, step));
      li.appendChild(lab);
      list.appendChild(li);
    });
    var done = g.steps.filter(function (_, i) { return ghDone[i]; }).length;
    $('ghProgress').textContent = t().ghProgress(done, g.steps.length);
  }
  document.querySelectorAll('[data-gh-min]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-gh-min');
      ghMinutes = v === '' ? null : Number(v);
      renderGoldenHour();
    });
  });
  $('lcToStory').addEventListener('click', function () { show('story'); });

  /* link/number/UPI structural check — local only, link never opened */
  function checkLink(raw) {
    var hi = contentLang() === 'hi', s = raw.trim(), sig = [];
    function add(level, h, e) { sig.push({ level: level, text: hi ? h : e }); }
    var digits = s.replace(/\D/g, '');
    if (/^[\w.+-]+@[a-zA-Z]{2,}$/.test(s) && !/\./.test(s.split('@')[1])) {
      add('med', 'यह UPI ID जैसी लगती है। पैसे माँगने वाला QR/ID कभी scan करके PIN न डालें — PIN सिर्फ़ पैसे भेजने पर लगता है।',
          'This looks like a UPI ID. Never enter your PIN to "receive" money — PIN is only for sending.');
      return sig;
    }
    if (/^\+?[\d\s-]{10,15}$/.test(s) && digits.length >= 10) {
      if (/^(\+91|91|0)?[6-9]\d{9}$/.test(digits)) add('low', 'नंबर का आकार सामान्य भारतीय मोबाइल जैसा है — फिर भी अनजान नंबर पर OTP/PIN कभी न बताएँ।', 'The number shape looks like a normal Indian mobile — still never share OTP/PIN with an unknown caller.');
      else add('med', 'नंबर का आकार सामान्य भारतीय मोबाइल जैसा नहीं है।', 'The number shape does not look like a normal Indian mobile.');
      return sig;
    }
    var host = s.replace(/^https?:\/\//i, '').split(/[/?#]/)[0].toLowerCase();
    if (!host || host.indexOf('.') < 0) { add('med', 'यह पूरा link नहीं लग रहा। आधा-अधूरा link मत खोलें।', 'This does not look like a complete link. Do not open partial links.'); return sig; }
    if (/^\d+\.\d+\.\d+\.\d+/.test(host)) add('high', 'Link में website के नाम की जगह सिर्फ़ नंबर (IP) है — बैंक/सरकार ऐसे link नहीं भेजते।', 'The link uses a raw IP number instead of a website name — banks/government do not send such links.');
    if (s.indexOf('@') > -1 && s.indexOf('@') < s.indexOf(host)) add('high', 'Link में @ का खेल है — असली website @ के बाद वाली होती है, पहले वाली नहीं।', 'The link hides the real site after an @ sign.');
    var tld = host.split('.').pop();
    if (['xyz','top','click','loan','win','buzz','icu','rest','quest'].indexOf(tld) > -1)
      add('high', 'Link का अंत (.' + tld + ') अक्सर ठगी वाली sites में मिलता है।', 'The link ending (.' + tld + ') is common in scam sites.');
    var brands = ['sbi','hdfc','icici','axis','paytm','phonepe','gpay','amazon','flipkart','irctc','uidai','aadhaar','incometax','cybercrime','rbi','npci','whatsapp','telegram','instagram','facebook'];
    var official = ['sbi.co.in','onlinesbi.sbi','hdfcbank.com','icicibank.com','axisbank.com','paytm.com','phonepe.com','amazon.in','flipkart.com','irctc.co.in','uidai.gov.in','incometax.gov.in','cybercrime.gov.in','rbi.org.in','npci.org.in','whatsapp.com','telegram.org','instagram.com','facebook.com'];
    brands.forEach(function (b) {
      if (host.indexOf(b) > -1 && official.indexOf(host) < 0 && !official.some(function (o) { return host.endsWith('.' + o); }))
        add('high', 'नाम में "' + b + '" है पर website आधिकारिक नहीं है — नकली site का सबसे आम संकेत।', 'The name contains "' + b + '" but it is not the official website — the most common fake-site sign.');
    });
    if (/(kyc|verify|update|refund|reward|prize|winner|free|urgent|block|suspend|login-secure|claim)/.test(host))
      add('med', 'Link के नाम में डर/लालच वाले शब्द हैं (KYC, refund, prize जैसे) — ठग यही शब्द इस्तेमाल करते हैं।', 'The link name uses fear/greed words (KYC, refund, prize) — scammers use exactly these.');
    if (['bit.ly','tinyurl.com','t.co','goo.gl','rb.gy','cutt.ly','shorturl.at'].indexOf(host) > -1)
      add('med', 'यह छोटा किया हुआ link है — असली website छिपी हुई है।', 'This is a shortened link — the real website is hidden.');
    if (host.split('.').length > 3) add('med', 'Link में बहुत सारे हिस्से हैं — असली नाम सबसे अंत में होता है, ध्यान से देखें।', 'The link has many parts — the real name is at the very end.');
    if (/^http:\/\//i.test(s)) add('med', 'Link http से शुरू होता है, https से नहीं — जानकारी सुरक्षित नहीं रहेगी।', 'The link starts with http, not https — information would not be protected.');
    return sig;
  }
  $('lcCheck').addEventListener('click', function () {
    var v = $('lcInput').value.trim();
    var box = $('lcResult'), list = $('lcSignals');
    box.hidden = false; list.textContent = '';
    if (!v) { $('lcVerdict').textContent = t().lcEmpty; $('lcVerdictCard').className = 'verdict-card v-unknown'; return; }
    var sig = checkLink(v);
    var strong = sig.some(function (x) { return x.level === 'high'; });
    var some = sig.some(function (x) { return x.level === 'med'; });
    $('lcVerdict').textContent = strong ? t().lcStrong : (some ? t().lcSome : t().lcNone);
    $('lcVerdictCard').className = 'verdict-card ' + (strong ? 'v-strong' : (some ? 'v-some' : 'v-unknown'));
    sig.forEach(function (x) { list.appendChild(el('li', 'sig-' + x.level, x.text)); });
  });


  /* ---------- examples (fictional) ---------- */
  function renderExamples() {
    var box = $('exampleBtns'); box.textContent = '';
    t().examples.forEach(function (ex) {
      var b = el('button', 'example-btn', ex.length > 52 ? ex.slice(0, 52) + '…' : ex);
      b.type = 'button'; b.title = ex;
      b.addEventListener('click', function () { $('storyText').value = ex; $('storyText').focus(); });
      box.appendChild(b);
    });
  }

  /* ---------- speech: visibly labelled browser service, may be cloud ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var recog = null, listening = false;
  if (SR) {
    $('micBtn').hidden = false; $('micWarn').hidden = false;
    $('voiceBtn').hidden = false; $('voiceNote').hidden = false;
  }
  function stopVoice() {
    voiceMode = false;
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (recog && listening) { try { recog.stop(); } catch (e) {} }
    $('stopVoiceBtn').hidden = true;
  }
  $('stopVoiceBtn').addEventListener('click', stopVoice);
  function listenOnce(onSaid) {
    if (!SR) return;
    if (window.speechSynthesis) speechSynthesis.cancel(); /* barge-in */
    recog = new SR();
    recog.lang = I18N.locale(lang);
    recog.interimResults = true;
    var got = false;
    recog.onstart = function () {
      listening = true; $('micStatus').textContent = t().micListening;
      if (callActive && !callMuted) setCallState('listening');
    };
    recog.onresult = function (e) {
      var last = e.results[e.results.length - 1];
      if (callActive) setCapYou(last[0].transcript);
      if (!last.isFinal) return;
      got = true; voiceFails = 0;
      $('micStatus').textContent = '';
      onSaid(last[0].transcript);
    };
    var failed = false;
    recog.onerror = function () { if (!failed) { failed = true; voiceFail(); } };
    recog.onend = function () {
      listening = false;
      /* onerror is always followed by onend: count one failure once,
         else the first mic error instantly exhausts both retries. */
      if (!got && !failed && voiceMode && !callMuted) voiceFail(); /* silence is never treated as "no" */
    };
    try { recog.start(); } catch (e) { voiceFail(); }
  }
  function voiceFail() {
    if (!voiceMode) { $('micStatus').textContent = t().micError; return; }
    voiceFails++;
    if (voiceFails === 1 && !voiceAskedMore) {
      voiceAskedMore = true;
      $('micStatus').textContent = t().voiceMore;
      speak(t().voiceMore, function () {
        if (voiceMode) listenOnce(voiceSaid);
      });
    } else if (callActive) {
      $('micStatus').textContent = t().voiceFail;
      callFallback(t().callNoMic);
    } else {
      $('micStatus').textContent = t().voiceFail; /* offer text/buttons */
      stopVoice(); $('storyText').focus();
    }
  }
  function voiceSaid(said) {
    var box = $('storyText');
    box.value = (box.value ? box.value.replace(/\s+$/, '') + ' ' : '') + said;
    submitStory();
  }
  $('voiceBtn').addEventListener('click', function () {
    voiceMode = true; voiceFails = 0; voiceAskedMore = false;
    $('stopVoiceBtn').hidden = false;
    greetOnceSpeak(function () { if (voiceMode) listenOnce(voiceSaid); });
  });
  $('micBtn').addEventListener('click', function () {
    if (listening && recog) { recog.stop(); return; }
    recog = new SR();
    recog.lang = I18N.locale(lang);
    recog.interimResults = false;
    recog.onstart = function () { listening = true; $('micStatus').textContent = t().micListening; };
    recog.onresult = function (e) {
      var said = e.results[0][0].transcript;
      var box = $('storyText');
      box.value = (box.value ? box.value.replace(/\s+$/, '') + ' ' : '') + said;
      $('micStatus').textContent = '';
    };
    recog.onerror = function () { $('micStatus').textContent = t().micError; };
    recog.onend = function () { listening = false; if ($('micStatus').textContent === t().micListening) $('micStatus').textContent = ''; };
    try { recog.start(); } catch (e) { $('micStatus').textContent = t().micError; }
  });
  /* Best available browser voice: natural/neural Hindi first, never the
     first robotic default. Voice choice is pending vikram's pick
     (Dograh Anika is the call voice; this is only the fallback). */
  var cachedVoices = [];
  function refreshVoices() {
    if (window.speechSynthesis) cachedVoices = speechSynthesis.getVoices() || [];
  }
  if (window.speechSynthesis) {
    refreshVoices();
    if (speechSynthesis.addEventListener) {
      speechSynthesis.addEventListener('voiceschanged', refreshVoices);
    }
  }
  function bestVoice(locale) {
    if (!cachedVoices.length) refreshVoices();
    var want = locale.toLowerCase(), base = want.split('-')[0];
    var best = null, bestScore = -1;
    cachedVoices.forEach(function (v) {
      var vl = (v.lang || '').toLowerCase().replace('_', '-');
      var name = (v.name || '').toLowerCase();
      var score = 0;
      if (vl === want) score += 40; else if (vl.split('-')[0] === base) score += 25;
      else return;
      if (/natural|neural|online/.test(name)) score += 30;
      if (/google/.test(name)) score += 20;
      if (/veena|lekha|heera|kalpana|swara|ananya|female/.test(name)) score += 12;
      if (/microsoft/.test(name)) score += 6;
      if (v.localService === false) score += 4;
      if (score > bestScore) { bestScore = score; best = v; }
    });
    return best;
  }
  function speak(text, onDone, langOverride) {
    if (callActive) { setCapKavach(text); setCallState('speaking'); }
    if (!window.speechSynthesis) { if (onDone) onDone(); return; }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(C && C.spokenText ? C.spokenText(text) : String(text).replace(/1930/g, 'one nine three zero')); /* caption keeps 1930, voice says one nine three zero */
    u.lang = I18N.locale(langOverride && I18N.isSupported(langOverride) ? langOverride : lang);
    u.rate = 0.95; u.pitch = 1.0;
    var voice = bestVoice(u.lang);
    if (voice) u.voice = voice;
    u.onend = u.onerror = function () { if (onDone) onDone(); };
    speechSynthesis.speak(u);
  }

  /* Call stage lives on <body>: full-screen Gemini Live surface, never
     trapped inside the main panel or under the sidebar. */
  document.body.appendChild($('screen-call'));

  /* ---------- CALL screen: end-to-end calling agent (browser voice) ---------- */
  function setCallState(s) {
    var scr = $('screen-call'); if (!scr) return;
    scr.setAttribute('data-call-state', s);
    var label = { connecting: t().callConnecting, listening: t().callListening,
      speaking: t().callSpeaking, muted: t().callMuted, ended: t().callEnded,
      thinking: t().callThinking }[s];
    if (label) $('callStatus').textContent = label;
  }
  function setCapKavach(text) { $('capKavach').textContent = text; }
  function setCapYou(text) { $('capYouWrap').hidden = false; $('capYou').textContent = text; }
  function callFallback(msg) {
    var f = $('callFallback'); f.hidden = false; f.textContent = msg;
    setCallState('muted');
  }
  function fmtTimer(s) {
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }
  /* Dograh headless widget: Anika voice over WebRTC, Gemini brain once
     vikram adds the Gemini key inside Dograh. Present only when the
     embed snippet in index.html loaded. Never faked: any failure falls
     back to the browser voice loop with an honest line on screen. */
  var dograhMode = false, dograhConnected = false, dograhWired = false,
      dograhTimerId = null, dograhStatus = 'not loaded', dograhError = '';
  function dograhWidget() {
    var w = window.DograhWidget;
    return (w && typeof w.start === 'function' && typeof w.end === 'function')
      ? w : null;
  }
  function dograhDiag() {
    var d = $('callDiag'); if (!d) return;
    d.textContent = 'Anika voice: ' + (dograhWidget() ? 'loaded' : 'not loaded') +
      ' \u00b7 status: ' + dograhStatus +
      (dograhError ? ' \u00b7 error: ' + dograhError : '');
  }
  function wireDograh(w) {
    if (dograhWired) return; dograhWired = true;
    if (w.onCallStart) w.onCallStart(function () {
      dograhStatus = 'connecting'; dograhDiag();
    });
    if (w.onStatusChange) w.onStatusChange(function (status, text) {
      dograhStatus = status + (text ? ' (' + text + ')' : ''); dograhDiag();
      if (status === 'failed' && callActive && dograhMode && !dograhConnected) {
        dograhFallback(text || 'connection failed');
      }
    });
    if (w.onCallConnected) w.onCallConnected(function () {
      dograhStatus = 'connected'; dograhDiag();
      if (!callActive || !dograhMode) return;
      dograhConnected = true;
      if (dograhTimerId) { clearTimeout(dograhTimerId); dograhTimerId = null; }
      setCapKavach(t().callDograh);
      setCallState('listening');
    });
    if (w.onError) w.onError(function (err) {
      dograhError = (err && err.message) ? err.message : String(err || 'unknown error');
      dograhStatus = 'error'; dograhDiag();
      if (callActive && dograhMode && !dograhConnected) dograhFallback(dograhError);
    });
    if (w.onCallDisconnected) w.onCallDisconnected(function () {
      dograhStatus = 'disconnected'; dograhDiag();
    });
    if (w.onCallEnd) w.onCallEnd(function () {
      dograhStatus = 'ended'; dograhDiag();
      if (!callActive || !dograhMode) return;
      if (!dograhConnected) { dograhFallback(dograhError || 'call ended before connecting'); return; }
      endCall('home'); /* agent side ended the call */
    });
  }
  /* Widget loads async: register callbacks once it exists (docs timing
     rule: window load listener; poll as belt and braces). */
  function registerDograh() {
    var w = dograhWidget();
    if (w) { dograhStatus = 'idle'; wireDograh(w); dograhDiag(); return; }
    var tries = 0;
    var iv = setInterval(function () {
      var ww = dograhWidget();
      if (ww) { clearInterval(iv); dograhStatus = 'idle'; wireDograh(ww); dograhDiag(); }
      else if (++tries > 40) { clearInterval(iv); dograhStatus = 'not loaded (script blocked or offline)'; dograhDiag(); }
    }, 250);
  }
  if (document.readyState === 'complete') registerDograh();
  else window.addEventListener('load', registerDograh);
  function dograhFallback(reason) {
    if (!callActive || !dograhMode) return;
    dograhMode = false; dograhConnected = false;
    if (dograhTimerId) { clearTimeout(dograhTimerId); dograhTimerId = null; }
    var f = $('callFallback'); f.hidden = false;
    f.textContent = t().callWidgetFail +
      '';
    dograhDiag();
    startBrowserCall();
  }
  function startBrowserCall() {
    if (!SR) { callFallback(t().callNoMic); return; }
    greetOnceSpeak(function () {
      if (callActive && !callMuted && !dograhMode) listenOnce(voiceSaid);
    });
  }
  function startCall() {
    callActive = true; callMuted = false; voiceMode = true;
    voiceFails = 0; voiceAskedMore = false; callSecs = 0;
    dograhMode = false; dograhConnected = false;
    $('callTimer').textContent = '00:00';
    $('callFallback').hidden = true; $('callPlan').hidden = true;
    $('capYouWrap').hidden = true; $('capYou').textContent = '';
    $('callMute').classList.remove('is-on');
    $('callMute').setAttribute('aria-pressed', 'false');
    setCapKavach(greetedOnce ? '' : voiceGreeting());
    setCallState('connecting');
    show('call');
    if (callTimerId) clearInterval(callTimerId);
    callTimerId = setInterval(function () {
      callSecs++; $('callTimer').textContent = fmtTimer(callSecs);
    }, 1000);
    dograhError = ''; dograhDiag();
    var w = dograhWidget();
    if (w) {
      /* start() synchronously inside the click handler: no await or
         setTimeout before it, or the browser refuses mic access. */
      dograhMode = true; wireDograh(w);
      try { w.start(); }
      catch (e) { dograhFallback(e && e.message ? e.message : String(e)); return; }
      if (dograhTimerId) clearTimeout(dograhTimerId);
      dograhTimerId = setTimeout(function () {
        if (callActive && dograhMode && !dograhConnected) {
          try { w.end(); } catch (e) {}
          dograhFallback('no connection after 15s (status: ' + dograhStatus + ')');
        }
      }, 15000);
      return;
    }
    var f2 = $('callFallback'); f2.hidden = false;
    f2.textContent = t().callWidgetFail;
    if (callConnectId) clearTimeout(callConnectId);
    callConnectId = setTimeout(function () {
      if (!callActive) return;
      startBrowserCall();
    }, 900);
  }
  function endCall(goTo) {
    if (dograhMode) {
      var w = dograhWidget();
      dograhMode = false; dograhConnected = false;
      if (dograhTimerId) { clearTimeout(dograhTimerId); dograhTimerId = null; }
      if (w) { try { w.end(); } catch (e) {} }
    }
    callActive = false; callMuted = false;
    if (callTimerId) { clearInterval(callTimerId); callTimerId = null; }
    if (callConnectId) { clearTimeout(callConnectId); callConnectId = null; }
    stopVoice();
    setCallState('ended');
    show(goTo || 'home');
  }
  function renderCallPlan() {
    var box = $('callPlan'); box.textContent = ''; box.hidden = false;
    var acts = C.actionsFor(state);
    var first = acts.length ? ACTIONS[acts[0]][contentLang()] : null;
    box.appendChild(el('h3', null, t().callPlanT + (first ? ': ' + first.t : '')));
    if (first) box.appendChild(el('p', null, t().why + ': ' + first.w));
    var b = el('button', 'btn btn-primary btn-big', t().callSeeSteps);
    b.type = 'button';
    b.addEventListener('click', function () { endCall('recap'); renderRecap(false); });
    box.appendChild(b);
  }
  $('startCall').addEventListener('click', startCall);
  $('callEnd').addEventListener('click', function () { endCall('home'); });
  $('callType').addEventListener('click', function () { endCall('story'); $('storyText').focus(); });
  $('callBarge').addEventListener('click', function () {
    if (!callActive || dograhMode) return;
    if (window.speechSynthesis) speechSynthesis.cancel(); /* barge-in */
    if (SR && !callMuted) listenOnce(voiceSaid);
  });
  $('callMute').addEventListener('click', function () {
    if (dograhMode) {
      var f = $('callFallback'); f.hidden = false; f.textContent = t().callMuteNA;
      return;
    }
    callMuted = !callMuted;
    $('callMute').classList.toggle('is-on', callMuted);
    $('callMute').setAttribute('aria-pressed', String(callMuted));
    if (callMuted) {
      if (recog && listening) { try { recog.stop(); } catch (e) {} }
      setCallState('muted');
    } else if (callActive && SR) listenOnce(voiceSaid);
  });
  $('readRecap').addEventListener('click', function () { speak($('recapText').textContent); });
  $('readAction').addEventListener('click', function () {
    var a = ACTIONS[plan[planIndex]][contentLang()];
    speak(a.t + '. ' + t().why + ': ' + a.w);
  });

  /* ---------- story -> triage ---------- */
  function finishStory() {
    greetedOnce = true; /* case started: never greet again */
    questionsLeft = C.clarifyingQuestions(state);
    if (C.isEmergency(state)) {
      if (callActive) {
        renderRecap(true); renderCallPlan();
        var emLine = state.money_lost === 'yes' ? t().emMoney
          : state.ongoing_threat === 'yes' ? t().emCoercion : t().emGeneral;
        if (!state.helpline_said) { speak(emLine); state = C.markHelplineSaid(state); }
        return;
      }
      openEmergency(state, 'recap'); return;
    }
    renderRecap(true);
    if (callActive) {
      renderCallPlan();
      var sayCall = $('recapText').textContent;
      if (!$('questionBox').hidden) sayCall += ' ' + $('questionText').textContent;
      speak(sayCall);
      return;
    }
    show('recap');
    if (voiceMode) {
      var say = $('recapText').textContent;
      if (!$('questionBox').hidden) say += ' ' + $('questionText').textContent;
      speak(say);
    }
  }
  function mergeGemini(result) {
    /* Gemini proposes; deterministic state keeps amounts and any stronger
       local signal. Fields the person confirmed with chips/buttons are
       never overwritten by the model (F01). */
    var confirmed = (state && state.confirmed_fields) || [];
    function maySet(k) { return confirmed.indexOf(k) === -1; }
    if (maySet('file_action') && result.file_action !== 'unknown') state.file_action = result.file_action;
    ['account_misuse', 'money_lost', 'ongoing_threat'].forEach(function (k) {
      if (maySet(k) && (result[k] === 'yes' || state[k] === 'unknown')) state[k] = result[k];
    });
    if (maySet('credential_exposure') && result.credential_exposure !== 'unknown')
      state.credential_exposure = result.credential_exposure;
    geminiRecap = { hi: result.recap_hi, en: result.recap_en, user: result.recap_user };
    /* F02: the model's free-text question is never paired with the
       deterministic answer buttons — they may not match. The question
       shown is always the deterministic one for those buttons. */
    geminiQuestion = null;
    geminiHint = result.first_action_hint || '';
  }
  function submitStory(followText) {
    if (chatPending) return;
    var isFollow = typeof followText === 'string' && followText.trim();
    var story = isFollow ? followText.trim() : $('storyText').value.trim();
    if (!story) { $('storyText').focus(); return; }
    if (!isFollow) {
      fullStory = story; lastRecapShown = '';
      renderChatEmpty();
    } else {
      fullStory = fullStory + '\nUpdate/correction: ' + story;
      $('storyText').value = fullStory;
    }
    chatLang = C.detectLang ? C.detectLang(story) : contentLang();
    chatBubble('you', story);
    var prevState = state;
    state = C.extract(fullStory);
    /* F01: chip corrections / button answers survive follow-ups. */
    if (isFollow && prevState && C.preserveCorrections)
      state = C.preserveCorrections(prevState, state, story);
    approved = false; plan = []; planIndex = 0; planStatus = {};
    geminiRecap = null; geminiQuestion = null; geminiHint = '';
    revision++;
    /* Emergency never waits for the network or the model. */
    if (C.isEmergency(state) || !/^https?:$/.test(location.protocol) || !window.fetch) {
      if (!/^https?:$/.test(location.protocol)) setMode('offline_deterministic');
      finishStory(); return;
    }
    /* Show the chat at once with a typing bubble: never a silent wait. */
    if (!callActive) show('recap');
    setChatPending(true);
    converseFetch(null);
  }
  /* One converse attempt. On failure the honest offline bubble carries a
     Try again button; retrying re-asks the AI with the same story, it
     never duplicates the person's message or the correction. */
  function converseFetch(failRow) {
    var myRevision = revision;
    if (callActive) setCallState('thinking');
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : null;
    fetch('/api/converse', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ story: fullStory, language: chatLang, revision: myRevision,
        helpline_said: !!(state && state.helpline_said), greeted: greetedOnce }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) { return r.json(); }).then(function (out) {
      if (timer) clearTimeout(timer);
      if (myRevision !== revision) return;
      setChatPending(false);
      if (out && out.mode === 'gemini_live' && out.result) {
        if (failRow) failRow.remove();
        setMode('gemini_live'); mergeGemini(out.result);
        if (out.helpline_said) state = C.markHelplineSaid(state);
      } else {
        setMode('offline_deterministic');
        if (!failRow) chatBubble('kavach', chatLang === 'hi' || chatLang === 'hinglish'
          ? 'Abhi AI se jawab nahi aaya, isliye ye samajh phone par hi bani hai.'
          : 'The AI did not answer just now, so this understanding was made on your phone itself.',
          { retry: true });
      }
      finishStory();
    }).catch(function () {
      if (timer) clearTimeout(timer);
      if (myRevision !== revision) return;
      setChatPending(false);
      setMode('offline_deterministic');
      if (!failRow) chatBubble('kavach', chatLang === 'hi' || chatLang === 'hinglish'
        ? 'Net nahi chala, isliye ye samajh phone par hi bani hai.'
        : 'The network did not work, so this understanding was made on your phone itself.',
        { retry: true });
      finishStory();
    });
  }
  function retryConverse(failRow) {
    if (chatPending || !fullStory) return;
    revision++;
    geminiRecap = null; geminiQuestion = null; geminiHint = '';
    setChatPending(true);
    converseFetch(failRow);
  }
  $('storySubmit').addEventListener('click', function () { submitStory(); });
  if ($('followForm')) $('followForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('followText').value.trim(); if (!v || chatPending) return;
    $('followText').value = ''; $('followText').style.height = 'auto';
    submitStory(v);
  });
  if ($('followText')) $('followText').addEventListener('keydown', function (e) {
    /* Enter sends, Shift+Enter is a new line. Never send mid-IME-compose
       (Indic keyboards use Enter to confirm a word). */
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
      e.preventDefault(); $('followForm').requestSubmit();
    }
  });
  var CHAT_MAX = 2000;
  ['homeStory','followText'].forEach(function (id) {
    if (!$(id)) return;
    var ta = $(id);
    ta.setAttribute('maxlength', String(CHAT_MAX));
    ta.addEventListener('input', function () {
      this.style.height = 'auto';
      this.style.height = Math.min(this.scrollHeight, 140) + 'px';
      var counter = $(id + 'Count');
      if (counter) {
        var left = CHAT_MAX - this.value.length;
        counter.hidden = left > 400;
        counter.textContent = left + ' / ' + CHAT_MAX;
        counter.classList.toggle('is-low', left <= 50);
      }
      if (id === 'followText') syncFollowSend();
      if (id === 'homeStory' && $('homeSend'))
        $('homeSend').classList.toggle('is-empty', !this.value.trim());
    });
    ta.addEventListener('paste', function (e) {
      var clip = e.clipboardData && e.clipboardData.getData('text');
      if (!clip) return;
      e.preventDefault();
      var clean = clip.replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n');
      var room = CHAT_MAX - (this.value.length -
        (this.selectionEnd - this.selectionStart));
      this.setRangeText(clean.slice(0, Math.max(room, 0)),
        this.selectionStart, this.selectionEnd, 'end');
      this.dispatchEvent(new Event('input', { bubbles: true }));
    });
  });
  syncFollowSend();
  if ($('homeSend')) $('homeSend').classList.add('is-empty');
  /* Follow-up composer affordances: attach opens the on-device file
     checker, mic dictates into the box (browser speech service). */
  if ($('followAttach')) $('followAttach').addEventListener('click', function () {
    show('filecheck');
  });
  var followRecog = null;
  if ($('followMic')) $('followMic').addEventListener('click', function () {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { $('followText').focus(); return; }
    if (followRecog) { followRecog.stop(); return; }
    var btn = this;
    followRecog = new SR();
    followRecog.lang = I18N.locale(lang);
    followRecog.interimResults = false;
    btn.classList.add('is-live');
    followRecog.onresult = function (e) {
      var said = e.results[0][0].transcript;
      var ta = $('followText');
      ta.value = (ta.value ? ta.value.replace(/\s+$/, '') + ' ' : '') + said;
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      ta.focus();
    };
    followRecog.onend = followRecog.onerror = function () {
      followRecog = null; btn.classList.remove('is-live');
    };
    followRecog.start();
  });
  if ($('chatJump')) $('chatJump').addEventListener('click', function () {
    chatUnread = 0; updateChatJump(); chatScrollLatest(true);
  });
  window.addEventListener('scroll', function () {
    if (chatUnread && chatNearBottom()) { chatUnread = 0; updateChatJump(); }
  }, { passive: true });

  function openEmergency(st, returnTo) {
    emergencyReturn = returnTo || 'home';
    var body = $('emBody'); body.textContent = '';
    var lines = [];
    if (st && st.ongoing_threat === 'yes') lines.push(t().emCoercion);
    if (st && st.money_lost === 'yes') lines.push(t().emMoney);
    if (st && st.credential_exposure === 'banking' && st.money_lost !== 'yes') lines.push(t().emCredential);
    if (!lines.length) lines.push(t().emGeneral);
    lines.forEach(function (line) { body.appendChild(el('p', null, line)); });
    var gh = $('goldenHour');
    if (gh) {
      var moneyFlow = !st || st.money_lost === 'yes';
      gh.hidden = !moneyFlow;
      if (moneyFlow) renderGoldenHour();
    }
    /* Once only: shown here, so the plan/speech never repeats it. */
    if (st && state && (st.money_lost === 'yes' || st.ongoing_threat === 'yes'))
      state = C.markHelplineSaid(state);
    show('emergency');
  }
  $('emPrepareReport').addEventListener('click', function () { startGuided(); });
  $('emResume').addEventListener('click', function () {
    if (emergencyReturn === 'recap' && state) { renderRecap(true); show('recap'); }
    else show('home');
  });

  /* ---------- recap, questions, correction chips ---------- */
  function renderRecap(resetQuestions) {
    if (!state) return;
    if (resetQuestions) questionsLeft = C.clarifyingQuestions(state);
    var recapLang = (chatLang === 'hi' || chatLang === 'hinglish') ? 'hi' : contentLang();
    var recapShown = (geminiRecap && (geminiRecap.user || geminiRecap[recapLang])) ||
      C.recap(state, recapLang);
    $('recapText').textContent = recapShown;
    if (recapShown && recapShown !== lastRecapShown) {
      lastRecapShown = recapShown;
      chatBubble('kavach', recapShown);
    }
    var hint = $('geminiHint');
    hint.hidden = !geminiHint;
    if (geminiHint) hint.textContent = t().hintPrefix + geminiHint;
    $('checksumLine').textContent = t().checksum(C.checksumWords(state));
    renderQuestion(); renderChips();
  }
  var Q_OPTIONS = {
    q_money: [['yes', 'v_yes'], ['no', 'v_no'], ['unknown', 'v_unknown']],
    q_file: [['received', 'v_received'], ['opened', 'v_opened'], ['installed', 'v_installed'], ['unknown', 'v_unknown']],
    q_account: [['yes', 'v_yes'], ['no', 'v_no'], ['unknown', 'v_unknown']],
    q_credential: [['banking', 'v_yes'], ['none', 'v_no'], ['unknown', 'v_unknown']]
  };
  function renderQuestion() {
    var box = $('questionBox');
    if (!questionsLeft.length) { box.hidden = true; return; }
    var qid = questionsLeft[0];
    box.hidden = false;
    var qLang = (chatLang === 'hi' || chatLang === 'hinglish') ? T.hi : t();
    /* F02 guard: question text and buttons always come from the same
       deterministic qid, so they can never mismatch. */
    $('questionText').textContent = qLang[qid];
    var btns = $('questionBtns'); btns.textContent = '';
    Q_OPTIONS[qid].forEach(function (opt) {
      var b = el('button', 'seg-btn', qLang[opt[1]] || t()[opt[1]]); b.type = 'button';
      b.addEventListener('click', function () {
        chatBubble('you', t()[opt[1]]);
        state = C.applyAnswer(state, qid, opt[0]);
        geminiQuestion = null;
        approved = false;
        questionsLeft = questionsLeft.slice(1);
        if (C.isEmergency(state)) { openEmergency(state, 'recap'); return; }
        renderRecap(false);
      });
      btns.appendChild(b);
    });
  }
  var CHIPS = [
    ['file_action', 'chipFile', [['received', 'v_received'], ['opened', 'v_opened'], ['installed', 'v_installed'], ['unknown', 'v_unknown']]],
    ['account_misuse', 'chipAccount', [['yes', 'v_yes'], ['no', 'v_no'], ['unknown', 'v_unknown']]],
    ['money_lost', 'chipMoney', [['yes', 'v_yes'], ['no', 'v_no'], ['unknown', 'v_unknown']]],
    ['speaker_role', 'chipRole', [['self', 'v_self'], ['helper', 'v_helper'], ['unknown', 'v_unknown']]]
  ];
  function renderChips() {
    var box = $('chipGroups'); box.textContent = '';
    CHIPS.forEach(function (chip) {
      var field = chip[0];
      var group = el('div', 'chip-group');
      group.appendChild(el('p', null, t()[chip[1]]));
      var seg = el('div', 'segmented'); seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', t()[chip[1]]);
      chip[2].forEach(function (opt) {
        var b = el('button', 'seg-btn' + (state[field] === opt[0] ? ' is-on' : ''), t()[opt[1]]);
        b.type = 'button';
        b.setAttribute('aria-pressed', String(state[field] === opt[0]));
        b.addEventListener('click', function () {
          if (state[field] === opt[0]) return;
          chatBubble('you', t()[chip[1]] + ': ' + t()[opt[1]]);
          state = C.applyCorrection(state, field, opt[0]);
          geminiRecap = null; geminiQuestion = null; geminiHint = '';
          approved = false; plan = []; planIndex = 0; planStatus = {};
          questionsLeft = C.clarifyingQuestions(state);
          renderRecap(false);
        });
        seg.appendChild(b);
      });
      group.appendChild(seg); box.appendChild(group);
    });
  }
  $('recapConfirm').addEventListener('click', function () {
    approved = true;
    plan = C.actionsFor(state); planIndex = 0; planStatus = {};
    renderAction(); show('action');
    if (voiceMode) {
      var a = ACTIONS[plan[0]][contentLang()];
      speak(a.t + '. ' + t().why + ': ' + a.w);
    }
  });

  /* ---------- one action at a time ---------- */
  function renderAction() {
    if (!plan.length) return;
    var id = plan[planIndex], a = ACTIONS[id][contentLang()];
    $('actionProgress').textContent = t().progress(planIndex + 1, plan.length);
    $('actionTitle').textContent = a.t;
    $('actionWhy').textContent = a.w;
    $('actionCheck').textContent = a.c;
    $('blockedBox').hidden = true;
    var list = $('planList'); list.textContent = '';
    plan.forEach(function (pid, i) {
      var li = el('li', planStatus[pid] === 'done' || planStatus[pid] === 'blocked-done' ? 'is-done'
        : planStatus[pid] === 'skipped' ? 'is-blocked' : '', ACTIONS[pid][contentLang()].t);
      if (i === planIndex) li.style.fontWeight = '700';
      list.appendChild(li);
    });
  }
  function advance(status) {
    planStatus[plan[planIndex]] = status;
    if (planIndex + 1 < plan.length) { planIndex++; renderAction(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    else show('after');
  }
  $('actionDone').addEventListener('click', function () { advance('done'); });
  $('actionBlocked').addEventListener('click', function () {
    var a = ACTIONS[plan[planIndex]][contentLang()];
    $('blockedText').textContent = a.b;
    $('blockedBox').hidden = false;
    $('blockedBox').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  $('blockedDone').addEventListener('click', function () { advance('blocked-done'); });
  $('blockedSkip').addEventListener('click', function () { advance('skipped'); });
  $('actionFix').addEventListener('click', function () {
    approved = false; renderRecap(true); show('recap');
  });

  /* ---------- family callback: review + user-initiated share/copy only ---------- */
  $('familyShare').addEventListener('click', function () {
    var msg = t().familyMsg;
    if (navigator.share) {
      navigator.share({ text: msg }).catch(function () { $('familyStatus').textContent = t().familyShareFail; });
    } else $('familyStatus').textContent = t().familyShareFail;
  });
  $('familyCopy').addEventListener('click', function () {
    copyText(t().familyMsg,
      function () { $('familyStatus').textContent = t().familyCopied; },
      function () { $('familyStatus').textContent = t().copyFail; });
  });

  /* ---------- worksheet ---------- */
  var form = $('wsForm');
  function txRow() {
    var row = el('div', 'tx-row');
    [['bank', 'txBank', 'text'], ['method', 'txMethod', 'text'], ['ref', 'txRef', 'text'],
     ['date', 'txDate', 'date'], ['amount', 'txAmount', 'decimal']].forEach(function (f) {
      var label = el('label');
      label.appendChild(el('span', null, t()[f[1]]));
      var input = document.createElement('input');
      input.name = 'tx_' + f[0]; input.autocomplete = 'off';
      if (f[2] === 'date') input.type = 'date';
      if (f[2] === 'decimal') input.inputMode = 'decimal';
      label.appendChild(input); row.appendChild(label);
    });
    var rm = el('button', 'tx-remove'); rm.type = 'button'; rm.appendChild(icon('trash-2'));
    rm.setAttribute('aria-label', t().txRemove); rm.title = t().txRemove;
    rm.addEventListener('click', function () { row.remove(); invalidateReview(); updateReconcile(); });
    row.appendChild(rm);
    return row;
  }
  function renderTxLabels() {
    document.querySelectorAll('.tx-row').forEach(function (row) {
      var keys = ['txBank', 'txMethod', 'txRef', 'txDate', 'txAmount'];
      row.querySelectorAll('label > span').forEach(function (s, i) { s.textContent = t()[keys[i]]; });
    });
  }
  $('txAdd').addEventListener('click', function () { $('txRows').appendChild(txRow()); invalidateReview(); });
  $('txRows').appendChild(txRow());

  function readTransactions() {
    return Array.prototype.map.call(document.querySelectorAll('.tx-row'), function (row) {
      function v(name) { var i = row.querySelector('[name="tx_' + name + '"]'); return i ? i.value.trim() : ''; }
      return { bank: v('bank'), method: v('method'), ref: v('ref'), date: v('date'), amount: v('amount') };
    }).filter(function (tx) { return tx.bank || tx.method || tx.ref || tx.date || tx.amount; });
  }
  function fmt(n) { return Number(n).toLocaleString('en-IN'); }
  function updateReconcile() {
    var r = C.reconcile(readTransactions(), form.elements.verified.value);
    var line = $('reconcileLine');
    line.classList.toggle('is-mismatch', r.mismatch);
    if (!r.count) line.textContent = '';
    else if (r.mismatch) line.textContent = t().reconcileMismatch(fmt(r.sum), fmt(Math.abs(r.difference)));
    else if (r.verified != null) line.textContent = t().reconcileOk(fmt(r.sum));
    else line.textContent = t().reconcileSum(fmt(r.sum));
    return r;
  }
  function updateNarrativeHint() { $('narrativeHint').textContent = t().narrativeHint($('narrative').value.length); }
  function invalidateReview() { $('wsReview').checked = false; }
  form.addEventListener('input', function () { invalidateReview(); updateReconcile(); updateNarrativeHint(); });

  /* Only confirmed facts flow in. Requested amount is never prefilled as loss;
     reported debit is never prefilled as verified. Raw story stays out. */
  function prefillWorksheet() {
    if (!state) return;
    if (state.speaker_role === 'helper' && !form.elements.relation.value)
      form.elements.relation.value = contentLang() === 'hi' ? 'परिवार का सदस्य (मदद कर रहे हैं)' : 'Family member (helping)';
    if (!form.elements.category.value) {
      if (state.money_lost === 'yes') form.elements.category.value = 'financial';
      else if (state.account_misuse === 'yes') form.elements.category.value = 'account';
      else if (state.file_action === 'received') form.elements.category.value = 'attempt';
    }
    if (state.payment_context !== 'unclear' && !form.elements.payctx.value)
      form.elements.payctx.value = state.payment_context;
  }

  function worksheetText() {
    var f = form.elements, r = updateReconcile();
    function line(label, value) { return value ? label + ': ' + value : null; }
    var lines = [t().exportHead, t().exportNote, ''];
    [line(t().fReporter, f.reporter.value.trim()), line(t().fRelation, f.relation.value.trim()),
     line(t().fVictim, f.victim.value.trim()), line(t().fContact, f.contact.value.trim()),
     line(t().fDate, f.date.value), line(t().fTime, f.time.value ? f.time.value + ' IST' : ''),
     line(t().fPlace, f.place.value.trim()), line(t().fChannel, f.channel.value),
     line(t().fCategory, f.category.options[f.category.selectedIndex].textContent.trim()),
     line(t().fBank, f.bank.value.trim()), line(t().fTimeline, f.timeline.value.trim()),
     line(t().fSuspect, f.suspect.value.trim()), line(t().fEvidence, f.evidence.value.trim())
    ].forEach(function (l) { if (l) lines.push(l); });
    var txs = readTransactions();
    if (txs.length) {
      lines.push('', t().wsSecMoney + ':');
      txs.forEach(function (tx, i) {
        lines.push((i + 1) + '. ' + [tx.bank, tx.method, tx.ref, tx.date, tx.amount ? '₹' + tx.amount : '']
          .filter(Boolean).join(' | '));
      });
      lines.push('Total / जोड़: ₹' + fmt(r.sum));
      if (r.verified != null) lines.push(t().fVerified + ': ₹' + fmt(r.verified) + (r.mismatch ? '  [MISMATCH / अंतर है — जाँचें]' : ''));
    }
    if (f.narrative.value.trim()) lines.push('', t().fNarrative + ':', f.narrative.value.trim());
    lines.push('', t().exportHead);
    return lines.join('\n');
  }
  function requireReview() {
    if ($('wsReview').checked) return true;
    $('reviewHint').textContent = t().reviewNeeded;
    $('wsReview').focus();
    return false;
  }
  $('wsExport').addEventListener('click', function () {
    if (!requireReview()) return;
    var blob = new Blob([worksheetText()], { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'kavach-worksheet-NOT-SUBMITTED.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  });
  $('wsPrint').addEventListener('click', function () {
    if (!requireReview()) return;
    $('printArea').textContent = worksheetText();
    window.print();
  });

  /* ---------- guided complaint: one question per screen ---------- */
  var guidedAnswers = null, guidedQueue = [], guidedIndex = 0, currentProforma = null;
  var GUIDED_Q = [
    { key: 'what_happened', type: 'textarea',
      hi: 'क्या हुआ था? अपने शब्दों में बताइए', en: 'What happened? Tell in your own words',
      hintHi: 'जैसे किसी अपने को बताते हैं। OTP, PIN या पासवर्ड मत लिखिए।',
      hintEn: 'Like telling someone you trust. Do not write OTP, PIN or password.' },
    { key: 'incident_date', type: 'date',
      hi: 'यह कब हुआ था? तारीख़ चुनिए', en: 'When did it happen? Pick the date',
      hintHi: 'बैंक SMS या मैसेज की तारीख़ देखकर। पक्का न हो तो छोड़ दें।',
      hintEn: 'Check the bank SMS or message date. Skip if unsure.' },
    { key: 'incident_time', type: 'time',
      hi: 'उस दिन लगभग किस समय हुआ?', en: 'At about what time that day?',
      hintHi: 'समय IST में। अंदाज़ा भी चलेगा, पक्का न हो तो छोड़ दें।',
      hintEn: 'Time in IST. Approximate is fine; skip if unsure.' },
    { key: 'channel', type: 'select',
      hi: 'यह कैसे हुआ? माध्यम चुनिए', en: 'How did it happen? Choose the channel',
      options: [['call','फ़ोन कॉल','Phone call'],['whatsapp','WhatsApp','WhatsApp'],
        ['sms','SMS','SMS'],['email','Email','Email'],['app','ऐप','App'],
        ['social','सोशल मीडिया','Social media'],['website','वेबसाइट','Website'],['other','अन्य','Other']] },
    { key: 'suspect_number', type: 'tel',
      hi: 'सामने वाला नंबर क्या दिखा था?', en: 'What number was displayed?',
      hintHi: 'जैसा दिखा वैसा ही लिखें। यह वैकल्पिक है।', hintEn: 'Write it as shown. This is optional.' },
    { key: 'suspect_name', type: 'text',
      hi: 'उसने अपना नाम क्या बताया था?', en: 'What name did they claim?',
      hintHi: 'यह वैकल्पिक है।', hintEn: 'This is optional.' },
    { key: 'suspect_url', type: 'text',
      hi: 'कोई वेबसाइट या सोशल मीडिया नाम था?', en: 'Was there a website or social media handle?',
      hintHi: 'लिंक खोलें नहीं, सिर्फ़ लिखें। यह वैकल्पिक है।',
      hintEn: 'Do not open the link, only write it. This is optional.' },
    { key: 'money_lost', type: 'select',
      hi: 'क्या पैसे गए या कटे?', en: 'Was money lost or debited?',
      hintHi: 'माँगी गई रकम और कटी हुई रकम अलग हैं।',
      hintEn: 'Amount demanded and amount debited are different.',
      options: [['yes','हाँ, पैसे गए','Yes, money was lost'],['no','नहीं, पैसे नहीं गए','No money lost'],
        ['unknown','पता नहीं','Not sure']] },
    { key: 'evidence', type: 'multi',
      hi: 'आपके पास सबूत क्या-क्या है?', en: 'What evidence do you have?',
      hintHi: 'जो है वही चुनें। सबूत यहाँ अपलोड नहीं होगा, सिर्फ़ सूची बनेगी।',
      hintEn: 'Choose only what you have. Nothing is uploaded here; only a list is made.',
      options: [['screenshot','स्क्रीनशॉट','Screenshot'],['bank_statement','बैंक स्टेटमेंट','Bank statement'],
        ['chat','चैट','Chat'],['call_recording','कॉल रिकॉर्डिंग','Call recording'],
        ['sms','बैंक SMS','Bank SMS'],['email_copy','Email','Email'],
        ['receipt','रसीद','Receipt'],['url','वेबसाइट पता','Website address'],['other','अन्य','Other']] },
    { key: 'relation', type: 'select',
      hi: 'यह शिकायत किसके लिए है?', en: 'Who is this complaint for?',
      options: [['self','मेरे लिए (स्वयं)','For myself'],['father','पिता के लिए','For my father'],
        ['mother','माता के लिए','For my mother'],['family','परिवार के सदस्य के लिए','For a family member'],
        ['other','किसी और के लिए','For someone else']] },
    { key: 'reporter_name', type: 'text',
      hi: 'शिकायत करने वाले का नाम क्या है?', en: 'Name of the person filing?',
      hintHi: 'पोर्टल पर यही नाम जाएगा।', hintEn: 'This name goes on the portal.' },
    { key: 'victim_name', type: 'text',
      hi: 'जिसके साथ हुआ, उनका नाम?', en: 'Name of the person it happened to?',
      hintHi: 'अगर आप ही हैं तो वही नाम फिर लिख दें या छोड़ दें।',
      hintEn: 'If that is you, write the same name or skip.' },
    { key: 'contact_mobile', type: 'tel',
      hi: 'आपका संपर्क मोबाइल नंबर?', en: 'Your contact mobile number?',
      hintHi: 'पोर्टल का OTP इसी नंबर पर आएगा। OTP किसी को न बताएँ।',
      hintEn: 'The portal OTP will come to this number. Tell it to no one.' },
    { key: 'state', type: 'text', hi: 'आप किस राज्य में हैं?', en: 'Which state are you in?', hintHi: 'जहाँ आप रहते हैं, वही राज्य।', hintEn: 'The state where you live.' },
    { key: 'district', type: 'text', hi: 'आपका ज़िला कौन सा है?', en: 'Which district?', hintHi: 'आपके शहर का ज़िला।', hintEn: 'District of your city.' },
    { key: 'place', type: 'text', hi: 'जगह या शहर?', en: 'Place or city?', hintHi: 'जहाँ घटना हुई, वह शहर।', hintEn: 'City where it happened.' }
  ];
  var TX_Q = [
    { key: 'tx_bank', type: 'text', hi: 'पैसे किस बैंक या वॉलेट से गए?', en: 'Which bank or wallet did the money go from?', hintHi: 'Bank SMS में बैंक का नाम दिखेगा।', hintEn: 'Bank name is in the bank SMS.' },
    { key: 'tx_amount', type: 'decimal', hi: 'कितनी रकम कटी या गई? (₹)', en: 'How much was debited or lost? (₹)',
      hintHi: 'बैंक रिकॉर्ड देखकर लिखें।', hintEn: 'Write it from your bank record.' },
    { key: 'tx_ref', type: 'text', hi: 'Transaction ID या UTR क्या है?', en: 'What is the Transaction ID or UTR?',
      hintHi: 'UTR कहाँ मिलेगा?\n📱 बैंक SMS → UTR / Ref No. देखें\n📲 UPI app → History → उस payment पर tap → UTR\nआमतौर पर 12 अंक। न मिले तो छोड़ दें।',
      hintEn: 'Where is UTR?\n📱 Bank SMS → look for UTR / Ref No.\n📲 UPI app → History → tap that payment → UTR\nUsually 12 digits. Not found? Skip it.' },
    { key: 'tx_date', type: 'date', hi: 'लेन-देन की तारीख़?', en: 'Date of the transaction?', hintHi: 'Bank SMS की तारीख़।', hintEn: 'Date in the bank SMS.' },
    { key: 'tx_method', type: 'select', hi: 'पैसे कैसे गए?', en: 'How did the money go?',
      options: [['UPI','UPI','UPI'],['card','कार्ड','Card'],['netbanking','नेट बैंकिंग','Net banking'],
        ['wallet','वॉलेट','Wallet'],['other','अन्य','Other']] },
    { key: 'tx_more', type: 'select', hi: 'कोई और लेन-देन भी हुआ था?', en: 'Was there another transaction?',
      options: [['yes','हाँ, एक और है','Yes, one more'],['no','नहीं, बस यही','No, that is all']] }
  ];
  function startGuided() {
    guidedAnswers = { transactions: [], evidence: [], language: contentLang() };
    if (state) {
      guidedAnswers.what_happened = C.recap(state, contentLang());
      if (state.money_lost) guidedAnswers.money_lost = state.money_lost;
      if (state.account_misuse === 'yes' || state.file_action !== 'unknown') guidedAnswers.channel = 'whatsapp';
      if (state.speaker_role === 'helper') guidedAnswers.relation = 'family';
      if (state.speaker_role === 'self') guidedAnswers.relation = 'self';
      guidedAnswers.category = state.money_lost === 'yes' ? 'financial'
        : state.account_misuse === 'yes' ? 'account'
        : state.file_action === 'received' ? 'attempt' : '';
    }
    guidedQueue = GUIDED_Q.slice(); guidedIndex = 0;
    renderGuided(); show('guided');
  }
  function guidedTotal() { return guidedQueue.length; }
  /* Which transaction block the question at idx belongs to: number of
     tx_more questions before it. Saving by block index (not push)
     means Back-then-forward can never duplicate a transaction. */
  function txBlockIndex(idx) {
    var n = 0;
    for (var i = 0; i < idx && i < guidedQueue.length; i++)
      if (guidedQueue[i].key === 'tx_more') n++;
    return n;
  }
  function isTxQuestion(q) { return q && q.key.indexOf('tx_') === 0; }
  /* Drop every transaction question after position pos (stale blocks
     left behind when money_lost changes yes -> no, or tx_more yes -> no). */
  function removeTxBlocksAfter(pos) {
    guidedQueue = guidedQueue.filter(function (q, i) {
      return i <= pos || !isTxQuestion(q);
    });
  }
  function renderGuided() {
    var q = guidedQueue[guidedIndex];
    if (!q) { finishGuided(); return; }
    $('guidedProgress').textContent = t().guidedProgress(guidedIndex + 1, guidedTotal());
    $('guidedBarFill').style.width = Math.round((guidedIndex + 1) / guidedTotal() * 100) + '%';
    $('guidedTitle').textContent = q[contentLang()];
    $('guidedHint').textContent = (contentLang() === 'hi' ? q.hintHi : q.hintEn) || '';
    $('guidedStatus').textContent = '';
    var box = $('guidedInput'); box.textContent = '';
    /* Transaction fields live in transactions[block], not on the top
       object, so Back/forward shows what was typed (F09). */
    var cur = q.key.indexOf('tx_') === 0
      ? ((guidedAnswers.transactions[txBlockIndex(guidedIndex)] || {})[q.key.slice(3)] || '')
      : guidedAnswers[q.key];
    if (q.type === 'select') {
      var seg = el('div', 'guided-options'); seg.setAttribute('role', 'group');
      q.options.forEach(function (opt) {
        var b = el('button', 'guided-option' + (cur === opt[0] ? ' is-on' : ''),
          contentLang() === 'hi' ? opt[1] : opt[2]);
        b.type = 'button'; b.setAttribute('data-value', opt[0]);
        b.setAttribute('aria-pressed', String(cur === opt[0]));
        b.addEventListener('click', function () {
          seg.querySelectorAll('.guided-option').forEach(function (x) {
            x.classList.remove('is-on'); x.setAttribute('aria-pressed', 'false');
          });
          b.classList.add('is-on'); b.setAttribute('aria-pressed', 'true');
        });
        seg.appendChild(b);
      });
      box.appendChild(seg);
    } else if (q.type === 'multi') {
      var wrap = el('div', 'guided-options');
      q.options.forEach(function (opt) {
        var label = el('label', 'guided-check');
        var cb = document.createElement('input');
        cb.type = 'checkbox'; cb.value = opt[0];
        cb.checked = (guidedAnswers.evidence || []).indexOf(opt[0]) !== -1;
        label.appendChild(cb);
        label.appendChild(el('span', null, contentLang() === 'hi' ? opt[1] : opt[2]));
        wrap.appendChild(label);
      });
      box.appendChild(wrap);
    } else {
      var input = q.type === 'textarea' ? document.createElement('textarea')
        : document.createElement('input');
      input.id = 'guidedField'; input.className = 'guided-field';
      if (q.type === 'textarea') input.rows = 5;
      else if (q.type === 'date') input.type = 'date';
      else if (q.type === 'time') input.type = 'time';
      else if (q.type === 'tel') { input.type = 'tel'; input.inputMode = 'tel'; }
      else if (q.type === 'decimal') input.inputMode = 'decimal';
      input.autocomplete = 'off';
      input.value = cur || '';
      box.appendChild(input);
      setTimeout(function () { input.focus(); }, 50);
    }
    $('guidedBack').hidden = guidedIndex === 0;
  }
  function readGuided(q) {
    if (q.type === 'select') {
      var on = document.querySelector('#guidedInput .guided-option.is-on');
      return on ? on.getAttribute('data-value') : '';
    }
    if (q.type === 'multi') {
      return Array.prototype.map.call(
        document.querySelectorAll('#guidedInput input[type="checkbox"]:checked'),
        function (cb) { return cb.value; });
    }
    var f = $('guidedField');
    return f ? f.value.trim() : '';
  }
  function saveGuided(q, value) {
    if (isTxQuestion(q)) {
      if (q.key === 'tx_more') return;
      var idx = txBlockIndex(guidedIndex);
      guidedAnswers.transactions[idx] = guidedAnswers.transactions[idx] || {};
      guidedAnswers.transactions[idx][q.key.slice(3)] = value;
      return;
    }
    guidedAnswers[q.key] = value;
  }
  /* F10: validate the answer on this screen; a bad amount/mobile/date
     stops here with a plain message instead of reaching the proforma. */
  function guidedValueError(q, value) {
    var hi = contentLang() === 'hi';
    if (q.key === 'tx_amount' && value && C.parseAmountStrict(value) == null)
      return hi ? 'रकम सिर्फ़ अंकों में लिखें, जैसे 5000 या 5,000।' : 'Write the amount in digits only, like 5000 or 5,000.';
    if (q.key === 'contact_mobile' && value) {
      var mob = value.replace(/[\s-]/g, '').replace(/^\+91/, '').replace(/^0/, '');
      if (!/^[6-9]\d{9}$/.test(mob))
        return hi ? 'मोबाइल नंबर 10 अंकों का होना चाहिए। जाँचकर फिर लिखें, या छोड़ दें।'
                  : 'The mobile number should be 10 digits. Check it, or skip.';
    }
    if ((q.key === 'incident_date' || q.key === 'tx_date') && value && !C.validPastDate(value))
      return hi ? 'तारीख़ आज या उससे पहले की चुनें।' : 'Pick a date today or earlier.';
    return '';
  }
  function advanceGuided(skipped) {
    var q = guidedQueue[guidedIndex];
    var value = skipped ? (q.type === 'multi' ? [] : '') : readGuided(q);
    if (!skipped) {
      var err = guidedValueError(q, value);
      if (err) { $('guidedStatus').textContent = err; return; }
    }
    saveGuided(q, value);
    if (q.key === 'money_lost') {
      if (value === 'yes') {
        if (!guidedQueue.some(function (x) { return x.key === 'tx_bank'; })) {
          guidedQueue = guidedQueue.slice(0, guidedIndex + 1)
            .concat(TX_Q, guidedQueue.slice(guidedIndex + 1));
        }
      } else {
        /* Changed mind (or skipped): no stale transaction questions
           or amounts may survive into the proforma. */
        removeTxBlocksAfter(guidedIndex);
        guidedAnswers.transactions = [];
      }
    }
    if (q.key === 'tx_more') {
      var idx = txBlockIndex(guidedIndex);
      if (value === 'yes') {
        var next = guidedQueue[guidedIndex + 1];
        if (!next || next.key !== 'tx_bank') {
          guidedQueue = guidedQueue.slice(0, guidedIndex + 1)
            .concat(TX_Q, guidedQueue.slice(guidedIndex + 1));
        }
      } else {
        removeTxBlocksAfter(guidedIndex);
        guidedAnswers.transactions = guidedAnswers.transactions.slice(0, idx + 1);
      }
    }
    guidedIndex++;
    if (guidedIndex >= guidedQueue.length) finishGuided();
    else { renderGuided(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  }
  $('guidedNext').addEventListener('click', function () { advanceGuided(false); });
  $('guidedSkip').addEventListener('click', function () { advanceGuided(true); });
  $('guidedBack').addEventListener('click', function () {
    if (guidedIndex <= 0) return;
    /* F09: save what is on screen before going back, so typed answers
       (including transaction fields) are still there on return. */
    var q = guidedQueue[guidedIndex];
    saveGuided(q, readGuided(q));
    guidedIndex--; renderGuided();
  });
  function finishGuided() {
    var a = guidedAnswers;
    delete a._tx;
    /* No stale duplicates/empties: drop blank blocks, and if money was
       not lost, no transaction may ride along. */
    a.transactions = (a.transactions || []).filter(function (tx) {
      return tx && (tx.bank || tx.amount || tx.ref || tx.date || tx.method);
    });
    if (a.money_lost !== 'yes') a.transactions = [];
    if (a.money_lost === 'no' && a.category === 'financial') a.category = 'attempt';
    if (!a.category) a.category = a.money_lost === 'yes' ? 'financial'
      : a.money_lost === 'no' ? 'attempt' : '';
    a.language = contentLang();
    var v = C.validateComplaint(a);
    if (!v.ok) {
      /* Stay on the guided screen with the reason; never build a
         proforma from answers that failed validation. */
      guidedIndex = Math.max(0, guidedQueue.length - 1);
      renderGuided();
      $('guidedStatus').textContent = (contentLang() === 'hi'
        ? 'कुछ जानकारी ठीक नहीं है, पीछे जाकर जाँचें: ' : 'Some answers need fixing, go back and check: ') +
        v.errors.join(', ');
      return;
    }
    answersToForm(a);
    currentProforma = C.buildProforma(v.answers, contentLang());
    renderProforma(currentProforma);
    show('proforma');
  }
  function answersToForm(a) {
    var f = form.elements;
    f.reporter.value = a.reporter_name || '';
    f.relation.value = { self: contentLang() === 'hi' ? 'स्वयं' : 'Self',
      father: contentLang() === 'hi' ? 'पिता' : 'Father', mother: contentLang() === 'hi' ? 'माता' : 'Mother',
      family: contentLang() === 'hi' ? 'परिवार का सदस्य' : 'Family member',
      other: contentLang() === 'hi' ? 'अन्य' : 'Other' }[a.relation] || a.relation || '';
    f.victim.value = a.victim_name || '';
    f.contact.value = a.contact_mobile || '';
    f.date.value = a.incident_date || '';
    f.time.value = a.incident_time || '';
    f.place.value = [a.place, a.district, a.state].filter(Boolean).join(', ');
    f.channel.value = { call: 'Call / कॉल', whatsapp: 'WhatsApp', sms: 'SMS',
      email: 'Email', social: 'Social media' }[a.channel] || (a.channel ? 'Other / अन्य' : '');
    f.category.value = a.category || '';
    f.timeline.value = a.what_happened || '';
    f.suspect.value = [a.suspect_number, a.suspect_name, a.suspect_url].filter(Boolean).join(' · ');
    f.evidence.value = (a.evidence || []).join(', ');
    $('txRows').textContent = '';
    (a.transactions && a.transactions.length ? a.transactions : [null]).forEach(function (tx) {
      var row = txRow(); $('txRows').appendChild(row);
      if (tx) {
        row.querySelector('[name="tx_bank"]').value = tx.bank || '';
        row.querySelector('[name="tx_method"]').value = tx.method || '';
        row.querySelector('[name="tx_ref"]').value = tx.ref || '';
        row.querySelector('[name="tx_date"]').value = tx.date || '';
        row.querySelector('[name="tx_amount"]').value = tx.amount || '';
      }
    });
    if (a.transactions && a.transactions[0]) f.bank.value = a.transactions[0].bank || '';
    $('narrative').value = C.draftNarrative(a, contentLang());
    invalidateReview(); updateReconcile(); updateNarrativeHint();
  }
  function answersFromForm() {
    var f = form.elements;
    return {
      what_happened: f.timeline.value.trim(),
      incident_date: f.date.value, incident_time: f.time.value,
      channel: { 'Call / कॉल': 'call', 'WhatsApp': 'whatsapp', 'SMS': 'sms',
        'Email': 'email', 'Social media': 'social' }[f.channel.value] || (f.channel.value ? 'other' : ''),
      category: f.category.value,
      suspect_number: f.suspect.value.trim(), suspect_name: '', suspect_url: '',
      money_lost: readTransactions().length ? 'yes' : '',
      transactions: readTransactions(),
      verified_total: f.verified.value.trim(),
      payment_context: f.payctx.value,
      evidence: f.evidence.value.trim() ? ['other'] : [],
      reporter_name: f.reporter.value.trim(), victim_name: f.victim.value.trim(),
      relation: f.relation.value.trim(), contact_mobile: f.contact.value.trim(),
      state: '', district: '', place: f.place.value.trim(), language: contentLang()
    };
  }

  /* ---------- proforma render / copy / download / n8n ---------- */
  function renderProforma(p) {
    currentProforma = p;
    $('proformaStamp').textContent = p.stamp;
    $('proformaSource').textContent = p.source_note;
    var box = $('proformaFields'); box.textContent = '';
    var lastStage = 0;
    p.fields.forEach(function (fld) {
      if (fld.stage !== lastStage) {
        lastStage = fld.stage;
        box.appendChild(el('h3', 'h3 proforma-stage', t().stageLabel(fld.stage)));
      }
      var row = el('div', 'proforma-row');
      var main = el('div', 'proforma-main');
      main.appendChild(el('p', 'proforma-label', contentLang() === 'hi' ? fld.label_hi : fld.label_en));
      main.appendChild(el('p', 'proforma-value' + (fld.value ? '' : ' is-empty'),
        fld.value || t().emptyField));
      row.appendChild(main);
      if (fld.value) {
        var cp = el('button', 'btn btn-secondary copy-btn');
        cp.type = 'button';
        var cpLabel = el('span', null, t().copyBtn);
        cp.appendChild(icon('copy')); cp.appendChild(cpLabel);
        cp.addEventListener('click', function () {
          copyText(fld.value, function () {
            cpLabel.textContent = t().copied;
            cp.replaceChild(icon('check'), cp.firstChild);
            setTimeout(function () { cpLabel.textContent = t().copyBtn;
              cp.replaceChild(icon('copy'), cp.firstChild); }, 1500);
          }, function () {
            cpLabel.textContent = t().copyFail;
            setTimeout(function () { cpLabel.textContent = t().copyBtn; }, 2600);
          });
        });
        row.appendChild(cp);
      }
      box.appendChild(row);
    });
    $('proformaNarrative').value = p.narrative_portal_safe;
    $('proformaNarrativeHint').textContent = t().narrativeHint(p.narrative_chars);
    var cl = $('proformaChecklist'); cl.textContent = '';
    p.checklist.forEach(function (c) { cl.appendChild(el('li', null, contentLang() === 'hi' ? c.hi : c.en)); });
    var g = C.websiteGuide(contentLang());
    var pr = $('proformaPrep'); pr.textContent = '';
    (p.portal_prep || g.prep).forEach(function (x) { pr.appendChild(el('li', null, x)); });
    var st = $('proformaSteps'); st.textContent = '';
    (p.portal_steps || g.steps).forEach(function (s) { st.appendChild(el('li', null, s)); });
    var af = $('proformaAfter'); af.textContent = '';
    (p.after_portal || g.after).forEach(function (x) { af.appendChild(el('li', null, x)); });
    $('proformaGuideSource').textContent = p.guide_source || g.source;
    $('proformaSuspectNote').textContent = p.report_suspect_note;
    $('proformaReview').checked = false;
    $('n8nStatus').textContent = '';
  }
  $('proformaNarrative').addEventListener('input', function () {
    $('proformaReview').checked = false;
    $('proformaNarrativeHint').textContent =
      t().narrativeHint($('proformaNarrative').value.length);
  });
  $('proformaNarrativeApply').addEventListener('click', function () {
    if (!currentProforma) return;
    var text = $('proformaNarrative').value.trim();
    currentProforma.fields.forEach(function (fld) {
      if (fld.key === 'narrative') fld.value = text;
    });
    currentProforma.narrative_portal_safe = text;
    currentProforma.narrative_chars = text.length;
    $('narrative').value = text;
    renderProforma(currentProforma);
  });
  function requireProformaReview() {
    if ($('proformaReview').checked) return true;
    $('proformaReview').focus();
    return false;
  }
  $('proformaDownload').addEventListener('click', function () {
    if (!currentProforma || !requireProformaReview()) return;
    var blob = new Blob([C.proformaText(currentProforma, contentLang())],
      { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'kavach-proforma-NOT-SUBMITTED.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  });
  $('proformaPrint').addEventListener('click', function () {
    if (!currentProforma || !requireProformaReview()) return;
    $('printArea').textContent = C.proformaText(currentProforma, contentLang());
    window.print();
  });
  $('wsGuided').addEventListener('click', startGuided);
  $('wsProforma').addEventListener('click', function () {
    var a = answersFromForm();
    var v = C.validateComplaint(a);
    if (!v.ok) {
      $('reviewHint').textContent = (contentLang() === 'hi'
        ? 'कुछ जानकारी ठीक नहीं है: ' : 'Some answers need fixing: ') + v.errors.join(', ');
      return;
    }
    guidedAnswers = a;
    renderProforma(C.buildProforma(v.answers, contentLang()));
    show('proforma');
  });
  var n8nArmed = false, n8nTimer = null;
  $('n8nBtn').addEventListener('click', function () {
    var a = guidedAnswers || answersFromForm();
    a.language = contentLang();
    if (!/^https?:$/.test(location.protocol) || !window.fetch) {
      $('n8nStatus').textContent = t().n8nLocal; return;
    }
    if (!n8nArmed) { /* in-page consent, no native dialog */
      n8nArmed = true;
      $('n8nStatus').textContent = t().n8nConfirm;
      $('n8nBtn').textContent = t().n8nSure;
      if (n8nTimer) clearTimeout(n8nTimer);
      n8nTimer = setTimeout(function () {
        n8nArmed = false; $('n8nBtn').textContent = t().n8nBtn;
      }, 6000);
      return;
    }
    n8nArmed = false;
    if (n8nTimer) { clearTimeout(n8nTimer); n8nTimer = null; }
    $('n8nBtn').textContent = t().n8nBtn;
    $('n8nStatus').textContent = t().n8nWorking;
    var payload = JSON.parse(JSON.stringify(a));
    delete payload._tx;
    payload.consent_n8n = true;
    fetch('/api/complaint-proforma', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json(); }).then(function (out) {
      if (out && out.proforma) {
        renderProforma(out.proforma);
        $('n8nStatus').textContent = out.source === 'n8n' ? t().n8nOk : t().n8nLocal;
      } else $('n8nStatus').textContent = t().n8nLocal;
    }).catch(function () { $('n8nStatus').textContent = t().n8nLocal; });
  });

  /* ---------- local file check: file never leaves this device ---------- */
  var FC = window.KavachFileCheck;
  var fcResult = null, fcHash = '', fcInstalled = null;
  function renderFileCheck() {
    if (!fcResult) return;
    var r = fcResult;
    $('fcResult').hidden = false;
    $('fcVerdictCard').className = 'verdict-card v-' + r.verdict;
    $('fcVerdict').textContent = r.verdict_text[contentLang()];
    $('fcFileLine').textContent = r.name + ' · ' +
      t().fcSizeLabel(Math.max(1, Math.round(r.size / 1024))) +
      ' · ' + r.detected.toUpperCase();
    $('fcHashLine').textContent = fcHash ? t().fcHashLabel + fcHash : '';
    var list = $('fcSignals'); list.textContent = '';
    r.signals.forEach(function (s) {
      list.appendChild(el('li', 'sig-' + s.level, s[contentLang()]));
    });
    $('fcNoSignals').hidden = r.signals.length > 0;
    $('fcInstalledYes').classList.toggle('is-on', fcInstalled === true);
    $('fcInstalledNo').classList.toggle('is-on', fcInstalled === false);
  }
  function checkFile(file) {
    if (!file || !FC) return;
    fcResult = null; fcHash = ''; fcInstalled = null;
    $('fcResult').hidden = true;
    if (file.size > FC.MAX_BYTES) { $('fcStatus').textContent = t().fcTooBig; return; }
    $('fcStatus').textContent = t().fcReading;
    $('fcBar').hidden = false; $('fcBarFill').style.width = '0%';
    var chunks = [], offset = 0, SLICE = 1024 * 1024;
    function next() {
      if (offset >= file.size) { finish(); return; }
      file.slice(offset, offset + SLICE).arrayBuffer().then(function (buf) {
        chunks.push(new Uint8Array(buf));
        offset += SLICE;
        $('fcBarFill').style.width =
          Math.min(100, Math.round(offset / Math.max(1, file.size) * 100)) + '%';
        next();
      }).catch(function () {
        $('fcBar').hidden = true; $('fcStatus').textContent = t().fcError;
      });
    }
    function finish() {
      var bytes = new Uint8Array(file.size), pos = 0;
      chunks.forEach(function (c) { bytes.set(c, pos); pos += c.length; });
      fcResult = FC.analyzeFile({ name: file.name, size: file.size, bytes: bytes });
      FC.sha256Hex(bytes).then(function (h) {
        fcHash = h; $('fcBar').hidden = true; $('fcStatus').textContent = '';
        renderFileCheck();
      });
    }
    if (file.size === 0) { chunks = []; finish(); } else next();
  }
  var fcDrop = $('fcDrop'), fcInput = $('fcInput');
  fcDrop.addEventListener('click', function () { fcInput.click(); });
  fcDrop.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fcInput.click(); }
  });
  fcInput.addEventListener('change', function () {
    if (fcInput.files && fcInput.files[0]) checkFile(fcInput.files[0]);
    fcInput.value = '';
  });
  ['dragover', 'dragenter'].forEach(function (ev) {
    fcDrop.addEventListener(ev, function (e) {
      e.preventDefault(); fcDrop.classList.add('is-over');
    });
  });
  ['dragleave', 'drop'].forEach(function (ev) {
    fcDrop.addEventListener(ev, function (e) {
      e.preventDefault(); fcDrop.classList.remove('is-over');
    });
  });
  fcDrop.addEventListener('drop', function (e) {
    var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) checkFile(f);
  });
  $('fcInstalledYes').addEventListener('click', function () {
    fcInstalled = true; renderFileCheck();
  });
  $('fcInstalledNo').addEventListener('click', function () {
    fcInstalled = false; renderFileCheck();
  });
  $('fcAgain').addEventListener('click', function () {
    fcResult = null; fcHash = ''; fcInstalled = null;
    $('fcResult').hidden = true; $('fcStatus').textContent = '';
    sfAnswers = { what: [] };
    fcInput.click();
  });
  /* File result joins the plan: received + do-not-install, or isolation
     if the person already installed it. Correction chips stay final. */
  $('fcToPlan').addEventListener('click', function () {
    if (!state) state = C.extract('');
    if (fcInstalled === true) state.file_action = 'installed';
    else if (state.file_action === 'unknown') state.file_action = 'received';
    approved = false;
    plan = C.actionsFor(state); planIndex = 0; planStatus = {};
    renderAction(); show('action');
  });
  $('fcToComplaint').addEventListener('click', function () {
    if (!fcResult) return;
    var note = t().fcEvidenceNote(fcResult.name, fcHash || '—',
      fcResult.verdict_text[contentLang()]);
    form.elements.evidence.value = note;
    if (!guidedAnswers) guidedAnswers = { transactions: [], evidence: [], language: contentLang() };
    guidedAnswers.suspect_file = fcResult.name + ' | SHA-256: ' + (fcHash || '—');
    if ((guidedAnswers.evidence || []).indexOf('other') === -1)
      guidedAnswers.evidence = (guidedAnswers.evidence || []).concat(['other']);
    guidedAnswers.language = contentLang();
    var v = C.validateComplaint(guidedAnswers);
    renderProforma(C.buildProforma(v.ok ? v.answers : guidedAnswers, contentLang()));
    show('proforma');
  });


  /* ---------- women safety / cyber bullying: safety first, no blame ---------- */
  var sfAnswers = { what: [] };
  var SF_Q = [
    { key: 'platform', type: 'single', options: ['whatsapp','instagram','facebook','telegram','call_sms','other'] },
    { key: 'since', type: 'single', options: ['today','days','weeks','months'] },
    { key: 'what', type: 'multi', options: ['gande_msg','photo_video','dhamki','baar_baar','fake_profile'] },
    { key: 'fake', type: 'yesno' },
    { key: 'leak', type: 'yesno' },
    { key: 'money', type: 'yesno' }
  ];
  function renderSafety() {
    var adv = $('sfAdvice'); adv.textContent = '';
    t().sfAdvice.forEach(function (line) { adv.appendChild(el('p', null, line)); });
    var box = $('sfForm'); box.textContent = '';
    SF_Q.forEach(function (q) {
      var group = el('div', 'chip-group');
      group.appendChild(el('p', null, t().sfQ[q.key]));
      var seg = el('div', 'segmented'); seg.setAttribute('role', 'group');
      var opts = q.type === 'yesno' ? [['yes', t().v_yes], ['no', t().v_no]]
        : q.options.map(function (o) { return [o, t().sfOpt[o]]; });
      opts.forEach(function (opt) {
        var on = q.type === 'multi'
          ? sfAnswers.what.indexOf(opt[0]) !== -1
          : sfAnswers[q.key] === opt[0];
        var b = el('button', 'seg-btn' + (on ? ' is-on' : ''), opt[1]);
        b.type = 'button'; b.setAttribute('aria-pressed', String(on));
        b.addEventListener('click', function () {
          if (q.type === 'multi') {
            var i = sfAnswers.what.indexOf(opt[0]);
            if (i === -1) sfAnswers.what.push(opt[0]); else sfAnswers.what.splice(i, 1);
          } else sfAnswers[q.key] = opt[0];
          renderSafety();
        });
        seg.appendChild(b);
      });
      group.appendChild(seg);
      box.appendChild(group);
    });
  }
  $('sfToProforma').addEventListener('click', function () {
    var hi = contentLang() === 'hi', parts = [];
    if (sfAnswers.platform) parts.push((hi ? 'Yeh ' : 'This is happening on ') +
      t().sfOpt[sfAnswers.platform] + (hi ? ' par ho raha hai.' : '.'));
    if (sfAnswers.since) parts.push((hi ? 'Samay: ' : 'Duration: ') + t().sfOpt[sfAnswers.since] + '.');
    if (sfAnswers.what.length) parts.push((hi ? 'Kiya gaya: ' : 'What was done: ') +
      sfAnswers.what.map(function (w) { return t().sfOpt[w]; }).join(', ') + '.');
    if (sfAnswers.fake === 'yes') parts.push(hi ? 'Profile nakli lagta hai.' : 'The profile appears fake.');
    if (sfAnswers.leak === 'yes') parts.push(hi
      ? 'Photo/video leak karne ki dhamki di gayi hai. Maine koi paisa nahi diya.'
      : 'There was a threat to leak photos/videos. I have not paid any money.');
    parts.push(hi
      ? 'Maine chat delete nahi ki hai aur saboot surakshit rakhe hain. Kripya jaanch karke uchit karwai karein.'
      : 'I have not deleted the chat and have kept the evidence safe. Please investigate and take appropriate action.');
    var sexual = sfAnswers.what.indexOf('photo_video') !== -1 || sfAnswers.leak === 'yes';
    guidedAnswers = guidedAnswers || { transactions: [], evidence: [], language: contentLang() };
    guidedAnswers.what_happened = t().sfSummary(parts);
    guidedAnswers.category = sexual ? 'women_children' : 'harassment';
    guidedAnswers.channel = sfAnswers.platform === 'whatsapp' ? 'whatsapp'
      : sfAnswers.platform === 'call_sms' ? 'sms' : 'social';
    guidedAnswers.money_lost = sfAnswers.money === 'yes' ? 'unknown' : 'no';
    if ((guidedAnswers.evidence || []).indexOf('screenshot') === -1)
      guidedAnswers.evidence = (guidedAnswers.evidence || []).concat(['screenshot', 'chat']);
    guidedAnswers.language = contentLang();
    var v = C.validateComplaint(guidedAnswers);
    renderProforma(C.buildProforma(v.ok ? v.answers : guidedAnswers, contentLang()));
    show('proforma');
  });

  /* ---------- clear / reset wipes all state ----------
     Two-step in-page confirm (no native dialog): first tap arms the
     button, second tap within 6s clears everything and goes home.
     Native confirm() can be auto-dismissed/blocked and left the user
     stuck on the recap screen (live test 14 Dec 2026). */
  var resetArmed = false, resetTimer = null;
  function disarmReset() {
    resetArmed = false;
    if (resetTimer) { clearTimeout(resetTimer); resetTimer = null; }
    $('resetAll').textContent = t().resetAll;
    var again = $('afterAgain');
    if (again) {
      var strong = again.querySelector('strong');
      if (strong) strong.textContent = t().againT;
    }
  }
  function resetAll() {
    if (!resetArmed) {
      resetArmed = true;
      $('resetAll').textContent = t().resetSure;
      var again = $('afterAgain');
      if (again) {
        var strong = again.querySelector('strong');
        if (strong) strong.textContent = t().resetSure;
      }
      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(disarmReset, 6000);
      return;
    }
    disarmReset();
    if (callActive) endCall('home');
    stopVoice(); revision++;
    /* F07/S06 comprehensive reset: every case-scoped variable and every
       piece of rendered case data is cleared. Only the person's own
       preferences survive (UI language, theme). */
    greetedOnce = false; voiceFails = 0; voiceAskedMore = false;
    emergencyReturn = 'recap'; guideReturn = 'home';
    geminiRecap = null; geminiQuestion = null; geminiHint = '';
    state = null; approved = false; plan = []; planIndex = 0; planStatus = {}; questionsLeft = [];
    guidedAnswers = null; guidedQueue = []; guidedIndex = 0; currentProforma = null;
    fcResult = null; fcHash = ''; fcInstalled = null;
    sfAnswers = { what: [] };
    ghMinutes = null; ghDone = {};
    if ($('goldenHour')) $('goldenHour').hidden = true;
    if (followRecog) { try { followRecog.stop(); } catch (e) {} followRecog = null; }
    if ($('followMic')) $('followMic').classList.remove('is-live');
    chatSpeakingBtn = null;
    n8nArmed = false;
    if (n8nTimer) { clearTimeout(n8nTimer); n8nTimer = null; }
    $('n8nBtn').textContent = t().n8nBtn; $('n8nStatus').textContent = '';
    /* rendered case data */
    $('fcResult').hidden = true; $('fcStatus').textContent = '';
    $('fcBar').hidden = true; $('fcBarFill').style.width = '0%';
    $('fcVerdict').textContent = ''; $('fcFileLine').textContent = '';
    $('fcHashLine').textContent = ''; $('fcSignals').textContent = '';
    $('lcInput').value = ''; $('lcResult').hidden = true;
    $('lcVerdict').textContent = ''; $('lcSignals').textContent = '';
    ['proformaFields','proformaChecklist','proformaPrep','proformaSteps','proformaAfter']
      .forEach(function (id) { $(id).textContent = ''; });
    $('proformaNarrative').value = ''; $('proformaNarrativeHint').textContent = '';
    $('proformaStamp').textContent = ''; $('proformaSource').textContent = '';
    $('proformaGuideSource').textContent = ''; $('proformaSuspectNote').textContent = '';
    $('proformaReview').checked = false;
    $('guidedInput').textContent = ''; $('guidedTitle').textContent = '';
    $('guidedHint').textContent = ''; $('guidedStatus').textContent = '';
    $('guidedProgress').textContent = ''; $('guidedBarFill').style.width = '0%';
    $('recapText').textContent = ''; $('chipGroups').textContent = '';
    $('checksumLine').textContent = '';
    $('geminiHint').hidden = true; $('geminiHint').textContent = '';
    $('questionBox').hidden = true; $('questionText').textContent = '';
    $('questionBtns').textContent = '';
    $('actionProgress').textContent = ''; $('actionTitle').textContent = '';
    $('actionWhy').textContent = ''; $('actionCheck').textContent = '';
    $('planList').textContent = ''; $('blockedBox').hidden = true;
    $('blockedText').textContent = '';
    $('emBody').textContent = '';
    $('capYou').textContent = ''; $('capYouWrap').hidden = true;
    $('capKavach').textContent = ''; $('callPlan').hidden = true;
    $('callPlan').textContent = ''; $('callFallback').hidden = true;
    $('callFallback').textContent = ''; $('callTimer').textContent = '00:00';
    renderChatEmpty();
    lastRecapShown = ''; fullStory = ''; chatLang = null; setChatPending(false);
    $('storyText').value = ''; $('storyText').style.height = 'auto';
    if ($('homeStory')) { $('homeStory').value = ''; $('homeStory').style.height = 'auto'; }
    if ($('followText')) { $('followText').value = ''; $('followText').style.height = 'auto'; }
    ['homeStoryCount','followTextCount'].forEach(function (id) {
      if ($(id)) { $(id).hidden = true; $(id).textContent = ''; }
    });
    if ($('homeSend')) $('homeSend').classList.add('is-empty');
    syncFollowSend();
    $('micStatus').textContent = ''; $('familyStatus').textContent = '';
    $('reviewHint').textContent = ''; $('reconcileLine').textContent = '';
    form.reset();
    $('wsReview').checked = false;
    $('txRows').textContent = ''; $('txRows').appendChild(txRow());
    $('printArea').textContent = '';
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (recog && listening) recog.stop();
    renderSafety();
    updateReconcile(); updateNarrativeHint();
    show('home');
  }
  $('resetAll').addEventListener('click', resetAll);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (window.speechSynthesis) speechSynthesis.cancel();
      if (recog && listening) recog.stop();
    }
  });

  renderChatEmpty();
  applyLang();
  show('home');
})();

/* Meteor shower (14 Dec, vikram's fun feature): meteors rain over the whole
   UI, panels crack and break apart, then a new design assembles. Each theme
   follows a real site: Kole Jain dark, Vercel Geist light, Raycast, Linear.
   Theme persists; prefers-reduced-motion swaps instantly with no shake.
   Realism pass: flickering heads with tapered glowing trails, atmospheric
   bloom, impact flash + shockwave ring, sparks/debris with gravity and
   bounce, smoke puffs, cracks propagating from each impact point, shake
   proportional to impacts, panels dropping with gravity easing (GSAP),
   rebuild settling with a slight overshoot. No sound. */
(function () {
  'use strict';
  var THEMES = [
    { id: 'kole', name: 'Kole dark' },
    { id: 'geist', name: 'Geist light' },
    { id: 'raycast', name: 'Raycast' },
    { id: 'linear', name: 'Linear' }
  ];
  var btn = document.getElementById('meteorBtn');
  var canvas = document.getElementById('meteorCanvas');
  var toast = document.getElementById('themeToast');
  if (!btn || !canvas) return;
  var current = 0, animating = false, toastTimer = null;

  function themeIndex(id) {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return i;
    return -1;
  }
  function applyTheme(idx, announce) {
    current = idx;
    document.documentElement.setAttribute('data-theme', THEMES[idx].id);
    try { localStorage.setItem('kavach-theme', THEMES[idx].id); } catch (e) {}
    if (announce && toast) {
      toast.textContent = THEMES[idx].name;
      toast.hidden = false;
      requestAnimationFrame(function () { toast.classList.add('is-on'); });
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(function () {
        toast.classList.remove('is-on');
        setTimeout(function () { toast.hidden = true; }, 300);
      }, 2400);
    }
  }

  /* initial theme: ?theme= wins (screenshots/demo), else saved, else Kole */
  var startId = null;
  try {
    startId = new URLSearchParams(location.search).get('theme') ||
      localStorage.getItem('kavach-theme');
  } catch (e) {}
  var startIdx = themeIndex(startId);
  applyTheme(startIdx >= 0 ? startIdx : 0, false);

  function reducedMotion() {
    return window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* ---- realistic canvas meteor engine ----
     Technique: additive-blended canvas particles, the approach used in
     open-source meteor/particle repos; break/rebuild choreography is a
     GSAP timeline (greensock/GSAP, vendored in vendor/). If GSAP failed
     to load, the click handler swaps the theme instantly. */
  var TAU = Math.PI * 2;
  function rand(a, b) { return a + Math.random() * (b - a); }

  function makeScene(W, H) {
    var meteors = [], i, big;
    for (i = 0; i < 34; i++) {
      big = i < 6; /* a few heavy ones do the visible damage */
      var speed = big ? rand(950, 1450) : rand(650, 1250);
      var ang = rand(0.32, 0.52); /* radians off vertical, leaning left */
      meteors.push({
        x: rand(-60, W + 340), y: rand(-H * 0.62, -50),
        vx: -Math.sin(ang) * speed, vy: Math.cos(ang) * speed,
        r: big ? rand(3.2, 4.6) : rand(1.5, 3.1),
        len: speed * rand(0.16, 0.26),
        delay: big ? rand(60, 520) : rand(0, 780),
        hitY: H * rand(0.3, 0.94),
        flicker: rand(18, 34), phase: rand(0, TAU),
        burnsOut: !big && Math.random() < 0.22,
        hit: false, dead: false
      });
    }
    return { W: W, H: H, meteors: meteors, sparks: [], debris: [],
      smoke: [], rings: [], flashes: [], cracks: [], shake: 0,
      crackAlpha: 1, t: 0 };
  }

  /* a crack: branches random-walking out from the impact point, each
     growing over time so the fracture visibly propagates */
  function spawnCrack(sc, x, y, power) {
    var branches = [], n = Math.round(rand(5, 8)), i, j;
    for (i = 0; i < n; i++) {
      var a = (i / n) * TAU + rand(-0.4, 0.4);
      var pts = [[x, y]], cx = x, cy = y, segs = Math.round(rand(4, 8));
      var reach = power * rand(26, 58);
      for (j = 0; j < segs; j++) {
        a += rand(-0.55, 0.55);
        var step = reach / segs * rand(0.6, 1.4);
        cx += Math.cos(a) * step; cy += Math.sin(a) * step;
        pts.push([cx, cy]);
      }
      branches.push({ pts: pts, w: rand(0.7, 1.7) });
      /* one sub-branch halfway out */
      if (Math.random() < 0.7 && pts.length > 3) {
        var mid = pts[Math.floor(pts.length / 2)], sa = a + rand(-1.1, 1.1);
        var spts = [mid], sx = mid[0], sy = mid[1];
        for (j = 0; j < 3; j++) {
          sa += rand(-0.5, 0.5);
          sx += Math.cos(sa) * reach * 0.14; sy += Math.sin(sa) * reach * 0.14;
          spts.push([sx, sy]);
        }
        branches.push({ pts: spts, w: rand(0.5, 1) });
      }
    }
    sc.cracks.push({ branches: branches, born: sc.t, grow: rand(260, 420) });
  }

  function impact(sc, m) {
    var power = m.r;
    sc.flashes.push({ x: m.x, y: m.y, r: 6, max: 46 + power * 26, a: 0.95 });
    sc.rings.push({ x: m.x, y: m.y, r: 4, max: 60 + power * 34, a: 0.55 });
    var i, a, sp;
    for (i = 0; i < 16 + power * 6; i++) {
      a = rand(-Math.PI, 0); sp = rand(60, 420) * (0.5 + power / 4);
      sc.sparks.push({ x: m.x, y: m.y, vx: Math.cos(a) * sp + m.vx * 0.12,
        vy: Math.sin(a) * sp - 60, r: rand(0.8, 2.4), a: rand(0.7, 1),
        life: rand(0.5, 1.15) });
    }
    for (i = 0; i < 4 + power * 1.5; i++) {
      a = rand(-Math.PI, 0); sp = rand(40, 260);
      sc.debris.push({ x: m.x, y: m.y, vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 120, s: rand(1.8, 4.6), rot: rand(0, TAU),
        vr: rand(-9, 9), a: 1, life: rand(0.9, 1.6) });
    }
    for (i = 0; i < 4; i++) {
      sc.smoke.push({ x: m.x + rand(-14, 14), y: m.y + rand(-8, 8),
        vx: rand(-24, 24), vy: rand(-46, -14), r: rand(9, 20),
        a: rand(0.1, 0.2), life: rand(0.9, 1.7) });
    }
    spawnCrack(sc, m.x, m.y, power);
    sc.shake = Math.min(15, sc.shake + power * 2.1);
  }

  function stepScene(sc, dt) {
    sc.t += dt * 1000;
    var floor = sc.H - 10, i, p;
    sc.meteors.forEach(function (m) {
      if (m.dead || sc.t < m.delay) return;
      m.x += m.vx * dt; m.y += m.vy * dt;
      if (!m.hit && m.y >= m.hitY) {
        m.hit = true;
        if (m.burnsOut) { m.dead = true; return; }
        impact(sc, m);
        m.dead = true; /* the meteor spends itself on the panel */
      }
      if (m.y > sc.H + 200 || m.x < -320) m.dead = true;
    });
    for (i = sc.sparks.length - 1; i >= 0; i--) {
      p = sc.sparks[i];
      p.vy += 980 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y > floor && p.vy > 0) { p.y = floor; p.vy *= -0.42; p.vx *= 0.72; }
      p.life -= dt; p.a = Math.max(0, Math.min(1, p.life * 1.6));
      if (p.life <= 0) sc.sparks.splice(i, 1);
    }
    for (i = sc.debris.length - 1; i >= 0; i--) {
      p = sc.debris[i];
      p.vy += 1150 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.y > floor && p.vy > 0) {
        p.y = floor; p.vy *= -0.38; p.vx *= 0.66; p.vr *= 0.6;
      }
      p.life -= dt; p.a = Math.max(0, Math.min(1, p.life));
      if (p.life <= 0) sc.debris.splice(i, 1);
    }
    for (i = sc.smoke.length - 1; i >= 0; i--) {
      p = sc.smoke[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.r += 26 * dt;
      p.life -= dt;
      if (p.life <= 0) sc.smoke.splice(i, 1);
    }
    for (i = sc.flashes.length - 1; i >= 0; i--) {
      p = sc.flashes[i];
      p.r += (p.max - p.r) * Math.min(1, dt * 14); p.a *= Math.pow(0.0018, dt);
      if (p.a < 0.02) sc.flashes.splice(i, 1);
    }
    for (i = sc.rings.length - 1; i >= 0; i--) {
      p = sc.rings[i];
      p.r += 340 * dt; p.a *= Math.pow(0.004, dt);
      if (p.r > p.max || p.a < 0.02) sc.rings.splice(i, 1);
    }
    sc.shake *= Math.pow(0.0012, dt);
    if (sc.shake < 0.05) sc.shake = 0;
  }

  function drawScene(ctx, sc) {
    var W = sc.W, H = sc.H, i, p;
    ctx.clearRect(0, 0, W, H);
    var light = document.documentElement.getAttribute('data-theme') === 'geist';

    /* cracks under everything, propagating from impact points */
    if (sc.crackAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = sc.crackAlpha;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      sc.cracks.forEach(function (c) {
        var prog = Math.min(1, (sc.t - c.born) / c.grow);
        c.branches.forEach(function (b) {
          var total = b.pts.length - 1, upto = prog * total;
          ctx.strokeStyle = light ? 'rgba(20,20,20,0.5)' : 'rgba(255,255,255,0.55)';
          ctx.lineWidth = b.w;
          ctx.beginPath();
          ctx.moveTo(b.pts[0][0], b.pts[0][1]);
          for (var j = 1; j <= Math.floor(upto); j++) {
            ctx.lineTo(b.pts[j][0], b.pts[j][1]);
          }
          var frac = upto - Math.floor(upto), k = Math.floor(upto);
          if (k < total && frac > 0) {
            ctx.lineTo(b.pts[k][0] + (b.pts[k + 1][0] - b.pts[k][0]) * frac,
              b.pts[k][1] + (b.pts[k + 1][1] - b.pts[k][1]) * frac);
          }
          ctx.stroke();
        });
      });
      ctx.restore();
    }

    /* smoke: normal blending, soft gray puffs */
    sc.smoke.forEach(function (s) {
      var g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
      var tone = light ? '90,90,90' : '170,170,175';
      g.addColorStop(0, 'rgba(' + tone + ',' + (s.a * Math.min(1, s.life)) + ')');
      g.addColorStop(1, 'rgba(' + tone + ',0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
    });

    /* everything hot is additive */
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    sc.meteors.forEach(function (m) {
      if (m.dead || sc.t < m.delay) return;
      var flick = 0.82 + 0.28 * Math.sin(sc.t / 1000 * m.flicker + m.phase) +
        (Math.random() - 0.5) * 0.16;
      var sp = Math.hypot(m.vx, m.vy), ux = m.vx / sp, uy = m.vy / sp;
      /* tapered trail: stacked segments, wide+faint to narrow+bright */
      var segs = 18, j, t0, t1, x0, y0, x1, y1;
      for (j = 0; j < segs; j++) {
        t0 = j / segs; t1 = Math.min(1, (j + 1.8) / segs); /* overlap: no beads */
        x0 = m.x - ux * m.len * t0; y0 = m.y - uy * m.len * t0;
        x1 = m.x - ux * m.len * t1; y1 = m.y - uy * m.len * t1;
        var fade = Math.pow(1 - t0, 1.7) * flick;
        ctx.strokeStyle = 'rgba(255,' + Math.round(120 + 110 * (1 - t0)) +
          ',' + Math.round(40 + 90 * (1 - t0)) + ',' + (0.5 * fade) + ')';
        ctx.lineWidth = Math.max(0.4, m.r * 2 * (1 - t0 * 0.85));
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
      /* atmospheric glow + white-hot core */
      var glow = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 9);
      glow.addColorStop(0, 'rgba(255,205,140,' + (0.55 * flick) + ')');
      glow.addColorStop(0.4, 'rgba(255,140,60,' + (0.2 * flick) + ')');
      glow.addColorStop(1, 'rgba(255,100,40,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r * 9, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,246,230,' + Math.min(1, flick + 0.15) + ')';
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r * 0.95, 0, TAU); ctx.fill();
    });

    sc.flashes.forEach(function (f) {
      var g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
      g.addColorStop(0, 'rgba(255,240,215,' + f.a + ')');
      g.addColorStop(0.35, 'rgba(255,180,100,' + (f.a * 0.65) + ')');
      g.addColorStop(1, 'rgba(255,110,50,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.fill();
    });

    sc.rings.forEach(function (r) {
      ctx.strokeStyle = 'rgba(255,205,150,' + r.a + ')';
      ctx.lineWidth = Math.max(0.6, 3.2 * (1 - r.r / r.max));
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r, r.r * 0.42, 0, 0, TAU);
      ctx.stroke();
    });

    sc.sparks.forEach(function (s) {
      ctx.strokeStyle = 'rgba(255,' + Math.round(150 + 70 * s.a) +
        ',80,' + s.a + ')';
      ctx.lineWidth = s.r;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * 0.022, s.y - s.vy * 0.022);
      ctx.stroke();
    });
    ctx.restore();

    /* debris chunks: solid shards tumbling under gravity */
    sc.debris.forEach(function (d) {
      ctx.save();
      ctx.translate(d.x, d.y); ctx.rotate(d.rot);
      ctx.globalAlpha = d.a;
      ctx.fillStyle = light ? '#3a3a3a' : '#8f8f98';
      ctx.beginPath();
      ctx.moveTo(-d.s, d.s * 0.6); ctx.lineTo(0, -d.s);
      ctx.lineTo(d.s, d.s * 0.5); ctx.lineTo(d.s * 0.2, d.s);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    });
    ctx.globalAlpha = 1;
  }

  function sizeCanvas() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = window.innerWidth, H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, W: W, H: H };
  }

  function shower(nextIdx) {
    animating = true; btn.disabled = true;
    var sized = sizeCanvas(), ctx = sized.ctx;
    var sc = makeScene(sized.W, sized.H);
    canvas.hidden = false;
    var shell = document.querySelector('.app-shell');
    var sidebar = document.querySelector('.sidebar');
    var mainCol = document.querySelector('.main-col');
    var pieces = [document.querySelector('.suggest-grid'),
      document.querySelector('.composer-dock')].filter(Boolean);
    var rebuild = [sidebar, mainCol, document.querySelector('.greeting'),
      document.querySelector('.suggest-grid'),
      document.querySelector('.composer-dock')].filter(Boolean);

    var last = null, raf = null, running = true;
    function frame(ts) {
      if (!running) return;
      if (last === null) last = ts;
      var dt = Math.min(0.033, Math.max(0.001, (ts - last) / 1000));
      last = ts;
      stepScene(sc, dt);
      drawScene(ctx, sc);
      /* shake proportional to impact energy, decaying */
      if (shell) {
        if (sc.shake > 0) {
          shell.style.transform = 'translate(' +
            ((Math.random() - 0.5) * 2 * sc.shake).toFixed(1) + 'px,' +
            ((Math.random() - 0.5) * 2 * sc.shake * 0.7).toFixed(1) +
            'px) rotate(' + ((Math.random() - 0.5) * sc.shake * 0.06).toFixed(3) + 'deg)';
        } else if (shell.style.transform) {
          shell.style.transform = '';
        }
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    /* GSAP timeline: impacts + cracks -> panels tilt and drop under
       gravity -> theme swaps -> new design assembles, overshoot settle. */
    var tl = window.gsap.timeline({
      onComplete: function () {
        running = false;
        cancelAnimationFrame(raf);
        canvas.hidden = true;
        ctx.clearRect(0, 0, sized.W, sized.H);
        if (shell) shell.style.transform = '';
        window.gsap.set(pieces.concat(rebuild), { clearProps: 'all' });
        animating = false; btn.disabled = false;
      }
    });
    tl.to(sidebar, { x: -34, y: 130, rotation: -3.4, opacity: 0,
        duration: 0.78, ease: 'power2.in' }, 1.05)
      .to(mainCol, { x: 24, y: 170, rotation: 2.1, opacity: 0,
        duration: 0.78, ease: 'power2.in' }, 1.13)
      .to(pieces, { y: 90, rotation: function (i) { return i ? 2.4 : -1.8; },
        duration: 0.7, ease: 'power2.in' }, 1.1)
      .call(function () {
        applyTheme(nextIdx, true);
        window.gsap.set(rebuild, { opacity: 0, y: 30, x: 0, rotation: 0, scale: 0.978 });
        window.gsap.to(sc, { crackAlpha: 0, duration: 0.5, ease: 'power1.out' });
      }, null, 1.95)
      .to(rebuild, { opacity: 1, y: 0, scale: 1, duration: 0.62,
        ease: 'back.out(1.35)', stagger: 0.07 }, 2.0)
      .to({}, { duration: 0.3 });
  }

  /* ?meteor=freeze draws one mid-impact frame (demo/screenshot) */
  function freezeFrame() {
    var sized = sizeCanvas();
    canvas.hidden = false;
    var sc = makeScene(sized.W, sized.H);
    for (var t = 0; t < 1020; t += 16) stepScene(sc, 1 / 60);
    drawScene(sized.ctx, sc);
  }

  btn.addEventListener('click', function () {
    if (animating) return;
    var next = (current + 1) % THEMES.length;
    if (reducedMotion() || !window.gsap) { applyTheme(next, true); return; }
    shower(next);
  });

  /* ?meteor=1 fires once on load (demo/screenshot) */
  try {
    var meteorParam = new URLSearchParams(location.search).get('meteor');
    if (meteorParam === '1') setTimeout(function () { btn.click(); }, 350);
    if (meteorParam === 'freeze') setTimeout(freezeFrame, 350);
  } catch (e) {}
})();
