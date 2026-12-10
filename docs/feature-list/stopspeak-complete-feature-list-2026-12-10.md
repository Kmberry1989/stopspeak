# StopSpeak — Complete Feature List

**Date:** December 10, 2026
**Version covered:** v12i / v12j (commit `9252c99`), with all v12–v12h work included
**Status:** Beta prototype. Not open to the public. Not legal advice.
**Attorney review:** Kyle directed on Dec 10, 2026 to set attorney review aside until the app's public release. Items below that need a lawyer before public release are labelled **"For public release"** — they are not blockers for this beta.

> **How to read this list.** Every feature is numbered (F001…). **Status** is one of:
> **LIVE** — in the app at stopspeak.netlify.app, verified in this build;
> **TEST** — exists only in a separate test page / prototype, not in the live app;
> **QUEUED** — researched and planned, not built yet;
> **RESEARCH** — a research report exists, nothing built.
> **Default** is the out-of-the-box setting. **Still to test** is what only Kyle's real phone / real car can prove.

> **Correction, Dec 10, 2026 (v12l / v12v / v12w / v12x — code-checked, not re-remembered).** This list was written against v12i/v12j and still marked nine items QUEUED that the code already implements: F174–F177 (officer name/badge tap lines + fields + recording-disclosure setting), F181–F184 (the four P0 fixes: Wake Lock, Stop Score honest renaming, NOT RECORDING banner, full "yes, end stop"), and F187 (Spanish completion). Each entry below now says LIVE with the code location. Counts move to **148 LIVE, 16 TEST-only, 30 QUEUED, 6 RESEARCH** (was 132 / 46). The 43-page PDF twin of this file is a snapshot and still shows the old statuses — this `.md` is the corrected record. F187's A7/F7 were log-only rows with no spoken line, so there was nothing to translate for them; the early-watch prompt UI is translated too. F185 and F186 are LIVE in v12aa (Dec 10, 2026); the E3 crash check is LIVE in v12aa too (see docs/state-packs.md). F154, F178, F188, F189 and F193 are LIVE in v12ac (Dec 10, 2026); confirmation toggles for the F188 line, end-stop, mark-safe and delete-recording confirms are LIVE in v12ad (Dec 10, 2026).

> **Correction, Dec 10, 2026 (evening — code-checked).** Eleven more entries marked QUEUED are LIVE in the code: F149–F152 (map layers, v12n), F155–F156 (mark-safe / possible-danger local timer, v12l/v12n), F161 (share screen + CSV download, v12l/v12n/v12p — no in-app PDF download was found in the code), F162–F163 (Drive export + Sheets row: server functions deployed Dec 10 with Google secrets set; live test from a real stop still owed), F164 (Facebook Share Dialog + channel intents, v12p), F180 (audio visualizer, v12n). Counts move to **159 LIVE, 16 TEST-only, 19 QUEUED, 6 RESEARCH** (QUEUED includes F167, which is explicitly never to build).

> **v12ag (Dec 10, 2026).** AMB7 "for our safety" mirror (silent-until-pick), C6 "kill the engine", four new tap lines (hands-visible, short-answers, weapons-narration gated, passenger-refuse-id), F7 note, and the 2-second speak-cancel window with Setup toggle — F201–F205, §24. Counts move to **164 LIVE, 16 TEST-only, 19 QUEUED, 6 RESEARCH (205 numbered items)**.

## Links — the definitive list

All links below were checked live on Dec 10, 2026 and returned HTTP 200.

| What | Link |
|---|---|
| Live app (main) | https://stopspeak.netlify.app/ |
| Local prototype (local storage only, no sign-in, no upload) | https://stopspeak.netlify.app/local-prototype/ |
| GitHub repo | https://github.com/Kmberry1989/stopspeak |
| StopSpeak logo (PNG) | https://stopspeak.netlify.app/assets/stopspeak-logo.png |
| Silent check-in TEST page (separate repo, GitHub Pages) | https://kmberry1989.github.io/stopspeak-silent-checkin-test/ |
| Silent check-in test, local file | `test-silent-checkin/test.html` in the repo |
| Indiana trigger-response matrix (PDF, 19 pages, Dec 8) | in the zip: `indiana-trigger-response-matrix.pdf` |
| Onboarding interview (PDF, 7 pages) | in the zip: `traffic-stop-onboarding-interview.pdf` |
| MVP technical architecture (PDF, 10 pages) | in the zip: `traffic-stop-mvp-architecture.pdf` |

**Firebase (for reference, not a link to click into production):** project "My First Project", ID `just-genius-423911-r8`, Blaze pay-as-you-go, Auth Google + Email/Password, Firestore (default, us-east1, owner-only profile rules), Cloud Storage bucket `just-genius-423911-r8.firebasestorage.app` (owner-only rules). The client-side Firebase web config is embedded in the app by design; it is not a private secret. No service-account key is in the repo.

## Version history (what landed when)

| Version | Date | What |
|---|---|---|
| v1–v3 | Dec 8 | Onboarding (8 steps), Ready screen, live-stop simulation, separate screens with Back/Next, no scrolling |
| Real recording / GPS / passenger | Dec 8 | Real mic recording, 6-second IndexedDB chunks, real GPS, passenger mode |
| Safety / sharing | Dec 8 | Alert contact, 15-minute long-stop prompt, log share |
| v7 | Dec 8 | Firebase sign-in (Google + email), skip option |
| v8 | Dec 8 | Map + Stop Clock speedometer + route tracking, Spanish, voice picker |
| v9 | Dec 8 | Always-on Dashcam loop, video recording, real Firebase Storage upload |
| Local prototype | Dec 9 | Local-storage-only copy, no Firebase, no sign-in |
| Rename | Dec 9 | Traffic Stop Assistant → StopSpeak (repo, Netlify, UI, IndexedDB) |
| v10 | Dec 9 | Hands-free listening (Chrome/Android), wake-word user commands, officer trigger matching |
| v11 | Dec 9 | Profile persistence (localStorage + Firestore sync), Edit profile |
| v12 | Dec 9 | MP4-first recording, 720p / 1 Mbps compression, timestamped filenames, chunk-save retry |
| v12b | Dec 9 | Watch-list gaps: A7, A8, C8, F7, AMB6 |
| v12c | Dec 9 | Early-stop escalation watch (Eberhardt), calmer full opening, queued speech |
| v12d | Dec 10 | Speaking-rate slider (0.5×–1.5×, default 0.88×) |
| v12e | Dec 10 | StopSpeak logo + wordmark, redundant "Sign in" header fixed, favicon |
| v12f | Dec 10 | Header bar removed entirely |
| v12g | Dec 10 | Google sign-in on iPhone uses redirect, not popup |
| v12h | Dec 10 | Siren auto-start, 3-second cancellable countdown |
| v12i / v12j | Dec 10 | Stopwatch name, Stop Clock = speedometer, silence log, minute timestamps, Stop Score, report card |

## Screenshots (real, headless, Dec 10, 2026)

All screenshots below were captured headlessly from the local repo served on localhost (Chromium, 390×844 portrait, device scale 2), using a stubbed Firebase Auth and a saved test profile, with simulated transcripts labelled simulated where a trigger was fired. They are real screens of the app as built — not mockups. Google sign-in itself could not be captured headlessly (it needs a real Google account on a real phone), so the sign-in screen is shown signed-out.

![Sign-in screen](shots/01-signin.png)

*Figure 1 — Sign-in: StopSpeak logo, "Sign in with Google", email + password, "Continue without signing in". No header bar (removed v12f).*

![Setup](shots/02-setup.png)

*Figure 2 — Setup, one question per screen with Back / Next, no scrolling.*

![Ready screen](shots/04-ready.png)

*Figure 3 — Ready: the full opening line, Hear it, "I'm a passenger", Hands-free On, Siren auto-start Off, Map & speed, Dashcam Off, Details, By voice / Bluetooth / Lock screen, Edit profile, Start stop.*

![Drive / Stop Clock](shots/05-drive-stopclock.png)

*Figure 4 — Drive screen: map, route tracking, and the Stop Clock — the mph speedometer.*

![Live stop](shots/06-live.png)

*Figure 5 — Live stop: Stopwatch counting, listening indicator, spoken line, trigger groups.*

![Live stop with trigger fired](shots/07-live-trigger.png)

*Figure 6 — Live stop after a simulated officer line ("you were going 66 in a 50") matched A7 — the reason is logged, no spoken reply (log-only).*

![Log with Stop Score](shots/08-log-stopscore.png)

*Figure 7 — Log after End stop: Stop Score with factor breakdown and the "NOT an official rating" disclaimer.*

![Report card](shots/09-report-card.png)

*Figure 8 — Report card: reason for the stop in the officer's own words as heard, date/time, Stopwatch, status, location, recording, silences, early-stop watch, Stop Score.*

![About](shots/10-about.png)

*Figure 9 — About: version, logo, and the app's limits stated plainly.*

![Silent check-in test](shots/11-silent-checkin-test.png)

*Figure 10 — Silent check-in TEST page (separate test deployment, not the live app): stealth check-in, safe/duress words, PIN, pattern, tap gesture, photo/thumbs-up, simulated contacts.*

---

# Part 1 — LIVE features

## 1. Sign-in / authentication

- **F001 — Sign in with Google.** What: Google OAuth via Firebase Auth. Where: Sign-in screen, first screen. Default: not signed in. Status: LIVE (v7, redirect fix v12g). Still to test: real tap on Kyle's iPhone in Safari and in the in-app browser.
- **F002 — Google sign-in uses redirect on iPhone, popup on desktop.** What: iPhone/iPad/iOS browsers and in-app WebViews use `signInWithRedirect`; desktop uses popup, falling back to redirect if blocked. Where: sign-in code. Default: automatic by device. Status: LIVE (v12g). Still to test: real iPhone sign-in end-to-end.
- **F003 — Honest sign-in failure messages.** What: "Completing Google sign-in…" while a redirect resolves; "Google sign-in didn't complete. Try again, or continue without signing in." if it returns with no user; specific lines for unsupported environment, redirect cancelled, and web-storage unsupported. Where: Sign-in screen. Default: on. Status: LIVE (v12g).
- **F004 — Sign in with email + password.** What: Firebase Email/Password sign-in and create-account, plain error messages (wrong password / account not found / weak password). Where: Sign-in screen. Default: not signed in. Status: LIVE (v7).
- **F005 — Continue without signing in.** What: skip sign-in entirely; the app works signed-out, profile stored locally, storage phone-only. Where: Sign-in screen, "Continue without signing in". Default: available. Status: LIVE (v7).
- **F006 — Sign out.** What: signs out of Firebase; local profile is NOT cleared. Where: Ready screen. Default: —. Status: LIVE (v7/v11).
- **F007 — Signed-in identity shown.** What: Ready screen shows signed-in email/name, or "Not signed in" with a Sign in button; the incident log carries the account. Where: Ready, log. Default: —. Status: LIVE (v7).

## 2. Setup / Driver Communication Profile

Setup is one short question per screen, Back/Next, no scrolling (v3). A half-finished profile reopens Setup pre-filled; a finished profile goes straight to Ready.

- **F008 — Jurisdiction / place.** What: Indiana (default) or another state; the app is Indiana-first and says so. Where: Setup step 1. Default: Indiana. Status: LIVE.
- **F009 — Vehicle + Bluetooth pairing.** What: vehicle details and Bluetooth audio pairing for speaking through car Bluetooth. Where: Setup. Default: —. Status: LIVE.
- **F010 — Medical / accessibility disclosures (opt-in).** What: the driver can disclose conditions the officer should know (e.g. communication, movement, medical). Where: Setup. Default: none disclosed. Status: LIVE. For public release: wording review.
- **F011 — "Anything else the officer should know" (open response).** What: free-text note, spoken as part of the opening if provided. Where: Setup. Default: blank. Status: LIVE (v2).
- **F012 — Missing license / registration / insurance options.** What: the driver can say they do not have a licence, registration, or insurance document, and the app has lines for that. Where: Setup + Live "Tell the officer something else". Default: —. Status: LIVE (v2).
- **F013 — Communication style.** What: how the driver wants the app to speak for them (e.g. calm, short lines). Where: Setup. Default: calm. Status: LIVE.
- **F014 — Window / display preference.** What: large-text mode and speech vs text preference. Where: Setup + Live toggles. Default: speech on, large text off. Status: LIVE.
- **F015 — Emergency contact.** What: one contact (name + how to reach them) for the stop alert. Where: Setup, Alert screen. Default: none set (Kyle's test log used Vickie Berry). Status: LIVE. See also F120–F124 (multi-contact, QUEUED).
- **F016 — Legal contact.** What: a lawyer / legal contact to note in the profile. Where: Setup. Default: none. Status: LIVE.
- **F017 — Location permission choice.** What: Precise / While Using the App / off, requested in onboarding, never during a stop; the app still works if denied. Where: Setup. Default: asked in Setup. Status: LIVE.
- **F018 — Recording / cloud-upload opt-in.** What: phone-only (local) is the default; "Phone and upload" is opt-in, signed-in only. Where: Setup. Default: phone only. Status: LIVE.
- **F019 — Firearm-disclosure gate.** What: NEVER mention is the default; opt-in requires double confirmation, six-month re-confirmation, falls back to never mention, and no firearm details are stored. Where: Setup. Default: never mention. Status: LIVE. For public release: legal review.
- **F020 — Opening-line review.** What: the driver reviews the exact opening line before the profile activates. Where: Setup, end. Default: —. Status: LIVE.
- **F021 — Practice stop.** What: a rehearsal run of a stop before a real one. Where: Setup, end. Default: —. Status: LIVE (in the onboarding design; see F126 for the fuller practice-stop proposal, QUEUED).
- **F022 — Profile persistence (localStorage).** What: profile saved on every Setup change (600 ms debounce) and on finishing Setup, key `stopspeak-profile-v1`, with a `complete` flag and `savedAt`. Works signed out, survives reload, sign-out does not clear it, never overwritten with defaults. Where: all Setup. Default: on. Status: LIVE (v11).
- **F023 — Profile cloud sync (Firestore).** What: profile synced to Firestore `users/{uid}/profile/main` when signed in; newer copy wins either way. Where: background, on auth change. Default: on when signed in. Status: LIVE (v11; Firestore database created Dec 9, 2026).
- **F024 — Edit profile.** What: "Edit profile" on Ready reopens Setup in edit mode pre-filled; change one thing and it saves immediately; Back on the first step returns to Ready; first-step button reads "Done" in edit mode. Where: Ready. Default: —. Status: LIVE (v11).
- **F025 — "Your own triggers?" (custom triggers).** What: the driver writes their own trigger — "When the officer says [___], I want the app to say [___]" — up to 10, editable/deletable, saved with the profile. Labelled user-written, not attorney-reviewed, everywhere. Where: Setup step + Live "Yours" group + log. Default: none. Status: LIVE (v12).
- **F026 — Hands-free listening toggle.** What: on/off for listening during a stop. Where: Setup + Ready ("Hands-free: On/Off"). Default: OFF. Status: LIVE (v10).
- **F027 — Siren auto-start toggle.** What: on/off for siren-triggered auto-start (see F058–F061). Where: Setup (after Hands-free) + Ready. Default: OFF. Status: LIVE (v12h).
- **F028 — Speaking-rate slider.** What: 0.5×–1.5×, step 0.01, default 0.88× (Calm); labels Slow ≤0.60, Calm ≤0.95, Normal ≤1.10, Fast above; live value readout; "Hear it at this rate" test button. Where: Setup step "How fast should it speak?" (after "Choose a voice") + Ready Details. Default: 0.88×. Status: LIVE (v12d). Note: no slider on Live (deliberate — changing rate mid-stop is a distraction).
- **F029 — Voice picker.** What: lists all device voices from `speechSynthesis.getVoices()`, grouped by language, paged, with Test buttons; automatic language-matched voice; Personal Voice badging. Where: Setup. Default: device default / language-matched. Status: LIVE (v8).
- **F030 — Language picker (English / Español).** What: bundled draft Spanish for the opening and main matrix/custom/passenger lines, flagged draft; English fallback for untranslated lines; translated UI labels. Where: Setup. Default: English. Status: LIVE (v8), incomplete — see F131.
- **F031 — Dashcam settings.** What: loop length 2 / 5 / 10 minutes (default 5), video on/off. Where: Setup + Dashcam screen. Default: dashcam OFF, video OFF, loop 5 min. Status: LIVE (v9).
- **F032 — Permissions explainer screen.** What: before any prompt fires, explains mic, camera (if video on), and location — why they are asked, what happens if denied. Permissions are asked when Dashcam is turned on, not at app launch. Where: before Dashcam / first use. Default: —. Status: LIVE (v9).
- **F033 — Future options screen.** What: in-app notes on Mapbox/Google Maps Routes pricing, ML Kit Translate / Apple Translation, Firestore/Storage/App Check, GitHub → Netlify hosting. Where: Sign-in / About area. Default: —. Status: LIVE (v8).

## 3. Ready screen

- **F034 — Ready screen with opening line shown.** What: the full opening line is displayed before a stop starts, so the driver knows exactly what will be said. Where: Ready. Default: —. Status: LIVE.
- **F035 — "Hear it" (preview the opening).** What: plays the opening line aloud in the chosen voice and rate. Where: Ready. Default: —. Status: LIVE.
- **F036 — "I'm a passenger" toggle.** What: switches the opening and all triggers to passenger versions (passengers generally do not have to identify themselves); logs Role: Passenger. Where: Ready. Default: Driver. Status: LIVE.
- **F037 — Hands-free status pill.** What: "Hands-free: On/Off" toggle on Ready. Where: Ready. Default: OFF. Status: LIVE (v10).
- **F038 — Siren auto-start status pill.** What: "Siren auto-start: On/Off" toggle on Ready. Where: Ready. Default: OFF. Status: LIVE (v12h).
- **F039 — Map & speed.** What: opens the Drive screen. Where: Ready. Default: —. Status: LIVE (v8).
- **F040 — Dashcam status + open.** What: "Dashcam: Off" / "Dashcam: On · last 2 min · video" etc., opens Dashcam screen. Where: Ready. Default: OFF. Status: LIVE (v9).
- **F041 — Details (collapsible).** What: status notes (hands-free note, dashcam status, profile-saved line, speaking rate) in a collapsed-by-default Details section. Where: Ready. Default: collapsed. Status: LIVE (v12 fit fix).
- **F042 — Activation buttons: By voice / Bluetooth / Lock screen.** What: three ways to start a stop, shown on Ready. Where: Ready. Default: —. Status: LIVE as buttons — **honest limit:** "Bluetooth" and "Lock screen" are labels that call Start stop; there is no real Bluetooth-button pairing or lock-screen widget in this web build yet (native work, QUEUED — F133).
- **F043 — Start stop.** What: the big amber button that begins a stop — recording, GPS stamp, heartbeat, opening line. Where: Ready. Default: —. Status: LIVE.
- **F044 — Edit profile / Sign in / Sign out.** What: account and profile actions from Ready. Where: Ready. Default: —. Status: LIVE (v7/v11).

## 4. Live stop — the core

- **F045 — Start stop (recording + GPS + heartbeat).** What: on Start, real GPS coordinates + accuracy are stamped, a heartbeat runs, recording begins in 6-second chunks. Where: Live. Default: —. Status: LIVE.
- **F046 — Stopwatch (elapsed time of the stop).** What: counts up from Start stop; labelled "STOPWATCH" on Live, "Stopwatch: 03:52" in the log/share/download. Where: Live + log + share. Default: —. Status: LIVE (v12i). Note: Stopwatch is the timer; Stop Clock is the speedometer (F071) — do not confuse them.
- **F047 — Opening line (spoken + large text).** What: "Officer, hello. Please give me a moment. I am using a communication aid, so I can keep my hands on the wheel. I will provide my license and registration. Beyond identification and required documents, I am invoking my right to remain silent, and I do not consent to any search. Please give me one instruction at a time." Spoken aloud and shown in large text. Passenger and medical variants exist; Spanish likewise. Where: Live, at Start. Default: spoken. Status: LIVE (v12c fuller wording). For public release: wording review.
- **F048 — Opening line plays fully, at a calm pace.** What: speech is queued, never cancelled — a new line waits behind one already speaking; listening starts only after the opening finishes; the firearm line fires 800 ms after the opening ends (not 3 s after Start). Rate 0.88× default, user-adjustable (F028). Where: Live. Default: queued, 0.88×. Status: LIVE (v12c).
- **F049 — Firearm line (gated).** What: only if the driver opted in (double confirmation, F019); fires after the opening ends. Where: Live. Default: never mention. Status: LIVE.
- **F050 — Large-text mode.** What: spoken lines shown in large text as well as voice, for the officer to read. Where: Live toggle. Default: —. Status: LIVE.
- **F051 — Speech on/off toggle.** What: turn spoken output off (text only) or on. Where: Live. Default: speech on. Status: LIVE.
- **F052 — Repeat (re-speak the last line).** What: re-speaks the current line at the chosen rate. Where: Live. Default: —. Status: LIVE.
- **F053 — Tap triggers (45).** What: tap an officer line and the app speaks the exact pre-verified line from the Indiana matrix. Groups: Opening, Orders, Search, Tests, Close, Breakdown, "Choose a reply", "Yours" (custom). Where: Live, split into Officer said / Tell the officer / Conversation breaking down / End. Default: —. Status: LIVE (39 → 41 in v12, → 45 in v12b).
- **F054 — "Tell the officer something else" card.** What: missing-document, borrowed-vehicle, saved-note, and free-text lines the driver can speak, including "There is a child in the car" and "Can you follow me home?" Where: Live. Default: —. Status: LIVE (v2, v12b additions).
- **F055 — De-escalation ladder (6 steps).** What: for when the officer cannot converse efficiently — shouting, conflicting orders, device rejection, language/hearing barriers, invocation misheard as refusal. Step 1 caps speech rate at 0.82× however fast the user set it. Where: Live, "Conversation breaking down". Default: —. Status: LIVE.
- **F056 — Certified chemical test decision gate.** What: the app states the consequences to the driver, then goes silent for the driver's decision. It never answers the certified test. Where: Live, E4. Default: —. Status: LIVE. For public release: legal review.
- **F057 — End stop + confirmation.** What: "StopSpeak, end stop" asks "Say 'yes, end stop' to confirm, or 'no' to keep going" (15-second window) before ending; unconfirmed end does not end the stop. Tap End has the same confirm path. Where: Live. Default: —. Status: LIVE (v10). The bare-"yes" gap is CLOSED in v12l (F184): the confirm handler only accepts the full phrase — see F184.

## 5. Siren auto-start

- **F058 — Siren listening (active listening only).** What: listens for emergency sirens while the app is open and the toggle is on, starting when the driver reaches Ready, resuming after a stop ends. Never runs in the background when the app is closed; never auto-starts while already in a stop. Reuses the dashcam mic stream if recording, otherwise opens its own audio-only mic stream. Where: Ready + background while open. Default: OFF. Status: LIVE (v12h).
- **F059 — Siren detection (heuristic).** What: Web Audio AnalyserNode (fftSize 2048, 100 ms frames), strong narrowband tone sweeping 600–1500 Hz sustained ~2–3 s (≥15 tonal frames, range ≥200 Hz, ≥2 direction reversals or ≥800 Hz total movement). Covers wail, yelp, hi-lo. Labelled a heuristic, not a certified siren detector, in Setup, Ready, About, README, and code. Where: background while listening. Default: —. Status: LIVE (v12h). Honest limits: will miss quiet/distant/doppler-shifted sirens and will false-trigger on music, horns, or a passing ambulance.
- **F060 — 3-second cancellable countdown.** What: full-screen overlay "Siren heard — Starting a stop in 3… 2… 1…" with a large Cancel button; voice cancel "StopSpeak, cancel" if hands-free is on (button is the cancel path on iPhone). Cancel does nothing, logs nothing as a stop, suppresses re-triggering for 15 s. If not cancelled, calls the existing `startStop()` exactly as if the user tapped Start stop. After an auto-start, re-triggering is suppressed for 60 s. Where: overlay, any screen. Default: —. Status: LIVE (v12h).
- **F061 — Mic-denied honesty for siren listening.** What: if the mic is denied, Ready/Setup show "microphone was denied" — never a pretence of listening. Where: Ready/Setup. Default: —. Status: LIVE (v12h).

## 6. Hands-free listening / voice recognition

- **F062 — Hands-free listening during a stop only.** What: SpeechRecognition / webkitSpeechRecognition, continuous, interim results, language en-US/es-ES from Setup, auto-restart on end/error with throttle (after 5 restarts in 20 s it stops and says so). Started in `startStop`, stopped in `endStop`, never auto-starts before a stop, never when the app is closed. Where: Live. Default: OFF. Status: LIVE (v10).
- **F063 — Listening pauses while the app speaks.** What: recognition pauses while app TTS is speaking, resumes after, so it does not trigger on its own voice. Where: Live. Default: on. Status: LIVE (v10).
- **F064 — Listening indicator.** What: big "● LISTENING" / "PAUSED — APP SPEAKING" panel with the last heard transcript and what it matched. Where: Live. Default: —. Status: LIVE (v10).
- **F065 — Officer trigger matching (fuzzy, 434 phrases).** What: fuzzy keyword scoring against the matrix; single distinctive words count 2, multi-word phrases 3, threshold 2, best score wins, same trigger not re-fired within 8 s. On match, calls the same deterministic `fireTrigger()` as a tap — same line, same log. Where: Live. Default: —. Status: LIVE (v10, expanded v12: 166 → 434 phrases).
- **F066 — Triggers deliberately left out of the matcher.** What: triggers with no distinct spoken phrase (e.g. B2/B4/G1/G2/G3/G4/F4, A1 already-spoken, C4 firearm gate) are tap-only, so the app does not guess. Where: Live. Default: —. Status: LIVE (v10).
- **F067 — User commands by wake word (not voiceprint).** What: "StopSpeak, tell the officer …", "StopSpeak, I need medical help / a supervisor / an interpreter / a lawyer", "StopSpeak, repeat", "StopSpeak, stop listening". Where: Live. Default: —. Status: LIVE (v10). Note: there is no voiceprint / speaker ID in the web build — separation is by words only; the officer could in theory say the wake word. A harder end cue / custom wake word is QUEUED (F134).
- **F068 — Confirmed end by voice.** What: "StopSpeak, end stop" asks for "yes, end stop" to confirm within 15 s. Where: Live. Default: —. Status: LIVE (v10). The bare-"yes" gap is closed in v12l — see F184.
- **F069 — Honest unsupported / denied states.** What: unsupported → "LISTENING NOT SUPPORTED — iPhone Safari cannot listen in a web app. Use the tap buttons"; mic denied → "MICROPHONE DENIED" with tap fallback. Tap flow untouched. Where: Live. Default: —. Status: LIVE (v10). **Hard limit:** iOS Safari does not support SpeechRecognition reliably (partial/broken, ~10 s cap, disabled in PWAs), so hands-free is effectively Chrome/Android only in this web build; real iPhone hands-free needs a native app.
- **F070 — Simulated transcripts (test hook).** What: `window.__hfTest.handleTranscript` lets a test drive the matcher with labelled simulated transcripts — used by the headless verifiers, not by drivers. Where: code only. Default: —. Status: LIVE (test aid).

## 7. Map / Drive / Stop Clock / route

- **F071 — Stop Clock (mph speedometer).** What: the mph display on the Drive screen, labelled "Stop Clock" above the big speed number. Speed from Geolocation `watchPosition` (m/s → mph); shows "—" when GPS speed is null. Where: Drive screen. Default: —. Status: LIVE (v8, labelled v12j). Note: Stop Clock is the speedometer, NOT the stop timer — that is the Stopwatch (F046).
- **F072 — Map (Leaflet + OpenStreetMap).** What: free, no API key, privacy-friendly map on the Drive screen. Where: Drive. Default: —. Status: LIVE (v8). Honest limit: map tiles need network; no offline map in this build.
- **F073 — Route tracking.** What: route polyline with start/current markers, distance + duration, Start/Stop/Clear tracking from Ready before a stop, auto-start at Start stop, stops at End stop. Where: Drive. Default: off until started. Status: LIVE (v8).
- **F074 — Route in the incident log.** What: route — distance, duration, start/end times and coordinates, top speed — lands in the incident log, share summary, and a View route map screen. Where: Log / Report card. Default: —. Status: LIVE (v8).
- **F075 — Top speed (Stop Clock).** What: top speed kept in the stop log and report card, labelled "Top speed (Stop Clock)". Where: Log / Report card. Default: —. Status: LIVE (v12j).
- **F076 — Permission-denied map message.** What: if location is denied, the Drive screen shows a plain message instead of a broken map. Where: Drive. Default: —. Status: LIVE (v8).

## 8. Trigger matrix (Indiana, deterministic)

The full matrix document is the 19-page PDF in the zip (30 trigger rows A1–F6 + G1–G7, plus location/jurisdiction, seizure/auto-save, and de-escalation/statute appendices). The app implements it as tap triggers + matcher phrases. No generative AI is used during a stop — every line is pre-written.

- **F077 — Opening triggers (A1–A8).** What: A1 opening (already spoken), A2 license/registration, A3 insurance, A4 identity/age, A5 driver asks why stopped, A6 (see matrix PDF), A7 officer states the reason/speed (log-only, no spoken reply), A8 insurance on the phone ("I will show my insurance on my phone. I do not consent to a search of my phone."). Where: Live, Opening group. Default: —. Status: LIVE (A7/A8 added v12b).
- **F078 — Small-talk / fishing triggers (B1–B4).** What: "Where are you headed / coming from?", "Have you been drinking?", ownership, and related fishing questions; small-talk phrases moved to AMB1 in v12. Where: Live. Default: —. Status: LIVE.
- **F079 — Orders / comply triggers (C1–C8).** What: step out, show hands, wait here, roll down window / turn off engine (C6), turn around / walk backwards / hands behind your back (C7), come sit in my patrol car (C8: "I will come as instructed. Am I being detained?"), plus pat-down (C3, incl. softened "pat you down right quick for my safety"). All COMPLY lines — comply with the body, decline with words. Where: Live, Orders group. Default: —. Status: LIVE (C6/C7 v12, C8 v12b).
- **F080 — Search / consent triggers (D1–D3).** What: search consent ("Mind if I look?" / softened variants — "do you mind if I take a look", "can I just look inside real quick", "pop the trunk", "open the glovebox"), phone search ("I do not consent to a search of my phone", *Riley v. California*), and related. Where: Live. Default: —. Status: LIVE (v12 expansion).
- **F081 — Sobriety / test triggers (E1–E4).** What: field sobriety exercises (decline roadside exercises), "verbal tests" / "willing to submit to standardized field sobriety tasks" (E2), breathalyser / certified chemical test (E4 — decision gate, F056; blood demand after a 0.000, "blood or breath", "express consent" also E4). Where: Live. Default: —. Status: LIVE (v12b additions).
- **F082 — Close triggers (F1–F7).** What: "Am I free to go?" (driver asking, F2), arrest / remain silent / want an attorney (F3), and F7 officer ends the stop ("You're good to go" — log-only, logs closing words + end time; F2's officer-closing keywords were moved to F7 so hearing "you're free to go" no longer fires the wrong line). Where: Live, Close group. Default: —. Status: LIVE (F7 v12b).
- **F083 — Breakdown triggers (G1–G7).** What: de-escalation / breakdown scripts, including G4 "I am providing my identification and required documents. I am declining questions beyond identification." G1/G3/G4 stay tap-only (tone, not words — the app must not guess them). Where: Live, "Conversation breaking down". Default: —. Status: LIVE.
- **F084 — Miranda / K-9 / recording triggers.** What: Miranda, K-9 sniff (may not prolong a stop beyond its mission, *Rodriguez*), "stop recording me" / "turn that off" (recording-for-safety reply). Where: Live matcher + tap list. Default: —. Status: LIVE (v12 expansion).
- **F085 — Core rule: comply with the body, decline with words.** What: the design rule behind every trigger — physical compliance, verbal non-consent, never physical resistance. Where: whole app. Default: —. Status: LIVE (design principle).
- **F086 — Two decision gates the app never auto-answers.** What: (1) firearm disclosure — onboarding opt-in only; (2) certified chemical test — app states consequences, then goes silent. Where: Setup + Live. Default: —. Status: LIVE.
- **F087 — "I do not consent to a search" (incl. phone).** What: clear non-consent lines for vehicle and phone, while complying physically. Where: Live D-group. Default: —. Status: LIVE.
- **F088 — Supervisor request.** What: the driver may ask for a supervisor; asking is not obstruction, but there is no general right to have one attend (department policy controls). Where: Live (user command + trigger). Default: —. Status: LIVE.
- **F089 — Passenger-mode triggers.** What: opening and identification/search/testing/breakdown lines rewritten for a passenger. Where: Live when "I'm a passenger" is on. Default: driver. Status: LIVE.

## 9. Ambiguous triggers + custom triggers

- **F090 — AMB1 fishing small talk.** What: no single safe answer — app shows 2–3 calm replies, stays silent until the driver picks (tap, or "StopSpeak, option 2"); the says-box shows "(Silent.)", never quotes the question. Where: Live + tap list "Choose a reply". Default: —. Status: LIVE (v12).
- **F091 — AMB2 "you seem nervous".** What: same options pattern as F090. Where: Live. Default: —. Status: LIVE (v12).
- **F092 — AMB3 "just a couple questions".** What: same options pattern. Where: Live. Default: —. Status: LIVE (v12).
- **F093 — AMB4 "is there a reason…?"** What: same options pattern. Where: Live. Default: —. Status: LIVE (v12).
- **F094 — AMB5 "how fast were you going?"** What: same options pattern; option 3 is labelled "only pick if true". Where: Live. Default: —. Status: LIVE (v12). For public release: option-set review.
- **F095 — AMB6 criminal-history fishing.** What: "Have you ever been arrested? / Are you on probation or parole? / Do you have any warrants?" — 3 options, all decline, none answers with history; app stays silent until the driver picks. Where: Live. Default: —. Status: LIVE (v12b). For public release: Indiana law on probation/parole disclosure during a stop.
- **F096 — Custom triggers (up to 10).** What: see F025 — driver-written trigger + response, matched by the same fuzzy matcher (custom wins ties), labelled user-written, not attorney-reviewed, in Setup, the tap list "Yours" group, Live, and the log. Where: Setup + Live + log. Default: none. Status: LIVE (v12).
- **F097 — "Choose a reply" tap group.** What: all AMB groups listed together as tap choices on Live. Where: Live. Default: —. Status: LIVE (v12).

## 10. Early-stop escalation watch

Based on the Eberhardt study (Sep 10, 2024): the first 45 words / first ~27 seconds predict escalation (handcuff, search, arrest) with over 70% accuracy; cues are (1) the officer quickly begins giving orders and (2) the officer does not explain the reason.

- **F098 — Early-stop watch (30 s, 2 orders).** What: if 2 order triggers (C1/C2/C3/C6/C7/C8/G2) fire in the first 30 seconds with no reason stated yet (A7), the app shows an on-screen prompt — never spoken automatically. Thresholds are configurable in code (`EARLY_WATCH = {windowSec: 30, orderThreshold: 2}`). If A7 fires first, no prompt appears. Where: Live, amber prompt box. Default: on. Status: LIVE (v12c).
- **F099 — Watch prompt + suggested A5 line.** What: "Early in this stop — 2 orders in the first 30 seconds, and no reason stated yet. Research finds stops that start this way are more likely to escalate. This is a prompt, not a prediction." Suggested reply is the A5 line ("I do not know, Officer. Please tell me.") with **Say it / Dismiss** buttons; tapping Say it fires A5. Where: Live. Default: —. Status: LIVE (v12c).
- **F100 — Watch event in the log.** What: the watch firing is logged as a WATCH event ("prompt shown — not spoken automatically"). Where: Log. Default: —. Status: LIVE (v12c).

## 11. Recording / Dashcam / cloud upload

- **F101 — Real microphone recording (audio).** What: `getUserMedia({audio:true})` + MediaRecorder, only after Start stop, 6-second chunks persisted to IndexedDB. Denial falls back to honestly labelled simulated recording. Where: Live. Default: audio on at Start. Status: LIVE.
- **F102 — Video recording (opt-in).** What: "Record video too?" opt-in, OFF by default; when on, `getUserMedia({audio:true, video:true})` with a small live `<video>` preview on Dashcam and Live screens; video chunks go through the same 6-second IndexedDB + Storage pipeline. Camera denial falls back to audio/simulated, honestly labelled. Where: Setup + Dashcam + Live. Default: OFF. Status: LIVE (v9).
- **F103 — MP4-first format.** What: recorder tries `video/mp4` (H.264/AAC) first, then WebM; audio `audio/mp4` first, then WebM/Opus; the download extension always matches the recorder's actual mimeType. Where: recording. Default: MP4. Status: LIVE (v12). Why: iOS Safari/Files only plays WebM from iOS 17.4; Safari records MP4 natively since 14.1.
- **F104 — Compression (720p / 24 fps, ~1 Mbps + 64 kbps).** What: video capped at 1280×720 @ 24 fps, `videoBitsPerSecond: 1,000,000, audioBitsPerSecond: 64,000`. Kyle's 3:52 test was 58.8 MB (~2 Mbps); at this cap the same stop is ~30 MB, each 6-second chunk ~0.8 MB. Where: recording. Default: on. Status: LIVE (v12).
- **F105 — Timestamped filenames.** What: `stopspeak-2026-12-09-0859-recording.mp4` (or `.webm`) and `stopspeak-2026-12-09-0859-log.txt`, local time from the stop start; the log itself has a Date line. Where: downloads. Default: —. Status: LIVE (v12).
- **F106 — Chunk-save retry + honest "not saved" reporting.** What: each failed chunk write retries once after 400 ms; a chunk that still fails stays in memory (`fallbackChunks`, included in the download); the log says how many were not saved and the last error name, instead of just "some not saved". Where: recording/log. Default: on. Status: LIVE (v12). Note: the original "some not saved" failure was never reproduced — mitigated, not proven fixed.
- **F107 — Download / delete saved recording.** What: download the saved recording, restore the latest recording after reload, delete clears stored chunks. Where: Log. Default: —. Status: LIVE.
- **F108 — Always-on Dashcam loop.** What: rolling loop, OFF by default; default 5 minutes, choices 2 / 5 / 10 minutes; separate IndexedDB rolling store, 6-second chunks, automatically deletes chunks older than the loop length. Only runs while the app is open. Where: Ready + Dashcam screen. Default: OFF, 5 min. Status: LIVE (v9).
- **F109 — Pre-stop preserved into the incident.** What: Start stop preserves the loop seamlessly into the incident, labelled "Pre-stop — last X minutes before Start stop", plus the stop itself. Where: Live / Log. Default: —. Status: LIVE (v9).
- **F110 — End stop: keep or discard pre-stop.** What: End stop offers keep (pre-stop + stop as saved incident) or discard (pre-stop loop discarded, only the stop kept). Storage used is shown, with a warning that video loops are much larger than audio. Dashcam resumes after a normal end. Where: End stop. Default: driver chooses. Status: LIVE (v9). Note: Kyle's Dec 9 test log used a 2-minute loop and he discarded the pre-stop — that was his choice, not a bug.
- **F111 — Real Firebase Storage upload (opt-in).** What: chunks upload to `users/{uid}/incidents/{incidentId}/chunk-######` in the default bucket, only when signed in AND "Phone and upload" is picked. Honest upload state in UI and log: queued / uploading / failed, with retry. If upload fails or the user is not signed in, chunks stay locally in IndexedDB and are labelled phone-only — never claimed as uploaded. Where: background during/after a stop. Default: OFF (phone only). Status: LIVE (v9; owner-only Storage rules published Dec 9, 2026).
- **F112 — Recording-only REC strip.** What: the slim navy REC/DASH strip, visible only while a stop or the dashcam is actually recording; hidden, zero height, otherwise. Where: top of the app, all screens. Default: —. Status: LIVE (v12f).
- **F113 — Simulated recording fallback (honest label).** What: if the mic/camera is denied or unavailable, recording is simulated and labelled simulated — it does not pretend to be real. Where: Live / Log. Default: —. Status: LIVE. The Dec 10 review gap is CLOSED in v12l (F183): a loud persistent "NOT RECORDING — mic denied" banner shows on Live and Log whenever recording is simulated, and the Report card Recording row labels it simulated.

## 12. Log / Report card / Stop Score

- **F114 — Incident log (one line at a time).** What: what was said, with each entry carrying its trigger, note, and full wall-clock timestamp (see F117). Log shows one line at a time; rows expand under "Stop details". Where: Log screen. Default: —. Status: LIVE.
- **F115 — Force-stop marks INTERRUPTED.** What: if a stop is force-stopped, the incident is marked INTERRUPTED with the last queued chunk, heartbeat, location, and time. Where: Log. Default: —. Status: LIVE.
- **F116 — Silence periods (5 s+).** What: any silence of 5 seconds or more — no spoken trigger, no app speech, no detected speech/transcript — is logged as its own line, "(Silence — N seconds)", with the timestamp when noted. Under 5 seconds, nothing. A trailing silence is flushed at End stop. Where: Log + downloaded log. Default: on. Status: LIVE (v12j).
- **F117 — One-minute interval timestamps.** What: every log entry carries a full wall-clock timestamp with seconds and timezone (device local timezone, e.g. "Dec 10, 12:45:03 EST"); a MINUTE marker is inserted when each one-minute interval passes. Same format in the app, downloaded log, and share summary. Where: Log + downloads. Default: on. Status: LIVE (v12j).
- **F118 — Stop Score (0–100).** What: shown at the end of a stop, in the log and the report card, with a per-factor breakdown, computed deterministically from only what the app observed/logged — no invented data. Five factors, 20 points each; N/A factors excluded and the score rescaled: (1) reason stated — promptly 20, later 12, not stated 0; (2) early minutes calm — no watch 20, watch then asked for the reason 10, watch no ask 0; (3) complied with orders (body) — 20 if an order was given, N/A if none; (4) search/tests/consent handled clearly — 20 if asked, N/A if never asked; (5) how the stop ended — normal, ladder ≤1: 20, normal after ladder: 10, interrupted: 0. Where: Log + Report card. Default: —. Status: LIVE (v12j). The Dec 10 review gap is CLOSED in v12l (F182) by the honest-renaming option: factors 3–4 are now named for what the app spoke ("Orders given — the app spoke the comply line", "Search, tests & consent — the app spoke a clear decline") and their details state the app cannot confirm what the driver did.
- **F119 — Stop Score disclaimer (fine print).** What: "Stop Score is NOT an official rating. It is a personal reflection / de-escalation review tool only, based only on what this app logged during this stop. It is NOT evidence or proof of wrongdoing by any party involved, has no jurisdiction and no grounds in court, and is not a legal basis for any claim." In fine print under the score and in the log; the share summary carries "Stop Score: NN/100 (not an official rating)". Where: Log + Report card + share. Default: —. Status: LIVE (v12j).
- **F120 — Report card / score card.** What: a "Report card" view from the log screen, and a REPORT CARD section in the downloaded/shared log, pulling together: reason for the stop (the officer's actual words as heard, e.g. "you were going 66 in a 50" as heard at 00:02, or "stated — exact words not recorded (tapped, not heard)", or "Not stated by the officer during this stop" — never invented), date/time with timezone, Stopwatch duration, status, location/route, top speed (Stop Clock), recording, silence count/total, early-stop watch if it fired, Stop Score with factor breakdown and disclaimer, and the full trigger log with timestamps and silences. Where: Log → Report card. Default: —. Status: LIVE (v12j).
- **F121 — "What was said" view.** What: the spoken log with wall timestamps (seconds + timezone) under each entry; custom lines carry the "user-written" label. Where: Log. Default: —. Status: LIVE (v12).
- **F122 — Log download / share / copy.** What: download the log (timestamped filename, F105), share or copy a plain-text incident summary, download the recording. Where: Log. Default: —. Status: LIVE.

## 13. Safety / sharing (live)

- **F123 — Emergency-contact alert (share sheet, nothing sends itself).** What: alert contact screen can text/share/copy an alert with start time and, if enabled, location. Nothing sends automatically — it opens Messages / the share sheet and the driver taps Send. Where: Alert screen. Default: manual. Status: LIVE.
- **F124 — Alert timing choice.** What: alert due at start, at 15 minutes, or at end. Where: Alert screen. Default: —. Status: LIVE.
- **F125 — Long-stop prompt (15 minutes).** What: at 15 minutes into a stop, the app prompts the driver about the alert. Where: Live. Default: 15 min. Status: LIVE. Known gap: the prompt alone does nothing by itself — a real auto-alert needs a server (Twilio, QUEUED — F139).
- **F126 — Auto-upload opt-in + upload queue + heartbeat.** What: opt-in auto-upload with a real Firebase Storage upload queue (F111) and a 15-second heartbeat during a stop. Where: Setup + Live. Default: OFF. Status: LIVE.
- **F127 — Seizure / auto-save design (documented).** What: 5–10-second encrypted chunks (prototype uses 6 s), local-first saving, per-chunk upload queue, hash/sequence manifest, heartbeat, interrupted-stop marking, phone-demand line, and what survives seizure/destruction/no-signal — documented in the matrix PDF appendix (pages 13–14). Where: matrix PDF + app behaviour. Default: —. Status: LIVE as behaviour; the full encrypted-chunk design is in the document, not all of it in code.

## 14. Accessibility / layout / branding

- **F128 — Separate screens, no scrolling.** What: one short Setup question per screen, Back/Next; Live split into Officer said / Tell the officer / Conversation breaking down / End; log one line at a time. Where: whole app. Default: —. Status: LIVE (v3).
- **F129 — Layout fit (portrait + landscape, collapsible).** What: main scrolls internally, footer always visible, `setScreen()` resets scroll to top, safe-area insets, 100dvh/100svh, landscape compact layout (smaller headings/buttons, two-column lists under 520 px height), collapsible sections (Ready Details closed by default, Log "Stop details", About collapsed). Verified 348/348 headless checks (portrait, landscape, desktop). Where: whole app. Default: —. Status: LIVE (v12 fit fix).
- **F130 — StopSpeak logo + wordmark.** What: teal speech bubble with sound waves + white "StopSpeak" wordmark on dark navy (#1c2444), `assets/stopspeak-logo.png` (2736×912). On the sign-in screen (prominent, above "Sign in") and in About; favicon is the same logo. Where: Sign-in, About, favicon. Default: —. Status: LIVE (v12e). Note: the header bar that also showed the logo was removed entirely in v12f as redundant.
- **F131 — Spanish (partial).** What: bundled draft Spanish for the opening and main matrix/custom/passenger lines, flagged draft, English fallback; legal lines are never machine-translated on the fly. Where: Setup + Live. Default: English. Status: LIVE but incomplete — no Spanish for C6, C7, A7, A8, C8, F7, AMB1–AMB6, or the early-watch prompt UI. For public release: translation + legal review.
- **F132 — Voice list incl. Personal Voice.** What: see F029 — on iPhone, a Personal Voice created in Settings > Accessibility > Personal Voice appears if Safari exposes it; Live Speech is an iPhone system feature the app cannot trigger directly. Where: Setup voice picker. Default: —. Status: LIVE (v8). Still to test: real iPhone voice list.

---

# Part 2 — TEST only (separate test pages, NOT in the live app)

## 15. Silent check-in test (test-silent-checkin)

A single self-contained test page (`test-silent-checkin/test.html`, live at the GitHub Pages link above). No Firebase, no sign-in, no network calls, no real contacts messaged. Everything simulated and labelled TEST. The live app is untouched by it.

- **F133 — Silent check-in (no prompt, server holds the deadline in the real design).** What: in the test, a check-in window (5/15/30 min, default 15) with a countdown shown only in test mode ("TEST ONLY — hidden in real use"). In stealth mode nothing appears on the phone at all. Where: test page. Default: 15 min. Status: TEST.
- **F134 — Bank-button hidden dot.** What: a small ordinary-looking dot on the page, only the driver knows it is the check-in; pressing it marks safe silently. Where: test page. Default: —. Status: TEST.
- **F135 — Safe word + duress word.** What: set in test Setup (defaults "heading home" / "all good here"), ordinary-sounding, changeable; typed masked or tapped from a decoy list of 8 ordinary phrases. Safe word = normal all-clear; duress word shows the identical "Marked safe" screen on the phone, but the test log and simulated contacts panel show a duress alert. Wrong word says "not recognised", nothing sent. Where: test page. Default: —. Status: TEST.
- **F136 — Duress PIN.** What: numeric safe/duress PINs (defaults safe 4821, duress 7395), changeable. Where: test page. Default: —. Status: TEST.
- **F137 — Android lock-screen pattern.** What: 3×3 tap grid, safe pattern vs duress pattern (defaults 1-2-3-6 and 1-4-7-8-9), changeable, with Clear. Where: test page. Default: —. Status: TEST.
- **F138 — Triple-tap gesture (stand-in for double-blink).** What: triple-tap the bottom-right corner; labelled as a test stand-in for double-blink, with a note that double-blink is native-only. Where: test page. Default: —. Status: TEST.
- **F139 — Security question.** What: one question + answer set in Setup, with an on-page note that security questions are weak, guessable and forceable — a test option only. Where: test page. Default: —. Status: TEST.
- **F140 — Photo / thumbs-up check-in.** What: attach a photo (stays on device) or tap a thumbs-up, with a note that a photo proves presence, not freedom, and can be forced. Where: test page. Default: —. Status: TEST.
- **F141 — Simulated contacts panel.** What: shows the exact text contacts would receive — safe all-clear, duress alert, not-confirmed-safe heads-up — simulated only, nothing sent. A duress alarm can only be stood down by the contacts (both clicking simulated voice/video confirm, or one if the two-contacts box is unchecked). A later safe mark cannot cancel a duress alarm. Where: test page. Default: —. Status: TEST.
- **F142 — Share picker (driver pre-selects what to share).** What: per-contact toggles for Stop Score, reason, duration, location, etc., with preview; nothing forced. Where: test page. Default: everything OFF except the basic heads-up; Contact 1 gets Stop Score + location. Status: TEST.
- **F143 — Home / destination + ETA with arrival check-in.** What: set home and destination, ETA, arrival check-in, and distress if not arrived by ETA + grace. Where: test page. Default: —. Status: TEST.
- **F144 — Map with route lines + stop pins + last known location.** What: route lines, stop pins (end time + duration), last known location, signal-loss dashed stretch. Where: test page. Default: —. Status: TEST.
- **F145 — Signal-loss handling.** What: freeze last known location, honest stale label, server timer keeps running. Where: test page. Default: —. Status: TEST.
- **F146 — Battery section (both triggers Kyle picked, "all of the above").** What: simulated battery slider; automatic opt-in at adjustable 5/10/15/20% (default 10%) + dead-zone toggle, and a manual "Low battery — send my last location" button. Battery is logged everywhere it applies, including emergency-contact messages. Where: test page. Default: auto 10%, manual available. Status: TEST. Note: iOS Safari cannot read battery from a web page (Battery API unavailable) — real auto-fire needs a native app or the manual button.
- **F147 — Find My / Android lost guidance (in the test page).** What: no public Find My or Find Hub API (verified); iPhone Send Last Location fires at critically low battery (no percentage from Apple); Apple Messages Check In (iOS 17+) already does destination + ETA + 15-min grace sharing location + battery + route only if unarrived — StopSpeak can only remind the driver to start one; contacts fallback icloud.com/find / android.com/find, always "phone's last known location, not the driver". Where: test page notes. Default: —. Status: TEST (guidance only).

## 16. PDF system (test / tooling, not in the app)

- **F148 — Markdown → clean PDF generator.** What: one command (`md2pdf.py`) turns any Markdown file into a styled PDF — A4, 19 mm side margins, navy/teal StopSpeak template, cover page, page numbers, tables that wrap, charts only where the data genuinely supports one. Where: `pdf-system/` in the repo tooling. Default: —. Status: TEST (tooling, not a user-facing app feature). Samples in the zip's source folder: `pdf-system/out/` (README, trigger-gap-list, stop-watch-list, hands-free research report).

---

# Part 3 — QUEUED (researched / planned, not built)

These were asked for or proposed on the Dec 9–10 voice calls and in research. Most here is still not built; entries corrected to LIVE are marked with the version that shipped them.

## 17. Map layers (LIVE in v12n, Dec 10, 2026 — corrected from QUEUED)

- **F149 — ALPR / Flock camera layer.** What: toggleable map layer from the open OpenStreetMap dataset tagged `surveillance:type=ALPR` (DeFlock community — the same source Flocklight, Roadar, Cylect and Blindspot use; there is no official Flock Safety public list). Pin, facing direction / view cone where recorded, operator where known, labelled community-mapped and incomplete — gaps do not mean no cameras. No plate reads, no tracking. Where: Drive/Map screen. Default: OFF. Status: LIVE (v12n, Dec 10, 2026 — corrected from QUEUED; Overpass layer, toggleable, OFF by default).
- **F150 — Speed / red-light camera + speed-trap layer.** What: OSM speed-camera nodes, and/or link out to Waze / Radarbot for live crowdsourced reports. No scraping Waze, no invented API. If no reliable live source, OSM fixed cameras only, labelled clearly. Where: Drive/Map. Default: OFF. Status: LIVE (v12n, Dec 10, 2026 — corrected from QUEUED).
- **F151 — INDOT TrafficWise layer.** What: Indiana's official source for real-time traffic, closures, cameras, travel times, message boards, crashes and work zones (~620 Indiana highway cameras, ~570 from TrafficWise). Verify the official TrafficWise / 511IN feed first; if a usable public feed exists, add closures / work zones / cameras near the route; if not, link out to TrafficWise and note why. Where: Drive/Map. Default: OFF. Status: LIVE (v12n, Dec 10, 2026 — corrected from QUEUED; INDOT WZDx feed, verified 200, plus a 511in.org closures link).
- **F152 — Map-layer rules.** What: layers are toggleable, off by default, for checking before driving — not for use during a stop and not a way to evade law enforcement (plain-language note on the layer screen). Where: Drive/Map. Default: OFF. Status: LIVE (v12n, Dec 10, 2026 — corrected from QUEUED; layers toggleable, OFF by default, with the plain-language note).

## 18. Emergency contacts / mark-safe / possible-danger (F154–F156 LIVE; F153, F157–F160 QUEUED)

From the Dec 10 full-app review + voice call. These are the next build after the P0 fixes (F135–F137).

- **F153 — Multiple emergency contacts.** What: several contacts, each with its own toggle — Auto at start, Auto at end only, or Manual only (default Manual); per-contact location toggle. Where: Setup + Alert. Default: Manual. Status: QUEUED.
- **F154 — Quick-text prompt after the opening line.** What: after the opening line (not at the start), a prompt asking "send a quick text to an emergency contact?" with a 10-second timeout that defaults to NO. Pre-written draft shown before sending. Where: Live, after opening. Default: —. Status: LIVE (v12ac, Dec 10, 2026). Code: `quickText` profile field, `quickText` Setup step (default No), `maybeQuickTextPrompt`, `quickTextHtml`, `quicktext-send` / `quicktext-no` handlers in `index.html` (+ `local-prototype/index.html`).
- **F155 — Mark yourself safe (with exact location + coordinates).** What: a big button on the Log and Report card screens, after the stop ends only, never during, never automatic. Tap + confirm records: "I am marking myself safe — I am not in custody and not incarcerated, as of [date and time with timezone], at [exact location + coordinates + map link]. This is my own statement at this moment. It is not a legal finding, and it is not proof of what happened during the stop." If GPS is unavailable at that second, it uses the last known location and says so clearly. Where: Log / Report card. Default: —. Status: LIVE (v12l/v12n, Dec 10, 2026 — corrected from QUEUED; local mark-safe with timer + hold-to-show-safe. The server-side auto-notify half waits on Twilio, F191).
- **F156 — Possible-danger flag (not "impossible danger").** What: if the driver does not mark safe, after a grace period the status flips to "not confirmed safe — in possible danger", with the time. Only to the driver's chosen auto-notify contacts — never police, never public, never a legal record. Gentle reminder right away on the Log screen, a quiet prompt at 5 minutes (dismissing it counts as clearing, because the driver has the phone and is responding), then the flag flips at 15 minutes, configurable 5/15/30. Contacts get last known location and time, "this is NOT confirmed danger", and instructions to try to reach the driver, and if worried call 911 or the Human Trafficking Hotline (1-888-373-7888), and do not confront anyone. The driver can clear it any time by marking safe late, which sends an all-clear follow-up. Where: Log / contacts. Default: 15 min. Status: LIVE (v12l/v12n, Dec 10, 2026 — corrected from QUEUED; local prompt/flip timer in the app. The automatic alert to contacts is server-side and waits on Twilio, F191; until then the flag shows in the app and in share drafts only).
- **F157 — Location-change tracking while not marked safe.** What: while the driver has not marked safe, track location changes — moved a long way from the stop, moving at driving speed, or the phone going offline and the location going stale — and what each might or might not mean, honestly. Only while the app is open (web limit); shared only with chosen contacts; stops as soon as the driver marks safe. Where: background. Default: —. Status: QUEUED.
- **F158 — Bluetooth disconnect while not marked safe.** What: if a Bluetooth device suddenly disconnects and the driver has not marked safe, note it as a signal (with the honest caveat that disconnects happen for ordinary reasons too). Where: background. Default: —. Status: QUEUED.
- **F159 — Stealth / silent safe-mark (no phone notification).** What: a setting where the phone shows nothing about marking safe — the driver just knows how to check in silently (bank-robbery silent-button model) — because a visible prompt is exactly what an abductor could use against the driver. Where: Setup. Default: —. Status: QUEUED (prototyped in the test page, F133–F141).
- **F160 — Safe-mark verification (anti-forced-mark).** What: a second factor so an abductor cannot simply tap "mark safe" for the driver — safe words, duress words/PINs, patterns, security questions as test options (F135–F139), with the honest note that a forced mark is a real risk and no single check proves freedom. Where: mark-safe flow. Default: —. Status: QUEUED (test options exist; the live flow is not built).

## 19. Sharing / export (F161–F164 LIVE; F165–F166 QUEUED, from the Dec 10 sharing research)

Research report: `stopspeak-sharing-destinations-20261210/report.md` (in the zip). Recommended order:

- **F161 — Share picker + CSV/PDF download (first).** What: one Share screen after a stop — pre-written drafts, the driver's pre-selected share list, a preview of exactly what each contact would receive, Download CSV (one row per stop: date/time, duration, reason, Stop Score, location + Maps link, battery, status, officer name/badge, outcome) and Download PDF (the report card as a clean PDF). Where: Log / Share. Default: nothing shared until the driver chooses. Status: LIVE (v12l/v12n/v12p, Dec 10, 2026 — corrected from QUEUED; share screen with drafts, per-contact previews, Download CSV. No in-app PDF download was found in the code — the report-card PDF exists as separate tooling, §16).
- **F162 — Google Drive export (opt-in).** What: after the stop, upload the finished recording, log, and report card to a StopSpeak folder in Drive, timestamped names, `drive.file` scope only (never full Drive scope), sharing always the driver's action in Drive afterwards. Where: Share screen. Default: OFF. Status: LIVE (v12n/v12p wiring + Cloud Functions deployed Dec 10, 2026 with Google secrets set; `uploadToDrive` is a real resumable upload — corrected from QUEUED. Real-connect live test still owed: no stop has uploaded to Drive from the app yet).
- **F163 — Google Sheets row per stop (server phase).** What: one row per stop via a Cloud Function holding the refresh token (never in the shipped page); unique stop ID to de-dupe retries; offline queue in IndexedDB, sync when back online, honest "not yet saved to Sheets" state. Where: background. Default: —. Status: LIVE (Cloud Function `appendStopToSheets` deployed Dec 10, 2026 with Google secrets set — corrected from QUEUED. Live test still owed: no Sheets row has been appended from a real stop yet; retry de-dupe by stop ID is in the code).
- **F164 — Facebook Share Dialog / WhatsApp / Signal / Telegram / email intents.** What: named buttons on the Share screen — same drafts, different doors; the driver picks the door and the audience each time. Facebook personal-profile posting via API is impossible (publish_actions removed 2018, Groups API removed Apr 2024) — Share Dialog only, driver posts themselves. WhatsApp/Signal/Telegram via share sheet. Where: Share screen. Default: —. Status: LIVE (v12p, Dec 10, 2026 — corrected from QUEUED; Facebook Share Dialog button with preview, plus channel-labelled share buttons for WhatsApp, Signal, Telegram, Messenger, email, and SMS fallback).
- **F165 — Threads API post (server phase).** What: text awareness post with a named-place tag (town/highway, never a precise pin), after the stop, approved with preview. Where: server. Default: —. Status: QUEUED.
- **F166 — Public awareness posts (opt-in, after the fact).** What: a driver-chosen awareness post after a stop — general area, time, type of incident, lesson; anonymised aggregated stop data (dangerous stretches, frequent stop locations); community safety map from open crash data (NHTSA FARS, free, ~18 months behind); public alerts read-only (FEMA IPAWS-OPEN, National Weather Service). Never live, never a precise location, never a child, never a possible-danger flag naming a person. Where: Share screen. Default: OFF, private only. Status: QUEUED.
- **F167 — Never build (sharing).** What: automatic live public posting, posting a precise live location publicly, posting to anyone else's account, scraping, a "Publish to web" Sheet with identifiable stop data, changing a Drive file's sharing from inside StopSpeak, or presenting a share-sheet draft as if it had been sent. Status: explicitly NOT to build.

## 20. Accessibility / invocation alternatives (QUEUED)

- **F168 — Custom wake word / assistant name.** What: let the driver pick their own wake word in Setup ("Bluebird", "Compass", etc.) instead of "StopSpeak", so a spoken command cannot be misheard by the officer as an instruction to them. Where: Setup. Default: "StopSpeak". Status: QUEUED (Kyle raised this Dec 9; no phrase picked yet).
- **F169 — Silent triggers only (no spoken commands).** What: trigger the app with a Bluetooth button, tap, long-press, or on-screen option cards, so the officer hears nothing from the driver except what the app speaks. Where: Ready/Live. Default: —. Status: QUEUED (see also F042 limit).
- **F170 — Gesture / facial-expression triggers (test options).** What: one blink, two blinks, mouth open, circle smile, frown, etc., as hands-free alternatives to saying the app name — to be tested, not picked yet. Note: gestures are a good duress channel but a poor proof of safety; double-blink needs a native camera, not a web page. Where: Setup (test options). Default: OFF. Status: QUEUED (test stand-in exists: triple-tap, F138).
- **F171 — Safe words.** What: ordinary-sounding private words the driver invents (never published examples like "magical carpet ride" — a published code is a compromised code), agreed with contacts in advance, verbally, out of band. Where: Setup. Default: none. Status: QUEUED (test options exist, F135).
- **F172 — Android lock-screen patterns, PINs, security questions.** What: pattern / PIN / security-question check-ins as test options, nothing chosen yet — to be tested, not picked. Where: Setup (test options). Default: —. Status: QUEUED (test options exist, F136–F137/F139).
- **F173 — Widgets / vocal shortcuts.** What: lock-screen widget, home-screen widget, and vocal shortcuts as invocation alternatives. Where: phone OS. Default: —. Status: QUEUED (native work).

## 21. Officer name / badge / body-cam / recording disclosure (F174–F178, F180 LIVE; F179 QUEUED)

Research report: `stopspeak-officer-phrases-20261210/report.md` (919 lines, in the zip). Headline: drivers overwhelmingly ask "What's your name and badge number?" / "Is your body camera on?" / "I'm recording" — and officers answer "[Rank] [Name], [digits]" / "My body camera is on; you are being recorded" / "Stop recording" / "Turn that off". Evidence grades A (attested verbatim) / B (guide/scripted) / C (summarised/re-enacted) are used throughout.

- **F174 — Ask the officer's name + badge number (tap line).** What: a calm optional line the driver can tap — "Officer, may I have your name and badge number, please?" — with a field to record the answer. Where: Live (tap, driver-chosen, never automatic). Default: —. Status: LIVE (v12l, corrected Dec 10, 2026 — was wrongly QUEUED). The line is a tap button on the "Tell the officer…" screen during a stop (`CUSTOM` `officer-name`, `index.html`), and the answer goes in the F175 fields.
- **F175 — Officer name + badge fields in the log / report card.** What: a place in the stop log and report card for the officer's name and badge number. Where: Log / Report card. Default: blank. Status: LIVE (v12l, corrected Dec 10, 2026 — was wrongly QUEUED; the "NO such field" note was stale). Editable fields on the Log screen, shown on the Report card and in the shared log text, "Not recorded" when blank.
- **F176 — Ask if the officer's body cam is on (tap line).** What: "Officer, is your body camera on?" as a driver-chosen tap line. Where: Live. Default: —. Status: LIVE (v12l, corrected Dec 10, 2026 — was wrongly QUEUED). Tap button on the "Tell the officer…" screen (`CUSTOM` `officer-bodycam`).
- **F177 — Recording disclosure (setting, not automatic speech).** What: a setting for how/if the app discloses that the interaction is being recorded — proactive disclosure at the start, or only if asked — with the note that saying you're recording is allowed in Indiana but how you say it matters. The only recording line in the app today is the reply if the officer says "stop recording" (recording for safety). Where: Setup. Default: —. Status: LIVE (v12l, corrected Dec 10, 2026 — was wrongly QUEUED). Setup step "Tell the officer you are recording?" (default No) gates the "I am recording this stop" tap line; nothing is disclosed automatically. For public release: legal review.
- **F178 — Officer-phrase synonyms / phrase fragments.** What: expand the matcher with direct synonyms and fractions of phrases (e.g. "badge" alone, "shield number", "your name?", "body cam on?"), from the Dec 10 research, so it catches how people really say it, not just the formal version. Where: matcher. Default: —. Status: LIVE (v12ac, Dec 10, 2026). Code: new B1 keywords plus additions to A2/A4/A5/B2/D1/E1/F1/F7/G2 in `HF_KEYWORDS`, and log-only `askCaptureMatch` (name/badge and body-cam asks and officer answers, with the research direction guards) in `index.html` (+ `local-prototype/index.html`). Bare “badge” and bare “camera” are deliberately not matched alone — the research says they are ambiguous.
- **F179 — Tone / volume / escalation signals (research, careful).** What: consider phrase fragments, synonyms, tone-of-voice change, speaking faster than usual, a sudden rise in volume, and obscenities as escalation signals — with a clear line: the app must not pretend it can read emotion or predict danger. A loud sudden sound is logged as a loud sudden sound with a time, not labelled a gunshot. Spectrogram/waveform analysis ("pow, pow pow") is a research question, not a claim. Where: Live / Log. Default: —. Status: QUEUED (research).
- **F180 — Small audio visualizer (optional, collapsible).** What: a small, simple visualizer — waveform strip, simple bars, spectrogram strip, soft dim plasma background, or post-stop review waveform with trigger times marked — as a Setup choice, off by default, hideable during a stop, never labelling a sound (a peak is just a peak). Where: Live (small strip) / Setup. Default: OFF. Status: LIVE (v12n, Dec 10, 2026 — corrected from QUEUED; collapsible, OFF by default, waveform / bars / spectrogram / plasma).

## 22. P0 fixes + other queued work (from the Dec 10 full-app review)

- **F181 — Wake Lock (P0).** What: keep the phone awake during a stop so the phone cannot sleep/lock mid-stop and kill recording, listening, and the siren listener. The single most dangerous gap in the review. Where: Live. Default: —. Status: LIVE (v12l, corrected Dec 10, 2026 — was wrongly QUEUED). `requestWakeLock()` on Start stop, re-requested when the page becomes visible, released on End stop; honest "not supported / not allowed" status text when the API is unavailable.
- **F182 — Stop Score fix (P0).** What: factors 3–4 must not give the driver credit for what the app said — either rename the factors honestly or make them driver-confirmed with a quiet "I did it" tap. Where: Log / Report card. Default: —. Status: LIVE (v12l, corrected Dec 10, 2026 — was wrongly QUEUED). Done by the honest-renaming option — see F118.
- **F183 — "NOT RECORDING — mic denied" banner (P0).** What: a loud, persistent banner when recording is simulated (mic/camera denied), so a driver cannot walk away thinking a stop was recorded when nothing was. Where: Live / Log. Default: —. Status: LIVE (v12l, corrected Dec 10, 2026 — was wrongly QUEUED). Red banner on Live and Log whenever `recMode` is simulated; the Report card Recording row also labels it simulated.
- **F184 — Full "yes, end stop" required (P0, trivial).** What: a bare "yes" alone must not end a stop in the 15-second confirm window — require the full phrase. Where: Live. Default: —. Status: LIVE (v12l, corrected Dec 10, 2026 — was wrongly QUEUED). The confirm handler only accepts the full phrase ("yes / yeah / sí" + "end stop" / "terminar la detención"); a bare "yes", "yeah" or officer "yes" does nothing.
- **F185 — Officer name/badge + outcome on the report card.** What: officer name/badge (F175, already live) are reused, not rebuilt; the stop's outcome — citation, warning, arrest, no action, or not recorded — is added after the stop and flows to the log, report card, Drive/Sheet export and share summary; plus tap-to-correct for the reason on the Log and Report card screens (the reason today is the raw speech-recognition transcript; a mishearing becomes an official-looking fact) — the correction is logged with the time and the original as-heard words stay in the log. Where: Log / Report card. Default: —. Status: LIVE (v12aa, Dec 10, 2026). Code: `reasonCorrectHtml`, `stopReasonText`, `reason-save` handler, `sheetsRowForStop` notes, `summaryMessage` in `index.html` (+ `local-prototype/index.html`).
- **F186 — Keep recordings up to a size limit you set.** What: only the latest recording was kept — a second stop overwrote the first (v12aa kept the last 3 by count). Now recordings are kept by TOTAL SIZE, not by count: newest first until they add up to the size limit the driver sets in Setup (free-form number + MB/GB, default 1 GB, no app maximum — local storage on this phone costs nothing), then the oldest WHOLE recording is dropped to make room, never half a recording. Each recording is labelled by stop date/time and size with its own Download and Delete on the Ready screen, which shows total used / cap. If one recording alone is bigger than the cap it is kept anyway and the app says so; if the phone storage quota is hit the app says so instead of silently dropping anything. Where: storage / Ready / Setup. Default: 1 GB. Status: LIVE (v12ab, Dec 10, 2026). Code: `recLimitNum`/`recLimitUnit` profile fields, `recLimitBytes`, `recLimitLabel`, `savedRecordingsBytes`, `pruneSavedRecordings`, `deleteIncidentFromDb`, prune in `persistChunkOnce`, `recLimit` Setup step in `index.html` (+ `local-prototype/index.html`).
- **F187 — Spanish completion.** What: Spanish for C6, C7, A8, C8, AMB1–AMB6, and the early-watch prompt UI (English fallback where a field is missing). Where: Live. Default: —. Status: LIVE (v12v/v12x, Dec 10, 2026 — corrected from QUEUED). A7 and F7 are log-only rows with no spoken line, so there was nothing to translate for them. For public release: translation + legal review.
- **F188 — Confirm before speaking free-dictated lines.** What: free-text lines the driver dictates should be confirmed before the app speaks them (a mishearing spoken aloud cannot be taken back). Where: Live. Default: —. Status: LIVE (v12ac, Dec 10, 2026). Code: `askConfirmOwn`, `confirmOwnSpeak`, `confirmOwnCancel`, `confirm-own` view, `confirm-own-speak` / `confirm-own-edit` / `confirm-own-cancel` handlers in `index.html` (+ `local-prototype/index.html`). A Setup toggle (v12ad, default ON) lets the driver turn the confirmation off for testing.
- **F189 — Practice stop (fuller).** What: a fuller rehearsal mode for a stop before a real one. Where: Setup. Default: —. Status: LIVE (v12ac, Dec 10, 2026). Code: `PRACTICE_SCRIPT` (A1/A2/A5/B1/C2/F7), `PRACTICE_TRY` (B3/D1/A8), `practiceCurrent`, `practice` view and handlers, `practice-open` button on Ready in `index.html` (+ `local-prototype/index.html`).
- **F190 — Real Bluetooth-button + lock-screen start.** What: a real Bluetooth button trigger and a real lock-screen widget, replacing the labels that only call Start stop today (F042). Native work. Where: phone OS. Default: —. Status: QUEUED.
- **F191 — Server auto-SMS (Twilio).** What: truly automatic alerts via a server (Cloud Function + Twilio, ~$0.013/text, $1.15/month for a number, A2P 10DLC registration) — the only way to get an alert with no driver tap. Never from the web client. Where: server. Default: —. Status: QUEUED.
- **F192 — Native app (iOS/Android).** What: the only way to get reliable hands-free on iPhone, real speaker separation (officer vs driver by voice, with enrollment), background GPS, real geofence, Bluetooth-button trigger, Personal Voice authorisation, Apple Translation / ML Kit Translate, and battery reading on iOS. Where: App Store / Play. Default: —. Status: QUEUED.
- **F193 — Privacy / no-data-sale disclaimer.** What: a written disclaimer that StopSpeak will not sell any data it collects, shown at sign-up, in the same pattern as similar apps' sign-up disclosures (location, recordings, no sale). Where: Sign-in / Setup. Default: —. Status: LIVE (v12ac, Dec 10, 2026). Code: disclaimer box shown only when creating an account (v12ae, Dec 10, 2026 — removed from the sign-in screen, which now shows basics only), a Privacy row in About, and a short FAQ in About in `index.html` (+ `local-prototype/index.html`). Facebook sign-in button hidden from the sign-in screen until the Meta app is connected (v12ae); Meta app created + Firebase provider enabled Dec 10, 2026 (App ID 1144001545000723, Development mode, admins/testers only) and the button restored in v12af. Draft wording — final disclaimer needs attorney review before public release.
- **F194 — Background behaviour (researched).** What: playing sound does NOT keep the phone unlocked or the screen on, and does not keep recording/listening going once the app is in the background or the screen locks. Only the Screen Wake Lock keeps the screen on while the app is visible; everything else pauses. Where: whole app. Default: —. Status: QUEUED (research; Wake Lock is F181).

## 24. v12ag — transcript phrases + cancel window (LIVE, Dec 10, 2026)

From the 10-stop transcript bundle (`docs/research/traffic-stop-transcript-bundle-2026-12-10.md`) and Kyle's 2-second cancel request the same day.

- **F201 — AMB7 "for our safety" mirror (silent-until-pick).** What: when the officer says "for our safety" / "for my safety" / "officer safety" (verbatim in transcripts 4 and 7), the app logs it and offers the mirror line as a tap choice — never auto-speaks, because the officer usually says it mid-order and the app speaking over them would be bad. Options: (1) "For our safety, my hands are visible." (2) "Understood, Officer. I will keep my hands visible." Both EN + ES. Collision guard: pat-down / step-out wording still fires C3 / the step-out trigger, not AMB7. Where: matcher (AMB, silent). Default: —. Status: LIVE (v12ag, Dec 10, 2026). Attorney review owed before public release (new wording + Spanish draft).
- **F202 — Transcript tap lines (driver-chosen).** What: three new tap lines on the "Tell the officer…" screen, EN + ES, never automatic. (a) Hands-visible / may-I-reach: "With respect, my hands are visible. May I reach for my license?" (b) Soft refusal: "In good faith, I would like to keep my answers short. I am happy to provide ID and documents." (c) Passenger refusal (passenger mode only): "In good faith, I am a passenger. I would prefer not to provide ID. I will follow your lawful instructions." Where: Live (tap). Default: —. Status: LIVE (v12ag, Dec 10, 2026). Attorney review owed (new wording; passenger line's source transcript is California — confirm the Indiana position).
- **F203 — Weapons-narration tap line (gated).** What: a driver-chosen tap line narrating a firearm calmly, built from the driver's own profile location: "With respect, officer, I have a firearm [at location]. How would you like me to proceed? My hands are visible." Shown only when the firearm setting is not "never" (same gate style as recording-disclosure). No knife mention — the app has no knife field. Where: Live (tap). Default: hidden unless opted in. Status: LIVE (v12ag, Dec 10, 2026). Attorney review owed.
- **F204 — C6 "kill the engine" + F7 sequencing note.** What: "kill the engine" / "kill your engine" added to the C6 matcher ("turn off the engine" family). The F7 help now notes "am I free to go" works best after ID and documents are already provided, not as the first thing said (bundle finding 5). Where: matcher / help. Default: —. Status: LIVE (v12ag, Dec 10, 2026).
- **F205 — Two-second cancel window before speaking.** What: before any line the app speaks on its own (matched-trigger lines + opening), it shows the exact line with a 2-second countdown and a large Cancel button; tap Cancel or say "StopSpeak, don't speak it" / "cancel" and the line never speaks, logged as CANCELLED with trigger id + time. After 2s with no cancel it speaks as normal. Scope: NOT driver-tapped lines (already deliberate) and NOT dictated lines (F188 confirm screen already asks). Setup toggle "Pause 2 seconds before speaking", default ON, profile-saved, labelled with what OFF means. Countdown UI bilingual (EN/ES, draft). Where: Live / Setup. Default: ON. Status: LIVE (v12ag, Dec 10, 2026). Headless: 140/140 checks pass both files (harness `~/workspace/smoke-v12ag.js`). Phone test still owed (tap Cancel, voice cancel, toggle OFF feel).

## 23. Research reports (no build, for reference)

- **F195 — Hands-free / competitor research (Dec 9).** What: 12 apps + 9 others compared (StopGuide, Rights Advisor, Invoked, Pullover Prep, TurnSignl, Attorney Shield, SafeStops, Virtual Traffic Stop, Make It Home Safe, Traffic Stop Assistant, CalmStop, CopStopReady, ACLU Mobile Justice, etc.); headline: no existing traffic-stop app listens for the officer's words and speaks a pre-verified response aloud, hands-free, with no generative AI during the stop. Report: `traffic-stop-apps-hands-free-voice-20261209-1350/report.md` (in the zip). Status: RESEARCH.
- **F196 — Location / social / public research (Dec 10).** What: no legitimate public service pings someone else's phone by number alone; Find My / Google Find Hub have no public location API; Glympse is the one genuine public location-sharing API (pricing/signup unverified); Twilio SMS is the recommended server path; Noonlight/RapidSOS dispatch police (contract only); AirTags/Tile have no GPS and no public API. Social: share sheet is the honest alpha route ($0, no server); Threads is the best social API (server phase); Facebook personal-profile posting via API is impossible; Instagram needs a Professional account and has no location stickers on Stories via API. Report: `stopspeak-location-social-public-20261210/report.md` (in the zip). Status: RESEARCH.
- **F197 — Sharing destinations research (Dec 10).** What: Sheets (CSV now, Apps Script interim, Sheets API v4 server phase), Drive (drive.file scope only), Facebook (Share Dialog only), Instagram (Professional only), WhatsApp (share sheet, strongest private channel), Telegram, Threads, X ($0.015/post, $0.20 with a link), TikTok (lowest priority), Snapchat (no API), Signal (share sheet), email (mailto, boring and reliable). Report: `stopspeak-sharing-destinations-20261210/report.md` (in the zip). Status: RESEARCH.
- **F198 — Officer phrases research (Dec 10).** What: name/badge, body cam, recording disclosure — verbatim driver and officer phrases with evidence grades A/B/C and sources (Bodycam Map, court records, news). 919 lines. Report: `stopspeak-officer-phrases-20261210/report.md` (in the zip). Status: RESEARCH.
- **F199 — Stop watch list (Dec 9).** What: 20 full traffic stops to watch, ~72 officer phrases logged (covered ~38, v12 ~24, gap ~10), routine stops first, YouTube over-samples escalations. File: `stop-watch-list.md` (in the zip). Status: RESEARCH.
- **F200 — Trigger gap list.** What: the full conversational gap record with sources, mapping, and review flags (C6/C7, AMB1–AMB6, custom triggers). File: `trigger-gap-list.md` (in the zip). Status: RESEARCH (record, not a feature).

---

## Feature count

- **LIVE:** **164 features** (F001–F132, plus the Dec 10 corrections: F154, F174–F189, F193, F149–F152, F155–F156, F161–F164, F180, F201–F205).
- **TEST only:** F133–F148 = **16 features**.
- **QUEUED:** **19 features** (F153, F157–F160, F165–F166, F168–F173, F179, F190–F192, F194 — including F167, explicitly never to build).
- **RESEARCH:** F195–F200 = **6 reports**.
- **Total numbered items: 205.**

Counts by area: Sign-in 7 · Setup/Profile 26 · Ready 11 · Live stop 13 · Siren 4 · Hands-free 9 · Map/Drive 6 · Trigger matrix 13 · Ambiguous/Custom 8 · Early watch 3 · Recording/Dashcam 13 · Log/Report card/Score 9 · Safety/sharing (live) 5 · Accessibility/layout/branding 5 · Silent check-in test 15 · PDF system 1 · Map layers 4 · Contacts/mark-safe 8 · Sharing/export 7 · Accessibility/invocation 6 · Officer name/badge 7 · P0 + other queued 14 · Research 6.

## Known limits (honest, as of Dec 10, 2026)

1. Hands-free does not work on iPhone Safari — Chrome/Android only in this web build.
2. The web cannot tell officer from driver by voice — no voiceprint / speaker ID; separation is by the wake word only.
3. The web cannot run in the background or with the screen locked — recording, listening, and siren listening all stop (Wake Lock, F181, is LIVE: it holds the screen on while the app is visible; it cannot hold it once the app is backgrounded or the screen locks).
4. Recordings are kept up to the size limit the driver sets in Setup (F186 LIVE, v12ab; default 1 GB, any size, no app maximum); the oldest whole recording is dropped when full, never half a recording.
5. Spanish is complete for the trigger lines (F187 LIVE, v12v/v12x) — draft translations, attorney review owed before real use.
6. Simulated recording exists when the mic/camera is denied, labelled by a loud persistent banner on Live and Log and as simulated on the Report card (F183 LIVE).
7. The Stop Score factors 3–4 now honestly say they score the app's spoken line, not a confirmed driver action (F182 LIVE).
8. "Bluetooth" and "Lock screen" start buttons are labels, not real features (F190 queued).
9. Real Google sign-in on iPhone, real siren detection in a car, real MP4 opening on iPhone, and real-voice triggering in a car have not been proven on Kyle's phone — headless verification only.
10. The 19-page matrix PDF has not been updated with v12/v12b/v12c/v12j — `trigger-gap-list.md` is the record until a new appendix is added.
11. Attorney review is set aside until public release, per Kyle (Dec 10). Nothing in this list is legal advice, and no line in it should be treated as final legal wording.

## What is in the zip

`stopspeak-documents-2026-12-10.zip` contains: this feature list (Markdown + PDF), the three source PDFs (matrix, onboarding, architecture), `trigger-gap-list.md`, `stop-watch-list.md`, the repo `README.md`, the four research reports above (hands-free, officer phrases, location/social/public, sharing destinations), the PDF-system samples, and the screenshots in `shots/` (11 PNGs). No recordings, no credentials, no `.env` files.
