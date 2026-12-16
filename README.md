# कवच Kavach Voice

**Build with Gemini Mini Hackathon · CCD Udaipur · End-to-End Calling Agent track**
Deadline 17 Dec 2026 11:59 PM IST · Pitch 20 Dec · Solo: Vikram Kumar Shukla
Submission package: [`docs/SUBMISSION.md`](docs/SUBMISSION.md) · Deck: `deck.html`

> **Live app (verified 14 Dec 2026):** https://kavach-voice.onrender.com
> — badge **Gemini live** (`/health`: `gemini_configured: true`, mode
> `gemini_live`, model `gemini-2.5-flash`). Render free plan sleeps when
> idle: first open can take ~50s, so open the link a minute before demo.
>
> **Judge in 30 seconds:** open the app — English **“What happened?”** on a
> Kole-dark dashboard with the navy K logo. It is a **calling agent, not a
> chatbot**: tap **Start call** for the Gemini Live-style call screen
> (glowing orb, captions, bottom pill; Anika voice via Dograh headless
> widget, connection verification pending, honest browser-voice fallback),
> or type the first fictional example. ₹5,000 demanded is *not* prefilled
> as lost. Change file **installed → only received** and watch the plan
> change. The badge always shows the real mode: **Gemini live** or Offline.

English-default cyber first aid for India, with a language switcher (Hindi, Hinglish, Marathi, Bengali, Tamil, Telugu, Kannada, Malayalam, Gujarati, Punjabi). A worried person tells what happened in
their own words — Hindi, Hinglish or English — and Kavach reflects it back,
lets them correct it, gives **one safe step at a time**, and helps prepare a
guided complaint proforma for cybercrime.gov.in. It never submits anything, never calls anyone,
and is not a bank, police or government service.

**Home (Kole-dark dashboard):** left sidebar (New call, Call, Check a
file, Women safety, Filing guide, Check a link, Complaint form, Meteor
shower, mode badge, language switcher), heading “What happened? Tell it in
your own words.”, four list rows (A file came on WhatsApp · Money left my
account · Someone is troubling me · File the complaint), and a composer
pill (“Describe what happened…”) with mic, send and **Start call**. No red
banner; 1930 lives inside the money-loss flow and filing guide, spoken digit by digit in the caller’s language. Call opens the Gemini Live-style call screen with
Anika's voice via the Dograh headless widget (published agent; live
connection verification pending; labelled browser-voice fallback).
End-to-end: Dograh voice + Gemini brain grounded in `kb/` + deterministic
guardrails + n8n complaint workflow + guided proforma. Meteor shower
breaks the UI and rebuilds it in Kole/Geist/Raycast/Linear themes.

## Judge: try the local file checker in 30 seconds
1. Open the app → **Check a file**.
2. Choose `demo-files/out/shaadi-card.apk` (synthetic, safe, not installable).
   Verdict: **खतरे के मजबूत संकेत** — Android app with SMS + Accessibility
   permissions. The file never leaves the device; there is no upload and
   no VirusTotal. Encrypted files cannot be inspected inside by any
   scanner, so `band-file.zip` honestly returns **बंद फ़ाइल — अंदर चेक
   नहीं हो पाया**, never "safe". `saaf-card.pdf` returns no signs, with
   the not-a-guarantee wording. Regenerate fixtures any time:
   `node demo-files/make-demo-files.js`.
3. **Someone is troubling me**: safety first (112 / 181,
   evidence before block, never pay), then guided questions into a
   correctly-categorised proforma.
4. **Filing guide** (also from plan/proforma
   screens): preparation checklist, 11 numbered steps to register on
   cybercrime.gov.in (type it yourself, correct category, OTP only on
   the official website, acknowledgement number), then **uske baad
   kya hoga** — 8 after-steps: Track Your Complaint, acknowledgement
   is not an FIR, when to go to the police station and what to take,
   Zero FIR (BNSS 173), e-Zero FIR 3-day rule. The same guide travels
   inside the proforma print/download. Guidance checked 14 Dec 2026
   against cybercrime.gov.in and public sources; general information,
   not legal advice.
5. **Scam guides** (sidebar, live on Render, verified 15 Dec 2026 evening
   deploy): 8 guides — UPI collect, digital arrest, fake KYC, loan app,
   sextortion, fake job/task, courier/parcel, QR code — each with warning
   signs and what to do. English and Hindi full; other languages get the
   nav name plus English body as fallback.
6. **Golden Hour checklist** in the money-loss flow: first-60-minutes
   steps, time-since chips, 5 tickable steps with progress shown.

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

### FastAPI server (Gemini brain + allowlisted tools)
```bat
pip install -r requirements.txt
python server.py
```
- `GET /health` → `{ok, gemini_configured, mode}` (no secrets)
- `POST /api/converse` → story text to Gemini 2.5 Flash
  (`KAVACH_GEMINI_MODEL`) with `Incident_Agent_Prompt.txt` as system
  instruction; structured JSON validated against a strict allowlist, secrets
  scrubbed, rate/size limited, story never logged. No key / failure →
  labelled `offline_deterministic` and the frontend uses `core.js`.
- `POST /api/complaint-proforma` guided answers → NCRP-order proforma
  (local by default; forwards to `N8N_WEBHOOK_URL` only with explicit
  user consent `consent_n8n: true`, labelled source, local fallback).
- `POST /api/propose_case` accepts **exactly** `file_action`,
  `account_misuse`, `money_lost`; extra fields rejected;
  `review_required: true` always. `prepare_alert` only opens a review.

Key comes only from `GEMINI_API_KEY` env (Render dashboard; see
`render.yaml`, `sync: false`). On the local build VM, `GEMINI_CONNECTOR=1`
uses the Muse Secure Vault surrogate helper — the key never enters the app.

### Deployed (Render free plan, live 14 Dec 2026)
Live at https://kavach-voice.onrender.com, verified 14 Dec 2026:
homepage 200, badge **Gemini live**, `/health` returns
`gemini_configured: true`, mode `gemini_live`, model `gemini-2.5-flash`.
Free plan cold start after idle can take ~50s — open the link a minute
before demo. n8n is not reachable from Render (`n8n_configured: false`),
so the deployed proforma generates locally and says so honestly.

### Tests
```bat
node --test "tests/*.test.js"
```
187 tests: 138 Node tests + 49 Python tests (run and verified 16 Dec 2026, after ChatGPT-review P0 fixes)
(converse validation, Dograh webhook, complaint proforma, n8n structure;
`python3 -m unittest discover -s tests`). See `QA.md`.

## How it works

| File | Role |
|---|---|
| `index.html` | Semantic screens; 1930 leads the money-loss flow and filing guide (no home banner) |
| `styles.css` | Kole-dark panels, hairline borders, Inter type, Lucide icons; Meteor themes Kole/Geist/Raycast/Linear |
| `core.js` | Deterministic Hindi/Hinglish/English triage engine (UMD — same code in browser and Node tests) |
| `filecheck.js` | Local-only static file checker (UMD): magic bytes, APK permissions, encrypted=unknown; file never uploaded/executed, no VirusTotal |
| `demo-files/` | Synthetic safe demo files + generator for the file checker (no real malware) |
| `app.js` | UI flow, full Hindi/English, one action at a time, guided complaint + proforma, worksheet, family review |
| `complaint.py` | Pure proforma logic: validation (secrets rejected), narrative, NCRP-order fields, checklist, portal steps |
| `n8n/` | Importable n8n workflow (live on build VM, id `GTlqvyylS8QVp5P0`) + guide; consent-only, no storage by default |
| `server.py` | FastAPI: `/health`, `/api/converse`, allowlisted tools, static allowlist |
| `converse.py` | Pure Gemini-brain logic: payload, validation, secret scrubbing, offline labelling; answers grounded in `kb/` |
| `kb/` + `kb.py` | Curated verified knowledge base (1930/bank, filing steps, after-steps/Zero FIR, women safety 112/181, file/link guidance) + keyword retrieval; `/api/converse` cites `kb_sources`, offline fallback uses KB directly |
| Dograh embed | Headless widget in `index.html` (Anika voice, own Gemini Live-style call UI); runs the published agent, honest browser-voice fallback on failure. See `dograh/README.md` |
| `deck.html` | 8-slide pitch deck, printable, speaker notes |
| `docs/SUBMISSION.md` | Track, description, demo script, judge Q&A |
| `Incident_Agent_Prompt.txt` | Runtime voice-agent instructions only (for a future live voice route) |
| `tests/core.test.js` | Master-prompt §06 cases 1–9 logic + correction journeys |

Flow: **tell → check → one step → complaint**. Kavach first understands
the case and recaps it; only money actually debited or live
threat/coercion escalates to 1930 (digits spoken in the caller’s language) + bank as the next line. At most two clarifying questions, one
at a time. Every action has *why*, *how to check*, and buttons
**कर लिया / यह नहीं हो पा रहा / बात सुधारें** — a blocked step always gets a
*different* safe route, never a repeat.

Key honesty rules built in: requested amount ≠ lost amount (₹5,000 माँगे,
भेजे नहीं → no loss prefilled); received ≠ opened ≠ installed; helper ≠
victim; conflicting amounts stay disputed, never averaged; worksheet exports
are stamped **NOT SUBMITTED / जमा नहीं हुई**; family message is generic and
only sent by the user; user text is rendered with `textContent` only, so a
malicious instruction inside a story is inert.

## Voice + Gemini (what is live, what is not)

- **Browser voice conversation:** “बात करके बताएँ” speaks the greeting,
  listens (hi-IN/en-IN), reads the recap/question/first action aloud;
  **रोकें** cancels speech + mic (barge-in). Silence is never “no”; after two
  recognition failures Kavach offers typing/buttons. Labelled honestly:
  browser service, may use cloud, **not a phone call**.
- **Gemini brain:** live-verified on the build VM through the Secure Vault
  connector with fictional stories (correct recap + enums, ~3s), and live
  on Render since 14 Dec 2026 (https://kavach-voice.onrender.com, badge
  **Gemini live**, `/health` mode `gemini_live`). If Gemini/network fails,
  the badge reads Offline and nothing pretends otherwise.
- **Dograh Cloud agent:** voice **Anika** (Hindi female, feminine
  grammar), agent **published (v13, greet-only-once rule + stronger language mirror)**, headless widget embedded in our
  Gemini Live-style call UI with the real embed token. Test Chat and
  audible phone voice verified 13–14 Dec; **live website connection
  verification pending** (widget loads; automated test could not connect,
  honest browser-voice fallback shown). Gemini key inside Dograh still to
  be entered by Vikram; no phone number attached. Language lock tested
  15 Dec in Test Chat: full same-language replies in English, Punjabi,
  Marwadi, Hindi, Bengali, Tamil and Gujarati, helpline digits in the
  caller's language; other languages prompted, voice quality may vary.
  Evening 15 Dec: greeting only on the first turn (website + converse),
  stronger mirror of the caller's dialect, script and language mix, simple
  sentences; Dograh v13 English Test Chat, 3 turns: 1 greeting total
  (opening only), 0 greetings in generated replies.
  Ad video v5 (32.4s, Puck voice only, no BGM, no anime clip) built
  15 Dec, final approval pending. Bug hunt 15 Dec fixed negation/
  credential/debit parsing, voice double-fail, favicon route, mobile
  placeholder, i18n parity and sidebar overlap. UI itself switches across 11 languages
  (English/Hindi full, others shell + key strings). See `dograh/README.md`.
- **Guided complaint + n8n:** one-question flow → portal-order proforma
  (Copy per field, checklist, website guide: preparation + 11 registration steps + 8 after-steps, NOT SUBMITTED).
  n8n workflow live on the build VM (VM-local, not reachable from Render —
  deployed app generates the proforma locally and labels it; consent-only forwarding,
  execution-data saving off, optional Sheets/Gmail nodes disabled).
  See `n8n/README.md`.
- **Not wired:** real phone line / Gemini Live audio, local Vosk,
  ClamAV, Firestore/FCM pairing. No number bought, no call simulated.
- Local Vosk speech, ClamAV file scan, Firestore/FCM family pairing — the
  family flow here is review + user-initiated share/copy only.
- Browser speech recognition is the browser's own service and **may be
  cloud** — it is labelled as such in the UI. The text path always works.

## Privacy

In offline mode typed stories stay on the device. In **Gemini live**
mode the story text is sent to the Kavach server and Gemini to be understood;
the app never logs it and stores nothing. Worksheet data stays in page
memory either way. “सब मिटाकर फिर शुरू करें” wipes state
(downloaded files and clipboard copies are outside the page's reach — the UI
says so). The three-word code (e.g. डाला · फैला · बचा) encodes only the three
case categories — all 36 combinations, reversible, no name/amount/detail.

Official handoff: <https://cybercrime.gov.in> (login, ID and evidence upload
happen there, by the user). Attempt-only cases: see “Report Suspect”.
