"""Kavach <-> Dograh rehearsal webhook receiver (stdlib only).

Purpose: receive ONE authenticated, time-boxed workflow summary from a
Dograh practice run and turn it into a review payload for the Kavach screen.
This is a rehearsal bridge, not a live phone line.

Safety contract (from Kavach V4 master prompt):
- Protected bearer token from the environment, constant-time comparison.
  No token configured = fail closed.
- One armed listener at a time; arming expires after 180 seconds and a
  successful summary disarms it (one-shot).
- Replay rejection: a workflow_run_id is accepted at most once, ever,
  for the lifetime of this process.
- Strict field allowlist. Extra fields are rejected, so transcripts, raw
  audio, amounts, names or any private data can never enter through here.
  Nothing is stored except the set of seen workflow_run_ids.
- The result is a review payload only: review_required=True, applied=False.
  A person must confirm on screen before anything is used. This module
  never sends a message, files a complaint, or contacts a bank.

Expected JSON body (exactly these fields, language optional):
    {
      "workflow_run_id": "dograh run id",
      "issued_at": 1760000000,          // epoch seconds, <=180s old
      "stage": "rehearsal_summary",     // preset stage routing
      "file_action": "received|opened|installed|unknown",
      "account_misuse": "yes|no|unknown",
      "money_lost": "yes|no|unknown",
      "language": "hi"                  // optional: "hi" | "en"
    }

Run locally (no tunnel, localhost only by default):
    KAVACH_DOGRAH_WEBHOOK_TOKEN=<long random secret> \
    KAVACH_DOGRAH_ARM=1 python3 dograh/connect.py
Then POST to http://127.0.0.1:8791/dograh/webhook within 180 seconds.
Dograh Cloud cannot reach localhost; for a cloud rehearsal this receiver
must sit behind a deployed HTTPS endpoint you control. Do not open a
public tunnel to a laptop for this.
"""
from __future__ import annotations

import hmac
import json
import os
import sys
import time
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

# Ordered guidance: reuse the app's deterministic mapping when importable
# (repo root on sys.path), else fall back to the standalone copy below.
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
try:  # pragma: no cover - exercised implicitly when converse importable
    from converse import actions_for as _converse_actions
except Exception:  # pragma: no cover
    _converse_actions = None

TOKEN_ENV = "KAVACH_DOGRAH_WEBHOOK_TOKEN"
ARM_TTL_SECONDS = 180
MAX_BODY_BYTES = 8192
MAX_CLOCK_SKEW_SECONDS = 60
PRESET_STAGE = "rehearsal_summary"

FILE_ACTIONS = {"received", "opened", "installed", "unknown"}
YES_NO = {"yes", "no", "unknown"}
LANGUAGES = {"hi", "en"}
ALLOWED_FIELDS = {
    "workflow_run_id", "issued_at", "stage",
    "file_action", "account_misuse", "money_lost", "language",
}
REQUIRED_FIELDS = ALLOWED_FIELDS - {"language"}

_ACTION_ORDER = [
    "call_1930_bank", "isolate_device", "whatsapp_linked", "warn_contacts",
    "two_step", "opened_check", "dont_open_verify", "preserve_evidence",
    "report_suspect", "general_safe",
]


def standalone_actions(case: dict) -> list[str]:
    """Fallback mapping mirroring converse.actions_for for the 3 fields."""
    found: set[str] = set()
    if case.get("money_lost") == "yes":
        found.add("call_1930_bank")
    if case.get("file_action") == "installed":
        found.add("isolate_device")
    if case.get("account_misuse") == "yes":
        found.update({"whatsapp_linked", "warn_contacts", "two_step"})
    if case.get("file_action") == "opened":
        found.add("opened_check")
    if case.get("file_action") == "received" and case.get("account_misuse") != "yes":
        found.update({"dont_open_verify", "report_suspect"})
    if case.get("file_action") != "unknown" or case.get("account_misuse") == "yes" \
            or case.get("money_lost") == "yes":
        found.add("preserve_evidence")
    if not found:
        found.add("general_safe")
    return [a for a in _ACTION_ORDER if a in found]


def guidance_for(case: dict) -> list[str]:
    if _converse_actions is not None:
        return _converse_actions({
            **case, "ongoing_threat": "unknown",
            "credential_exposure": "unknown",
        })
    return standalone_actions(case)


class WebhookReceiver:
    """One armed listener, 180s expiry, replay-safe, allowlist-only."""

    def __init__(self, token: str | None = None):
        # token=None -> read from environment at check time (fail closed).
        self._token = token
        self._armed_until: float | None = None
        self._expected_run_id: str | None = None
        self._seen_run_ids: set[str] = set()

    def arm(self, expected_run_id: str | None = None,
            now: float | None = None, ttl: float = ARM_TTL_SECONDS) -> float:
        """Arm the single listener; returns the expiry epoch time."""
        now = time.time() if now is None else now
        self._armed_until = now + ttl
        self._expected_run_id = expected_run_id
        return self._armed_until

    def disarm(self) -> None:
        self._armed_until = None
        self._expected_run_id = None

    @property
    def armed(self) -> bool:
        return self._armed_until is not None

    def _expected_token(self) -> str:
        if self._token is not None:
            return self._token
        return os.getenv(TOKEN_ENV, "").strip()

    def _auth_ok(self, headers: dict) -> bool:
        expected = self._expected_token()
        if not expected:
            return False  # fail closed: no token configured, nobody passes
        supplied = ""
        for key, value in (headers or {}).items():
            if key.lower() == "authorization":
                supplied = str(value).strip()
                break
        if not supplied.lower().startswith("bearer "):
            return False
        return hmac.compare_digest(supplied[7:].strip(), expected)

    def handle(self, headers: dict, body: bytes | dict,
               now: float | None = None) -> tuple[int, dict]:
        """Validate one webhook delivery. Returns (http_status, payload)."""
        now = time.time() if now is None else now

        if not self._expected_token():
            return 503, {"ok": False, "error": "webhook_not_configured"}
        if not self._auth_ok(headers):
            return 401, {"ok": False, "error": "unauthorized"}

        if isinstance(body, (bytes, bytearray)):
            if len(body) > MAX_BODY_BYTES:
                return 413, {"ok": False, "error": "body_too_large"}
            try:
                body = json.loads(bytes(body).decode("utf-8"))
            except (ValueError, UnicodeDecodeError):
                return 400, {"ok": False, "error": "invalid_json"}
        if not isinstance(body, dict):
            return 400, {"ok": False, "error": "body_must_be_object"}

        extra = sorted(set(body) - ALLOWED_FIELDS)
        if extra:
            # Transcripts/audio/amounts/names die here, unread and unstored.
            return 400, {"ok": False, "error": "extra_fields_rejected",
                         "fields": extra}
        missing = sorted(REQUIRED_FIELDS - set(body))
        if missing:
            return 400, {"ok": False, "error": "missing_fields",
                         "fields": missing}

        run_id = body["workflow_run_id"]
        if not isinstance(run_id, str) or not run_id.strip() \
                or len(run_id) > 200:
            return 400, {"ok": False, "error": "invalid_workflow_run_id"}
        if body["stage"] != PRESET_STAGE:
            return 400, {"ok": False, "error": "unknown_stage"}
        if body["file_action"] not in FILE_ACTIONS:
            return 400, {"ok": False, "error": "invalid_file_action"}
        for key in ("account_misuse", "money_lost"):
            if body[key] not in YES_NO:
                return 400, {"ok": False, "error": f"invalid_{key}"}
        language = body.get("language", "hi")
        if language not in LANGUAGES:
            return 400, {"ok": False, "error": "invalid_language"}

        issued_at = body["issued_at"]
        if not isinstance(issued_at, (int, float)) \
                or isinstance(issued_at, bool):
            return 400, {"ok": False, "error": "invalid_issued_at"}
        if now - issued_at > ARM_TTL_SECONDS:
            return 410, {"ok": False, "error": "summary_expired"}
        if issued_at - now > MAX_CLOCK_SKEW_SECONDS:
            return 400, {"ok": False, "error": "issued_at_in_future"}

        if run_id in self._seen_run_ids:
            return 409, {"ok": False, "error": "replay_rejected"}

        if self._armed_until is None:
            return 409, {"ok": False, "error": "listener_not_armed"}
        if now > self._armed_until:
            self.disarm()
            return 410, {"ok": False, "error": "armed_window_expired"}
        if self._expected_run_id is not None \
                and run_id != self._expected_run_id:
            return 409, {"ok": False, "error": "unexpected_workflow_run_id"}

        case = {
            "file_action": body["file_action"],
            "account_misuse": body["account_misuse"],
            "money_lost": body["money_lost"],
        }
        self._seen_run_ids.add(run_id)
        self.disarm()  # one-shot: a second summary needs a fresh arming
        return 200, {
            "ok": True,
            "mode": "dograh_rehearsal_review",
            "workflow_run_id": run_id,
            "language": language,
            "case": case,
            "actions": guidance_for(case),
            "review_required": True,
            "applied": False,
            "note": "Review on screen and confirm before use. "
                    "Nothing was sent, filed or contacted.",
        }


def make_handler(receiver: WebhookReceiver):
    class Handler(BaseHTTPRequestHandler):
        def _send(self, status: int, payload: dict) -> None:
            data = json.dumps(payload).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def do_GET(self):  # noqa: N802 (http.server API)
            if self.path == "/health":
                self._send(200, {"ok": True,
                                 "configured": bool(receiver._expected_token()),
                                 "armed": receiver.armed})
            else:
                self._send(404, {"ok": False, "error": "not_found"})

        def do_POST(self):  # noqa: N802
            if self.path != "/dograh/webhook":
                self._send(404, {"ok": False, "error": "not_found"})
                return
            try:
                length = int(self.headers.get("Content-Length") or 0)
            except ValueError:
                length = 0
            if length > MAX_BODY_BYTES:
                self._send(413, {"ok": False, "error": "body_too_large"})
                return
            body = self.rfile.read(length) if length > 0 else b""
            status, payload = receiver.handle(dict(self.headers), body)
            self._send(status, payload)

        def log_message(self, *args):  # never log headers/bodies
            pass

    return Handler


def main() -> int:
    receiver = WebhookReceiver()
    if not receiver._expected_token():
        print(f"Set {TOKEN_ENV} first (long random secret). Refusing to start.")
        return 2
    if os.getenv("KAVACH_DOGRAH_ARM", "").strip() in ("1", "true", "yes"):
        expected = os.getenv("KAVACH_DOGRAH_EXPECTED_RUN_ID", "").strip() or None
        expires = receiver.arm(expected_run_id=expected)
        print(f"Listener armed for one summary until epoch {int(expires)} "
              f"({ARM_TTL_SECONDS}s).")
    host = os.getenv("KAVACH_DOGRAH_HOST", "127.0.0.1")
    port = int(os.getenv("KAVACH_DOGRAH_PORT", "8791"))
    server = HTTPServer((host, port), make_handler(receiver))
    print(f"Kavach Dograh rehearsal receiver on http://{host}:{port}"
          "/dograh/webhook (localhost default; no tunnel).")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
