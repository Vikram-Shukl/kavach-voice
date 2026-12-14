"""Guided complaint proforma: validation, narrative, n8n JSON structure."""
import json
import unittest
from pathlib import Path

import complaint

ROOT = Path(__file__).parent.parent
FICTIONAL = {
    "what_happened": "Shaadi card file aaya, app dal liya, paise maange gaye",
    "incident_date": "2026-12-13", "incident_time": "10:30",
    "channel": "whatsapp", "category": "financial",
    "suspect_number": "9000000000", "money_lost": "yes",
    "transactions": [{"bank": "Test Bank", "method": "UPI",
                      "ref": "123456789012", "date": "2026-12-13",
                      "amount": "500"}],
    "evidence": ["screenshot", "sms"], "reporter_name": "Test User",
    "relation": "self", "contact_mobile": "9000000001",
    "state": "Rajasthan", "district": "Udaipur", "language": "hi",
}


class TestComplaint(unittest.TestCase):
    def test_valid_answers_build_proforma(self):
        a, errors = complaint.validate_answers(FICTIONAL)
        self.assertEqual(errors, [])
        p = complaint.build_proforma(a, "hi")
        self.assertIn("NOT SUBMITTED", p["stamp"])
        self.assertTrue(p["narrative_ok"], p["narrative_chars"])
        keys = [f["key"] for f in p["fields"]]
        self.assertLess(keys.index("incident_date"), keys.index("suspect_number"))
        total = [f for f in p["fields"] if f["key"] == "total"][0]
        self.assertEqual(total["value"], "500")
        self.assertEqual(len(p["portal_steps"]), 11)
        self.assertTrue(any("5 MB" in c["en"] for c in p["checklist"]))
        self.assertTrue(any("10 MB" in c["en"] for c in p["checklist"]))

    def test_secrets_rejected(self):
        for key in ("otp", "pin", "password", "aadhaar_number",
                    "account_number", "cvv"):
            a, errors = complaint.validate_answers({key: "123456"})
            self.assertIsNone(a, key)
            self.assertTrue(any("secret field rejected" in e for e in errors), key)
        a, errors = complaint.validate_answers(
            {"transactions": [{"bank": "X", "otp": "1"}]})
        self.assertIsNone(a)

    def test_extra_and_invalid_rejected(self):
        a, errors = complaint.validate_answers({"shoe_size": "9"})
        self.assertIsNone(a)
        a, errors = complaint.validate_answers({"channel": "pigeon"})
        self.assertIsNone(a)

    def test_empty_stays_empty_nothing_invented(self):
        a, errors = complaint.validate_answers({"money_lost": "no"})
        self.assertEqual(errors, [])
        p = complaint.build_proforma(a, "en")
        vals = {f["key"]: f["value"] for f in p["fields"]}
        self.assertEqual(vals["suspect_number"], "")
        self.assertEqual(vals["reporter_name"], "")
        self.assertIn("No money was lost", p["narrative"])

    def test_narrative_portal_safe_and_mismatch(self):
        payload = dict(FICTIONAL, what_happened="Test # $ @ ^ * ` ' ~ | ! chars",
                       verified_total="700")
        a, errors = complaint.validate_answers(payload)
        self.assertEqual(errors, [])
        p = complaint.build_proforma(a, "hi")
        for ch in "#$@^*`'~|!":
            self.assertNotIn(ch, p["narrative_portal_safe"])
        self.assertTrue(p["total_mismatch"])

    def test_proforma_text_stamped(self):
        a, _ = complaint.validate_answers(FICTIONAL)
        text = complaint.proforma_text(complaint.build_proforma(a, "hi"), "hi")
        self.assertIn("NOT SUBMITTED", text)
        self.assertIn("cybercrime.gov.in", text)
        self.assertIn("Report Suspect", text)

    def test_n8n_workflow_structure(self):
        wf = json.loads((ROOT / "n8n" / "kavach-complaint.json").read_text())
        names = [n["name"] for n in wf["nodes"]]
        self.assertIn("Webhook - Kavach Complaint", names)
        self.assertIn("Code - Validate and Build Proforma", names)
        self.assertIn("Respond to Webhook", names)
        hook = [n for n in wf["nodes"] if n["name"].startswith("Webhook")][0]
        self.assertEqual(hook["parameters"]["path"], "kavach-complaint")
        self.assertEqual(hook["parameters"]["httpMethod"], "POST")
        for n in wf["nodes"]:
            if "DISABLED" in n["name"]:
                self.assertTrue(n.get("disabled"), n["name"])
        self.assertEqual(wf["settings"]["saveDataSuccessExecution"], "none")
        self.assertEqual(wf["settings"]["saveDataErrorExecution"], "none")
        code = [n for n in wf["nodes"] if n["name"].startswith("Code")][0]
        self.assertIn("validateComplaint", code["parameters"]["jsCode"])
        self.assertIn("buildProforma", code["parameters"]["jsCode"])


if __name__ == "__main__":
    unittest.main()


class TestHarassmentAndAfterPortal(unittest.TestCase):
    def test_harassment_mapping_and_after_portal(self):
        a, errors = complaint.validate_answers({
            "category": "harassment", "channel": "social",
            "what_happened": "Mujhe online pareshan kiya ja raha hai",
            "money_lost": "no", "evidence": ["screenshot", "chat"],
            "language": "hi"})
        self.assertEqual(errors, [])
        p = complaint.build_proforma(a, "hi")
        self.assertIn("Cyber Bullying/Stalking/Sexting", p["fields"][0]["value"])
        self.assertEqual(len(p["after_portal"]), 8)
        self.assertIn("FIR नहीं है", " ".join(p["after_portal"]))
        self.assertIn("golden hour", " ".join(p["portal_prep"]))
        self.assertIn("Portal ke baad kya", complaint.proforma_text(p, "hi"))

    def test_suspect_file_field(self):
        a, errors = complaint.validate_answers({
            "category": "women_children",
            "suspect_file": "shaadi-card.apk | SHA-256: abc123",
            "language": "en"})
        self.assertEqual(errors, [])
        p = complaint.build_proforma(a, "en")
        sf = [f for f in p["fields"] if f["key"] == "suspect_file"]
        self.assertTrue(sf and "shaadi-card.apk" in sf[0]["value"])


class WebsiteGuideTest(unittest.TestCase):
    def test_guide_counts_and_content_both_languages(self):
        for lang in ("hi", "en"):
            g = complaint.website_guide(lang)
            self.assertEqual(len(g["prep"]), 5, lang)
            self.assertEqual(len(g["steps"]), 11, lang)
            self.assertEqual(len(g["after"]), 8, lang)
            steps = " ".join(g["steps"])
            for needle in ("cybercrime.gov.in", "Register a Complaint",
                           "Financial Fraud", "Other Cyber Crime",
                           "Women/Children", "I Accept", "I Understand",
                           "Get OTP", "UTR", "Suspect Details", "Preview",
                           "Confirm & Submit"):
                self.assertIn(needle, steps, (lang, needle))
            after = " ".join(g["after"])
            for needle in ("Track Your Complaint", "Zero FIR", "BNSS",
                           "e-Zero FIR", "1930"):
                self.assertIn(needle, after, (lang, needle))
            self.assertIn("14 Dec 2026", g["source"])

    def test_hindi_devanagari_otp_and_ack_not_fir(self):
        g = complaint.website_guide("hi")
        self.assertIn("खुद टाइप", g["steps"][0])
        self.assertIn("किसी इंसान को कभी मत बताइए", g["steps"][4])
        self.assertIn("FIR नहीं है", " ".join(g["after"]))
        en = complaint.website_guide("en")
        self.assertIn("never tell it to any person", en["steps"][4])
        self.assertIn("NOT an FIR", " ".join(en["after"]))

    def test_proforma_text_carries_guide(self):
        p = complaint.build_proforma({"category": "financial"}, "hi")
        self.assertEqual(len(p["portal_prep"]), 5)
        txt = complaint.proforma_text(p, "hi")
        self.assertIn("तैयारी", txt)
        self.assertIn("Website पर शिकायत कैसे register करें", txt)
        self.assertIn("उसके बाद क्या होगा", txt)
        self.assertIn("NOT SUBMITTED", txt)
