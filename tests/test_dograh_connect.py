"""Dograh rehearsal webhook tests — stdlib only, no network, no real call.
Run: python3 -m unittest discover -s tests -v   (or pytest tests/)"""
import importlib.util
import json
import os
import sys
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).parent.parent
sys.path.insert(0, str(ROOT))
spec = importlib.util.spec_from_file_location(
    "dograh_connect", ROOT / "dograh" / "connect.py")
connect = importlib.util.module_from_spec(spec)
spec.loader.exec_module(connect)

NOW = 1_760_000_000.0
TOKEN = "test-secret-token"
AUTH = {"Authorization": f"Bearer {TOKEN}"}


def summary(**over):
    body = {
        "workflow_run_id": "run-001",
        "issued_at": NOW,
        "stage": "rehearsal_summary",
        "file_action": "installed",
        "account_misuse": "yes",
        "money_lost": "no",
        "language": "hi",
    }
    body.update(over)
    return body


def armed_receiver(**kw):
    r = connect.WebhookReceiver(token=TOKEN)
    r.arm(now=NOW, **kw)
    return r


class DograhConnectTests(unittest.TestCase):
    def test_valid_summary_returns_review_payload_and_disarms(self):
        r = armed_receiver()
        status, out = r.handle(AUTH, json.dumps(summary()).encode(), now=NOW + 5)
        self.assertEqual(status, 200)
        self.assertTrue(out["ok"])
        self.assertTrue(out["review_required"])
        self.assertFalse(out["applied"])
        self.assertEqual(out["case"]["file_action"], "installed")
        # requested-not-lost style case: isolation + misuse route, no 1930
        self.assertIn("isolate_device", out["actions"])
        self.assertIn("whatsapp_linked", out["actions"])
        self.assertNotIn("call_1930_bank", out["actions"])
        self.assertFalse(r.armed)  # one-shot

    def test_money_lost_puts_1930_first(self):
        r = armed_receiver()
        status, out = r.handle(
            AUTH, summary(workflow_run_id="run-money", money_lost="yes"),
            now=NOW + 5)
        self.assertEqual(status, 200)
        self.assertEqual(out["actions"][0], "call_1930_bank")

    def test_auth_failure_rejected(self):
        r = armed_receiver()
        status, out = r.handle(
            {"Authorization": "Bearer wrong"}, summary(), now=NOW + 5)
        self.assertEqual(status, 401)
        self.assertEqual(out["error"], "unauthorized")
        status, _ = r.handle({}, summary(), now=NOW + 5)
        self.assertEqual(status, 401)

    def test_no_token_configured_fails_closed(self):
        with mock.patch.dict(os.environ, {}, clear=True):
            r = connect.WebhookReceiver()  # token from env: absent
            r.arm(now=NOW)
            status, out = r.handle(AUTH, summary(), now=NOW + 5)
        self.assertEqual(status, 503)
        self.assertEqual(out["error"], "webhook_not_configured")

    def test_expired_armed_window_rejected(self):
        r = armed_receiver()
        status, out = r.handle(
            AUTH, summary(issued_at=NOW + 181), now=NOW + 181)
        self.assertEqual(status, 410)
        self.assertEqual(out["error"], "armed_window_expired")

    def test_stale_summary_rejected(self):
        r = armed_receiver()
        status, out = r.handle(
            AUTH, summary(issued_at=NOW - 181), now=NOW + 5)
        self.assertEqual(status, 410)
        self.assertEqual(out["error"], "summary_expired")

    def test_replay_rejected_even_after_rearm(self):
        r = armed_receiver()
        status, _ = r.handle(AUTH, summary(), now=NOW + 5)
        self.assertEqual(status, 200)
        r.arm(now=NOW + 10)  # fresh arming must not resurrect the same run
        status, out = r.handle(
            AUTH, summary(issued_at=NOW + 10), now=NOW + 12)
        self.assertEqual(status, 409)
        self.assertEqual(out["error"], "replay_rejected")

    def test_extra_private_fields_rejected(self):
        r = armed_receiver()
        for field in ("transcript", "audio_url", "amount_inr",
                      "caller_number", "name"):
            status, out = r.handle(
                AUTH, summary(**{field: "private"}), now=NOW + 5)
            self.assertEqual(status, 400, field)
            self.assertEqual(out["error"], "extra_fields_rejected")
            self.assertEqual(out["fields"], [field])
        self.assertTrue(r.armed)  # rejections do not consume the listener

    def test_bad_enum_and_wrong_stage_rejected(self):
        r = armed_receiver()
        status, out = r.handle(
            AUTH, summary(file_action="downloaded"), now=NOW + 5)
        self.assertEqual((status, out["error"]), (400, "invalid_file_action"))
        status, out = r.handle(
            AUTH, summary(stage="live_call"), now=NOW + 5)
        self.assertEqual((status, out["error"]), (400, "unknown_stage"))

    def test_not_armed_and_unexpected_run_rejected(self):
        r = connect.WebhookReceiver(token=TOKEN)
        status, out = r.handle(AUTH, summary(), now=NOW + 5)
        self.assertEqual((status, out["error"]), (409, "listener_not_armed"))
        r2 = armed_receiver(expected_run_id="run-expected")
        status, out = r2.handle(AUTH, summary(), now=NOW + 5)
        self.assertEqual(
            (status, out["error"]), (409, "unexpected_workflow_run_id"))


if __name__ == "__main__":
    unittest.main()
