# Kavach Voice — Submission Package

**Event:** Build with Gemini Mini Hackathon, Google Cloud Community Days Udaipur
**Track:** End-to-End Calling Agent
**Builder:** Vikram Kumar Shukla (solo)
**Deadline:** 17 Dec 2026, 11:59 PM IST · Top-10 live pitch 20 Dec 2026

**One-liner:** Kavach is an end-to-end calling agent for cyber fraud:
English “What happened?” on a Kole-dark dashboard (navy K logo), tap
**Start call**, tell the story by voice, Kavach first understands and
reflects it back for correction, then gives one safe step at a time —
escalating to 1930 (digits in the caller’s language) + bank only when money was actually
debited or there is live threat — ending in a guided complaint proforma.

**Links:**
- Live app: **https://kavach-voice.onrender.com** — deployed and verified
  14 Dec 2026 (homepage 200, badge “Gemini live”, `/health`:
  `gemini_configured: true`, mode `gemini_live`, model `gemini-2.5-flash`).
  Render free plan sleeps when idle, so the first open can take ~50s —
  open the link a minute before demo.
- GitHub repo (public):
  https://github.com/Vikram-Shukl/kavach-voice
- Pitch deck: `/deck.html` on the live app (printable, speaker notes included)

## Description (paste-ready)

Most cyber-fraud help starts by asking the victim to pick a category, or
drops them into a chatbot. Kavach opens in English — “What happened? Tell
it in your own words.” — on a Kole-dark dashboard with a navy K logo, four
plain rows (A file came on WhatsApp · Money left my account · Someone is
troubling me · File the complaint) and a composer with **Start call**.
Call opens a Gemini Live-style screen (glowing orb, captions, bottom
pill) with Anika's voice through the Dograh headless widget inside our
own UI; live connection verification is pending and any fallback to
browser voice is labelled on screen. No red banner, no account, no OTP
ever requested. Kavach first understands the case and recaps it; only
money actually debited or live threat/coercion escalates, spoken digit by digit in the caller’s language plus bank. Gemini 2.5 Flash is the brain, grounded
in a curated verified knowledge base (`kb/`, retrieved chunks cited as
kb_sources), proposing a recap and structured case fields; deterministic
code validates every field against a server allowlist, scrubs secrets,
and decides the ordered actions. The user corrects any fact and the plan
recomputes; a blocked step gets a different safe route. Guided
one-question complaint preparation builds an NCRP-order proforma (Copy
per field, editable narrative, checklist, filing guide, NOT SUBMITTED)
and hands off to cybercrime.gov.in; an n8n workflow prepares the same
proforma only on explicit consent. UI switches across 11 languages
(English/Hindi full; others shell + key strings); voice replies in the user's own language/dialect across 16 prompted languages incl. Marwadi/Rajasthani, Bhojpuri and Haryanvi (quality may vary, not all verified); greeting matches the user's language with no OTP warning in the opening.
Meteor shower breaks the UI and rebuilds it in Kole/Geist/Raycast/Linear
themes. A scam guides screen covers 8 common scams (UPI collect, digital
arrest, fake KYC, loan app, sextortion, fake job/task, courier/parcel,
QR code) with warning signs and what to do (English+Hindi full; other
languages nav name + English body fallback), and the money-loss flow has a
Golden Hour checklist for the first 60 minutes (time-since chips, 5
tickable steps, progress); both live on Render, deploy verified 15 Dec
2026 20:48 IST. The typed chat is a real thread: bubbles with history, typing indicator, follow-up and correction composer, replies in the writer's language, timestamps and copy/read-aloud on Kavach replies (live on Render, commit fd9dc86). Greeting comes only on the first turn, and replies mirror
the caller's dialect, script and language mix in simple sentences. If Gemini or the network is unavailable, a deterministic engine
runs the same journey and the badge honestly reads Offline instead of
“Gemini live”. 187 automated tests pass (138 Node + 49 Python, run 15 Dec 2026 evening); all demo
data is fictional; no real call, complaint or bank action is ever made
by the app.

## What is live vs prepared (honest labels)

| Piece | State |
|---|---|
| Browser voice conversation (SpeechRecognition + TTS) | Built; labelled browser/cloud, not a phone call; needs Chrome + mic permission to exercise |
| Gemini understanding (`POST /api/converse`) | **Live on Render since 14 Dec 2026** at https://kavach-voice.onrender.com (badge “Gemini live”, `/health` mode `gemini_live`, model `gemini-2.5-flash`); also live-verified on the build VM via Secure Vault connector (fictional stories, correct enums/recaps). Free-plan cold start ~50s after idle — open a minute before demo. |
| Deterministic offline engine | Live, 21 tests |
| Converse validation/scrubbing | Live, 10 tests |
| Guided complaint proforma + worksheet, family review, deck, demo script | Built; proforma logic tested (JS+Python), NCRP checklist checked 14 Dec 2026 |
| n8n complaint workflow | **Live on build VM 14 Dec 2026**: `Kavach Complaint Proforma` id `GTlqvyylS8QVp5P0` ACTIVE, webhook tested with fictional data (200, source n8n; secret field 422), execution-data saving disabled, optional Sheets/Gmail nodes disabled. VM-local and **not reachable from Render** (`/health` on the deployed app: `n8n_configured: false`), so on the live app the proforma generates locally and is labelled as such. |
| Dograh agent (Cloud) | **Published v13 (15 Dec 2026 evening: greet-only-once rule at prompt start, examples cleaned, multilingual mirroring strengthened), headless widget embedded** in `index.html` with real embed token (config API 200 from allowed domain kavach-voice.onrender.com); Anika voice, own Gemini Live-style call UI. Test Chat verified 13 Dec, audible phone voice 14 Dec; 15 Dec fresh Test Chat replies were full language matches in English, Punjabi, Marwadi, Hindi, Bengali, Tamil and Gujarati; v13 English Test Chat 3 turns: 1 greeting total (opening only), 0 in generated replies. Vikram decided 15 Dec: helpline digits spoken in the caller language. **Live website connection verification pending**: widget loads, automated test stayed connecting and fell back to labelled browser voice. Gemini key inside Dograh still to be entered by Vikram. |
| Scam guides + Golden Hour | **Live on Render, deploy verified 15 Dec 2026 20:48 IST.** 8 scam guides (UPI collect, digital arrest, fake KYC, loan app, sextortion, fake job/task, courier/parcel, QR code) with warning signs + what to do; English+Hindi full, other languages nav name + English body fallback. Golden Hour checklist in money-loss flow: first 60 minutes, time-since chips, 5 tickable steps, progress. Learned from alternatives Cyberakshak/DigiKavach. |
| Dograh phone line | **Not attached**: no phone number or telephony, no spend; not a real inbound line. |
| Local file checker | **Built 14 Dec 2026**: home row Check a file; static analysis entirely on-device (magic bytes vs extension, double extension, RTL name trick, APK manifest/dex + dangerous permissions, PDF JS/OpenAction, Office macros, script tricks, appended data, entropy, SHA-256). File never uploaded or executed; **no VirusTotal** — encrypted/password files return “unknown, never safe” because no scanner can inspect inside them. Synthetic demo fixtures in `demo-files/out/`. Honest limit: structure/name signs only, not an antivirus. |
| Women safety / cyber bullying flow | **Built 14 Dec 2026**: home row Someone is troubling me; safety first (112 immediate danger, 181 women helpline, evidence before block, never pay under leak threat, no blame), guided questions, correct category mapping (bullying/stalking/sexting/fake profile → Other Cyber Crime > Online and Social Media Related Crime; Women/Children section is for sexual content CP/RGR where some categories are anonymous and untrackable), NCW route, BNS 78/79/351 as information only. |
| Police-station guidance | **Encoded 14 Dec 2026** (sources: cybercrime.gov.in + public guidance; general information, not legal advice): golden hour 1–2h, 1930 first, same acknowledgement ID on portal; exact portal sequence; acknowledgement is NOT an FIR, Track Your Complaint; when to visit cyber police station/local thana with ack printout + ID + evidence + bank statement; Zero FIR any station (BNSS 173), officer name + FIR copy; e-Zero FIR states, 3-day station visit. In the app Filing guide and inside the proforma output. |
| 5-person comprehension test | Not done yet — biggest remaining evidence gap |

## Demo video script (60–90 seconds)

Full script: `DEMO_SCRIPT.md`. Beats: call screen first → fictional
wedding-card story → correction changes advice → money-cut escalates to
1930 in the caller’s language → file-check verdict (strong signs; locked file
unknown, never safe) → proforma close stamped NOT SUBMITTED. Fictional
data only; never dial 1930, never submit. Do not claim Anika connected
unless diagnostics show connected.

**Ad video v5 built 15 Dec 2026 (32.4s, 1920x1080, ~/workspace/kavach-ad/kavach-ad-v5.mp4, delivered, final approval pending):** opens directly on Kavach, Google AI Studio Puck voice only, no anime clip, no BGM, karaoke captions and scene transitions.

## Judge Q&A — hardest questions

**“What does this do that a warning message cannot?”**
It listens, separates demanded from debited and received from installed, and
changes its advice when you correct a fact. Demo step 4, live, judge picks
the fact.

**“Is this a real calling agent / phone call?”**
Not a phone line, and we label it so. The website call screen runs
Anika's voice through the published Dograh agent's headless widget inside
our own Gemini Live-style UI, with a Gemini brain grounded in our
knowledge base on the web path; live connection verification is pending
and fallback to browser voice is labelled on screen. Test Chat and
audible phone-browser voice were verified 13–14 Dec. A real phone line
needs telephony, India carrier KYC, consent and retention controls; we
did not simulate one.

**“What if Gemini hallucinates dangerous advice?”**
The model only proposes enum fields and a recap. Server allowlist validation
rejects bad enums, ignores extra fields, scrubs secrets, and deterministic
code generates every action from a fixed priority list. The user confirms on
screen before anything applies. Emergency guidance is fixed copy that needs
no model.

**“What if there is no internet / no key?”**
The same journey runs on the deterministic Hindi/Hinglish engine, the badge
reads “Offline मदद”, and 1930 leads the money-loss flow. Demo reliability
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
187 automated tests cover the PRD cases, negations, paraphrases, corrections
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
