# Kavach Complaint Proforma — n8n workflow

**Live on this VM (verified 14 Dec 2026):** workflow `Kavach Complaint Proforma`,
id `GTlqvyylS8QVp5P0`, ACTIVE. Webhook: `POST http://127.0.0.1:5678/webhook/kavach-complaint`
(VM-only URL; not reachable from vikram's phone or judges — see honesty note).

Flow: Webhook → Code (validate + build proforma, same `core.js` logic embedded)
→ Respond JSON `{ok, source:"n8n", stored:false, proforma, proforma_text}`.
Secret fields (OTP/PIN/password/ID/account number keys) are rejected with 422.
Output is preparation only, stamped **NOT SUBMITTED**; the user files on
cybercrime.gov.in themselves. Kavach never submits, never asks OTP/CAPTCHA/ID.

## Privacy

- No storage node is enabled. Optional Google Sheets / Gmail nodes are present
  but **disabled** and unconnected; enabling them needs explicit user consent
  and the owner's own credentials.
- Workflow settings: `saveDataSuccessExecution: none`,
  `saveDataErrorExecution: none`, `saveManualExecutions: false`, so n8n
  execution history does not retain complaint payloads.
- Kavach server forwards answers here only when `N8N_WEBHOOK_URL` is set in
  the server environment **and** the user taps the labelled consent button
  ("n8n se proforma banao") in the UI. Otherwise the proforma is built locally
  on the device and labelled as such.

## Verified (fictional data only, 14 Dec 2026)

- n8n service was down after VM replacement (unit missing); restored via
  `bash ~/workspace/n8n/install-systemd-service.sh` + `systemctl start n8n.service`,
  HTTP 200 on 127.0.0.1:5678.
- Imported via REST (owner login), activated. Fictional webhook test → 200,
  `source:"n8n"`, 20 proforma fields, narrative 402 chars, total ₹500.
- Secret-field test (`{"otp": ...}`) → 422 `secret field rejected: otp`.
- After privacy settings patch + re-activation, webhook retested → 200.

## Import elsewhere

1. n8n → Workflows → Import from file → `kavach-complaint.json`.
2. Activate. Webhook path: `kavach-complaint`.
3. In Kavach server environment set
   `N8N_WEBHOOK_URL=http://127.0.0.1:5678/webhook/kavach-complaint`
   (or your n8n host's webhook URL). Restart the Kavach server.
4. In the app: guided questions → proforma → "n8n se proforma banao" →
   consent → proforma re-renders from n8n, status line says so.

## Honesty note for judges

n8n here is VM-local. On the deployed (Render) Kavach, `N8N_WEBHOOK_URL` is
unset unless a reachable n8n is configured, so the button honestly reports
local generation. The proforma logic is identical either way (same code).

## KB-grounded complaint + follow-up workflow (documented, not live yet)

`kavach-kb-followup.json` — Webhook `POST /webhook/kavach-kb-complaint`
→ validate (secret fields rejected) → keyword-retrieve verified KB
chunks from `../kb/*.md` (embedded in the Code node) → respond
`{ok, source:"n8n-kb", stored:false, stamp:"NOT SUBMITTED", kb_sources,
kb_guidance, followup_reminder, followup_after_days:3}`. The reminder
covers acknowledgement ≠ FIR, Track Your Complaint, the e-Zero 3-day
rule and Zero FIR (BNSS 173). Google Sheets and Gmail nodes are present
but **disabled and unconnected**; enabling them needs explicit user
consent and the owner's own credentials. Execution-data saving is off.

**Honest status (14 Dec 2026):** this workflow file is documented and
import-ready; it is **not** imported/activated on the VM n8n yet. The
live workflow today is `Kavach Complaint Proforma` above. Import:
n8n → Workflows → Import from file → `kavach-kb-followup.json` →
activate. The same KB grounds the Gemini brain in `/api/converse`
(`kb.py` retrieval, `kb_sources` cited in the response) and the offline
fallback, so answers come from verified content either way.
