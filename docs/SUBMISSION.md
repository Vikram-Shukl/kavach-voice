# Kavach Voice — Submission Package

**Event:** Build with Gemini Mini Hackathon, Google Cloud Community Days Udaipur
**Track:** End-to-End Calling Agent
**Builder:** Vikram Kumar Shukla (solo)
**Deadline:** 17 Dec 2026, 11:59 PM IST · Top-10 live pitch 20 Dec 2026

**One-liner:** Kavach is an end-to-end calling agent for cyber fraud: a
frightened person taps the green **Call शुरू करें** beside the composer, tells their story by voice in
Hindi, Hinglish or English, hears it reflected back for correction, and gets
one safe step at a time — starting with 1930 when money or coercion is
involved — ending in a guided complaint proforma.

**Links:**
- Live app: **https://kavach-voice.onrender.com** — deployed and verified
  14 Dec 2026 (homepage 200, badge “Gemini live”, `/health`:
  `gemini_configured: true`, mode `gemini_live`, model `gemini-2.5-flash`).
  Render free plan sleeps when idle, so the first open can take ~50s —
  open the link a minute before demo.
- GitHub repo (public, verified 14 Dec 2026 at commit `566451b`):
  https://github.com/Vikram-Shukl/kavach-voice
- Pitch deck: `/deck.html` on the live app (printable, speaker notes included)

## Description (paste-ready)

Most cyber-fraud help starts by asking the victim to pick a category, or
drops them into a chatbot. Kavach opens on a clean dashboard (sidebar,
“नमस्ते — कवच से बात कीजिए, क्या हुआ?”, four suggestion cards) with a
prominent green **Call शुरू करें** button beside the composer; Call opens
the call screen — connecting state,
timer, waveform, live captions, mute, रोकें barge-in, red End Call — and
Kavach asks “आराम से बताइए, क्या हुआ?” and listens. The same agent runs on
Dograh for phone-style voice; the web demo is honestly labelled a browser
call (real phone number coming soon, no PSTN claim). The person speaks (or
types, secondary) in Hindi, Hinglish or English; no account, no upload, no OTP
ever requested. Gemini 2.5 Flash understands the account and proposes a
two-sentence recap plus structured case fields (file received/opened/installed,
account misuse, money lost, ongoing threat, credential exposure). Deterministic
code validates every field against a server allowlist, scrubs any secret the
model might echo, and decides the ordered actions — the model can never submit,
send, or instruct a payment. The user corrects any fact on screen and the plan
recomputes; a blocked step always gets a different safe route. Coercion or a
debit interrupts everything with fixed 1930 + bank guidance that works even
offline. Afterwards, guided one-question-at-a-time complaint preparation builds an
NCRP-order proforma (Copy per field, editable narrative, documents checklist,
website guide in Hindi/English (preparation + 11 registration steps + 8 after-steps, also inside proforma print/download), exports stamped NOT SUBMITTED)
and hands off to cybercrime.gov.in, where the user files it themselves.
An n8n workflow can generate the same proforma, only on explicit consent. If Gemini or the network is unavailable, a deterministic
Hindi/Hinglish engine runs the same journey and the badge honestly reads
“Offline मदद” instead of “Gemini live”. 105 automated tests pass; all demo data
is fictional; no real call, complaint or bank action is ever made by the app.

## What is live vs prepared (honest labels)

| Piece | State |
|---|---|
| Browser voice conversation (SpeechRecognition + TTS) | Built; labelled browser/cloud, not a phone call; needs Chrome + mic permission to exercise |
| Gemini understanding (`POST /api/converse`) | **Live on Render since 14 Dec 2026** at https://kavach-voice.onrender.com (badge “Gemini live”, `/health` mode `gemini_live`, model `gemini-2.5-flash`); also live-verified on the build VM via Secure Vault connector (fictional stories, correct enums/recaps). Free-plan cold start ~50s after idle — open a minute before demo. |
| Deterministic offline engine | Live, 21 tests |
| Converse validation/scrubbing | Live, 10 tests |
| Guided complaint proforma + worksheet, family review, deck, demo script | Built; proforma logic tested (JS+Python), NCRP checklist checked 14 Dec 2026 |
| n8n complaint workflow | **Live on build VM 14 Dec 2026**: `Kavach Complaint Proforma` id `GTlqvyylS8QVp5P0` ACTIVE, webhook tested with fictional data (200, source n8n; secret field 422), execution-data saving disabled, optional Sheets/Gmail nodes disabled. VM-local and **not reachable from Render** (`/health` on the deployed app: `n8n_configured: false`), so on the live app the proforma generates locally and is labelled as such. |
| Dograh agent (Cloud) | **Test Chat verified 13 Dec 2026**: agent “Kavach” (v2 Draft, not published) at https://app.dograh.com/workflow/16115?view=canvas, free credits: 471 of 500 left as of 14 Dec 2026 (no payment made), Hindi voice now “Anika” (Arushi first), Multilingual Hindi+English, Dograh default LLM (Gemini BYOK key not entered). Wedding-card story → correct recap + correction question; “bank mein 500 kate” → first-sentence 1930 + bank escalation with why/how-to-check. |
| Dograh Test Audio (14 Dec 2026) | **Audible two-way voice VERIFIED on Vikram's phone browser.** Desktop Chrome produced no audible TTS (Arushi/Anika, YouTube fine) though STT heard him; phone worked. Feminine grammar fix live (greeting “main Kavach ki AI sahayak hoon”). Multilanguage verified: English story → English recap; Hinglish money-cut → first-sentence 1930 + Hinglish follow-up. Prompt flaw (OTP question before 1930) fixed with HARD RULE, re-verified. |
| Dograh phone line | **Not attached**: no phone number or telephony, agent unpublished draft, no spend; not a real inbound line. |
| Local file checker | **Built 14 Dec 2026**: home option फ़ाइल चेक करो; static analysis entirely on-device (magic bytes vs extension, double extension, RTL name trick, APK manifest/dex + dangerous permissions, PDF JS/OpenAction, Office macros, script tricks, appended data, entropy, SHA-256). File never uploaded or executed; **no VirusTotal** — encrypted/password files return “unknown, never safe” because no scanner can inspect inside them. Synthetic demo fixtures in `demo-files/out/`. Honest limit: structure/name signs only, not an antivirus. |
| Women safety / cyber bullying flow | **Built 14 Dec 2026**: home option गंदे message / परेशान कर रहा है; safety first (112 immediate danger, 181 women helpline, evidence before block, never pay under leak threat, no blame), guided questions, correct category mapping (bullying/stalking/sexting/fake profile → Other Cyber Crime > Online and Social Media Related Crime; Women/Children section is for sexual content CP/RGR where some categories are anonymous and untrackable), NCW route, BNS 78/79/351 as information only. |
| Police-station guidance | **Encoded 14 Dec 2026** (sources: cybercrime.gov.in + public guidance; general information, not legal advice): golden hour 1–2h, 1930 first, same acknowledgement ID on portal; exact portal sequence; acknowledgement is NOT an FIR, Track Your Complaint; when to visit cyber police station/local thana with ack printout + ID + evidence + bank statement; Zero FIR any station (BNSS 173), officer name + FIR copy; e-Zero FIR states, 3-day station visit. In the app website guide (home 06) and inside the proforma output. |
| 5-person comprehension test | Not done yet — biggest remaining evidence gap |

## Demo video script (60–90 seconds, exact clicks/lines)

Setup: open https://kavach-voice.onrender.com a minute early (free-plan
cold start ~50s after idle), English default with 11-language switcher, badge “Gemini live” visible.
Fictional data only.
Never dial 1930, never submit anything.

1. **0:00 Home.** Say: “No category, no account. नमस्ते — कवच से बात
   कीजिए, क्या हुआ? The sidebar badge shows whether Gemini is live.”
   Show the four suggestion cards, tap the green **Call शुरू करें** for
   the call screen (connecting, timer, waveform), end it, then type the
   story in the composer for a reliable take.
2. **0:10 Story.** Tap the first fictional example (wedding card, app
   installed, ₹5,000 demanded, not sent). Tap **आगे बढ़ें**.
3. **0:25 Recap.** Say: “₹5,000 was demanded, not sent — so no loss is
   prefilled. Demanded is not debited.” Point at the three-word code.
4. **0:40 Correction.** Change फ़ाइल **ऐप डाला → सिर्फ़ मिली** and अकाउंट
   **हाँ → नहीं**. Say: “Watch the advice change — a warning poster cannot
   do this.” Change back, tap **हाँ, सही है**.
5. **0:55 Blocked.** Tap **यह नहीं हो पा रहा**. Say: “Stuck gets a different
   safe route, never a repeat.”
6. **1:05 Escalation.** Back to story, add “रुको, बैंक में ₹500 कटे दिख रहे
   हैं।” Emergency screen interrupts. Say: “Money or coercion means 1930 and
   the bank first — before any form. We do not dial in the demo.”
7. **1:20 Close.** Guided complaint: answer 3-4 questions, show the
   proforma in portal order with Copy buttons, export stamped
   **NOT SUBMITTED**, cybercrime.gov.in handoff. Say: “Kavach prepares;
   the citizen files. Gemini understands, code decides.”

Optional Dograh beat (only if time): open the Kavach agent in Dograh Cloud
and run Test Chat with the wedding-card story, then the “bank mein 500
kate” correction — show the first-sentence 1930 escalation. Label it
exactly: “Dograh Test Chat verified 13 Dec; audible voice verified on
phone 14 Dec; multilanguage verified; no phone number attached.”

Voice variant (if mic cooperates): on the story screen tap **बात करके बताएँ**,
let the greeting play, speak the example, and let the recap read aloud.
**रोकें** stops voice instantly. If recognition fails twice, Kavach itself
offers typing — show that honestly rather than retaking silently.

## Judge Q&A — hardest questions

**“What does this do that a warning message cannot?”**
It listens, separates demanded from debited and received from installed, and
changes its advice when you correct a fact. Demo step 4, live, judge picks
the fact.

**“Is this a real calling agent / phone call?”**
Not a phone call, and we label it so. Two verified pieces: (1) a browser
voice conversation (recognition + speech synthesis) with a Gemini brain and
deterministic guardrails; (2) a Dograh Cloud agent “Kavach” whose Test Chat
was verified on 13 Dec 2026 — correct recap, correction question, and a
first-sentence 1930 + bank escalation when a debit was added. On 14 Dec,
audible two-way Test Audio was verified on Vikram's phone browser (desktop
Chrome never produced audible TTS), feminine grammar was fixed live, and
multilanguage was proven (English recap; Hinglish 1930 escalation). The agent is an
unpublished draft on Dograh's default LLM stack, and no phone number is
attached. A real phone line needs telephony credentials, India carrier KYC,
consent and retention controls; we did not simulate one.

**“What if Gemini hallucinates dangerous advice?”**
The model only proposes enum fields and a recap. Server allowlist validation
rejects bad enums, ignores extra fields, scrubs secrets, and deterministic
code generates every action from a fixed priority list. The user confirms on
screen before anything applies. Emergency guidance is fixed copy that needs
no model.

**“What if there is no internet / no key?”**
The same journey runs on the deterministic Hindi/Hinglish engine, the badge
reads “Offline मदद”, and the 1930 ticket is always visible. Demo reliability
does not depend on venue Wi-Fi.

**“Do you store people's stories?”**
Story text is sent to the server/Gemini only in live mode, is never logged by
the app, and worksheet data stays in page memory. Browser speech recognition
may use the browser vendor's cloud and is labelled as such. No account, no
database.

**“Why not auto-file the complaint?”**
Login, identity and evidence belong on the official portal. Auto-filing would
create false confidence and legal risk. Kavach prepares a checked proforma
(guided questions, portal-order fields, filing guide) and hands off;
exports are stamped NOT SUBMITTED. The optional n8n route runs only on
explicit consent and stores nothing by default.

**“How accurate is the detection?”**
105 automated tests cover the PRD cases, negations, paraphrases, corrections
validation attacks and the Dograh rehearsal webhook (auth/expiry/replay/
allowlist), and live Gemini was verified on fictional stories.
That is not a detection-accuracy claim. The honest next evidence is the
5-person comprehension test: can a simple person pick the correct first
action within 30 seconds?

**“What happens after the hackathon?”**
Comprehension test first, then a
consented phone line with a dedicated test number (India number needs
carrier KYC), retention review, and guidance re-verified against current
RBI/PIB/NCRP pages before any public launch.
