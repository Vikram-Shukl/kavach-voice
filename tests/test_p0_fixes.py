"""ChatGPT review P0 fixes (16 Dec 2026): S01 scrub before Gemini,
S02 rate limit/concurrency wiring, F10/F12 complaint validation.
Fictional data only, no network."""
import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))
import complaint  # noqa: E402
import converse  # noqa: E402

ROOT = Path(__file__).parent.parent


def gemini_resp(obj):
    return {"candidates": [{"content": {"parts": [{"text": json.dumps(obj)}]}}]}


GOOD = {
    "recap_hi": "पैसे कटे।", "recap_en": "Money was debited.",
    "recap_user": "Money was debited.",
    "file_action": "unknown", "account_misuse": "unknown",
    "money_lost": "yes", "ongoing_threat": "no",
    "credential_exposure": "banking", "clarifying_question": None,
    "first_action_hint": "Call the bank.",
}


class ScrubBeforeGeminiTests(unittest.TestCase):
    def test_scrub_story_hides_secrets_keeps_amount(self):
        story = ("OTP 482913 bata diya, password mera123 hai, "
                 "mera number 9876543210, account 12345678901234, "
                 "card 4111 1111 1111 1111, 5000 rupaye kat gaye")
        clean = converse.scrub_story(story)
        for secret in ("482913", "mera123", "9876543210",
                       "12345678901234", "4111"):
            self.assertNotIn(secret, clean)
        self.assertIn("5000", clean)
        self.assertIn("[hidden]", clean)

    def test_payload_sent_to_gemini_is_scrubbed(self):
        seen = {}

        def transport(payload):
            seen["payload"] = json.dumps(payload)
            return gemini_resp(GOOD)

        out = converse.converse(
            "OTP 482913 bata diya aur 5000 rupaye kat gaye",
            "hinglish", 1, transport=transport)
        self.assertEqual(out["mode"], "gemini_live")
        self.assertNotIn("482913", seen["payload"])
        self.assertIn("[hidden]", seen["payload"])


class RateLimitTests(unittest.TestCase):
    def test_limiter_blocks_after_limit_and_recovers(self):
        lim = converse.RateLimiter(limit=3, window=60)
        self.assertTrue(all(lim.allow("1.2.3.4", now=1000 + i) for i in range(3)))
        self.assertFalse(lim.allow("1.2.3.4", now=1004))
        self.assertTrue(lim.allow("5.6.7.8", now=1004))  # other client fine
        self.assertTrue(lim.allow("1.2.3.4", now=1065))  # window passed

    def test_server_wiring_concurrency_and_threadpool(self):
        server = (ROOT / "server.py").read_text(encoding="utf-8")
        self.assertIn("asyncio.Semaphore(4)", server)
        self.assertIn("run_in_threadpool", server)
        self.assertIn('"reason": "busy"', server)
        self.assertIn("x-forwarded-for", server)


class ComplaintValidationTests(unittest.TestCase):
    def test_strict_amount(self):
        self.assertEqual(complaint.parse_amount_strict("5,000"), 5000.0)
        self.assertEqual(complaint.parse_amount_strict("5,00,000"), 500000.0)
        for bad in ("1e5", "-500", "500abc", "1.2.3", "abc", "50,00"):
            self.assertIsNone(complaint.parse_amount_strict(bad), bad)

    def test_validate_rejects_bad_fields(self):
        answers, errors = complaint.validate_answers({
            "contact_mobile": "12345",
            "incident_date": "2999-01-01",
            "verified_total": "abc",
            "transactions": [{"bank": "X", "amount": "1e5",
                              "date": "2999-01-01"}],
        })
        self.assertIsNone(answers)
        joined = " ".join(errors)
        for needle in ("contact_mobile", "incident_date",
                       "verified_total", "transaction amount"):
            self.assertIn(needle, joined)

    def test_validate_accepts_good_fields(self):
        answers, errors = complaint.validate_answers({
            "contact_mobile": "+91 98765 43210",
            "incident_date": "2026-12-10",
            "money_lost": "yes",
            "transactions": [{"bank": "X", "amount": "5,000",
                              "date": "2026-12-10"}],
        })
        self.assertEqual(errors, [])
        self.assertIsNotNone(answers)


if __name__ == "__main__":
    unittest.main()
