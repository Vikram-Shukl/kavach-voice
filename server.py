"""Kavach Voice V4 — optional FastAPI server.

Serves the static no-key app and exposes ONE tool endpoint with a strict
server-side allowlist. The model (if ever connected) may only *propose* the
three case fields; deterministic code returns ordered guidance and always
requires on-screen human review. Nothing here sends, submits, calls a bank,
or opens arbitrary links.

Run:  pip install fastapi uvicorn   then   python server.py
The app also works with no server at all: open index.html, or
`python -m http.server 8000` in this folder.
"""
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

ROOT = Path(__file__).parent
app = FastAPI(title="Kavach Voice V4", docs_url=None, redoc_url=None)

FILE_ACTIONS = {"received", "opened", "installed", "unknown"}
YES_NO = {"yes", "no", "unknown"}
ALLOWED_FIELDS = {"file_action", "account_misuse", "money_lost"}

# Same priority order as core.js ACTION_ORDER.
ACTION_ORDER = [
    "end_coercion", "call_1930_bank", "bank_credential", "change_password",
    "isolate_device", "whatsapp_recovery", "whatsapp_linked", "warn_contacts",
    "two_step", "opened_check", "dont_open_verify", "preserve_evidence",
    "report_suspect", "general_safe",
]


def actions_for(file_action: str, account_misuse: str, money_lost: str) -> list[str]:
    found: set[str] = set()
    if money_lost == "yes":
        found.add("call_1930_bank")
    if file_action == "installed":
        found.add("isolate_device")
    if account_misuse == "yes":
        found.update({"whatsapp_linked", "warn_contacts", "two_step"})
    if file_action == "opened":
        found.add("opened_check")
    if file_action == "received" and account_misuse != "yes":
        found.update({"dont_open_verify", "report_suspect"})
    if file_action != "unknown" or account_misuse == "yes" or money_lost == "yes":
        found.add("preserve_evidence")
    if not found:
        found.add("general_safe")
    return [a for a in ACTION_ORDER if a in found]


def validate_propose_case(payload: object) -> tuple[bool, list[str]]:
    """Exactly file_action / account_misuse / money_lost. Extra fields rejected."""
    errors: list[str] = []
    if not isinstance(payload, dict):
        return False, ["payload must be an object"]
    for key in payload:
        if key not in ALLOWED_FIELDS:
            errors.append(f"extra field rejected: {key}")
    for key in ALLOWED_FIELDS:
        if key not in payload:
            errors.append(f"missing field: {key}")
    if "file_action" in payload and payload["file_action"] not in FILE_ACTIONS:
        errors.append("invalid file_action")
    for key in ("account_misuse", "money_lost"):
        if key in payload and payload[key] not in YES_NO:
            errors.append(f"invalid {key}")
    return (not errors), errors


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "mode": "no-key static + allowlisted propose_case"}


@app.post("/api/propose_case")
async def propose_case(request: Request) -> JSONResponse:
    try:
        payload = await request.json()
    except Exception:
        return JSONResponse({"ok": False, "errors": ["invalid JSON"]}, status_code=400)
    ok, errors = validate_propose_case(payload)
    if not ok:
        return JSONResponse({"ok": False, "errors": errors}, status_code=422)
    return JSONResponse({
        "ok": True,
        "actions": actions_for(payload["file_action"], payload["account_misuse"], payload["money_lost"]),
        "review_required": True,  # a human confirms on screen before anything applies
    })


@app.post("/api/prepare_alert")
async def prepare_alert() -> JSONResponse:
    """Family callback: this can only open a review screen. It never sends."""
    return JSONResponse({"ok": True, "action": "open_family_review", "sent": False})


@app.get("/")
def index() -> FileResponse:
    return FileResponse(ROOT / "index.html")


app.mount("/", StaticFiles(directory=ROOT), name="static")

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=8000)
