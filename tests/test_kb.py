"""KB retrieval + Gemini grounding tests — no network, no key.
Run: python3 -m unittest discover -s tests -v"""
import json
import os
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))
import converse  # noqa: E402
import kb  # noqa: E402


def gemini_resp(obj):
    return {"candidates": [{"content": {"parts": [{"text": json.dumps(obj)}]}}]}


GOOD = {
    "recap_hi": "पैसे कट गए।", "recap_en": "Money was debited.",
    "file_action": "unknown", "account_misuse": "unknown",
    "money_lost": "yes", "ongoing_threat": "no",
    "credential_exposure": "unknown", "clarifying_question": None,
    "first_action_hint": "1930 पर कॉल कीजिए।",
}


class KbTests(unittest.TestCase):
    def setUp(self):
        self._env = {k: os.environ.pop(k, None)
                     for k in ("GEMINI_API_KEY", "GEMINI_CONNECTOR")}

    def tearDown(self):
        for k, v in self._env.items():
            if v is not None:
                os.environ[k] = v

    def test_kb_files_cover_required_topics(self):
        names = {c["source"] for c in kb.load_chunks()}
        for expected in ("kb/01-money-1930-bank.md",
                         "kb/02-filing-cybercrime.md",
                         "kb/03-after-complaint-zero-fir.md",
                         "kb/04-women-safety.md",
                         "kb/05-file-check.md",
                         "kb/06-link-check.md"):
            self.assertIn(expected, names)

    def test_retrieval_money_story_gets_1930_chunk(self):
        hits = kb.retrieve("bank se paise kat gaye, kya karun")
        self.assertTrue(hits)
        self.assertEqual(hits[0]["source"], "kb/01-money-1930-bank.md")
        self.assertIn("1930", hits[0]["text"])

    def test_retrieval_women_safety_and_zero_fir(self):
        hits = kb.retrieve("fake profile se pareshan kar raha hai, photo leak dhamki")
        self.assertEqual(hits[0]["source"], "kb/04-women-safety.md")
        self.assertIn("181", hits[0]["text"])
        hits = kb.retrieve("zero FIR thana BNSS")
        self.assertEqual(hits[0]["source"], "kb/03-after-complaint-zero-fir.md")

    def test_grounding_prompt_contains_kb(self):
        payload = converse.build_payload("paise kat gaye bank se", "hi")
        prompt = payload["systemInstruction"]["parts"][0]["text"]
        self.assertIn("VERIFIED KNOWLEDGE BASE", prompt)
        self.assertIn("kb/01-money-1930-bank.md", prompt)
        self.assertIn("1930", prompt)

    def test_live_response_cites_kb_sources(self):
        out = converse.converse("paise kat gaye", "hi", 1,
                                transport=lambda p: gemini_resp(GOOD))
        self.assertEqual(out["mode"], "gemini_live")
        self.assertTrue(out["kb_sources"])
        self.assertEqual(out["kb_sources"][0]["source"],
                         "kb/01-money-1930-bank.md")

    def test_offline_fallback_uses_kb_directly(self):
        out = converse.converse("complaint kaise karun cybercrime par", "hi", 2)
        self.assertEqual(out["mode"], "offline_deterministic")
        self.assertTrue(out["kb_sources"])
        self.assertEqual(out["kb_sources"][0]["source"],
                         "kb/02-filing-cybercrime.md")
        self.assertIn("OTP", out["kb_hint"])


if __name__ == "__main__":
    unittest.main()
