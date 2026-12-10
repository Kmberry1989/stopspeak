# StopSpeak — Facebook setup (sign-in + sharing)

**Status: PREP ONLY — nothing here is created yet. Every step in this file needs Kyle signed in to Meta / Firebase.**
**Firebase project: `just-genius-423911-r8`** (same project already used for Firebase Auth / Firestore / Cloud Storage).
**App code: v12p, live.** The sign-in button and the Share Dialog button are in the app now; the connection behind the sign-in button is NOT live yet.
**Date: Dec 10, 2026.**

## What this unlocks — and what it does not

| Feature | Route | Status |
|---|---|---|
| Sign in with Facebook (Firebase Auth, `FacebookAuthProvider`, `email` scope) | Meta app + Firebase Facebook provider | **BLOCKED — needs Kyle's Meta login (Steps 1–3 below).** The button is in the app; until the provider is enabled it honestly says "That sign-in method isn't turned on." No App ID or secret exists yet, and none is invented here. |
| Share on Facebook (Share Dialog) | Plain Share Dialog link — **no Meta app, no App Review, no server** | **WORKS NOW.** The button on the Share screen opens Facebook's Share Dialog with a link to StopSpeak. The driver picks the audience in Facebook (Public / Friends / Only me) and adds their own words. Nothing is posted until the driver posts it. |
| Post to a Facebook Page | Graph API `pages_manage_posts` + Page token, server phase | **NOT BUILT.** A StopSpeak Page (public page the project runs) could be posted to by a server later — that is a Page, not the driver's personal timeline. Needs a Meta app + App Review. |
| Post to a personal profile via API | — | **NOT POSSIBLE, ever.** Meta removed `publish_actions` in 2018; no permission replaced it. Any tool claiming to auto-post to a personal profile is doing it by hand in a browser or risking the account. |
| Post to a Facebook Group via API | — | **NOT POSSIBLE.** The Groups API was removed April 22, 2024. |
| Message a contact on Messenger via API | — | **NOT POSSIBLE for a driver.** The Messenger API is Page/business messaging only. The app's per-contact Messenger channel opens Messenger (m.me link or the Messenger inbox) and the driver picks the chat — it never sends for them. |
| Add a location/check-in to a post via API | — | **NOT POSSIBLE.** Location tags are in-app only. |

Decision already made (Dec 10 research, `docs/research/sharing-destinations-2026-12-10.md` §3): **Share Dialog / share sheet ships first ($0, no OAuth).** Facebook sign-in is opt-in, alongside Google and email, and "Continue without signing in" always works.

**Nothing in this file is a credential.** No Meta App ID, App Secret, or token exists yet, and none is invented here.

---

## Step 0 — Before you start (Kyle)

- You need a Facebook account you are willing to own the Meta app with (your personal account is fine for alpha; a Business account is only needed later if the app moves to a business use case).
- A desktop browser is easiest; the Meta developer console is painful on a phone.
- Time: about 20–30 minutes, plus App Review time later (days to weeks) if you want strangers to sign in with Facebook.

---

## Step 1 — Create the Meta app

**BLOCKED — NEEDS KYLE LOGIN**

1. Go to: **https://developers.facebook.com/** — sign in with Facebook.
2. Top right → **My Apps → Create App**.
3. Use case: pick **"Authenticate and request data from users with Facebook Login"** (the Login use case). If Meta's create flow instead asks for an app type first, pick **Consumer** (or **Other** if Consumer is not offered) — either way, add the **Facebook Login** product in Step 2.
4. **App name:** `StopSpeak`.
5. **App contact email:** your email.
6. Click **Create app**. You may be asked to verify the account (password / two-factor) — that is Meta's check, not StopSpeak's.
7. You land on the app dashboard. Note the **App ID** shown at the top (a long number) — you will need it in Step 3. The **App Secret** is under **Settings → Basic → App Secret** (click **Show**; you may need to re-enter your Facebook password). **Do not paste the secret into any repo file, Netlify setting, or chat message.** It goes only into the Firebase Console in Step 3.

---

## Step 2 — Add Facebook Login + the redirect URI

**BLOCKED — NEEDS KYLE LOGIN**

1. In the app dashboard, left menu → **Add product** (or **Add Product**), find **Facebook Login**, click **Set up**.
2. Left menu → **Facebook Login → Settings**.
3. **Valid OAuth Redirect URIs** — add exactly this one (the Firebase auth handler — this is where Facebook returns the driver after sign-in, and Firebase completes it):
   - `https://just-genius-423911-r8.firebaseapp.com/__/auth/handler`
4. Click **Save Changes**.
5. Left menu → **Settings → Basic**:
   - **App Domains:** add `stopspeak.netlify.app` (and `just-genius-423911-r8.firebaseapp.com` if Meta asks for the auth-handler host).
   - **Privacy Policy URL:** Meta requires one before the app can go live / pass review. **StopSpeak does not have a published privacy policy yet — that is a blocker for production, not for Testing.** For alpha Testing mode you can put a placeholder URL only if Meta lets you save without one; do not publish a fake policy. Writing the real policy is a separate step before any public release.
   - **Data deletion:** Meta requires data-deletion instructions for Facebook Login apps — either a **Data Deletion Instructions URL** or a **Data Deletion Callback URL**. For alpha, the instructions URL can point at a page (or the repo README section) that says: "To delete your StopSpeak account and data, sign in, go to Ready → Sign out, then email [your support email] asking for deletion, or delete the app's data in Firebase Console." Write the real page before public release; do not invent a URL that does not exist.
   - **App icon / logo:** optional for now (the StopSpeak logo is in `assets/stopspeak-logo.png` if you want to upload it).
6. Click **Save Changes**.

**Same API-key note as Google sign-in:** the Firebase auth handler at `just-genius-423911-r8.firebaseapp.com` must be allowed by the Firebase browser API key's referrer restrictions — the same fix Kyle is making in Cloud Console for Google sign-in (add `https://just-genius-423911-r8.firebaseapp.com/*`). If that is not done, Facebook sign-in will show the same blank "The requested action is invalid" page Google sign-in showed, before any Facebook chooser appears.

---

## Step 3 — Enable Facebook in Firebase Console

**BLOCKED — NEEDS KYLE LOGIN (to Firebase, as the project owner)**

1. Go to: **https://console.firebase.google.com/project/just-genius-423911-r8/authentication/providers**
2. Sign in with the Google account that owns project `just-genius-423911-r8`.
3. Click **Facebook** in the provider list → toggle **Enable**.
4. Paste the **App ID** and **App Secret** from Step 1.7 (Meta dashboard → Settings → Basic).
5. Firebase shows the OAuth redirect URI — confirm it is exactly:
   - `https://just-genius-423911-r8.firebaseapp.com/__/auth/handler`
   (It must match the URI you saved in Step 2.3 — if it does not, fix Step 2.3 first.)
6. Click **Save**.
7. In the same Authentication page → **Settings → Authorized domains**: confirm `stopspeak.netlify.app` is listed (it already is, from Google sign-in — if it is missing, add it).

**What the app does with this:** `signInFacebook()` in `index.html` creates a `firebase.auth.FacebookAuthProvider()`, requests the `email` scope, and signs in with redirect on iPhone / in-app browsers and popup on desktop — the same rule as Google sign-in (v12g). On success the driver lands on Setup / Ready exactly like a Google sign-in, and their profile syncs to Firestore the same way. On failure the app shows the honest Firebase error (e.g. "That sign-in method isn't turned on" until Step 3 is done).

---

## Step 4 — Test it (Testing mode)

**BLOCKED — NEEDS KYLE LOGIN**

1. While the Meta app is in **Development / Testing** mode, only people listed under **App Roles → Roles** (admins, developers, testers) can sign in with Facebook. Add your own Facebook account (you are the admin by default) and any tester's account there first.
2. Open **https://stopspeak.netlify.app/** → **Sign in with Facebook**.
3. Expected: Facebook asks you to continue as yourself and to share your name / profile photo / email → you return to StopSpeak, signed in, on Setup or Ready.
4. If it shows "That sign-in method isn't turned on" in StopSpeak, Step 3 is not done or not saved. If it shows a blank "The requested action is invalid" page, the API-key referrer fix (Step 2 note) is not done. If Facebook shows "App not set up" / "This app is in development mode", the account signing in is not in App Roles.
5. Also test on iPhone Safari: sign-in should open Facebook, then return to StopSpeak (redirect). If Facebook refuses OAuth inside an embedded WebView (e.g. the in-app browser), the honest fallback is opening StopSpeak in Safari, or email sign-in, or continuing without signing in — the app says so.

---

## Step 5 — App Review (only for strangers, later)

**NOT NEEDED FOR ALPHA. Do not start this during alpha.**

- `public_profile` (name, profile photo) is granted by default.
- `email` — the scope StopSpeak requests — needs **App Review** before people who are not app testers can grant it. Until review passes, non-testers signing in with Facebook will get an error on the email permission (they can still sign in with `public_profile` only, in which case their Firebase account may have no email address — the app handles that: `accountLabel()` falls back to the display name).
- Moving the Meta app to **Live** also needs: a published privacy policy URL, the data-deletion instructions, and (usually) a screencast / written use-case description for Meta's reviewers. Budget days to weeks.
- **Do not start App Review until the privacy policy exists and Kyle says to.** Alpha testers are covered by App Roles in Step 4.

---

## Share Dialog — how it works in the app (no Meta app needed)

- Button: **Share on Facebook** on the Share screen (`index.html`, `shareOnFacebook()`).
- It opens the Share Dialog with a link to `https://stopspeak.netlify.app/` (StopSpeak itself — there is no public per-stop page to link to).
- The driver picks the audience in Facebook (Public / Friends / Only me / a list) and adds their own words. **Nothing is posted until the driver posts it.**
- The stop summary is shown on the Share screen so the driver can copy/paste it themselves if they choose — the app never pastes it into Facebook, and the screen warns not to paste an exact location in a public post.
- The log records "opened, not sent" — the same rule as every other share in the app (opened ≠ sent).

## Per-contact channels + driver socials (v12p, live in Setup)

- Setup step **"How should we reach your contact?"** (after the second contact): per-contact preferred channel — SMS, WhatsApp, Signal, Telegram, Facebook Messenger, email. Blank / SMS by default. Email and Messenger ask for the extra detail they need (contact email address; contact Facebook profile name/link) only when picked.
- Setup step **"Your socials? (optional)"**: Facebook, Instagram, Threads, X, WhatsApp number, Telegram @username — all optional, blank by default, never required.
- They are stored in the profile (`stopspeak-profile-v1`, local + Firestore `users/{uid}/profile/main` when signed in) like every other profile field, and stay private — Setup says so on the screen.
- They are used **only** to open the right app for that contact with a preview first (per-contact button on the Share screen: "WhatsApp Vickie Berry", "Message on Facebook", etc.). Channel limits are stated where they apply: WhatsApp/Telegram pre-fill the message; Signal opens the chat (paste it yourself); Messenger opens Messenger (pick the chat); email needs the address.
- The driver's own Facebook handle is shown on the Share screen next to the Share Dialog ("Your Facebook on file: … — the Share Dialog posts from whichever Facebook account you are signed in to in your browser").
- **Never** auto-posted, never shared publicly, never sent to police/public.

## Checklist (for Kyle)

- [ ] Step 1 — Meta app `StopSpeak` created; App ID noted; App Secret kept out of the repo/chat
- [ ] Step 2 — Facebook Login product added; redirect URI `https://just-genius-423911-r8.firebaseapp.com/__/auth/handler` saved; app domains added; privacy policy + data-deletion pages noted as still owed
- [ ] Step 3 — Facebook provider enabled in Firebase; App ID + App Secret pasted; authorized domain `stopspeak.netlify.app` confirmed
- [ ] Step 4 — tested as a listed tester: desktop popup + iPhone redirect both return to StopSpeak signed in
- [ ] Step 5 (later) — App Review for `email`, privacy policy published, app switched to Live — only when Kyle says to

## Sources

- Meta for Developers: https://developers.facebook.com/ (Create App, Facebook Login, App Review)
- Firebase Auth — Facebook provider: https://firebase.google.com/docs/auth/web/facebook-login
- Facebook Share Dialog: https://developers.facebook.com/docs/sharing/reference/share-dialog
- Prior research: `docs/research/sharing-destinations-2026-12-10.md` §3 (publish_actions removed 2018; Groups API removed Apr 22, 2024; Page posting; Share Dialog); `docs/research/location-social-public-2026-12-10.md` (Facebook row)
