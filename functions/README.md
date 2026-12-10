# StopSpeak — Firebase Cloud Functions

**DEPLOYED Dec 10, 2026 — LIVE.** All 6 functions deployed to us-central1 (Node.js 22) via Cloud Shell: `appendStopToSheets`, `uploadToDrive`, `startSilentCheckIn`, `silentCheckIn`, `runSilentCheckInSweep`, `sendStopAlert` ("Deploy complete!", `firebase functions:list` confirms all six v1). Google secrets are set (see item 2). Twilio secrets are NOT set — Twilio is parked, no account. Live test (item 5) still owed.

## Files

| File | What |
|---|---|
| `index.js` | Seven callables/scheduled functions: `appendStopToSheets`, `uploadToDrive` (real resumable Drive upload, 8 MB chunks, streams from Cloud Storage), `startSilentCheckIn` / `silentCheckIn` / `runSilentCheckInSweep` (duress + missed-deadline escalation via the shared `sendStopAlertInternal`), `sendStopAlert` (Twilio SMS to profile contacts only, message built server-side). |
| `package.json` | Deps: `firebase-admin`, `firebase-functions`, `googleapis`, `twilio`. Node 22. Private — this package is never published. |
| `apps-script-webhook.js` | The **interim** Sheets route (no server needed): paste into the driver's Sheet → Extensions → Apps Script → deploy as a web app. Full steps in `docs/oauth-setup.md` §6. |
| `.gitignore` | Blocks `.env`, service-account keys, and `node_modules/` from ever being committed. |

## Project

Firebase project **"My First Project"**, ID `just-genius-423911-r8` (Blaze pay-as-you-go). Firestore default, us-east1. Cloud Storage bucket `just-genius-423911-r8.firebasestorage.app`.

## Deploy checklist (needs Kyle)

1. `cd functions && npm install` — done Dec 10, 2026 in this sandbox (dependency tree resolves; `node_modules/` is git-ignored and stays local).
2. Set secrets — **interactive, never in the repo, never in a file:**
   ```
   firebase functions:secrets:set TWILIO_ACCOUNT_SID
   firebase functions:secrets:set TWILIO_AUTH_TOKEN
   firebase functions:secrets:set TWILIO_MESSAGING_SERVICE_SID
   firebase functions:secrets:set GOOGLE_OAUTH_REFRESH_TOKEN
   firebase functions:secrets:set GOOGLE_OAUTH_CLIENT_SECRET
   ```
   **Google secrets DONE Dec 10, 2026** — both set in Cloud Shell (versions/1 each) and the functions redeployed with them. Refresh token obtained via the OAuth Playground with the StopSpeak Web client (drive.file + spreadsheets, offline access); client secret created fresh the same day (the 7:56 AM secret was deleted unused after its value failed the exchange; the 8:17 AM secret is an untouched spare). Twilio secrets NOT set — Twilio is parked, no account, do not set up.
   Twilio values come from `docs/twilio-setup.md` Step 4. The Google refresh token comes from the OAuth consent flow in `docs/oauth-setup.md` (server phase only — obtained once with offline access). **GOOGLE_OAUTH_CLIENT_SECRET is a 5th secret added Dec 10, 2026 (v12u):** exchanging a refresh token for an access token server-side requires the OAuth client's secret. It comes from Google Cloud Console → APIs & Services → Credentials → the `StopSpeak Web` OAuth client (it was shown once at creation; if lost, the console lets Kyle reset/regenerate it). The Client ID is public and already in the code; the secret must never go in the repo, the page, or chat.
3. ~~Finish the TODOs in `index.js` first~~ — **DONE Dec 10, 2026 (v12u).** `sendStopAlert` loads contacts + message wording from Firestore (never trusts the caller); `uploadToDrive` is a real resumable upload; the escalation call in `runSilentCheckInSweep` + duress path is wired.
4. `firebase deploy --only functions` from the repo root. **DONE Dec 10, 2026 via Cloud Shell signed in as Kyle** (Firebase CLI v15.37.0 already installed and signed in there; `firebase login` fails in this sandbox on configstore permissions — Cloud Shell is the working route). All 6 functions updated, Node.js 22, us-central1. Redeploy from Cloud Shell again after any future secrets change.
5. Live test, in order — **STILL OWED Dec 10, 2026**: one Sheets row append (check for no duplicate on retry), one Drive upload (check the file opens), one test SMS to Kyle's own verified number (check the Firestore log says "sent" only after Twilio confirms — Twilio parked, so SMS waits for a Twilio account).

## Rules this scaffold follows (do not break them)

- **No secret in the repo, ever.** Twilio SID/token, Messaging Service SID, Google refresh token, service-account keys — Firebase secrets only. `.gitignore` blocks the usual accident vectors.
- **The web page never holds a Twilio credential or a Google refresh token.** The page holds at most a short-lived GIS access token in memory (Drive/Sheets browser-direct route).
- **Drive scope is `drive.file` only** — never full Drive scope.
- **Honest states only.** Every server action writes to `users/{uid}/serverLog/{id}` so the app shows "saved"/"sent" only on server confirmation. "Opened" is never "sent".
- **Stop IDs de-dupe everything.** Sheets append checks column A for the stop ID before writing; the sweep marks a check-in "escalating" before sending so a second run cannot double-send.
- **Silent check-in deadline lives server-side.** Nothing counts down on the phone. A duress check-in looks identical to a safe one on the phone; the difference exists only server-side.
