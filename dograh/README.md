# Kavach on Dograh — phone-line practice pack

**Honest status (updated 14 Dec 2026):** Dograh Cloud
account created for Vikram (email/password, verified), free Credit Balance
500 (1 credit = 1 cent), 0 used — no payment, card, number or telephony.
Agent **Kavach** created: https://app.dograh.com/workflow/16115?view=canvas
— v2 **Draft, not published**. Greeting: “Namaste, main Kavach ka AI
sahayak hoon. OTP, PIN ya password mat bataiye. Aaram se bataiye, kya
hua?” Full runtime prompt is the Start Node prompt. Dograh default LLM
stack (no Gemini option without a BYOK key; none entered), STT default,
Multilingual auto-detect with Hindi+English hints, Hindi voice **“Arushi -
Hinglish Speaker”** selected (34 Hindi female Indian voices seen).
**Test Chat PASS:** wedding-card story → correct recap + “Kya maine sahi
samjha? Kuch badalna hai?”; correction “bank mein 500 kate” → immediate
first-sentence escalation to 1930 + bank from a trusted phone, with why +
how to check. **Test Audio (14 Dec 2026, Vikram's Chrome): spoken input
VERIFIED, audible output NOT verified.** Transcript proves STT recognised
him (“Hello”, “Actually mere bank se paise cut gaye hain”), replies were
generated (~420–530ms reasoning), session ended with 6 messages — but he
heard no agent audio (output-side issue). **Prompt flaw found + fixed:**
on money-cut the agent asked an OTP question before 1930; a HARD RULE now
tops `../Incident_Agent_Prompt.txt` and `workflow.json` guardrails and was
prepended+appended in the Dograh Start Node prompt — money cut/debited/
lost in any language ⇒ first sentence exactly “Turant apne trusted phone
se 1930 par call kariye aur apne bank se contact kariye.”, no question or
sorry before. Re-verified in Test Chat (exact first sentence, then one
question). Draft saved, unpublished, no spend/telephony. No phone number
attached; not a real inbound line. Nobody should claim a heard live call
until audible TTS is confirmed.

Dograh (<https://github.com/dograh-hq/dograh>, BSD-2 open source) is the
route from Kavach's browser voice conversation to a real inbound phone
agent. This pack contains everything needed to set it up:

| File | What it is |
|---|---|
| `workflow.json` | Machine-readable node/edge flow, per-node prompts, `propose_case` / `prepare_alert` tool schemas, guardrails, rehearsal cases |
| `connect.py` | Stdlib-only webhook receiver for a rehearsal summary (bearer auth, 180s expiry, replay rejection, strict allowlist, review-only result) |
| `../Incident_Agent_Prompt.txt` | The runtime voice instructions — paste this as the agent's global instructions |
| `../tests/test_dograh_connect.py` | 10 tests for the receiver (auth, expiry, replay, extra fields, valid summary) |

## Why Dograh Cloud, not self-host (for this hackathon)

Self-hosting Dograh is Docker-based and needs roughly **8 GB RAM / 4 vCPU**
minimum. The build VM for Kavach has no Docker and tight memory, so a
self-hosted Dograh here would be unreliable demo infrastructure. Dograh
Cloud (<https://app.dograh.com>) runs the same workflow with browser
**Test Chat** and **Test Audio** — no phone number needed to prove the
conversation. Self-host stays a post-hackathon option on a proper VPS.

## Cost table (signup done free; spend decision only if credits run out)

| Item | Cost | Notes |
|---|---|---|
| Dograh Cloud credits | **500 free credits received, 0 used** (13 Dec 2026) | Further packs from $5 only if the free balance runs out — that is the spend decision |
| Dograh platform fee | **1¢/min** | Platform only — LLM/STT/TTS usage also draws credits |
| Gemini (BYOK) | your Google key | Same key family as the web app; billed by Google, usually tiny for rehearsals |
| Test Chat / Test Audio | credits only | No carrier, no number needed |
| Real phone number (later) | carrier rental + per-minute | Twilio/Plivo/Vobiz/Exotel BYOK; **extra** on top of the above |
| India number | carrier KYC | Business documents/address proof via the carrier; not instant |

The free 500 credits should cover many short rehearsals (platform fee
alone is 1¢/min), but exact minutes depend on voice/LLM usage draw — check
the balance after the first Test Audio run and record it in `../QA.md`.
**Do not
buy a number for the hackathon demo** unless the KYC and cost are
explicitly approved; Test Audio proves the calling-agent conversation.

## Setup status + remaining steps

Done 13 Dec 2026: signup (free, verified), agent `Kavach` created as a v2
Draft, greeting + full runtime prompt in the Start Node, Hindi voice
“Arushi - Hinglish Speaker”, Multilingual Hindi+English, Test Chat PASS
(recap + correction → 1930 escalation). Still remaining, Vikram's calls:

1. **Audible TTS retest** in his own Chrome (spoken input already verified
   14 Dec): check speaker/output device and browser tab audio, run Test
   Audio again and confirm the agent's voice is actually heard; note
   greeting, recap accuracy, 1930 clarity, barge-in and silence handling;
   log pass/fail + credit balance in `../QA.md`.
2. **Optional Gemini BYOK:** paste his own Gemini API key into Dograh's key
   field himself (never repo/chat) if he wants the Dograh agent on Gemini
   instead of Dograh's default LLM stack; record the exact model id.
3. **Publish decision:** agent stays Draft until he decides to publish;
   publishing still does not attach a phone number.

Original setup reference (for rebuilding or auditing):

Menu names in Dograh may shift between versions; the order matters more
than the exact label. Docs: <https://docs.dograh.com>.

1. **Sign up** at <https://app.dograh.com> and add the smallest credit
   pack ($5) only if you approve the spend. Note the starting balance.
2. **Create a new agent** named `Kavach`, inbound direction.
3. **Global instructions:** paste the full contents of
   `../Incident_Agent_Prompt.txt`. Do not paste build/PRD instructions
   into the voice agent.
4. **Build the node flow** from `workflow.json`, in this order:
   `greeting_disclosure → listen_story → emergency_check →
   (emergency_guidance → resume_choice) → recap_correction →
   clarify_if_needed → propose_case_tool → one_action ⇄
   blocked_alternative → worksheet_handoff → end_call`.
   Copy each node's prompt text from the JSON. Wire the branch conditions
   exactly as listed (correction and new facts always return to
   `emergency_check`; stuck always goes to `blocked_alternative`, never
   repeats the blocked step).
5. **Add the tools** from `workflow.json`:
   - `propose_case` — exactly `file_action`
     (received/opened/installed/unknown), `account_misuse`
     (yes/no/unknown), `money_lost` (yes/no/unknown). No extra fields.
   - `prepare_alert` — no parameters; it only opens a review. It must
     never send anything.
6. **LLM:** choose Google Gemini BYOK and paste your Gemini API key into
   Dograh's key field (never into this repo or chat). Prefer
   `gemini-2.5-flash`, the model the web app is verified with; if the
   picker shows a different Flash id, use it and write the exact id down.
7. **Language/voice:** set speech-to-text and text-to-speech to Hindi
   (hi-IN). Pick a calm, clear Hindi voice. The agent must accept
   Hindi/Hinglish/English and reply in the caller's language.
8. **Interruptions:** enable caller barge-in if Dograh offers it — Kavach
   must stop speaking when the caller speaks.
9. **Test Chat first** (text). Run every rehearsal case in
   `workflow.json` and check the expected behaviour, especially:
   demanded ₹5,000 ≠ lost; coercion paraphrase interrupts; correction
   changes the plan; stuck gets a different route. Fix prompts here —
   text is cheap.
10. **Then Test Audio** (browser mic/speakers). Speak the same cases in
    Hindi and Hinglish. Listen for: greeting disclosure, recap accuracy,
    1930 line clarity, barge-in behaviour, silence handling. Record what
    actually happened (pass/fail per case) in `../QA.md` — only then may
    anyone say "Dograh Test Audio verified", with the date.
11. **Check the credit balance** after testing and note the real cost of
    the rehearsal in `QA.md`.

## Optional: rehearsal summary webhook (`connect.py`)

After a practice run, Dograh can POST a minimal summary to Kavach for
on-screen review. The contract is deliberately tiny — three case fields,
a run id, a timestamp, a stage name, optional language. Transcripts,
audio, amounts and identities are rejected unread.

```bash
# generate a long random token, keep it out of git and chat
export KAVACH_DOGRAH_WEBHOOK_TOKEN="<long-random-secret>"
KAVACH_DOGRAH_ARM=1 python3 dograh/connect.py   # arms ONE listener, 180s
# POST http://127.0.0.1:8791/dograh/webhook
# Authorization: Bearer <token>
# {"workflow_run_id":"...","issued_at":<epoch>,"stage":"rehearsal_summary",
#  "file_action":"installed","account_misuse":"yes","money_lost":"no",
#  "language":"hi"}
```

Rules enforced by the receiver: bearer token (constant-time compare,
fail-closed when unset), one armed listener, 180-second expiry for both
the armed window and the summary, replay rejection by `workflow_run_id`,
strict field allowlist, and a review-only result
(`review_required=true, applied=false`). Nothing is stored except seen
run ids; raw audio/transcripts never enter.

Dograh Cloud cannot reach `127.0.0.1`. For a cloud rehearsal the receiver
must run behind a deployed HTTPS endpoint you control (for example as a
route on the Render app). **Do not open a public tunnel** to a laptop,
and do not expose the receiver without the token set.

## What a real phone number would additionally need

- A carrier account (Twilio / Plivo / Vobiz / Exotel) connected to Dograh
  as BYOK telephony, plus number rental and per-minute charges.
- For an **India number: business KYC** with the carrier (company/
  proprietor documents, address proof). This takes time and is the main
  reason a real +91 line is a post-hackathon step, not a demo-week one.
- Consent + retention review: what Dograh/carrier store (recordings,
  transcripts), for how long, and what the caller is told. Verify before
  any real caller uses it.
- A dedicated test number first; never rebind a production/personal line,
  never message real contacts, never dial 1930 as a test.

## How to talk about this to judges (honest labelling)

- Today: "Dograh agent created; Test Chat verified 13 Dec 2026 on fictional
  cases (recap, correction, 1930 escalation); spoken input verified 14 Dec
  (STT heard Hindi/Hinglish, replies generated) but audible agent voice not
  yet heard. Agent is an unpublished draft, no phone number attached. The
  other verified demo path is browser voice + live Gemini." Still not a
  phone call, and not yet a heard two-way conversation.
- After audible TTS is heard: "Dograh Test Audio verified in browser"
  (date/cases).
  Still not a phone number.
- Only after a carrier number actually rings and is answered by Kavach:
  "live phone line", with the number type and KYC state stated.

Never equate an API key, a workflow diagram, a badge or a passing unit
test with a verified real call.
