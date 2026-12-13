# कवच Kavach Voice V4

Hindi-first cyber first aid for India. A worried person tells what happened in
their own words — Hindi, Hinglish or English — and Kavach reflects it back,
lets them correct it, gives **one safe step at a time**, and helps prepare a
private complaint worksheet. It never submits anything, never calls anyone,
and is not a bank, police or government service.

**Home screen = one question:** “आराम से बताइए, क्या हुआ?” and three big
choices — अपनी बात बताएँ · अभी मदद चाहिए (1930) · शिकायत तैयार करें.

## Run it (no key, no account, works offline after first load)

### Windows — easiest
1. Unzip / copy this folder anywhere.
2. Double-click **`index.html`**. It opens in your browser. Done.
   (Typing, triage, actions and the worksheet all run on the device.
   The optional “बोलकर लिखें” button needs Chrome/Edge and internet, and is
   labelled as a browser service that may send audio to the cloud.)

### Any computer — local server (nicer for demo)
```bat
cd kavach-voice
python -m http.server 8000
```
Open <http://127.0.0.1:8000>. On Windows use `py -m http.server 8000` if
`python` is not on PATH.

### Optional FastAPI server (allowlisted tool endpoint)
```bat
pip install fastapi uvicorn
python server.py
```
Serves the same app plus `POST /api/propose_case`, which accepts **exactly**
`file_action`, `account_misuse`, `money_lost`, rejects extra fields, and
returns ordered guidance with `review_required: true`. `prepare_alert` can
only open a family review — it never sends.

### Tests
```bat
node --test "tests/*.test.js"
```
21 tests, no dependencies. See `QA.md`.

## How it works

| File | Role |
|---|---|
| `index.html` | Semantic screens; emergency 1930 ticket always visible, even with JS off |
| `styles.css` | Warm ivory paper, deep green ink, marigold accent, red only for emergency; ruled grid, numbered index labels |
| `core.js` | Deterministic Hindi/Hinglish/English triage engine (UMD — same code in browser and Node tests) |
| `app.js` | UI flow, full Hindi/English, one action at a time, worksheet, family review |
| `server.py` | Optional FastAPI + server-side allowlist validation |
| `Incident_Agent_Prompt.txt` | Runtime voice-agent instructions only (for a future live voice route) |
| `tests/core.test.js` | Master-prompt §06 cases 1–9 logic + correction journeys |

Flow: **बताएँ → जाँचें → एक कदम → शिकायत**. An urgent signal (coercion,
money debited, banking code shared) interrupts straight to fixed 1930/bank
guidance before any routine question. At most two clarifying questions, one
at a time. Every action has *why*, *how to check*, and buttons
**कर लिया / यह नहीं हो पा रहा / बात सुधारें** — a blocked step always gets a
*different* safe route, never a repeat.

Key honesty rules built in: requested amount ≠ lost amount (₹5,000 माँगे,
भेजे नहीं → no loss prefilled); received ≠ opened ≠ installed; helper ≠
victim; conflicting amounts stay disputed, never averaged; worksheet exports
are stamped **NOT SUBMITTED / जमा नहीं हुई**; family message is generic and
only sent by the user; user text is rendered with `textContent` only, so a
malicious instruction inside a story is inert.

## What is NOT in this build (needs credentials + explicit approval)

- Live Gemini voice conversation (Google ADK / Gemini Live) — prompt is
  ready in `Incident_Agent_Prompt.txt`; no key is wired, no call is simulated.
- Dograh phone line — not connected; no number bought, nothing published.
- Local Vosk speech, ClamAV file scan, Firestore/FCM family pairing — the
  family flow here is review + user-initiated share/copy only.
- Browser speech recognition is the browser's own service and **may be
  cloud** — it is labelled as such in the UI. The text path always works.

## Privacy

Typed stories and worksheet data stay in page memory on the device. Nothing
is uploaded, logged or stored. “सब मिटाकर फिर शुरू करें” wipes state
(downloaded files and clipboard copies are outside the page's reach — the UI
says so). The three-word code (e.g. डाला · फैला · बचा) encodes only the three
case categories — all 36 combinations, reversible, no name/amount/detail.

Official handoff: <https://cybercrime.gov.in> (login, ID and evidence upload
happen there, by the user). Attempt-only cases: see “Report Suspect”.
