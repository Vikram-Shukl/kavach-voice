"""Kavach guided complaint proforma — pure logic, no network, no storage.

Builds an NCRP-order, field-by-field proforma from confirmed answers only.
Empty stays empty; nothing is invented. Secrets (OTP/PIN/password/ID/account
numbers) are rejected by key name and never echoed. The output is preparation
only, stamped NOT SUBMITTED; the user files on cybercrime.gov.in themselves.

NCRP checklist facts (incident date/time, narrative >=200 chars without
special characters #$@^*`'~|!, ID soft copy jpeg/jpg/png <=5MB, financial:
bank/wallet/merchant + 12-digit transaction ID/UTR + date + amount, evidence
<=10MB each, suspect details optional) checked 14 Dec 2026 against the public
NCRP checklist as reported from cybercrime.gov.in. The live portal form is
the final authority; guidance says so.
"""
import re

ALLOWED_KEYS = {
    "what_happened", "incident_date", "incident_time", "channel", "category",
    "suspect_number", "suspect_name", "suspect_url", "suspect_file", "money_lost",
    "transactions", "verified_total", "payment_context", "evidence",
    "reporter_name", "victim_name", "relation", "contact_mobile",
    "state", "district", "place", "language", "consent_n8n",
}
SECRET_KEY_PARTS = ("otp", "pin", "password", "passcode", "cvv", "aadhaar",
                    "aadhar", "pan_card", "id_number", "account_number",
                    "card_number", "secret")
CHANNELS = {"call", "whatsapp", "sms", "email", "app", "social", "website", "other", ""}
CATEGORIES = {"financial", "account", "attempt", "harassment", "women_children", "other", ""}
EVIDENCE_KINDS = {"screenshot", "bank_statement", "chat", "call_recording",
                  "sms", "email_copy", "receipt", "url", "other"}
MAX_LEN = 2000


def _clean(v, limit=MAX_LEN):
    return str(v).strip()[:limit] if v is not None else ""


def validate_answers(payload):
    """Return (answers, errors). Rejects secret fields and unknown keys."""
    errors = []
    if not isinstance(payload, dict):
        return None, ["payload must be an object"]
    for k in payload:
        lk = str(k).lower()
        if any(p in lk for p in SECRET_KEY_PARTS):
            errors.append(f"secret field rejected: {k}")
        elif k not in ALLOWED_KEYS:
            errors.append(f"extra field rejected: {k}")
    a = {}
    for k in ALLOWED_KEYS - {"transactions", "evidence", "consent_n8n"}:
        v = payload.get(k, "")
        if v is None:
            v = ""
        if not isinstance(v, (str, int, float)):
            errors.append(f"invalid type: {k}")
            v = ""
        a[k] = _clean(v)
    if a["channel"] not in CHANNELS:
        errors.append("invalid channel")
    if a["category"] not in CATEGORIES:
        errors.append("invalid category")
    if a["money_lost"] not in ("yes", "no", "unknown", ""):
        errors.append("invalid money_lost")
    if a["payment_context"] not in ("unauthorized", "deceived", "unclear", ""):
        errors.append("invalid payment_context")
    if a["contact_mobile"]:
        mob = re.sub(r"[\s-]", "", a["contact_mobile"])
        mob = re.sub(r"^\+91", "", mob)
        mob = re.sub(r"^0", "", mob)
        if not re.fullmatch(r"[6-9]\d{9}", mob):
            errors.append("invalid contact_mobile")
    if a["incident_date"] and not _valid_past_date(a["incident_date"]):
        errors.append("invalid incident_date")
    if a["verified_total"] and parse_amount_strict(a["verified_total"]) is None:
        errors.append("invalid verified_total")
    txs = payload.get("transactions") or []
    if not isinstance(txs, list) or len(txs) > 20:
        errors.append("invalid transactions")
        txs = []
    a["transactions"] = []
    for i, tx in enumerate(txs, 1):
        if not isinstance(tx, dict):
            errors.append("invalid transaction")
            continue
        for k in tx:
            if any(p in str(k).lower() for p in SECRET_KEY_PARTS):
                errors.append(f"secret field rejected: transactions.{k}")
        amt = _clean(tx.get("amount", ""), 30)
        if amt and parse_amount_strict(amt) is None:
            errors.append(f"invalid transaction amount: {i}")
        tx_date = _clean(tx.get("date", ""), 30)
        if tx_date and not _valid_past_date(tx_date):
            errors.append(f"invalid transaction date: {i}")
        a["transactions"].append({
            "bank": _clean(tx.get("bank", ""), 200),
            "method": _clean(tx.get("method", ""), 100),
            "ref": _clean(tx.get("ref", ""), 100),
            "date": _clean(tx.get("date", ""), 30),
            "amount": _clean(tx.get("amount", ""), 30),
        })
    ev = payload.get("evidence") or []
    if not isinstance(ev, list) or any(e not in EVIDENCE_KINDS for e in ev):
        errors.append("invalid evidence")
        ev = [e for e in ev if e in EVIDENCE_KINDS] if isinstance(ev, list) else []
    a["evidence"] = ev
    a["consent_n8n"] = payload.get("consent_n8n") is True
    return (None if errors else a), errors


_AMOUNT_RE = re.compile(
    r"^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})*,\d{3})(?:\.\d{1,2})?$")


def parse_amount_strict(v):
    """F12: typed amounts are digits with optional comma grouping and
    up to 2 decimals. Letters/signs/exponents are rejected, never
    salvaged by stripping characters. Returns None when invalid."""
    if isinstance(v, (int, float)):
        return float(v) if 0 <= v <= 100_000_000 else None
    s = re.sub(r"^(?:₹|rs\.?)\s*", "", str(v or "").strip(), flags=re.I)
    if not s or not _AMOUNT_RE.match(s):
        return None
    n = float(s.replace(",", ""))
    return n if 0 <= n <= 100_000_000 else None


def _valid_past_date(s):
    import datetime
    try:
        d = datetime.date.fromisoformat(str(s).strip())
    except ValueError:
        return False
    return d <= datetime.date.today()


def _amount(v):
    n = parse_amount_strict(v)
    return n if n is not None else 0.0


def draft_narrative(a, lang="hi"):
    """Narrative from confirmed answers only. No invented facts."""
    hi = lang != "en"
    parts = []
    if a.get("what_happened"):
        parts.append(a["what_happened"].rstrip(".।"))
    when = " ".join(x for x in [a.get("incident_date"), a.get("incident_time")] if x)
    if when:
        parts.append((f"Yeh ghatna {when} (IST) ko hui" if hi
                      else f"This incident happened on {when} (IST)"))
    ch = {"call": "phone call", "whatsapp": "WhatsApp", "sms": "SMS",
          "email": "email", "app": "ek app", "social": "social media",
          "website": "ek website", "other": "anya madhyam"}.get(a.get("channel"))
    if ch:
        parts.append((f"Sampark {ch} ke dwara hua" if hi
                      else f"Contact was made through {ch}"))
    if a.get("suspect_number"):
        parts.append((f"Samne dikha number {a['suspect_number']} tha" if hi
                      else f"The displayed number was {a['suspect_number']}"))
    if a.get("suspect_name"):
        parts.append((f"Usne apna naam {a['suspect_name']} bataya" if hi
                      else f"The person claimed the name {a['suspect_name']}"))
    txs = [t for t in a.get("transactions", []) if _amount(t["amount"]) > 0]
    if a.get("money_lost") == "yes" and txs:
        total = sum(_amount(t["amount"]) for t in txs)
        parts.append((f"Mere khate se kul {total:,.0f} rupaye kate ya gaye, jiska vivaran len-den wale hisse mein diya hai" if hi
                      else f"A total of {total:,.0f} rupees was debited or lost from my account, as detailed in the transaction section"))
    elif a.get("money_lost") == "no":
        parts.append("Mere paise nahi gaye, yeh sirf koshish hui thi" if hi
                     else "No money was lost; this was only an attempt")
    if a.get("evidence"):
        parts.append(("Mere paas isse jude saboot surakshit hain jo main portal par upload karunga ya karungi" if hi
                      else "I have kept the related evidence safe and will upload it on the portal"))
    parts.append(("Kripya iski jaanch karke uchit karwai karein" if hi
                  else "Please investigate this and take appropriate action"))
    text = ". ".join(p.strip() for p in parts if p.strip()) + "."
    return text


def portal_safe(text):
    """NCRP narrative rejects some special characters; strip only those."""
    return re.sub(r"[#$@^*`'~|!]", "", text)


WEBSITE_GUIDE = {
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
}


def website_guide(lang="hi"):
    return WEBSITE_GUIDE["en"] if lang == "en" else WEBSITE_GUIDE["hi"]


def build_proforma(a, lang="hi"):
    hi = lang != "en"
    narrative = draft_narrative(a, lang)
    safe = portal_safe(narrative)
    txs = a.get("transactions", [])
    total = sum(_amount(t["amount"]) for t in txs)
    verified = _amount(a.get("verified_total")) or None

    def f(key, label_hi, label_en, value, stage):
        return {"key": key, "label_hi": label_hi, "label_en": label_en,
                "value": value or "", "stage": stage}

    fields = [
        f("category", "घटना का प्रकार", "Incident category",
          {"financial": "Financial fraud", "account": "Account misuse",
           "attempt": "Attempt only",
           "harassment": "Other Cyber Crime > Online and Social Media Related Crime > Cyber Bullying/Stalking/Sexting",
           "women_children": "Women/Children Related Crime", "other": "Other"}.get(a.get("category"), ""), 1),
        f("channel", "कैसे हुआ (माध्यम)", "Channel", a.get("channel", ""), 1),
        f("incident_date", "घटना की तारीख़", "Incident date", a.get("incident_date"), 2),
        f("incident_time", "घटना का समय (IST)", "Incident time (IST)", a.get("incident_time"), 2),
        f("place", "जगह / शहर", "Place / city", a.get("place"), 2),
        f("state", "राज्य", "State", a.get("state"), 2),
        f("district", "ज़िला", "District", a.get("district"), 2),
        f("narrative", "घटना का विवरण (200+ अक्षर)", "Incident details (200+ characters)", safe, 2),
    ]
    for i, t in enumerate(txs, 1):
        fields += [
            f(f"tx{i}_bank", f"लेन-देन {i}: बैंक/वॉलेट/मर्चेंट", f"Transaction {i}: Bank/Wallet/Merchant", t["bank"], 2),
            f(f"tx{i}_ref", f"लेन-देन {i}: Transaction ID / UTR", f"Transaction {i}: Transaction ID / UTR", t["ref"], 2),
            f(f"tx{i}_date", f"लेन-देन {i}: तारीख़", f"Transaction {i}: Date", t["date"], 2),
            f(f"tx{i}_amount", f"लेन-देन {i}: रकम (₹)", f"Transaction {i}: Amount (₹)", t["amount"], 2),
        ]
    if txs:
        fields.append(f("total", "कुल रकम (जोड़)", "Total amount",
                        f"{total:,.0f}" if total else "", 2))
    fields += [
        f("suspect_number", "संदिग्ध का मोबाइल नंबर", "Suspect mobile number", a.get("suspect_number"), 3),
        f("suspect_name", "संदिग्ध का बताया नाम", "Suspect claimed name", a.get("suspect_name"), 3),
        f("suspect_url", "संदिग्ध वेबसाइट / सोशल मीडिया", "Suspect website / social handle", a.get("suspect_url"), 3),
        *([f("suspect_file", "संदिग्ध फ़ाइल (नाम + SHA-256)", "Suspect file (name + SHA-256)", a.get("suspect_file"), 3)]
          if a.get("suspect_file") else []),
        f("reporter_name", "शिकायत करने वाले का नाम", "Complainant name", a.get("reporter_name"), 2),
        f("relation", "पीड़ित से रिश्ता", "Relation with victim", a.get("relation"), 2),
        f("victim_name", "पीड़ित का नाम", "Victim name", a.get("victim_name"), 2),
        f("contact_mobile", "संपर्क मोबाइल नंबर", "Contact mobile number", a.get("contact_mobile"), 2),
    ]
    checklist = [
        {"hi": "पहचान पत्र की फोटो/स्कैन (Voter ID, ड्राइविंग लाइसेंस, पासपोर्ट, PAN या आधार) — .jpeg/.jpg/.png, 5 MB तक। यह सिर्फ़ सरकारी पोर्टल पर अपलोड करें, कवच में नहीं।",
         "en": "Photo/scan of ID (Voter ID, driving licence, passport, PAN or Aadhaar) — .jpeg/.jpg/.png, up to 5 MB. Upload only on the official portal, never in Kavach."},
        {"hi": "सबूत की फाइलें — हर फाइल 10 MB तक (पोर्टल के फॉर्म में सीमा अलग दिखे तो वही मानें)। स्क्रीनशॉट, बैंक स्टेटमेंट, चैट, SMS, रसीद।",
         "en": "Evidence files — up to 10 MB each (if the portal form shows a different limit, follow the form). Screenshots, bank statement, chat, SMS, receipts."},
        {"hi": "वित्तीय धोखाधड़ी में: बैंक/वॉलेट का नाम, 12 अंकों का Transaction ID/UTR, लेन-देन की तारीख़ और रकम — बैंक रिकॉर्ड देखकर।",
         "en": "For financial fraud: bank/wallet name, 12-digit Transaction ID/UTR, transaction date and amount — from your bank record."},
        {"hi": "संदिग्ध का नंबर, ईमेल, वेबसाइट या सोशल मीडिया — अगर पता हो। यह वैकल्पिक है।",
         "en": "Suspect number, email, website or social handle — if known. This is optional."},
    ]
    return {
        "ok": True,
        "stamp": "NOT SUBMITTED / जमा नहीं हुई",
        "source_note": ("NCRP checklist checked 14 Dec 2026; the live form on "
                        "cybercrime.gov.in is the final authority."),
        "fields": fields,
        "narrative": narrative,
        "narrative_portal_safe": safe,
        "narrative_chars": len(safe),
        "narrative_ok": len(safe) >= 200,
        "transactions_total": total,
        "verified_total": verified,
        "total_mismatch": bool(verified and txs and abs(total - verified) > 0.005),
        "checklist": checklist,
        "portal_prep": website_guide(lang)["prep"],
        "portal_steps": website_guide(lang)["steps"],
        "after_portal": website_guide(lang)["after"],
        "guide_source": website_guide(lang)["source"],
        "portal_url": "https://cybercrime.gov.in",
        "report_suspect_note": ("सिर्फ़ कोशिश हुई और पैसे नहीं गए तो पोर्टल पर 'Report Suspect' रास्ता देखें।"
                                if hi else
                                "If it was only an attempt and no money was lost, see the 'Report Suspect' route on the portal."),
    }


def proforma_text(p, lang="hi"):
    hi = lang != "en"
    lines = [p["stamp"], "Kavach complaint proforma — preparation only", p["source_note"], ""]
    for fld in p["fields"]:
        label = fld["label_hi"] if hi else fld["label_en"]
        lines.append(f"{label}: {fld['value'] if fld['value'] else '—'}")
    lines += ["", "Checklist / दस्तावेज़:"]
    lines += ["- " + (c["hi"] if hi else c["en"]) for c in p["checklist"]]
    lines += ["", "तैयारी — पहले यह तैयार रखें:" if hi else "Preparation — keep these ready first:"]
    lines += ["- " + x for x in p.get("portal_prep", [])]
    lines += ["", "Website पर शिकायत कैसे register करें (cybercrime.gov.in):" if hi
              else "How to register the complaint on the website (cybercrime.gov.in):"]
    lines += [f"{i}. {s}" for i, s in enumerate(p["portal_steps"], 1)]
    lines += ["", "उसके बाद क्या होगा? (Portal ke baad kya?):" if hi
              else "What happens after that? (After the portal):"]
    lines += ["- " + x for x in p.get("after_portal", [])]
    if p.get("guide_source"):
        lines += ["", p["guide_source"]]
    lines += ["", p["report_suspect_note"], p["portal_url"], p["stamp"]]
    return "\n".join(lines)
