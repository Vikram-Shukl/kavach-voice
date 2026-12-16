# QA — Kavach Voice (13 Dec 2026, submission build)

Evidence classes kept separate: unit tests ≠ live calls ≠ participant
feedback. No real malware, victims, calls or complaints were used. All data
fictional. 1930 was never dialled; no complaint was submitted.

**Update 16 Dec 2026 night (ChatGPT review P0 fixes):** 187/187 tests pass (138 Node + 49 Python). Fixed: chip/button corrections survive follow-ups and Gemini merge (new stated facts still win); clarifying question text and answer buttons always from the same deterministic question; comprehensive reset clears all case state/rendered data (language/theme kept); guided complaint Back saves answers, transactions saved by block (no duplicates), stale transaction blocks removed when money answer changes, amount/mobile/date validated on screen; strict amount parsing (no salvaged garbage, phone/UTR runs not amounts); honest clipboard (failure never shows Copied); story scrubbed of OTP/PIN/password/phone/account/card before Gemini; /api/converse rate limit thread-safe + 4-concurrent cap with labelled busy fallback, Gemini call in threadpool. Remaining honest limits unchanged: Anika website call unverified, Gemini key inside Dograh pending, final form pending.

**Update 15 Dec 2026 evening (history):** 168/168 tests pass (126 Node + 42 Python, run that evening). Greeting now only on the first turn (website + converse); stronger multilingual mirror (dialect, script and language mix; simple sentences). Dograh agent published v13 (greet-only-once rule at prompt start, examples cleaned, mirroring strengthened); English Test Chat 3 turns: 1 greeting total (opening only), 0 in generated replies. New live features (Render deploy verified 15 Dec 20:48 IST): 8 scam guides (UPI collect, digital arrest, fake KYC, loan app, sextortion, fake job/task, courier/parcel, QR code; warning signs + what to do; English+Hindi full, other languages nav name + English body fallback) and Golden Hour checklist in the money-loss flow (first 60 minutes, time-since chips, 5 tickable steps, progress), learned from alternatives Cyberakshak/DigiKavach. Honest limits unchanged: live website Anika connection still unverified with labelled browser fallback, Gemini key inside Dograh still Vikram's to paste, no phone number, final submission form pending, ad v5 approval pending. Helpline digits spoken in the caller's language. Late evening: chat rebuilt to a real thread (bubbles/history, typing dots, follow-up/correction composer, reply in writer's language, timestamps/ticks, copy/read-aloud, retry, starter chips), live on Render at commit fd9dc86 and verified in Vikram's Chrome; 168/168 re-run and verified 16 Dec morning (126 Node + 42 Python).

**Update 15 Dec 2026 morning (history):** 149/149 tests pass (108 Node + 41 Python). Dograh agent published v10 with a strict language lock: fresh Test Chat replies were full language matches in English, Punjabi, Marwadi, Hindi, Bengali, Tamil and Gujarati, with no Hindi identity clause in non-Hindi replies. The fixed opening greeting is still Hindi because the caller's language is not known yet. Vikram decided 15 Dec: helpline digits are spoken in the caller's language (English callers hear "one nine three zero"). Bug hunt 15 Dec fixed negation/credential/debit parsing, voice double-fail, favicon route, mobile placeholder, i18n parity and sidebar overlap (nav scrolls alone, footer in flow). Ad video v5 built (32.4s, 1920x1080, Puck voice only, no anime clip, no BGM, karaoke captions and transitions; delivered, final approval pending). Final submission form still pending, deadline 17 Dec 23:59 IST.

## Automated tests — 86/86 pass (54 Node + 32 Python)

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

## Local file checker + safety flow — 14 Dec 2026

- `filecheck.js`: pure static analysis on-device; file never uploaded,
  never executed, **no VirusTotal** (Vikram's call: encrypted malware
  cannot be inspected inside, so the honest verdict for a locked file is
  "unknown", never "safe"). Detectors tested with synthetic fixtures
  only (17 Node tests): fake wedding-card APK (SMS/Accessibility
  permissions) → strong; double extension, RTL name trick, name/magic
  mismatch, hidden APK; encrypted zip → unknown; PDF JS/OpenAction;
  Office macro/external link; script tricks; zip traversal; appended
  data; clean PDF/text → none with not-a-guarantee wording; SHA-256.
  Demo fixtures: `demo-files/out/` via `demo-files/make-demo-files.js`.
  Limit stated in UI: structure/name signs only, not an antivirus.
- Women safety / cyber bullying flow: safety first (112 / 181, evidence
  before block, never pay, no blame), guided questions, correct category
  mapping (bullying/stalking/sexting/fake profile → Other Cyber Crime >
  Online and Social Media Related Crime; Women/Children = sexual
  content CP/RGR, some anonymous + untrackable), NCW route, BNS
  78/79/351 information only. Tests cover category mapping + proforma.
- Website guide (home 06 + plan/proforma buttons, same content inside
  proforma print/download): preparation (5) + 11 registration steps +
  8 after-steps, Devanagari Hindi default + English; tests assert step
  count, category mapping, OTP-never-to-a-person warning, ack ≠ FIR,
  Zero FIR/e-Zero/1930-same-ID in JS and Python.
- Police-station guidance encoded in the guide's after-steps:
  golden hour, exact portal sequence, acknowledgement ≠ FIR, Track Your
  Complaint, when/what to take to cyber police station/local thana,
  Zero FIR any station (BNSS 173), e-Zero FIR states + 3-day visit.
  Sources: cybercrime.gov.in + public guidance checked 14 Dec 2026;
  general information, not legal advice.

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
  rejected. (Render deploy was completed later, 14 Dec 2026 — see below.)
- **Dograh Cloud Test Chat PASS (13 Dec 2026 evening, browser-verified,
  fictional data):** account created for Vikram (email/password, verified),
  free Credit Balance 500 at signup (1 credit = 1 cent; 471 of 500 left as of 14 Dec 2026), no payment/card/
  number/telephony. Agent **Kavach** created
  (https://app.dograh.com/workflow/16115?view=canvas), v2 **Draft, not
  published**. Greeting: “Namaste, main Kavach ka AI sahayak hoon. OTP, PIN
  ya password mat bataiye. Aaram se bataiye, kya hua?” Full runtime prompt
  set as the Start Node prompt. Dograh default LLM stack (no Gemini option
  without a BYOK key; none entered), STT default, Multilingual auto-detect
  with Hindi+English hints, Hindi voice **“Arushi - Hinglish Speaker”**
  selected (34 Hindi female Indian voices seen). Wedding-card story →
  correct recap + “Kya maine sahi samjha? Kuch badalna hai?” Correction
  “bank mein 500 kate” → immediate first-sentence escalation to 1930 + bank
  from a trusted phone, with why + how to check.
- **Dograh Test Audio, first attempt NOT verified (13 Dec):** opened free,
  stuck on “Establishing Connection” >30s, mic muted — no live voice
  conversation was heard. No phone number attached; not a real inbound line.
- **Dograh Test Audio in Vikram's Chrome (14 Dec 2026): spoken input
  VERIFIED, audible output NOT verified.** The transcript proves STT heard
  him (“Hello”, “Actually mere bank se paise cut gaye hain” recognised),
  agent replies were generated (reasoning delay ~420–530ms), session ended
  with 6 messages — but Vikram heard **no agent audio**. Output-side issue;
  TTS audibility remains unproven, so no “heard live conversation” claim.
- **Prompt flaw found + fixed (14 Dec 2026):** on “paise cut gaye” the agent
  asked an OTP question before giving 1930 guidance. Fix: a HARD RULE was
  prepended and appended to the Dograh Start Node prompt — money cut /
  debited / lost in any language ⇒ first sentence exactly “Turant apne
  trusted phone se 1930 par call kariye aur apne bank se contact kariye.”,
  no question or sorry before it. Re-verified in Test Chat: first sentence
  was exactly that line, then one follow-up question. Same HARD RULE now in
  `Incident_Agent_Prompt.txt` (top) and `dograh/workflow.json` guardrails.
  Draft saved, unpublished, no spend/telephony.
- **Dograh Test Audio audible voice VERIFIED on Vikram's phone (14 Dec
  2026):** desktop Chrome produced no audible TTS with Arushi or Anika
  (YouTube audio fine, tab not muted), but his phone browser Test Audio
  worked — heard two-way Hindi conversation. Voice is now **Anika**
  (Hindi female); feminine grammar fix applied live in Dograh (greeting
  "main Kavach ki AI sahayak hoon", VOICE AND GRAMMAR rule) after Vikram
  reported a male feel in the female voice. Credits 471 left.
- **Multilanguage verified live (14 Dec 2026):** STT Multilingual
  Auto-detect, hints Hindi+English only, LANGUAGE rule (reply in the
  person's language, switch with them, 1930 rule in all languages).
  Test Chat: English story -> full English recap; then Hinglish
  "Bank mein paise cut gaye hain" -> first sentence 1930 + Hinglish
  follow-up.
- **Guided complaint + proforma (14 Dec 2026):** one-question-per-screen
  flow (what/when/channel/suspect/money+transactions/evidence/relation/
  name/mobile/state/district, skip + back + progress, prefill from triage)
  -> NCRP-order field-by-field proforma with Copy per field, editable
  narrative (portal-safe, 200+ hint), documents checklist (ID 5MB,
  evidence 10MB), website guide (preparation + 11 registration steps + 8 after-steps) in Hindi/English,
  Report Suspect route, NOT SUBMITTED stamp. NCRP checklist facts checked
  14 Dec 2026 via public sources; live portal form is final authority.
  Secret fields rejected in JS, Python and n8n alike.
- **n8n integration LIVE (14 Dec 2026):** service was down after VM
  replacement; restored via install script, HTTP 200. Workflow
  "Kavach Complaint Proforma" id `GTlqvyylS8QVp5P0` ACTIVE,
  POST /webhook/kavach-complaint. Fictional test -> 200, source n8n,
  20 fields, narrative 402 chars; secret-field test -> 422. Execution-data
  saving disabled (privacy). Optional Sheets/Gmail nodes disabled.
  Kavach server end-to-end verified in venv: no consent -> source local;
  consent + N8N_WEBHOOK_URL -> source n8n; secret -> 422; /health shows
  n8n_configured. n8n is VM-local and not reachable from Render
  (deployed `/health`: `n8n_configured: false`), so on the live app the
  proforma generates locally and is labelled as such.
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
- Dograh audible TTS: VERIFIED on Vikram's phone browser 14 Dec 2026
  (desktop Chrome never produced audible TTS). Agent is a draft, not
  published, on Dograh's default LLM stack — Gemini BYOK key not entered
  (Vikram pastes it himself in Dograh if he chooses). No phone number,
  telephony or payment; not a real inbound line.
- Render deployment **done and verified 14 Dec 2026**:
  https://kavach-voice.onrender.com — homepage 200, badge “Gemini live”,
  `/health` returns `gemini_configured: true`, mode `gemini_live`, model
  `gemini-2.5-flash`, `n8n_configured: false` (proforma local on the
  deployed app, labelled). Free-plan cold start ~50s after idle; open
  the link a minute before demo.
- No participant comprehension test (PRD target: 5 people, 4/5 correct
  first action within 30s). Curated phrases do not prove detection accuracy.

## Internal build-completeness self-assessment (NOT a judge score)

Built to a 99+ bar; **not claimed as achieved**. The ≈97 below is our own
internal measure of how completely the planned build scope is implemented
and tested — it is **not** a predicted or claimed judge score, and no event
rubric was supplied. A mock-judge panel run on 14 Dec 2026 scored the
submission **as it stands today** at **68 / 83 / 66 (average ≈72)**, mainly
because at that time the live URL, demo video and submission form were
all pending — packaging a judge can actually open matters as much as the
build. Update later on 14 Dec 2026: the live-URL fix is done (Render
deployed and verified, badge “Gemini live”); demo video and submission
form are still pending, so the ≈72 is already stale in Kavach's favour
but no new panel score is claimed. Read the two numbers together:
build ≈97 complete, submission-as-is ≈72 at panel time.

| Area | /100 | Deductions |
|---|---|---|
| Problem & user fit (simple person, Hindi-first) | 95 | −5 no real-user test yet; file checker + safety flow added 14 Dec |
| Safety & honesty (no simulation, emergency first) | 96 | −4 guidance copy not re-verified against live RBI/PIB pages this session |
| Correction & blocked-step proof | 95 | −5 keyword engine will miss novel paraphrases |
| Simplicity of UX | 95 | −5 guided one-question complaint flow added; visual QA pending |
| Design (non-generic, DHAROHAR system) | 92 | −8 no screenshot/device proof in this session |
| Technical completeness (tests, allowlist, offline) | 98 | −3 audible Dograh voice verified on phone + multilanguage + n8n proforma live (VM-local); agent unpublished on default LLM (no Gemini BYOK yet), no real phone line; Render deployed + Gemini live verified 14 Dec 2026 |
| Demo materials (deck, script, fictional data) | not scored | Deck + script exist and the live URL is now deployed/verified (14 Dec 2026, cold start ~50s — open a minute before demo), but the demo video is not recorded and the submission form is not filed — mock panel marked this down hard; calling it “95 ready” was wrong |
| **Overall build-completeness (internal only)** | **≈97** | Audible Dograh voice + multilanguage verified (14 Dec), guided proforma + live n8n, local file checker (encrypted=unknown, no VirusTotal), women-safety flow and police-station guidance added 14 Dec, 117/117 tests. Remaining deductions: unpublished Dograh draft on default LLM (Gemini BYOK pending), no real phone number, demo video, submission form and 5-person test pending (Render live URL done 14 Dec 2026). A real judge, a deployed URL, a recorded demo and the 5-user test are what could move this toward 99 — or expose what we cannot see. Claiming 99+ today would be simulation, which this product exists to refuse. |
