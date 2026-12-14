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
    txs = payload.get("transactions") or []
    if not isinstance(txs, list) or len(txs) > 20:
        errors.append("invalid transactions")
        txs = []
    a["transactions"] = []
    for tx in txs:
        if not isinstance(tx, dict):
            errors.append("invalid transaction")
            continue
        for k in tx:
            if any(p in str(k).lower() for p in SECRET_KEY_PARTS):
                errors.append(f"secret field rejected: transactions.{k}")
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


def _amount(v):
    try:
        return float(re.sub(r"[^0-9.]", "", str(v)) or 0)
    except ValueError:
        return 0.0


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
    steps_hi = [
        "Paisa gaya hai to pehle 1-2 ghante sabse keemti hain (golden hour): sabse pehle 1930 par call karein, UTR, rakam, samay aur bank ka naam taiyaar rakhein. 1930 par pehle call ki ho to wahi acknowledgement ID se portal par shikayat poori karein — dusri shikayat na banayein.",
        "Browser mein khud type karke cybercrime.gov.in kholein. Kisi message ke link se kabhi na kholein.",
        "Register a Complaint chunein. Paisa gaya hai to Financial Fraud; pareshan/bullying ke liye Other Cyber Crime > Online and Social Media Related Crime > Cyber Bullying/Stalking/Sexting ya Fake/Impersonating Profile. Women/Children wala hissa khaas taur par sexual content (CP/RGR) ke liye hai, jahan kuch categories mein anonymous report hota hai (woh track nahi hota).",
        "I Accept, phir I Understand dabayein. Apna rajya chunein.",
        "Apna mobile number daalkar Get OTP karein, captcha bharkar Login karein. OTP kisi ko na batayein.",
        "Incident Details bharein: category, ghatna ki tareekh-samay, jagah/platform, vivaran (proforma se copy karein, 200+ akshar). Paisa gaya ho to har len-den ka 12-ankon ka UTR aur rakam alag-alag bharein.",
        "Suspect Details: jo pata hai wahi bharein, na pata ho to khaali chhodein — yeh vaikalpik hai.",
        "Complainant Details bharein aur pehchan patra portal par hi upload karein. Saboot bhi yahin upload karein; file seema form mein dekhkar maanein.",
        "Preview mein sab dhyaan se padhein. Galat ho to peeche jaakar sudhaarein.",
        "I Agree karke Confirm & Submit karein.",
        "Acknowledgement number/PDF sambhalkar rakhein. Yeh FIR nahi hai — sthiti Track Your Complaint se dekhein.",
    ]
    steps_en = [
        "If money was lost, the first 1-2 hours matter most (golden hour): call 1930 first, keeping UTR, amount, time and bank name ready. If you already called 1930, complete the complaint on the portal with that same acknowledgement ID — do not create a second complaint.",
        "Type cybercrime.gov.in yourself in the browser. Never open it from a message link.",
        "Choose Register a Complaint. Money lost: Financial Fraud. Harassment/bullying: Other Cyber Crime > Online and Social Media Related Crime > Cyber Bullying/Stalking/Sexting or Fake/Impersonating Profile. The Women/Children section is specifically for sexual content (CP/RGR), where some categories allow anonymous reporting (which cannot be tracked).",
        "Tap I Accept, then I Understand. Choose your state.",
        "Enter your mobile number, tap Get OTP, fill the captcha and Login. Tell the OTP to no one.",
        "Fill Incident Details: category, incident date/time, place/platform, description (copy from the proforma, 200+ characters). If money was lost, enter each transaction’s 12-digit UTR and amount separately.",
        "Suspect Details: fill only what you know; leave blank if unknown — this is optional.",
        "Fill Complainant Details and upload your ID on the portal itself. Upload evidence here too; follow the file limit shown in the form.",
        "Read the Preview carefully. Go back and fix anything wrong.",
        "Tick I Agree and Confirm & Submit.",
        "Keep the acknowledgement number/PDF safe. It is not an FIR — check status with Track Your Complaint.",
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
        "portal_steps": steps_hi if hi else steps_en,
        "after_portal": ["Acknowledgement number FIR nahi hai. Portal ki shikayat aapke rajya/kendra-shasit pradesh ki police ko jaati hai. Acknowledgement PDF/number sambhalkar rakhein aur portal par Track Your Complaint se sthiti dekhein.", "Har case mein thane jaakar soft copy jama karana compulsory nahi hai. Lekin FIR ke liye acknowledgement printout, pehchan patra, saboot (print/phone) aur bank statement lekar najdeeki cyber police station ya sthaniya thane jayein — khaaskar badi rakam, pareshan karne (harassment), ya pehchan wale suspect ke case mein. Bank refund ke liye bhi FIR maangi ja sakti hai.", "Zero FIR kisi bhi thane mein darj ho sakti hai (BNSS dhara 173) — ghatna dusre kshetra ki ho tab bhi. Adhikari ka naam likh lein aur FIR ki copy lein.", "Kuch rajyon mein nishchit rakam se upar e-Zero FIR apne aap banti hai; wahan 3 din ke andar thane jaakar use niyamit FIR karana hota hai. Apne rajya ka niyam portal/thane se confirm karein.", "Yeh samanya jaankari hai, kanooni salah nahi. (Srot: cybercrime.gov.in aur sarvajanik margdarshan, 14 Dec 2026 ko janchा gaya; live portal hi antim adhikar hai.)"] if hi else ["The acknowledgement number is NOT an FIR. A portal complaint goes to your state/UT police. Keep the acknowledgement PDF/number safe and check status with Track Your Complaint on the portal.", "Submitting a soft copy at a police station is not compulsory in every case. But for an FIR, take the acknowledgement printout, ID, evidence (print/phone) and bank statement to the nearest cyber police station or local police station — especially for large amounts, harassment, or a known suspect. A bank may also ask for an FIR for a refund.", "A Zero FIR can be registered at any police station (BNSS section 173), even if the incident happened elsewhere. Note the officer’s name and take a copy of the FIR.", "In some states an e-Zero FIR is auto-created above a threshold amount; there you must visit the police station within 3 days to convert it into a regular FIR. Confirm your state’s rule on the portal/at the station.", "This is general information, not legal advice. (Sources: cybercrime.gov.in and public guidance, checked 14 Dec 2026; the live portal is the final authority.)"],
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
    lines += ["", "Portal par bharne ka tareeka / How to file:"]
    lines += [f"{i}. {s}" for i, s in enumerate(p["portal_steps"], 1)]
    lines += ["", "Portal ke baad kya? / After the portal:"]
    lines += ["- " + x for x in p.get("after_portal", [])]
    lines += ["", p["report_suspect_note"], p["portal_url"], p["stamp"]]
    return "\n".join(lines)
