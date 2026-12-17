"""Kavach Voice — FastAPI server for the Udaipur hackathon submission.

Endpoints:
  GET  /health          {ok, gemini_configured, mode} — no secrets
  POST /api/converse    story text -> Gemini understanding (allowlisted enums)
                        or labelled offline_deterministic fallback
  POST /api/propose_case exactly file_action/account_misuse/money_lost
  POST /api/prepare_alert can only open a family review; never sends

Gemini key comes only from GEMINI_API_KEY env (Render dashboard), or on the
local VM from GEMINI_CONNECTOR=1 (Secure Vault surrogate helper). Nothing
here submits a complaint, calls a bank, or logs story text.
Run: pip install -r requirements.txt && python server.py
"""
import asyncio
import json
import os
import re
import urllib.request
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import FileResponse, JSONResponse

import complaint
import converse

ROOT = Path(__file__).parent
app = FastAPI(title="Kavach Voice", docs_url=None, redoc_url=None, openapi_url=None)
_limiter = converse.RateLimiter(limit=20, window=60)
# S02: cap simultaneous Gemini calls; extra requests get the labelled
# offline fallback at once instead of queueing behind a slow model.
_converse_slots = asyncio.Semaphore(4)


def _too_large(request: Request, cap: int) -> bool:
    try:
        return int(request.headers.get("content-length") or 0) > cap
    except ValueError:
        return True


@app.middleware("http")
async def _security_headers(request: Request, call_next):
    resp = await call_next(request)
    resp.headers.setdefault("X-Content-Type-Options", "nosniff")
    resp.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
    resp.headers.setdefault("Referrer-Policy", "no-referrer")
    resp.headers.setdefault("Permissions-Policy", "microphone=(self), camera=(), geolocation=()")
    return resp


def _client_key(request: Request) -> str:
    """Per-client rate-limit key. Behind Render's proxy every request
    shares the proxy address, so use the first X-Forwarded-For entry
    when it looks like an IP (basic fairness, not a security boundary)."""
    fwd = request.headers.get("x-forwarded-for", "").split(",")[-1].strip()  # last hop = trusted proxy appended
    if re.fullmatch(r"[0-9a-fA-F:.]{3,45}", fwd or ""):
        return fwd
    return request.client.host if request.client else "unknown"

# Static allowlist: never serve source, docs or env files.
STATIC = {
    "/": "index.html", "/index.html": "index.html", "/deck.html": "deck.html",
    "/styles.css": "styles.css", "/app.js": "app.js", "/core.js": "core.js",
    "/filecheck.js": "filecheck.js", "/i18n.js": "i18n.js",
    "/vendor/gsap.min.js": "vendor/gsap.min.js",
    "/assets/logo.png": "assets/logo.png",
    "/assets/logo-tile-192.png": "assets/logo-tile-192.png",
    "/assets/logo-tile-512.png": "assets/logo-tile-512.png",
    "/assets/favicon.ico": "assets/favicon.ico",
    "/favicon.ico": "assets/favicon.ico",
    "/assets/favicon-16.png": "assets/favicon-16.png",
    "/assets/favicon-32.png": "assets/favicon-32.png",
    "/assets/favicon-48.png": "assets/favicon-48.png",
    "/assets/apple-touch-icon.png": "assets/apple-touch-icon.png",
}


@app.get("/health")
def health() -> dict:
    configured = converse.gemini_configured()
    return {"ok": True, "gemini_configured": configured,
            "mode": "gemini_live" if configured else "offline_deterministic",
            "model": converse.MODEL if configured else None,
            "n8n_configured": bool(os.getenv("N8N_WEBHOOK_URL"))}


@app.post("/api/converse")
async def api_converse(request: Request) -> JSONResponse:
    if _too_large(request, 16384):
        return JSONResponse({"ok": False, "errors": ["payload too large"]},
                            status_code=413)
    client = _client_key(request)
    if not _limiter.allow(client):
        return JSONResponse(
            {"ok": True, "mode": "offline_deterministic",
             "reason": "rate_limited", "result": None, "review_required": True},
            status_code=429)
    try:
        payload = await request.json()
    except Exception:
        return JSONResponse({"ok": False, "errors": ["invalid JSON"]},
                            status_code=400)
    if not isinstance(payload, dict):
        return JSONResponse({"ok": False, "errors": ["payload must be an object"]},
                            status_code=422)
    story = payload.get("story", "")
    if not isinstance(story, str) or len(story) > converse.MAX_STORY_CHARS:
        return JSONResponse({"ok": False, "errors": ["story missing or too long"]},
                            status_code=422)
    try:
        await asyncio.wait_for(_converse_slots.acquire(), timeout=0.01)
    except (asyncio.TimeoutError, TimeoutError):
        return JSONResponse(
            {"ok": True, "mode": "offline_deterministic", "reason": "busy",
             "result": None, "review_required": True}, status_code=429)
    try:
        # Sync Gemini call runs in a threadpool: one slow model reply
        # must not block health checks or other visitors.
        out = await run_in_threadpool(
            converse.converse, story, payload.get("language", "hi"),
            payload.get("revision", 1),
            helpline_said=payload.get("helpline_said") is True,
            greeted=payload.get("greeted") is True)
    finally:
        _converse_slots.release()
    return JSONResponse(out, status_code=200 if out.get("ok") else 422)


@app.post("/api/propose_case")
async def propose_case(request: Request) -> JSONResponse:
    try:
        payload = await request.json()
    except Exception:
        return JSONResponse({"ok": False, "errors": ["invalid JSON"]}, status_code=400)
    errors = []
    if not isinstance(payload, dict):
        errors = ["payload must be an object"]
    else:
        allowed = {"file_action", "account_misuse", "money_lost", "helpline_said"}
        errors += [f"extra field rejected: {k}" for k in payload if k not in allowed]
        errors += [f"missing field: {k}" for k in allowed if k not in payload]
        if payload.get("file_action") not in converse.FILE_ACTIONS:
            errors.append("invalid file_action")
        for k in ("account_misuse", "money_lost"):
            if payload.get(k) not in converse.YES_NO:
                errors.append(f"invalid {k}")
    if errors:
        return JSONResponse({"ok": False, "errors": errors}, status_code=422)
    result = {"file_action": payload["file_action"],
              "account_misuse": payload["account_misuse"],
              "money_lost": payload["money_lost"], "ongoing_threat": "unknown",
              "credential_exposure": "unknown"}
    return JSONResponse({"ok": True,
                         "actions": converse.actions_for(
                             result, payload.get("helpline_said") is True),
                         "review_required": True})


@app.post("/api/complaint-proforma")
async def complaint_proforma(request: Request) -> JSONResponse:
    """Guided answers -> NCRP-order proforma. Local by default; forwards to
    n8n only when N8N_WEBHOOK_URL is set AND the user explicitly consented
    (consent_n8n=true from the labelled UI button). Nothing is stored."""
    if _too_large(request, 32768):
        return JSONResponse({"ok": False, "errors": ["payload too large"]},
                            status_code=413)
    try:
        payload = await request.json()
    except Exception:
        return JSONResponse({"ok": False, "errors": ["invalid JSON"]},
                            status_code=400)
    answers, errors = complaint.validate_answers(payload)
    if errors:
        return JSONResponse({"ok": False, "errors": errors}, status_code=422)
    lang = answers.get("language") or "hi"
    local = complaint.build_proforma(answers, lang)
    webhook = os.getenv("N8N_WEBHOOK_URL")
    if webhook and answers.get("consent_n8n"):
        try:
            body = json.dumps({k: v for k, v in answers.items()
                               if k != "consent_n8n"}).encode()
            req = urllib.request.Request(
                webhook, data=body, method="POST",
                headers={"Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=10) as resp:
                out = json.loads(resp.read().decode())
            proforma = out.get("proforma") if isinstance(out, dict) else None
            if isinstance(proforma, dict) and proforma.get("fields"):
                return JSONResponse({"ok": True, "source": "n8n",
                                     "proforma": proforma})
        except Exception:
            pass  # labelled local fallback below; never fake n8n success
    return JSONResponse({"ok": True, "source": "local", "proforma": local})


@app.post("/api/prepare_alert")
async def prepare_alert() -> JSONResponse:
    return JSONResponse({"ok": True, "action": "open_family_review", "sent": False})


def _static(name: str):
    async def handler() -> FileResponse:
        # No heuristic caching: after a deploy, browsers must not mix
        # old app.js/core.js with new index.html (stale guide text and
        # reset behaviour were seen in the 14 Dec live test).
        return FileResponse(
            ROOT / name,
            headers={"Cache-Control": "no-cache, must-revalidate"},
        )
    return handler


for route, filename in STATIC.items():
    app.get(route)(_static(filename))

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", "8000")))
