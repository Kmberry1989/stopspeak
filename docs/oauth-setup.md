# StopSpeak — Google OAuth setup (Drive + Sheets)

**Status: Steps 1–4 DONE Dec 10, 2026 by Kyle in the console; Step 5 (wiring into the app) DONE the same day. Step 6 (Apps Script webhook) still open.**
**Project: "My First Project", project ID `just-genius-423911-r8`** (same project already used for Firebase Auth / Firestore / Cloud Storage).
**Date: Dec 10, 2026.**

## What this unlocks

| Feature | Route | Scope |
|---|---|---|
| Drive export — upload recording + log + report card to a StopSpeak folder in the driver's Drive (F162) | Browser-direct via Google Identity Services (GIS) first; Cloud Function later for reliability | `https://www.googleapis.com/auth/drive.file` — **non-sensitive**, can only touch files the app created. **Never** the full `https://www.googleapis.com/auth/drive` scope (restricted scope, needs Google verification + annual security assessment, and over-permissioned for this job). |
| Sheets row per stop — one row per stop, unique stop ID to de-dupe retries (F163) | Apps Script webhook **first** (interim, $0, no Cloud project work — see §5); Sheets API v4 via Cloud Function **later** (server phase) | `https://www.googleapis.com/auth/spreadsheets` — **sensitive** scope. In Testing mode it works for up to 100 test users with no verification; use by strangers needs standard OAuth verification. |

Decision already made (Dec 9–10): **CSV/PDF download + share sheet ship first ($0, no OAuth).** Drive/Sheets are opt-in, off by default, and the driver's own records — private by default, sharing is always the driver's action in Drive/Sheets, never StopSpeak's. StopSpeak must never change a file's sharing on its own.

**The Client ID below is public by design** (it appears in the page source, like the Firebase `apiKey`). No client secret or access token is in this file — the secret was never used for the web app and must never be pasted here, in the repo, or in chat.

---

## Step 0 — Before you start (Kyle)

- You need to be signed in to the Google account that owns project `just-genius-423911-r8` (the same account the Firebase project lives under).
- A desktop browser is easiest; the console is painful on a phone.
- Time: about 15–20 minutes, plus the consent-screen wait (see Step 3).

---

## Step 1 — Open the project in Google Cloud Console

**BLOCKED — NEEDS KYLE LOGIN**

1. Go to: **https://console.cloud.google.com/**
2. Sign in with the Google account that owns the Firebase project.
3. Top bar, project picker (left of the search box): pick **My First Project** — project ID `just-genius-423911-r8`. If it is not listed, you are signed in to the wrong Google account.
4. Confirm the project ID in the URL bar: `https://console.cloud.google.com/home/dashboard?project=just-genius-423911-r8`

Direct link (still needs your login): **https://console.cloud.google.com/apis/dashboard?project=just-genius-423911-r8**

---

## Step 2 — Enable the APIs

**BLOCKED — NEEDS KYLE LOGIN**

1. Left menu → **APIs & Services → Library**, or go straight to:
   - **https://console.cloud.google.com/apis/library?project=just-genius-423911-r8**
2. Search **"Google Drive API"** → open it → click **Enable**.
3. Search **"Google Sheets API"** → open it → click **Enable**.
4. (Optional, only if the server phase is wanted later: search **"Firebase Cloud Functions"** — already enabled via the Firebase project; nothing to do here.)

No billing change: Drive and Sheets API use is free; usage is governed by quotas, not a price list (Sheets: ~300 reads/writes per minute per project, 60 per user per minute, no daily cap).

---

## Step 3 — OAuth consent screen

**BLOCKED — NEEDS KYLE LOGIN**

1. Left menu → **APIs & Services → OAuth consent screen**, or:
   - **https://console.cloud.google.com/apis/credentials/consent?project=just-genius-423911-r8**
2. **User Type: External** (Internal is only for Google Workspace organisations — do not pick it).
3. Fill in:
   - **App name:** `StopSpeak`
   - **User support email:** your email (the account you are signed in with).
   - **App logo:** leave blank for now (a logo can be added later; adding one triggers extra review).
   - **Application home page:** `https://stopspeak.netlify.app/`
   - **Authorized domains:** add `netlify.app` (click **Add domain**). This is required before the consent screen will accept the app's origin.
   - **Developer contact information:** your email.
4. Click **Save and Continue**.
5. **Scopes** screen: click **Add or remove scopes**, add exactly these two, and nothing else:
   - `https://www.googleapis.com/auth/drive.file` — "See, edit, create, and delete only the specific Google Drive files you use with this app" (non-sensitive).
   - `https://www.googleapis.com/auth/spreadsheets` — "See, edit, create, and delete all your Google Sheets spreadsheets" (sensitive).
   - Do **NOT** add `https://www.googleapis.com/auth/drive` (full Drive access). Do **NOT** add `.../auth/spreadsheets.readonly` alongside the write scope — one scope is enough.
   - Click **Update**, then **Save and Continue**.
6. **Test users** screen (because the app stays in **Testing** publishing status for now — see below): click **Add users**, add your own email address and any tester's email (up to 100). Only listed test users can sign in while the app is in Testing. Click **Save and Continue**.
7. **Summary** → **Back to Dashboard**.

**Publishing status — leave it at "Testing" for alpha.** In Testing, the consent screen shows an "unverified app" warning and only test users can sign in. That is correct for now. Moving to "In production" (and OAuth verification) is a later step, only when strangers need to sign in — it needs a privacy policy URL, a YouTube demo video, and Google's review (days to weeks). Do not start verification during alpha.

---

## Step 4 — Create the OAuth 2.0 Client ID (Web application)

**BLOCKED — NEEDS KYLE LOGIN**

1. Left menu → **APIs & Services → Credentials**, or:
   - **https://console.cloud.google.com/apis/credentials?project=just-genius-423911-r8**
2. Top bar → **+ Create Credentials → OAuth client ID**.
3. **Application type: Web application**.
4. **Name:** `StopSpeak Web` (any name; this is only shown in the console).
5. **Authorized JavaScript origins** — click **Add URI** for each of these three, exactly:
   - `https://stopspeak.netlify.app`
   - `https://stopspeak.netlify.app/local-prototype/` — note: this is the local-prototype path as served; origins normally have no path, and Google may reject an origin with a path. If it does, keep only the bare `https://stopspeak.netlify.app` origin — the prototype is served from the same origin, so it is covered.
   - `http://localhost` — for local testing only. (If Google requires a port, use the port the local server actually runs on, e.g. `http://localhost:8000`. Add the exact port only when local testing starts.)
6. **Authorized redirect URIs** — **none needed** for the GIS token-client flow StopSpeak uses. GIS `initTokenClient` returns the access token directly to the page (implicit-style flow, no redirect). Leave this section empty. A redirect URI is only needed if the server phase later switches to the authorization-code flow — the Cloud Function would then get its own redirect URI, added here at that time.
7. Click **Create**.
8. A dialog shows **Your Client ID** (ends in `.apps.googleusercontent.com`) and **Your client secret**. Copy the Client ID somewhere safe.
   - **The client secret is NOT needed for the web app and must never be put in the page.** The GIS token flow uses only the Client ID. Do not paste the secret into any repo file, Netlify setting, or chat message. If it is ever needed server-side, it goes into Firebase secrets (`firebase functions:secrets:set`), never into the repo.
9. Click **OK**. The client now appears in the Credentials list as `StopSpeak Web`.

**Record the result:** Client ID created Dec 10, 2026, by Kyle — `983849907639-dch27371enagrib45nsvd2cdap5mlsdv.apps.googleusercontent.com` (public ID; client secret NOT used and NOT recorded here). Origins: `https://stopspeak.netlify.app`, `http://localhost`. No redirect URIs. Consent: External, Testing, test user kylematthewberry@gmail.com.

---

## Step 5 — Where the Client ID goes in the app

**DONE Dec 10, 2026 — wired into `index.html` and `local-prototype/index.html` as `GOOGLE_OAUTH_CLIENT_ID` (v12q).**

- **File:** `index.html` (live app) and `local-prototype/index.html` (same Client ID placed there Dec 10, 2026). The local prototype remains local-storage-only for recordings by design — Drive upload is not offered there; the ID there is inert unless the private checklist is used.
- **Field:** a new constant next to the existing `firebaseConfig` (around line 394 in `index.html`):
  ```js
  // Google Identity Services OAuth client for Drive (drive.file) + Sheets.
  // Created in Google Cloud Console Dec 10, 2026 — see docs/oauth-setup.md.
  var GOOGLE_OAUTH_CLIENT_ID = '983849907639-dch27371enagrib45nsvd2cdap5mlsdv.apps.googleusercontent.com';
  ```
- **How it is used:** the page loads the GIS library (`https://accounts.google.com/gsi/client`) and calls `google.accounts.oauth2.initTokenClient({ client_id: GOOGLE_OAUTH_CLIENT_ID, scope: 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/spreadsheets', callback: ... })`. The access token lives in memory only, expires in ~1 hour, and is never written to localStorage, IndexedDB, or the repo.
- **Client ID is not a secret** — it is public by design (it appears in the page source, like the Firebase `apiKey` already embedded in `index.html`). The access token and any refresh token are the secrets, and they never go in the page.
- **What the app must show:** after the driver taps "Connect Google Drive / Sheets" in Setup, the Google consent screen appears; after consent, Setup shows "Connected as <email>" with a Disconnect button. If the driver is not a test user while the app is in Testing, Google shows an access error — that is expected, not a bug; add them in Step 3.6 first.

---

## Step 6 — Apps Script webhook (interim Sheets route, no OAuth client needed)

This is the **cheaper interim route** for the Sheets row (F163) — it needs no Cloud project work and no OAuth client, and it can ship before the server phase. It is a separate setup from Steps 1–5.

**BLOCKED — NEEDS KYLE LOGIN (to Google Sheets, as the driver)**

1. In Google Drive, create a Sheet (or open the existing stop-log Sheet). Note its URL.
2. **Extensions → Apps Script.** Delete the stub `myFunction`, paste the webhook script (kept in the repo at `functions/apps-script-webhook.js` — see `functions/README.md`; ~15 lines, `doGet`/`doPost` → `sheet.appendRow([...])` with the unique stop ID as the first column).
3. **Deploy → New deployment → Web app.**
   - **Execute as:** Me (the driver).
   - **Who has access:** Anyone (the URL itself is the only protection — see warning below).
   - Click **Deploy**, authorize the script when asked.
4. Copy the web-app URL (`https://script.google.com/macros/s/.../exec`). This URL goes in the app's Setup as the driver's private webhook — **never hard-coded in the shared page**; the driver pastes it once in Setup, stored locally on their phone.
5. In the app, the Sheets row POSTs (or GETs with query params — Apps Script web apps have known CORS quirks with JSON POSTs from a browser, so GET-with-query-params is the commonly used workaround; verify in testing) to that URL.

**Warning:** anyone with the webhook URL can append rows to the Sheet. Treat it as the driver's private endpoint. If it ever leaks, redeploy the script (new URL) and delete the old deployment. This route needs network at the moment of the call — offline rows queue in IndexedDB and retry later, with an honest "not yet saved to Sheets" state.

---

## Checklist (for Kyle)

- [x] Step 1 — opened console, confirmed project `just-genius-423911-r8` (Dec 10, 2026)
- [x] Step 2 — Drive API enabled, Sheets API enabled (Dec 10, 2026)
- [x] Step 3 — consent screen: External, app name StopSpeak, home page set, `netlify.app` domain added, scopes `drive.file` + `spreadsheets` only, test users added, left in **Testing** (Dec 10, 2026)
- [x] Step 4 — OAuth client `StopSpeak Web` created; origins added; no redirect URIs; Client ID copied (secret NOT used) (Dec 10, 2026)
- [x] Step 5 — Client ID wired into `index.html` + `local-prototype/index.html` as `GOOGLE_OAUTH_CLIENT_ID` (v12q, Dec 10, 2026)
- [ ] Step 6 (interim) — Apps Script webhook deployed, URL pasted in Setup on the driver's phone only

## Dec 10, 2026 — Google sign-in redirect failure, fixed in code (v12s)

Live iPhone test (Dec 10, 04:31–04:32 EST, twice): the Google chooser appeared, the account was picked, Google returned a code to the Firebase handler, the handler redirected back to `stopspeak.netlify.app` — and the app stayed signed out with the app's own "Google sign-in didn't complete" message. No Firebase error anywhere.

**Root cause:** not the API key (that 403 was already fixed and the handler returns 200). The redirect round trip reads the result back through a hidden cross-origin iframe from the auth domain (`just-genius-423911-r8.firebaseapp.com/__/auth/iframe`), and browsers that partition third-party storage — Safari 16.1+, Chrome 115+, Firefox 109+ — give that iframe a separate storage bucket when the app is served from another domain (`stopspeak.netlify.app`). The iframe cannot see what the handler stored, so `getRedirectResult()` resolves `null` and `onAuthStateChanged` fires `null`. The app's own `stopspeak-auth-redirect` sessionStorage flag survived (which is why the "didn't complete" message showed), but Firebase's own pending-redirect read is what failed. The v12g diagnosis (popup strands iOS users) was wrong — the popup failure then was the API-key 403, not popup mechanics.

**Fix in code (v12s, no Console change):** `signInWithPopup` first for Google and Facebook everywhere; the pop-up posts the result back with `postMessage` and does not depend on the partitioned iframe read. Full-page redirect is kept only as a fallback when a pop-up cannot open at all (`auth/popup-blocked`, `auth/operation-not-supported-in-this-environment`), and a redirect that comes back empty now says why and points at the pop-up retry / open-in-Safari. **Still needs a live phone re-test** — tap Sign in with Google on iPhone and confirm it lands signed in.

**Durable fix for redirect (NOT done — needs Kyle's approval + a Console step):** serve `/__/auth` from the app's own domain so the iframe is same-origin. Two ways: (a) Netlify proxy — add to `netlify.toml` a `[[redirects]]` from `/__/auth/*` to `https://just-genius-423911-r8.firebaseapp.com/__/auth/:splat` with `status = 200, force = true` (a transparent proxy, NOT a 302), then set `authDomain` in the app config to `stopspeak.netlify.app`; (b) move hosting to Firebase Hosting. Either way, the Console step is: Google Cloud Console → Auth Platform → Clients → the Web client → add `https://stopspeak.netlify.app/__/auth/handler` to Authorized redirect URIs, and confirm `stopspeak.netlify.app` is in Firebase Authentication → Authorized domains (it already is). Do NOT change `authDomain` in code before that redirect URI is added — Google will answer `redirect_uri_mismatch` and sign-in will break entirely. Only do this if the pop-up-first fix proves insufficient (e.g. pop-ups also fail inside the in-app browser Kyle uses).

### Step 1 of the durable fix is LIVE (Dec 10, 2026, v12t) — the proxy only

The Netlify proxy in `netlify.toml` is deployed: `/__/auth/*` proxies (status 200) to `https://just-genius-423911-r8.firebaseapp.com/__/auth/:splat`. Verify any time with:

```
curl -s -o /dev/null -w "%{http_code}\n" https://stopspeak.netlify.app/__/auth/handler
```

Expect 200 (the Firebase handler page). The proxy alone changes nothing about sign-in today — the app still uses `authDomain: "just-genius-423911-r8.firebaseapp.com"`, and pop-up-first (v12s) is still the live sign-in path.

### Step 2 of the durable fix is LIVE (Dec 10, 2026) — the authDomain patch

Prerequisite verified by a browser task Dec 10, 2026: `https://stopspeak.netlify.app/__/auth/handler` is now an Authorized redirect URI on the "StopSpeak Web" OAuth client (`983849907639-dch27371enagrib45nsvd2cdap5mlsdv.apps.googleusercontent.com`); Authorized JavaScript origins unchanged (`https://stopspeak.netlify.app`, `http://localhost`). Google notes settings may take 5 minutes to a few hours to take effect.

Applied the one-line patch in `index.html` and `local-prototype/index.html`: `authDomain: "stopspeak.netlify.app"` (was `just-genius-423911-r8.firebaseapp.com`). The redirect round trip's hidden iframe is now same-origin via the v12t proxy, so partitioned third-party storage no longer blocks it. Pop-up-first (v12s) remains the sign-in path; the redirect is the fallback. **Still needs a live phone re-test** — tap Sign in with Google on iPhone and confirm it lands signed in; if Google answers `redirect_uri_mismatch`, revert the one line immediately.

### Ready patch — APPLIED Dec 10, 2026 (was "apply ONLY after the Console step")

**Prerequisite — DONE Dec 10, 2026 (browser task, verified):** `https://stopspeak.netlify.app/__/auth/handler` was added to the Authorized redirect URIs of the `StopSpeak Web` OAuth client, and `stopspeak.netlify.app` is listed under Firebase Console → Authentication → Settings → Authorized domains. The one-line patch below was then applied in both files — see "Step 2 of the durable fix is LIVE" above. Kept here as the record of what was done.

**Then, and only then,** apply this exact one-line change in `index.html` (in `firebaseConfig`, currently line ~438):

```diff
-      authDomain: "just-genius-423911-r8.firebaseapp.com",
+      authDomain: "stopspeak.netlify.app",
```

Then commit, push, wait ~75 s, and verify live: the app must still load, and a Google sign-in **redirect** (not pop-up) round trip must land signed in on a real phone. If Google answers `redirect_uri_mismatch`, the Console step was missed — revert the one line immediately; pop-up-first sign-in still works either way.

## Sources

- Google Cloud Console: https://console.cloud.google.com/ (project `just-genius-423911-r8`)
- Drive API scopes: https://developers.google.com/drive/api/guides/api-specific-auth
- Sheets API v4 `values.append`: https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets.values/append
- Google Identity Services (GIS) token client: https://developers.google.com/identity/oauth2/web/guides/use-token-model
- Prior research: `docs/research/sharing-destinations-2026-12-10.md` §1–2 (scopes, quotas, GIS-vs-server split, Apps Script CORS note)
