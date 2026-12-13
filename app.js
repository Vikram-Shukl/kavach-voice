/* Kavach Voice — UI logic. User strings via textContent only. Nothing is
   auto-sent/submitted. Story text goes to /api/converse only when served
   over http(s); the badge always shows the real mode (Gemini live/offline). */
(function () {
  'use strict';
  var C = window.KavachCore;
  var $ = function (id) { return document.getElementById(id); };

  var T = {
    hi: {
      brandSub: 'साइबर प्राथमिक सहायता · सरकारी सेवा नहीं है',
      step1: 'बताएँ', step2: 'जाँचें', step3: 'एक कदम', step4: 'शिकायत',
      kicker: 'घबराइए मत · एक-एक कदम',
      hero1: 'आराम से बताइए,', hero2: 'क्या हुआ?',
      lede: 'मैं कवच का AI सहायक हूँ। OTP, PIN या पासवर्ड मत बताइए। आपको यह जानने की ज़रूरत नहीं कि यह किस तरह का फ्रॉड है — बस अपनी बात कहिए।',
      c1t: 'अपनी बात बताएँ', c1s: 'लिखकर या बोलकर, अपने शब्दों में',
      c2t: 'अभी मदद चाहिए', c2s: 'धमकी मिल रही है या पैसे कटे हैं — पहले यह',
      c3t: 'शिकायत तैयार करें', c3s: 'निजी वर्कशीट भरें, जमा आप खुद करेंगे',
      privacyNote: 'कोई खाता नहीं। ऊपर का बैज बताता है कि Gemini live है या Offline मदद। Gemini live होने पर आपकी लिखी बात समझने के लिए सर्वर और Gemini को जाती है; Offline में सब इसी डिवाइस पर होता है। OTP, PIN या पासवर्ड कभी मत लिखिए।',
      storyTitle: 'क्या हुआ, अपने शब्दों में लिखिए',
      storyHint: 'जैसे किसी अपने को बताते हैं। नाम, नंबर, OTP या पासवर्ड मत लिखिए। रुककर सोच सकते हैं — कोई जल्दी नहीं।',
      storyLabel: 'आपकी बात',
      storyPlaceholder: 'जैसे: मामा के नंबर से शादी का कार्ड आया…',
      micBtn: 'बोलकर लिखें',
      voiceBtn: 'बात करके बताएँ', stopVoice: 'रोकें',
      voiceNote: 'यह ब्राउज़र में आवाज़ से बातचीत है, फ़ोन कॉल नहीं। आवाज़ ब्राउज़र की सेवा से क्लाउड पर जा सकती है। रोकने के लिए “रोकें” दबाएँ।',
      voiceGreeting: 'नमस्ते, मैं कवच का AI सहायक हूँ। OTP, PIN या पासवर्ड मत बताइए। आराम से बताइए, क्या हुआ?',
      voiceMore: 'और कुछ बताना चाहते हैं?',
      voiceFail: 'आवाज़ ठीक से सुनाई नहीं दी। कोई बात नहीं — लिखकर बताइए, या नीचे के बटन इस्तेमाल कीजिए।',
      modeLive: 'Gemini live', modeOffline: 'Offline मदद',
      thinking: 'आपकी बात समझ रहे हैं…',
      hintPrefix: 'पहला कदम सुझाव: ',
      micWarn: 'ध्यान दें: बोलकर लिखना आपके ब्राउज़र की सेवा है और आवाज़ क्लाउड पर जा सकती है। लिखना हमेशा इसी डिवाइस पर रहता है।',
      micListening: 'सुन रहे हैं… बोलिए। फिर से दबाकर रोकें।',
      micError: 'बोलकर लिखना नहीं हो पाया। कोई बात नहीं — लिखकर बताइए, वही काफी है।',
      examplesTitle: 'उदाहरण देखकर शुरू करें (काल्पनिक):',
      storySubmit: 'आगे बढ़ें →', back: '← वापस', backHome: '← शुरुआत पर जाएँ', backStory: '← अपनी बात फिर लिखें',
      emKicker: 'पहले यह · बाकी बात बाद में', emTitle: 'अभी यह कीजिए',
      emCoercion: 'धमकी वाली कॉल अभी काट दीजिए। स्क्रीन शेयर हो रही है तो बंद कीजिए। दबाव में पैसे बिल्कुल न भेजें। असली पुलिस या बैंक ऐसे पैसे नहीं माँगते।',
      emMoney: 'किसी दूसरे सुरक्षित फ़ोन से अभी 1930 पर कॉल कीजिए और अपने बैंक को भी बताइए। कागज़-पत्तर बाद में — पहले यह कॉल।',
      emCredential: 'आपने कोड साझा किया है, इसलिए बैंक को अभी बताना सबसे ज़रूरी है। किसी सुरक्षित फ़ोन से बैंक के आधिकारिक नंबर पर कॉल कीजिए। वह कोड यहाँ मत लिखिए।',
      emGeneral: 'अगर कोई धमका रहा है तो कॉल काट दीजिए और पैसे न भेजें। अगर पैसे कटे हैं तो किसी सुरक्षित फ़ोन से 1930 और अपने बैंक को अभी बताइए।',
      call1930: '1930 पर कॉल करें',
      emNote: '1930 भारत की राष्ट्रीय साइबर हेल्पलाइन है। बैंक का नंबर अपने कार्ड के पीछे से या बैंक की आधिकारिक वेबसाइट से लें — आए हुए मैसेज का नंबर नहीं। पैसे वापस मिलने की गारंटी कोई नहीं दे सकता, पर जल्दी बताने से मदद मिलती है।',
      emResume: 'हो गया, आगे बताइए →',
      recapTitle: 'क्या मैंने सही समझा?', readAloud: 'सुनें',
      oneQuestion: 'एक छोटा सवाल',
      q_money: 'क्या आपके खाते से पैसे कटे या आपने भेजे?',
      q_file: 'वह फ़ाइल या ऐप आपने खोला या डाला था?',
      q_account: 'क्या आपके नंबर या अकाउंट से ऐसे मैसेज गए जो आपने नहीं भेजे?',
      q_credential: 'क्या आपने कोई कोड या पासवर्ड किसी को बताया था? (कोड यहाँ मत लिखिए)',
      fixTitle: 'कुछ गलत है? यहाँ सुधारें',
      fixNote: 'सुधार करते ही आगे के कदम बदल जाएँगे। आपकी पुरानी मंज़ूरी हट जाएगी।',
      chipFile: 'फ़ाइल / ऐप के साथ क्या हुआ?', chipAccount: 'अकाउंट का दुरुपयोग?', chipMoney: 'पैसे गए?',
      chipRole: 'यह किसके साथ हुआ?',
      v_received: 'सिर्फ़ मिली', v_opened: 'खोली', v_installed: 'ऐप डाला', v_unknown: 'पता नहीं',
      v_yes: 'हाँ', v_no: 'नहीं',
      v_self: 'मेरे साथ', v_helper: 'परिवार के सदस्य के साथ',
      checksum: function (w) { return 'तीन शब्दों का कोड: ' + w.join(' · ') + ' — इसमें नाम, रकम या कोई निजी जानकारी नहीं है। किसी अपने को यही तीन शब्द बताकर स्थिति समझा सकते हैं।'; },
      recapConfirm: 'हाँ, सही है — पहला कदम बताइए →',
      why: 'क्यों', howCheck: 'कैसे जाँचें',
      blockedKicker: 'कोई बात नहीं — दूसरा सुरक्षित रास्ता',
      blockedDone: 'यह दूसरा रास्ता कर लिया', blockedSkip: 'यह कदम छोड़कर आगे बढ़ें',
      done: 'कर लिया', cantDo: 'यह नहीं हो पा रहा', fixFact: 'बात सुधारें',
      seePlan: 'पूरी योजना देखें',
      notResolved: 'सभी कदम हो जाने का मतलब यह नहीं कि मामला सुलझ गया। बैंक या पोर्टल की पुष्टि ही असली पुष्टि है।',
      progress: function (a, b) { return 'कदम ' + a + ' / ' + b; },
      afterTitle: 'अब आप क्या करना चाहेंगे?',
      afterLede: 'शिकायत करना ज़रूरी नहीं है मदद पाने के लिए। जब मन तैयार हो, तब करें।',
      afterWsSub: 'निजी वर्कशीट — कुछ भी अपने आप जमा नहीं होगा',
      familyT: 'परिवार से मदद माँगें', familyS: 'सिर्फ़ “मुझे कॉल करो” वाला संदेश — कोई निजी जानकारी नहीं',
      againT: 'फिर से शुरू करें', againS: 'सब मिटाकर नई बात',
      familyKicker: 'परिवार की मदद', familyTitle: 'पहले संदेश देख लें',
      familyLede: 'यह संदेश अपने आप नहीं जाएगा। आप खुद चुनेंगे किसे भेजना है। इसमें आपकी घटना, रकम या कोई निजी जानकारी नहीं है।',
      familyMsg: 'नमस्ते, मुझे एक ज़रूरी बात में आपकी मदद चाहिए। क्या आप मुझे कॉल कर सकते हैं? धन्यवाद।',
      familyShare: 'भेजने के लिए चुनें', familyCopy: 'संदेश कॉपी करें',
      familyCopied: 'कॉपी हो गया। अब जिसे चाहें, उसे खुद भेजें। ध्यान रहे, कॉपी किया हुआ संदेश क्लिपबोर्ड में रह सकता है।',
      familyShareFail: 'यहाँ से भेजना नहीं खुला। “संदेश कॉपी करें” दबाकर खुद भेज दें।',
      wsTitle: 'शिकायत की तैयारी वाली शीट',
      wsLede: 'यह आपकी निजी तैयारी है — शिकायत नहीं। कुछ भी अपने आप जमा नहीं होगा। जो पक्का नहीं, वह खाली छोड़ दें।',
      wsWarn: 'इसमें OTP, PIN, पासवर्ड या पूरा खाता नंबर कभी न लिखें।',
      wsSecPerson: 'आप और घटना', wsSecMoney: 'पैसे का हिसाब', wsSecSuspect: 'संदिग्ध जानकारी और सबूत',
      fReporter: 'शिकायत करने वाले का नाम', fRelation: 'पीड़ित से रिश्ता',
      fVictim: 'पीड़ित का नाम (अगर अलग है)', fContact: 'संपर्क नंबर (अपना)',
      fDate: 'घटना की तारीख़', fTime: 'समय (IST)', fPlace: 'जगह / शहर',
      fChannel: 'कैसे हुआ', fCategory: 'घटना का प्रकार', fBank: 'बैंक / वॉलेट का नाम',
      fTimeline: 'क्या-क्या हुआ, क्रम से',
      wsMoneyNote: 'माँगी गई रकम और कटी हुई रकम अलग-अलग हैं। हर लेन-देन बैंक रिकॉर्ड देखकर लिखें।',
      txAdd: '+ एक लेन-देन जोड़ें', fVerified: 'जाँची हुई कुल रकम (₹)', fPayCtx: 'पैसे कैसे गए',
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
      wsExport: 'फ़ाइल डाउनलोड करें (TXT)', wsPrint: 'प्रिंट / PDF बनाएँ',
      wsExportNote: 'डाउनलोड की हुई फ़ाइल पर “जमा नहीं हुई” लिखा रहेगा। फ़ाइल आपके डिवाइस पर रहेगी — उसे संभालकर रखें।',
      handoffT: 'असली शिकायत यहाँ जमा होती है',
      handoffS: 'आधिकारिक पोर्टल पर लॉगिन, पहचान और सबूत अपलोड आप खुद करेंगे। कवच आपकी ओर से कुछ जमा नहीं करता।',
      handoffBtn: 'cybercrime.gov.in खोलें ↗',
      suspectNote: 'अगर सिर्फ़ कोशिश हुई और पैसे नहीं गए, तो पोर्टल पर “Report Suspect” वाला रास्ता भी देखें।',
      resetAll: 'सब मिटाकर फिर शुरू करें',
      resetConfirm: 'सब मिटा दें? आपकी लिखी बात और शीट दोनों हट जाएँगी। डाउनलोड की हुई फ़ाइलें नहीं हटेंगी।',
      footer: 'कवच एक स्वतंत्र AI सहायक है — बैंक, पुलिस या सरकार नहीं। मार्गदर्शन सामान्य जानकारी है, कानूनी सलाह नहीं।',
      ticketLabel: 'पैसे कटे या धमकी?', ticketSub: 'राष्ट्रीय साइबर हेल्पलाइन · बैंक को भी बताएँ',
      examples: [
        'मामा के नंबर से शादी का कार्ड आया। मैंने ऐप डाल लिया। अब लोग कह रहे हैं मेरे नंबर से भी वही फ़ाइल जा रही है। किसी ने पाँच हज़ार माँगे थे, मैंने भेजे नहीं।',
        'मुझे शादी का कार्ड मिला, खोला नहीं।',
        'उसने कहा कि अगर कॉल काटी तो गिरफ़्तार करेंगे।',
        'WhatsApp नहीं खुल रहा।'
      ],
      exportHead: 'कवच — शिकायत तैयारी शीट (जमा नहीं हुई / NOT SUBMITTED)',
      exportNote: 'यह निजी तैयारी है। असली शिकायत cybercrime.gov.in पर खुद जमा करें।'
    },
    en: {
      brandSub: 'Cyber first aid · Not a government service',
      step1: 'Tell', step2: 'Check', step3: 'One step', step4: 'Complaint',
      kicker: 'Do not panic · One step at a time',
      hero1: 'Take your time.', hero2: 'What happened?',
      lede: 'I am Kavach, an AI assistant. Please leave out OTPs, PINs and passwords. You do not need to know what kind of fraud this is — just tell it in your own words.',
      c1t: 'Tell what happened', c1s: 'Type or speak, in your own words',
      c2t: 'I need help now', c2s: 'Being threatened, or money debited — this first',
      c3t: 'Prepare a complaint', c3s: 'Fill a private worksheet; you submit it yourself',
      privacyNote: 'No account. The badge above shows whether Gemini is live or you are on Offline help. When Gemini is live, your typed account goes to the server and Gemini so it can be understood; offline, everything stays on this device. Never write an OTP, PIN or password.',
      storyTitle: 'Write what happened, in your own words',
      storyHint: 'Like telling someone you trust. Do not write names, numbers, OTPs or passwords. Take your time — there is no hurry.',
      storyLabel: 'Your account',
      storyPlaceholder: 'Example: A wedding card came from my uncle\u2019s number…',
      micBtn: 'Speak to type',
      voiceBtn: 'Talk to Kavach', stopVoice: 'Stop',
      voiceNote: 'This is a voice conversation in your browser, not a phone call. Audio may go to the cloud through your browser\u2019s service. Tap Stop any time.',
      voiceGreeting: 'Hello, I am Kavach, an AI assistant. Please leave out OTPs, PINs and passwords. Take your time — what happened?',
      voiceMore: 'Would you like to tell me more?',
      voiceFail: 'I could not hear that clearly. That is fine — please type instead, or use the buttons below.',
      modeLive: 'Gemini live', modeOffline: 'Offline help',
      thinking: 'Understanding what you said…',
      hintPrefix: 'First-step suggestion: ',
      micWarn: 'Note: speak-to-type is your browser\u2019s service and audio may go to the cloud. Typing always stays on this device.',
      micListening: 'Listening… speak now. Tap again to stop.',
      micError: 'Speak-to-type did not work. That is fine — typing is enough.',
      examplesTitle: 'Start from an example (fictional):',
      storySubmit: 'Continue →', back: '← Back', backHome: '← Back to start', backStory: '← Rewrite my account',
      emKicker: 'This first · The rest can wait', emTitle: 'Do this now',
      emCoercion: 'End the threatening call now. If your screen is being shared, stop it. Do not send money under pressure. Real police or banks never demand money like this.',
      emMoney: 'From another trusted phone, call 1930 now and also tell your bank. Paperwork later — this call first.',
      emCredential: 'You shared a code, so telling your bank now matters most. Call the bank\u2019s official number from a trusted phone. Do not write that code here.',
      emGeneral: 'If someone is threatening you, end the call and do not pay. If money was debited, call 1930 and your bank now from a trusted phone.',
      call1930: 'Call 1930',
      emNote: '1930 is India\u2019s national cyber helpline. Take your bank\u2019s number from the back of your card or the bank\u2019s official website — never from the suspicious message. No one can guarantee a refund, but reporting early helps.',
      emResume: 'Done, continue →',
      recapTitle: 'Did I understand correctly?', readAloud: 'Listen',
      oneQuestion: 'One small question',
      q_money: 'Was money debited from your account, or did you send any?',
      q_file: 'Did you open that file, or install an app?',
      q_account: 'Did messages go from your number or account that you did not send?',
      q_credential: 'Did you tell anyone a code or password? (Do not write the code here)',
      fixTitle: 'Something wrong? Fix it here',
      fixNote: 'Fixing a fact changes the steps ahead. Your earlier approval is cleared.',
      chipFile: 'What happened with the file / app?', chipAccount: 'Account misuse?', chipMoney: 'Money lost?',
      chipRole: 'Who did this happen to?',
      v_received: 'Only received', v_opened: 'Opened it', v_installed: 'Installed app', v_unknown: 'Not sure',
      v_yes: 'Yes', v_no: 'No',
      v_self: 'Me', v_helper: 'A family member',
      checksum: function (w) { return 'Three-word code: ' + w.join(' · ') + ' — it holds no name, amount or private detail. You can tell a family member these three words to explain the situation.'; },
      recapConfirm: 'Yes, that is right — show my first step →',
      why: 'Why', howCheck: 'How to check',
      blockedKicker: 'No problem — a different safe route',
      blockedDone: 'I did this other route', blockedSkip: 'Skip this step and move on',
      done: 'Done', cantDo: 'I cannot do this', fixFact: 'Fix a fact',
      seePlan: 'See the full plan',
      notResolved: 'Finishing every step does not mean the case is resolved. Only the bank\u2019s or portal\u2019s confirmation counts.',
      progress: function (a, b) { return 'Step ' + a + ' / ' + b; },
      afterTitle: 'What would you like to do now?',
      afterLede: 'You do not have to file a complaint to get help. Do it when you feel ready.',
      afterWsSub: 'Private worksheet — nothing is submitted automatically',
      familyT: 'Ask family for help', familyS: 'Only a “please call me” message — no private details',
      againT: 'Start again', againS: 'Clear everything, new account',
      familyKicker: 'Family help', familyTitle: 'Review the message first',
      familyLede: 'This message is not sent automatically. You choose who receives it. It contains no incident, amount or private detail.',
      familyMsg: 'Hello, I need your help with something important. Could you please call me? Thank you.',
      familyShare: 'Choose who to send to', familyCopy: 'Copy the message',
      familyCopied: 'Copied. Now send it yourself to whoever you choose. Note: copied text can stay in your clipboard.',
      familyShareFail: 'Sharing did not open here. Tap “Copy the message” and send it yourself.',
      wsTitle: 'Complaint preparation worksheet',
      wsLede: 'This is your private preparation — not a complaint. Nothing is submitted automatically. Leave anything unsure blank.',
      wsWarn: 'Never write an OTP, PIN, password or full account number here.',
      wsSecPerson: 'You and the incident', wsSecMoney: 'Money details', wsSecSuspect: 'Suspect details and evidence',
      fReporter: 'Name of person filing', fRelation: 'Relation to victim',
      fVictim: 'Victim\u2019s name (if different)', fContact: 'Your contact number',
      fDate: 'Date of incident', fTime: 'Time (IST)', fPlace: 'Place / city',
      fChannel: 'How it happened', fCategory: 'Type of incident', fBank: 'Bank / wallet name',
      fTimeline: 'What happened, in order',
      wsMoneyNote: 'Amount demanded and amount debited are different things. Write each transaction from your bank record.',
      txAdd: '+ Add a transaction', fVerified: 'Verified total amount (₹)', fPayCtx: 'How the money went',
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
      wsExport: 'Download file (TXT)', wsPrint: 'Print / make PDF',
      wsExportNote: 'The downloaded file will say “NOT SUBMITTED”. It stays on your device — keep it safe.',
      handoffT: 'The real complaint is filed here',
      handoffS: 'On the official portal, you do the login, identity check and evidence upload yourself. Kavach submits nothing for you.',
      handoffBtn: 'Open cybercrime.gov.in ↗',
      suspectNote: 'If it was only an attempt and no money was lost, also look at the “Report Suspect” route on the portal.',
      resetAll: 'Clear everything and start again',
      resetConfirm: 'Clear everything? Your account and worksheet will both be removed. Downloaded files will not be deleted.',
      footer: 'Kavach is an independent AI assistant — not a bank, police or government. This guidance is general information, not legal advice.',
      ticketLabel: 'Money debited or threatened?', ticketSub: 'National cyber helpline · Tell your bank too',
      examples: [
        'A wedding card came from my uncle\u2019s number. I installed the app. Now people say the same file is going from my number. Someone demanded five thousand; I did not send it.',
        'I received a wedding card. I did not open it.',
        'He said if I cut the call they will arrest me.',
        'WhatsApp is not opening.'
      ],
      exportHead: 'Kavach — Complaint preparation worksheet (NOT SUBMITTED)',
      exportNote: 'This is private preparation. File the real complaint yourself at cybercrime.gov.in.'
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

  var lang = 'hi';
  var state = null;          /* extracted/corrected incident state */
  var approved = false;      /* recap approval; cleared on any correction */
  var plan = [];             /* ordered action ids */
  var planIndex = 0;
  var planStatus = {};       /* id -> done | blocked-done | skipped */
  var questionsLeft = [];
  var emergencyReturn = 'recap';
  var mode = 'offline_deterministic'; /* badge shows the REAL mode, always */
  var geminiRecap = null, geminiQuestion = null, geminiHint = '';
  var revision = 0, voiceMode = false, voiceFails = 0, voiceAskedMore = false;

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

  function t() { return T[lang]; }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---------- language ---------- */
  function applyLang() {
    document.documentElement.lang = lang;
    document.title = lang === 'hi' ? 'कवच Kavach — आराम से बताइए, क्या हुआ?' : 'Kavach — Take your time. What happened?';
    $('brandSub').textContent = t().brandSub;
    $('langHi').classList.toggle('is-on', lang === 'hi');
    $('langEn').classList.toggle('is-on', lang === 'en');
    $('langHi').setAttribute('aria-pressed', String(lang === 'hi'));
    $('langEn').setAttribute('aria-pressed', String(lang === 'en'));
    document.querySelectorAll('[data-i18n]').forEach(function (n) {
      var v = t()[n.getAttribute('data-i18n')];
      if (typeof v === 'string') n.textContent = v;
    });
    var hero = $('homeTitle');
    hero.textContent = '';
    hero.appendChild(document.createTextNode(t().hero1));
    hero.appendChild(document.createElement('br'));
    var em = document.createElement('em'); em.textContent = t().hero2; hero.appendChild(em);
    $('storyText').placeholder = t().storyPlaceholder;
    $('familyMsg').textContent = t().familyMsg;
    renderExamples(); setMode(mode);
    updateNarrativeHint(); updateReconcile(); renderTxLabels();
    if (state) renderRecap(false);
    if (plan.length) renderAction();
  }
  $('langHi').addEventListener('click', function () { lang = 'hi'; applyLang(); });
  $('langEn').addEventListener('click', function () { lang = 'en'; applyLang(); });

  /* ---------- screens ---------- */
  var STEP_OF = { home: 1, story: 1, emergency: 1, recap: 2, action: 3, after: 4, family: 4, worksheet: 4 };
  function show(name) {
    ['home', 'story', 'emergency', 'recap', 'action', 'after', 'family', 'worksheet'].forEach(function (s) {
      $('screen-' + s).classList.toggle('is-on', s === name);
    });
    var step = STEP_OF[name];
    document.querySelectorAll('#stepList li').forEach(function (li) {
      var n = Number(li.getAttribute('data-step'));
      li.classList.toggle('is-on', n === step);
      li.classList.toggle('is-done', n < step);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    var h = document.querySelector('#screen-' + name + ' h1, #screen-' + name + ' h2');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
  document.querySelectorAll('[data-back]').forEach(function (b) {
    b.addEventListener('click', function () { show(b.getAttribute('data-back')); });
  });
  $('goStory').addEventListener('click', function () { show('story'); });
  $('goEmergency').addEventListener('click', function () { openEmergency(null, 'home'); });
  $('goWorksheet').addEventListener('click', function () { show('worksheet'); });
  $('afterWorksheet').addEventListener('click', function () { prefillWorksheet(); show('worksheet'); });
  $('afterFamily').addEventListener('click', function () { show('family'); });
  $('afterAgain').addEventListener('click', resetAll);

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
    recog.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    recog.interimResults = false;
    var got = false;
    recog.onstart = function () { listening = true; $('micStatus').textContent = t().micListening; };
    recog.onresult = function (e) {
      got = true; voiceFails = 0;
      $('micStatus').textContent = '';
      onSaid(e.results[0][0].transcript);
    };
    recog.onerror = function () { voiceFail(); };
    recog.onend = function () {
      listening = false;
      if (!got && voiceMode) voiceFail(); /* silence is never treated as "no" */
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
    speak(t().voiceGreeting, function () { if (voiceMode) listenOnce(voiceSaid); });
  });
  $('micBtn').addEventListener('click', function () {
    if (listening && recog) { recog.stop(); return; }
    recog = new SR();
    recog.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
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
  function speak(text, onDone) {
    if (!window.speechSynthesis) { if (onDone) onDone(); return; }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'; u.rate = 0.95;
    if (onDone) { u.onend = onDone; u.onerror = onDone; }
    speechSynthesis.speak(u);
  }
  $('readRecap').addEventListener('click', function () { speak($('recapText').textContent); });
  $('readAction').addEventListener('click', function () {
    var a = ACTIONS[plan[planIndex]][lang];
    speak(a.t + '. ' + t().why + ': ' + a.w);
  });

  /* ---------- story -> triage ---------- */
  function finishStory() {
    questionsLeft = C.clarifyingQuestions(state);
    if (C.isEmergency(state)) { openEmergency(state, 'recap'); return; }
    renderRecap(true); show('recap');
    if (voiceMode) {
      var say = $('recapText').textContent;
      if (!$('questionBox').hidden) say += ' ' + $('questionText').textContent;
      speak(say);
    }
  }
  function mergeGemini(result) {
    /* Gemini proposes; deterministic state keeps amounts and any stronger
       local signal. User correction chips remain the final word. */
    if (result.file_action !== 'unknown') state.file_action = result.file_action;
    ['account_misuse', 'money_lost', 'ongoing_threat'].forEach(function (k) {
      if (result[k] === 'yes' || state[k] === 'unknown') state[k] = result[k];
    });
    if (result.credential_exposure !== 'unknown') state.credential_exposure = result.credential_exposure;
    geminiRecap = { hi: result.recap_hi, en: result.recap_en };
    geminiQuestion = result.clarifying_question || null;
    geminiHint = result.first_action_hint || '';
  }
  function submitStory() {
    var story = $('storyText').value.trim();
    state = C.extract(story);
    approved = false; plan = []; planIndex = 0; planStatus = {};
    geminiRecap = null; geminiQuestion = null; geminiHint = '';
    revision++;
    /* Emergency never waits for the network or the model. */
    if (C.isEmergency(state) || !/^https?:$/.test(location.protocol) || !window.fetch) {
      if (!/^https?:$/.test(location.protocol)) setMode('offline_deterministic');
      finishStory(); return;
    }
    var myRevision = revision;
    $('micStatus').textContent = t().thinking;
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : null;
    fetch('/api/converse', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ story: story, language: lang, revision: myRevision }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) { return r.json(); }).then(function (out) {
      if (timer) clearTimeout(timer);
      if (myRevision !== revision) return; /* stale callback discarded */
      $('micStatus').textContent = '';
      if (out && out.mode === 'gemini_live' && out.result) {
        setMode('gemini_live'); mergeGemini(out.result);
      } else setMode('offline_deterministic');
      finishStory();
    }).catch(function () {
      if (timer) clearTimeout(timer);
      if (myRevision !== revision) return;
      $('micStatus').textContent = '';
      setMode('offline_deterministic'); finishStory();
    });
  }
  $('storySubmit').addEventListener('click', submitStory);

  function openEmergency(st, returnTo) {
    emergencyReturn = returnTo || 'home';
    var body = $('emBody'); body.textContent = '';
    var lines = [];
    if (st && st.ongoing_threat === 'yes') lines.push(t().emCoercion);
    if (st && st.money_lost === 'yes') lines.push(t().emMoney);
    if (st && st.credential_exposure === 'banking' && st.money_lost !== 'yes') lines.push(t().emCredential);
    if (!lines.length) lines.push(t().emGeneral);
    lines.forEach(function (line) { body.appendChild(el('p', null, line)); });
    show('emergency');
  }
  $('emResume').addEventListener('click', function () {
    if (emergencyReturn === 'recap' && state) { renderRecap(true); show('recap'); }
    else show('home');
  });

  /* ---------- recap, questions, correction chips ---------- */
  function renderRecap(resetQuestions) {
    if (!state) return;
    if (resetQuestions) questionsLeft = C.clarifyingQuestions(state);
    $('recapText').textContent = (geminiRecap && geminiRecap[lang]) || C.recap(state, lang);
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
    $('questionText').textContent = geminiQuestion || t()[qid];
    var btns = $('questionBtns'); btns.textContent = '';
    Q_OPTIONS[qid].forEach(function (opt) {
      var b = el('button', 'seg-btn', t()[opt[1]]); b.type = 'button';
      b.addEventListener('click', function () {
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
      var a = ACTIONS[plan[0]][lang];
      speak(a.t + '. ' + t().why + ': ' + a.w);
    }
  });

  /* ---------- one action at a time ---------- */
  function renderAction() {
    if (!plan.length) return;
    var id = plan[planIndex], a = ACTIONS[id][lang];
    $('actionProgress').textContent = t().progress(planIndex + 1, plan.length);
    $('actionTitle').textContent = a.t;
    $('actionWhy').textContent = a.w;
    $('actionCheck').textContent = a.c;
    $('blockedBox').hidden = true;
    var list = $('planList'); list.textContent = '';
    plan.forEach(function (pid, i) {
      var li = el('li', planStatus[pid] === 'done' || planStatus[pid] === 'blocked-done' ? 'is-done'
        : planStatus[pid] === 'skipped' ? 'is-blocked' : '', ACTIONS[pid][lang].t);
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
    var a = ACTIONS[plan[planIndex]][lang];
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
    var msg = t().familyMsg;
    function done() { $('familyStatus').textContent = t().familyCopied; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(msg).then(done, done);
    else done();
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
    var rm = el('button', 'tx-remove', '×'); rm.type = 'button';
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
      form.elements.relation.value = lang === 'hi' ? 'परिवार का सदस्य (मदद कर रहे हैं)' : 'Family member (helping)';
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

  /* ---------- clear / reset wipes all state ---------- */
  function resetAll() {
    if (!window.confirm(t().resetConfirm)) return;
    stopVoice(); revision++;
    geminiRecap = null; geminiQuestion = null; geminiHint = '';
    state = null; approved = false; plan = []; planIndex = 0; planStatus = {}; questionsLeft = [];
    $('storyText').value = ''; $('micStatus').textContent = ''; $('familyStatus').textContent = '';
    form.reset();
    $('txRows').textContent = ''; $('txRows').appendChild(txRow());
    $('printArea').textContent = '';
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (recog && listening) recog.stop();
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

  applyLang();
  show('home');
})();
