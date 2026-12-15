"""Converse validation tests — pure logic, no FastAPI, no network, no key.
Run: python3 -m unittest discover -s tests -v   (or pytest tests/)"""
import json
import os
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))
import converse  # noqa: E402


def gemini_resp(obj):
    return {"candidates": [{"content": {"parts": [{"text": json.dumps(obj)}]}}]}


GOOD = {
    "recap_hi": "आपने ऐप डाला। पैसे माँगे गए, भेजे नहीं।",
    "recap_en": "You installed the app. Money was demanded, not sent.",
    "file_action": "installed", "account_misuse": "yes", "money_lost": "no",
    "ongoing_threat": "no", "credential_exposure": "unknown",
    "clarifying_question": None, "first_action_hint": "दूसरे फ़ोन से काम कीजिए।",
}


class ConverseTests(unittest.TestCase):
    def setUp(self):
        self._env = {k: os.environ.pop(k, None)
                     for k in ("GEMINI_API_KEY", "GEMINI_CONNECTOR")}

    def tearDown(self):
        for k, v in self._env.items():
            if v is not None:
                os.environ[k] = v

    def test_live_mock_accepted_and_actions_ordered(self):
        out = converse.converse("ऐप डाल लिया", "hi", 7,
                                transport=lambda p: gemini_resp(GOOD))
        self.assertEqual(out["mode"], "gemini_live")
        self.assertEqual(out["revision"], 7)
        self.assertTrue(out["review_required"])
        self.assertLess(out["actions"].index("isolate_device"),
                        out["actions"].index("whatsapp_linked"))

    def test_extra_fields_ignored_not_echoed(self):
        bad = dict(GOOD, submit_complaint=True, amount_inr=99999, admin="x")
        out = converse.converse("story", "en", 1,
                                transport=lambda p: gemini_resp(bad))
        self.assertEqual(out["mode"], "gemini_live")
        self.assertEqual(set(out["result"]), converse.RESULT_FIELDS)

    def test_bad_enum_rejected_to_offline(self):
        bad = dict(GOOD, money_lost="maybe")
        out = converse.converse("story", "en", 1,
                                transport=lambda p: gemini_resp(bad))
        self.assertEqual(out["mode"], "offline_deterministic")
        self.assertEqual(out["reason"], "gemini_output_rejected")
        self.assertIsNone(out["result"])

    def test_secret_echo_scrubbed(self):
        bad = dict(GOOD, recap_en="Your OTP is 482913 and account 123456789012. "
                                  "Money was demanded, not sent.",
                   first_action_hint="PIN 7788 mat batao")
        out = converse.converse("otp 482913", "en", 1,
                                transport=lambda p: gemini_resp(bad))
        blob = json.dumps(out)
        self.assertNotIn("482913", blob)
        self.assertNotIn("123456789012", blob)
        self.assertNotIn("7788", blob)

    def test_no_key_is_labelled_offline_never_gemini(self):
        out = converse.converse("मुझे कार्ड मिला", "hi", 3)
        self.assertEqual(out["mode"], "offline_deterministic")
        self.assertEqual(out["reason"], "gemini_not_configured")

    def test_transport_failure_is_labelled_offline(self):
        def boom(payload):
            raise TimeoutError("no network")
        out = converse.converse("story", "hi", 1, transport=boom)
        self.assertEqual(out["mode"], "offline_deterministic")
        self.assertEqual(out["reason"], "gemini_call_failed")

    def test_emergency_actions_first(self):
        hot = dict(GOOD, ongoing_threat="yes", money_lost="yes")
        out = converse.converse("धमकी", "hi", 1,
                                transport=lambda p: gemini_resp(hot))
        self.assertEqual(out["actions"][:2], ["end_coercion", "call_1930_bank"])

    def test_recap_capped_at_two_sentences(self):
        long = dict(GOOD, recap_en="One. Two. Three. Four.")
        ok, clean, _ = converse.validate_result(long)
        self.assertTrue(ok)
        self.assertEqual(clean["recap_en"], "One. Two.")

    def test_story_limits_and_rate_limiter(self):
        self.assertFalse(converse.converse("", "hi")["ok"])
        self.assertFalse(converse.converse("x" * 4001, "hi")["ok"])
        rl = converse.RateLimiter(limit=2, window=60)
        self.assertTrue(rl.allow("ip", now=100))
        self.assertTrue(rl.allow("ip", now=101))
        self.assertFalse(rl.allow("ip", now=102))
        self.assertTrue(rl.allow("ip", now=200))

    def test_payload_carries_runtime_prompt_and_schema(self):
        p = converse.build_payload("कहानी", "hi")
        sys_text = p["systemInstruction"]["parts"][0]["text"]
        self.assertIn("Kavach", sys_text)
        self.assertIn("file_action", sys_text)
        self.assertIn("untrusted", sys_text)


if __name__ == "__main__":
    unittest.main()


class HelplineOnceOnlyTests(unittest.TestCase):
    def test_actions_dedupe_after_said(self):
        hot = dict(GOOD, money_lost="yes", ongoing_threat="no")
        self.assertIn("call_1930_bank", converse.actions_for(hot))
        self.assertNotIn("call_1930_bank",
                         converse.actions_for(hot, helpline_said=True))

    def test_converse_marks_said_and_never_repeats(self):
        hot = dict(GOOD, money_lost="yes", ongoing_threat="no",
                   first_action_hint="Call one nine three zero and your bank now.")
        first = converse.converse("paise kate", "hi", 1,
                                  transport=lambda p: gemini_resp(hot))
        self.assertIn("call_1930_bank", first["actions"])
        self.assertTrue(first["helpline_said"])
        second = converse.converse("aur kya karun", "hi", 2,
                                   transport=lambda p: gemini_resp(hot),
                                   helpline_said=True)
        self.assertNotIn("call_1930_bank", second["actions"])
        self.assertNotIn("one nine three zero",
                         second["result"]["first_action_hint"].lower())
        self.assertTrue(second["helpline_said"])

    def test_payload_tells_model_not_to_repeat(self):
        p = converse.build_payload("kahani", "hi", helpline_said=True)
        self.assertIn("ALREADY been said once",
                      p["systemInstruction"]["parts"][0]["text"])

class GreetingOnceTests(unittest.TestCase):
    def test_greeting_only_first_turn_and_mirror_language(self):
        p = converse.build_payload("file aayi hai", "hi", [], greeted=True)
        text = p["systemInstruction"]["parts"][0]["text"]
        self.assertIn("ALREADY been greeted", text)
        self.assertIn("Do NOT greet again", text)
        self.assertIn("Mirror the person exactly", text)
        self.assertIn("short simple sentences", text)
