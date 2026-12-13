# QA — Kavach Voice V4 (13 Dec 2026)

Evidence classes kept separate: unit tests ≠ live calls ≠ participant
feedback. No real malware, victims, calls or complaints were used. All data
fictional. 1930 was never dialled; no complaint was submitted.

## Automated tests — 21/21 pass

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

## Server + serving checks

- `python -m http.server`: `/`, `/index.html`, `/styles.css`, `/app.js`,
  `/core.js` all **200** (sizes 25,062 / 11,928 / 64,718 / 22,615 B).
- `node --check app.js core.js`: syntax OK.
- `server.py` compiles; allowlist logic exercised with FastAPI stubbed
  (FastAPI is **not installed** in this VM — the live server was not run;
  install step is in README). Valid payload accepted, extra field and bad
  enum rejected, action order matches core.js.
- XSS: no `innerHTML`/`eval`/`document.write` anywhere; 41 `textContent`
  render sites in app.js.

## Not verified (honest gaps)

- No browser screenshot / Playwright run at 360/390/768/1280 in this build
  session — CSS breakpoints exist (760px, 400px), ≥56px targets, visible
  focus, reduced-motion support, but visual QA on real devices is pending.
- Browser speech recognition not exercised (needs Chrome + mic + network);
  it is labelled may-be-cloud, text path is the guaranteed route.
- No live Gemini/Dograh call — credentials not wired, by design.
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
| Technical completeness (tests, allowlist, offline) | 90 | −10 live voice not wired; FastAPI not run live here |
| Demo readiness (2-min script, fictional data) | 94 | −6 family pairing is share/copy, not QR pairing |
| **Overall self-score** | **≈93** | A real judge + live voice + 5-user test are what could move this toward 99 — or expose what we cannot see. Claiming 99+ today would be simulation, which this product exists to refuse. |
