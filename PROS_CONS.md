# Pros and cons — PRD review, and how each con was fixed in the build

Reviewed: `Kavach_V4_PRD.pdf` (8 pp.) + `Kavach_V4_Master_Prompt.txt`,
13 Dec 2026. Direction from vikram: target a 99+ judge score, fix the cons,
keep it simple enough for a simple person, UI learned from real
websites (Kole Jain, Gemini Live), never AI-generic, never claim a score not earned.

## Pros (kept and built on)

1. **Story-first, category-last.** “What happened? Tell it in your own words.” removes the
   hardest step for a panicked person — naming the fraud type.
2. **Correction as the demo.** Judge changes “installed” → “only received”
   and watches advice disappear. This is the product's proof, not a feature list.
3. **Requested ≠ lost, received ≠ opened ≠ installed.** The three classic
   false-alarm traps are named and testable.
4. **Blocked-step rule.** “Never repeat an impossible instruction” is a real
   differentiator vs warning posters and chatbots.
5. **Honest boundaries.** No auto-submit, no fake success, family gets no
   private data, worksheet is preparation only.
6. **Offline three-word checksum** (36 combos) — shareable state with zero
   private data. Clever, judge-memorable.
7. **Success metric is behavioural** (name + begin safest action), not
   conversation length or model confidence.

## Cons found → fix shipped in this build

| # | Con in PRD / risk | Fix in build |
|---|---|---|
| 1 | Scope sprawl: Gemini Live + Dograh + Vosk + ClamAV + Firestore + FCM + QR pairing in one hackathon → half-working everything, simulation temptation | Shipped one complete no-key journey end-to-end first, then wired the two verifiable voice routes: browser voice + live Gemini, and a Dograh Cloud agent (**Test Chat verified 13 Dec; audible phone voice + multilanguage verified 14 Dec**; no phone number). Vosk/ClamAV/Firestore stayed out. Nothing simulated. |
| 2 | Voice-first can exclude: noisy room, mic denied, cloud privacy unclear, elderly user | Text path is first-class and always works no-key. Browser speech button appears only if supported and is visibly labelled “may go to cloud”. Read-aloud (device TTS) for recap + action. |
| 3 | Complexity creep: 7-stage conversation + worksheet with 15+ fields can overwhelm a simple person | Home = 1 question + 4 plain rows + composer + Start call. One step per screen, max 2 questions one at a time, one action at a time. Complaint prep is guided one-question-per-screen with skip/back, ending in a portal-order proforma; the long worksheet is optional. |
| 4 | Keyword triage will miss paraphrases; PRD phrase set is curated (13 phrases) | Engine covers Hindi/Hinglish/English paraphrases: coercion without “digital arrest”, negations (“ऐप नहीं डाला, सिर्फ़ खोला”), Hindi number words, locked-out vs linked-device. 168 tests total (126 Node + 42 Python). Still honestly labelled deterministic, not “AI detection accuracy”. |
| 5 | Amount handling: requested/debited/verified easily conflated; conflicting figures | Three separate fields; requested never prefills loss; reported debit never prefills verified; conflicts → disputed, never averaged/max-picked; worksheet reconciliation with mismatch warning. |
| 6 | Helper-vs-victim confusion in recap and worksheet | Role detection + editable chip; recap uses उन्होंने for helper cases; worksheet relation prefilled as helper, narrative never auto-written in first person. |
| 7 | Family pairing (QR, tokens, FCM) is heavy and privacy-risky for a prototype | Replaced with review screen + user-initiated share/copy of a generic “please call me” message. No transcript, amount or evidence can leak because none is in the message. Pairing deferred, stated openly. |
| 8 | Emergency guidance could wait behind model/network, or fire before understanding | Understand case first and recap; only money actually debited or live threat/coercion escalates to 1930 (digits in the caller’s language) + bank, deterministic and offline-capable. No red banner on home. |
| 9 | AI-generic UI risk (gradients, glass, bento dashboard, emoji icons) | Learned from real sites: Kole-dark dashboard, Lucide icons verbatim, human microcopy, navy K logo, Gemini Live-style call screen. Meteor shower rebuilds Kole/Geist/Raycast/Linear themes. |
| 10 | Worksheet could be mistaken for a filed complaint | Every export/print stamped NOT SUBMITTED / जमा नहीं हुई; review checkbox invalidated on any edit; official portal handoff + Report Suspect note; raw story kept out of the form. |
| 11 | Malicious instructions inside quoted messages/screenshots | All user strings via `textContent` only (XSS-safe); engine treats story as data; test case 9b proves an embedded instruction is inert. Server allowlist rejects extra tool fields. |
| 12 | “99+” pressure could inflate claims | Built to that bar, reported with an honest scorecard and exact deductions (see QA.md). No score claimed without genuine evaluation. |

## Cons that remain (not fixable in this build — stated, not hidden)

- Anika voice via published Dograh agent + headless widget in our call
  UI; **live website connection verification pending** (widget loads,
  automated test fell back to labelled browser voice). Gemini key inside
  Dograh still to be entered by Vikram; no real phone number. Dograh v13
  (15 Dec evening): greet-only-once rule, stronger dialect/script/mix
  mirror; English Test Chat 3 turns had 1 greeting total, opening only.
  Earlier language lock tested full same-language replies in English,
  Punjabi, Marwadi, Hindi, Bengali, Tamil, Gujarati; other languages
  prompted, voice quality may vary. Evening additions, live on Render
  (deploy verified 15 Dec 20:48 IST): 8 scam guides with warning signs
  and what to do (English+Hindi full, other languages nav name + English
  body fallback) and a Golden Hour first-60-minutes checklist in the
  money-loss flow (time-since chips, 5 tickable steps, progress). Ad video v5 (32.4s, Puck voice, no
  BGM, no anime clip) built, final approval pending. Bug hunt 15 Dec
  fixed negation/credential/debit parsing, voice double-fail, favicon,
  mobile placeholder, i18n parity, sidebar overlap;
  UI 11 languages (English/Hindi full, others shell + key strings).
  n8n proforma route is live but VM-local and not reachable from Render,
  so the live app generates the proforma locally and labels it.
- No real-user comprehension test yet (PRD target: 5 participants, 4/5 pick
  correct first action in 30s). Curated phrases ≠ fraud-detection accuracy.
- Keyword engine will miss novel paraphrases a model might catch; the
  correction chips are the safety net, and unknown stays unknown.
- Browser speech quality/privacy depends on the user's browser vendor.
- Worksheet fields follow the public NCRP checklist; the authenticated
  portal form can differ — UI tells the user to check current instructions.
