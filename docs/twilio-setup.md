# StopSpeak — Twilio setup (server SMS)

**Status: PREP ONLY — no account, number, or registration exists yet. Nothing here is bought or registered.**
**Date: Dec 10, 2026.**

## The one-sentence version

Server SMS via Twilio is the **only truly automatic alert route** — the only way a message goes out with no driver tap (F191). Everything in the web page needs a tap: the share sheet, `sms:` links, and email drafts all open a composer the driver (or a contact) must send. The share sheet is the **$0 default** and ships first; Twilio is opt-in, server-side only, and never in the shipped page.

## Costs (from the Dec 10 cost model — estimates, re-check Twilio's pricing page before budgeting)

| Item | Cost |
|---|---|
| US long-code phone number | ~**$1.15/month** |
| A2P 10DLC standard campaign | ~**$10/month** + one-time ~$61 ($46 brand registration + $15 campaign vetting) |
| A2P 10DLC sole-proprietor campaign | ~**$2/month** + one-time ~$4.50 brand — cheaper, may fit better for a one-person project; check eligibility at registration time |
| Outbound SMS (US) | ~**$0.013/text** ($0.0083 base + $0.0035–$0.005 carrier fee) |
| Typical total at current scale | ~**$11–$13/month** for the whole service; Twilio's fixed $11 is nearly all of it |

At scale, SMS dominates the bill (Heavy 100k users: Twilio $1,636 of $2,166/month). The levers are already the design: share sheet by default, Twilio only where the driver opts in.

---

## Step 0 — Before you start (Kyle)

- You need an email address, a phone number that can receive a verification code, and a payment method (card) for Twilio.
- A desktop browser is easiest.
- Time: account + number ~15 minutes. A2P 10DLC registration: form ~30 minutes, then **approval takes days** (brand vetting + campaign review). Do not expect to send live texts the same day.
- **Do not buy anything until the Cloud Function scaffold (see `functions/`) is ready to use it** — a number with no server behind it just bills $1.15/month.

---

## Step 1 — Create the Twilio account

**BLOCKED — NEEDS KYLE LOGIN / SIGN-UP**

1. Go to: **https://www.twilio.com/try-twilio**
2. Sign up with your name, email, and a password. Verify the email.
3. Verify your phone number with the code Twilio texts you.
4. Twilio gives new accounts a **trial with free credit** — trial accounts can only text verified numbers, and trial texts carry a "Sent from your Twilio trial account" prefix. That is fine for testing; it is not the production setup.
5. When asked what you are building, answer honestly (safety alerts for drivers). Nothing here needs a special account type.
6. Once inside the Console, note the dashboard URL: **https://console.twilio.com/**

**Do not upgrade to paid until Step 2.** The trial is enough to test the Cloud Function end to end with your own verified number.

---

## Step 2 — Buy a phone number

**BLOCKED — NEEDS KYLE LOGIN + PAYMENT METHOD (do not do this yet — see Step 0)**

1. Console → **Phone Numbers → Manage → Buy a number**, or:
   - **https://console.twilio.com/us1/develop/phone-numbers/manage/search**
2. Search: country **United States**, type **Local**, capabilities **SMS** (voice not needed).
3. Pick any number (area code does not matter for SMS; a Kokomo/Indiana 765 number is a nice touch but changes nothing functionally).
4. Confirm the purchase (~$1.15/month, billed to the card on file).
5. The number appears under **Phone Numbers → Manage → Active numbers**. Copy it — this is the "from" number every StopSpeak text comes from.

**Note:** this number is for A2P 10DLC messaging (Step 3), not a short code. A short code is $1,000+/month and is not needed.

---

## Step 3 — Register A2P 10DLC (brand + campaign)

**BLOCKED — NEEDS KYLE LOGIN. This is the slow step — approval takes days.**

US carriers require A2P 10DLC registration before a long code can send application-to-person texts. Unregistered traffic is filtered or blocked.

1. Console → **Messaging → Regulatory Compliance → A2P 10DLC**, or:
   - **https://console.twilio.com/us1/develop/sms/regulatory-compliance/a2p**
2. **Register a brand:**
   - Brand type: try **Sole Proprietor** first (cheaper: ~$2/month campaign, ~$4.50 brand fee, no EIN needed — just name, address, and phone). If Twilio says the use case does not qualify, fall back to **Standard** brand (~$46 one-time + vetting, needs business details/EIN).
   - Fill in the legal business name (or your name for sole proprietor), address, and contact. This information goes to the carriers — it must be real.
   - Submit and wait for brand approval.
3. **Register a campaign:**
   - Campaign use case: pick the closest fit (likely **"Emergency"** is *not* the right pick — Twilio's Emergency use case is for PSAP/emergency-services notifications; StopSpeak's alerts are person-to-person safety notifications, so the honest pick is usually **"Mixed"** or the standard notification use case Twilio suggests at registration time. If unsure, ask Twilio support rather than guessing — a wrong use case gets the campaign rejected).
   - Campaign description: plain language — "Automated safety alerts sent to a driver's chosen emergency contacts when a traffic stop runs long or the driver does not check in. Recipients opt in by being added as a contact by the driver; every message identifies StopSpeak and gives opt-out instructions."
   - Sample messages: paste the actual alert texts (the exact wording lives in the app's share-message templates — use those verbatim).
   - Opt-in/opt-out: recipients opt in by being added as an emergency contact in the app; every SMS includes "Reply STOP to opt out" handling (Twilio handles STOP/HELP automatically on the Messaging Service).
   - Submit (~$15 vetting for standard, included in the ~$61 one-time figure). Wait for campaign approval.
4. **Create a Messaging Service** and attach the number + campaign:
   - Console → **Messaging → Services → Create Messaging Service**, or:
     - **https://console.twilio.com/us1/develop/sms/services**
   - Name: `StopSpeak Alerts`.
   - Add the phone number from Step 2 as a sender.
   - Under **Compliance**, link the approved A2P campaign.
   - Copy the **Messaging Service SID** (starts `MG...`).
5. **Until the campaign is approved, texts may be filtered.** Test with your own verified number only, and do not promise contacts that alerts work until approval lands.

---

## Step 4 — Get the credentials

**BLOCKED — NEEDS KYLE LOGIN**

1. Console home (https://console.twilio.com/) shows **Account SID** (starts `AC...`) and **Auth Token** (click to reveal).
2. Copy all three values:
   - **Account SID** — `AC...`
   - **Auth Token** — treat like a password.
   - **Messaging Service SID** — `MG...` (from Step 3.4).
3. **Where they go: server only, never in the shipped page.**
   - They go into **Firebase secrets** for the Cloud Function (see `functions/README.md`):
     ```
     firebase functions:secrets:set TWILIO_ACCOUNT_SID
     firebase functions:secrets:set TWILIO_AUTH_TOKEN
     firebase functions:secrets:set TWILIO_MESSAGING_SERVICE_SID
     ```
     (That command needs Kyle — it runs against project `just-genius-423911-r8` and prompts for each value interactively. Nothing is typed into a repo file.)
   - They must **never** appear in `index.html`, `local-prototype/index.html`, any `docs/` file, any Netlify setting visible to the client, or any chat message. A leaked Auth Token lets anyone send texts on Kyle's bill — if one ever leaks, rotate it immediately in the Twilio Console (Account → API keys & tokens → regenerate).
   - The phone number itself is not secret (contacts see it as the sender), but it also lives server-side only — the page never needs it.

---

## Step 5 — What the server does with it (summary)

Full code: `functions/index.js` (scaffold, not deployed). In short:

- The app calls the Cloud Function (never Twilio directly) when a stop hits a server-side trigger: silent check-in deadline missed, possible-danger heads-up, long stop with no response.
- The function looks up the driver's contacts + message template in Firestore, then sends via the Twilio API using the Messaging Service SID.
- Every send is logged in Firestore (`users/{uid}/smsLog/{id}`) with status — sent / delivered / failed — so the log can honestly say "sent" only when Twilio confirms it.
- STOP/HELP replies are handled by Twilio automatically; the function also records opt-outs so the driver is not texted again.

**What the web page can never do:** send an SMS by itself. `sms:` links and the share sheet always open a composer that needs a human tap. Any claim of "automatic texting" from the page alone would be false — that is why this is a server feature.

---

## Checklist (for Kyle)

- [ ] Step 1 — Twilio account created (trial is fine to start)
- [ ] Step 2 — number bought (~$1.15/month) — **only when the function is ready**
- [ ] Step 3 — brand registered (sole proprietor first), campaign registered + approved, Messaging Service `StopSpeak Alerts` created, number + campaign attached
- [ ] Step 4 — Account SID / Auth Token / Messaging Service SID copied into Firebase secrets (never into the repo)
- [ ] Step 5 — Cloud Function deployed (`firebase deploy --only functions`), one test text to your own verified number, log shows "sent"

## Sources

- Twilio Console: https://console.twilio.com/
- Twilio sign-up: https://www.twilio.com/try-twilio
- A2P 10DLC: https://console.twilio.com/us1/develop/sms/regulatory-compliance/a2p
- Messaging Services: https://console.twilio.com/us1/develop/sms/services
- Cost figures: `docs/cost-model/stopspeak-cost-model-2026-12-10.md` (verified Dec 10, 2026 from Twilio's US pricing page; re-check before budgeting)
- Feature: F191 in `docs/feature-list/stopspeak-complete-feature-list-2026-12-10.md`
