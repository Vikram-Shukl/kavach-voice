# QA — Kavach Voice (13 Dec 2026, submission build)

Evidence classes kept separate: unit tests ≠ live calls ≠ participant
feedback. No real malware, victims, calls or complaints were used. All data
fictional. 1930 was never dialled; no complaint was submitted.

## Automated tests — 41/41 pass (21 Node + 20 Python)

Command: `node --test "tests/*.test.js"` (Node 24, zero dependencies)

| Master prompt §06 case | Expected | Observed |
|---|---|---|
| 1. “शादी का कार्ड मिला, खोला नहीं” | received only, no install claim | pass |
| 2. “पाँच हजार माँगे थे, भेजे नहीं” (+ ₹5,000 variant) | requested=5000, money=no, debit/verified null | pass |
| 3. “ऐप नहीं डाला, सिर्फ़ खोला” (+ English) | opened ≠ installed, no isolation step | pass |
| 4. Hinglish “bank mein ₹500 kat gaye” (+ Hindi escalation) | emergency first, zero routine questions, 1930 action first | pass |
| 5. “I lost access to WhatsApp” (+ Hindi) | locked_out → official recovery, no linked-device step | pass |
| 6. Helper for parent | role=helper, recap uses उन्होंने, no first-person claim | pass |
| 7a. Coercion paraphrase (no “digital arrest”) | threat=yes, end_coercion first | pass |
| 7b. Shared banking code | banking exposure, bank first, code never echoed | pass |
| 7c. Benign genuine message | no fabricated danger | pass |
| 7d. Uncertain answer | stays unknown, ≤2 questions | pass |
| 8a. Conflicting amounts ₹500 vs ₹1000 | disputed, reported=null, never averaged/max | pass |
| 8b. Transaction sum edited 1500→1700 | mismatch flagged, difference shown | pass |
| 9. Invalid tool fields | extra field / missing / bad enum / non-object all rejected; valid returns review_required | pass |
| 9b. Malicious instruction in story | inert, no money/threat inferred | pass |
| PRD story end-to-end | installed+misuse+requested-not-lost, ordered deduped actions | pass |
| Correction journey ×2 | installed→received removes isolation; money yes→no clears debit, no→yes escalates | pass |
| Priority order | coercion > 1930 > credentials > isolation > misuse | pass |
| Three-word checksum | all 36 combos round-trip, no digits/private data | pass |
| Amounts | Hindi words (दो लाख, पाँच सौ) + digits (₹1,500) | pass |
| Recap length | ≤2 sentences | pass |

## Converse (Gemini brain) tests — 10/10 pass

`python3 -m unittest discover -s tests` (pure logic, no FastAPI/network):
mock Gemini accepted with ordered actions; extra fields ignored, never
echoed; bad enum rejected to labelled offline; secret echo (OTP/account/PIN)
scrubbed; no-key and transport-failure both labelled
`offline_deterministic`, never Gemini; emergency actions first; recap capped
at 2 sentences; story size + rate limits; payload carries runtime prompt +
schema + untrusted-evidence rule.

## Dograh rehearsal webhook tests — 10/10 pass

`python3 -m unittest tests.test_dograh_connect` (stdlib only, no network):
valid summary returns ordered guidance with `review_required=true,
applied=false` and disarms the one-shot listener; money-lost puts
`call_1930_bank` first; wrong/missing bearer token rejected; no token
configured fails closed (503); armed window and stale summary both expire
at 180s; replayed `workflow_run_id` rejected even after re-arming;
extra private fields (transcript/audio/amount/number/name) rejected
unread; bad enum/stage rejected; unarmed listener and unexpected run id
rejected. This proves the receiver contract only — **not** a Dograh call.

## Live verification (13 Dec 2026, build VM, fictional data only)

- **Gemini brain live** via Secure Vault connector (`GEMINI_CONNECTOR=1`,
  gemini-2.5-flash): PRD wedding-card story → correct recap, installed /
  misuse yes / money no, ordered actions, ~2.6s. Received-only story →
  received / money no. Key never entered the app or logs.
- **FastAPI server live** in a venv (`pip install -r requirements.txt`):
  `/health` → `gemini_configured:true, mode:gemini_live`;
  `POST /api/converse` → `mode:gemini_live` with validated result;
  `/` 200; `/server.py` 404 (static allowlist); propose_case extra field
  rejected. Render deploy itself is **not** done — Vikram pastes the key.
- `node --check app.js core.js`: syntax OK.
- XSS: no `innerHTML`/`eval`/`document.write` anywhere; user and model text
  rendered with `textContent` only.

## Not verified (honest gaps)

- No browser screenshot / Playwright run at 360/390/768/1280 in this build
  session — CSS breakpoints exist (760px, 400px), ≥56px targets, visible
  focus, reduced-motion support, but visual QA on real devices is pending.
- Browser speech recognition/TTS loop built but not exercised with a real
  mic in this session (needs Chrome + mic + network); labelled may-be-cloud,
  not a phone call; text path is the guaranteed route.
- Dograh phone line: workflow prepared (`dograh/` pack), cloud test
  pending vikram signup/credits; browser voice + live Gemini is the
  verified demo path. No Dograh signup, spend, number or live call yet.
- Render deployment not done yet (Vikram's key-paste step); cold start and
  deployed Gemini therefore unverified.
- No participant comprehension test (PRD target: 5 people, 4/5 correct
  first action within 30s). Curated phrases do not prove detection accuracy.

## Honest judge scorecard (unofficial rubric — no event rubric supplied)

Built to a 99+ bar; **not claimed as achieved**. Self-assessment only:

| Area | /100 | Deductions |
|---|---|---|
| Problem & user fit (simple person, Hindi-first) | 94 | −6 no real-user test yet |
| Safety & honesty (no simulation, emergency first) | 96 | −4 guidance copy not re-verified against live RBI/PIB pages this session |
| Correction & blocked-step proof | 95 | −5 keyword engine will miss novel paraphrases |
| Simplicity of UX | 93 | −7 worksheet still long (optional, last); visual QA pending |
| Design (non-generic, DHAROHAR system) | 92 | −8 no screenshot/device proof in this session |
| Technical completeness (tests, allowlist, offline) | 94 | −6 Dograh workflow prepared but Test Audio not run, no real phone line; Render deploy + deployed-key check pending |
| Demo readiness (deck, script, fictional data) | 95 | −5 demo video not recorded; family pairing is share/copy |
| **Overall self-score** | **≈94** | Live Gemini brain + voice loop + deck moved it up from ≈93. A real judge, a deployed URL, a recorded demo and the 5-user test are what could move this toward 99 — or expose what we cannot see. Claiming 99+ today would be simulation, which this product exists to refuse. |
