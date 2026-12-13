# Kavach on Dograh — phone-line practice pack

**Honest status today:** Dograh phone line: workflow prepared, cloud test
pending vikram signup/credits; browser voice + live Gemini is the verified
demo path. Nothing in this folder is a live call, and nobody should claim
one until Test Audio has actually run and been heard.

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

## Cost table (decision needed before signup)

| Item | Cost | Notes |
|---|---|---|
| Dograh Cloud credits | from **$5** | Starting pack; this is the spend decision |
| Dograh platform fee | **1¢/min** | Platform only — LLM/STT/TTS usage also draws credits |
| Gemini (BYOK) | your Google key | Same key family as the web app; billed by Google, usually tiny for rehearsals |
| Test Chat / Test Audio | credits only | No carrier, no number needed |
| Real phone number (later) | carrier rental + per-minute | Twilio/Plivo/Vobiz/Exotel BYOK; **extra** on top of the above |
| India number | carrier KYC | Business documents/address proof via the carrier; not instant |

A $5 credit pack is enough for many short rehearsals (platform fee alone
is 1¢/min), but exact minutes depend on voice/LLM usage draw — check the
balance after the first Test Audio run and record it in `QA.md`. **Do not
buy a number for the hackathon demo** unless the KYC and cost are
explicitly approved; Test Audio proves the calling-agent conversation.

## Step-by-step setup (vikram, ~15 minutes)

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

- Today: "Dograh phone line: workflow prepared, cloud test pending
  signup/credits. The verified demo path is browser voice + live Gemini."
- After Test Chat: "Dograh Test Chat verified on fictional cases" (date,
  cases, results in QA.md). Still not a phone call.
- After Test Audio: "Dograh Test Audio verified in browser" (date/cases).
  Still not a phone number.
- Only after a carrier number actually rings and is answered by Kavach:
  "live phone line", with the number type and KYC state stated.

Never equate an API key, a workflow diagram, a badge or a passing unit
test with a verified real call.
