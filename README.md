# StopSpeak

**Working name: StopSpeak** — previously called Traffic Stop Assistant. Trademark check (USPTO) still pending; do not treat the name as cleared until that check is done.

A hands-free app that speaks for a driver during a traffic stop, so the driver can
keep hands on the wheel and look straight ahead.

Built with Jonah Levi Sands, starting Indiana-first. The app uses deterministic,
pre-verified responses to common officer statements — not generative AI — so the
wording never changes on the fly.

**This is a prototype and a draft for attorney review. It is not legal advice,
and it is not a lawyer.** The legal wording in it is based on research into
Indiana law as of December 8, 2026, and still needs an Indiana criminal defense
attorney to vet it before any real use.

## Local prototype (local storage only)

There is a local-storage-only prototype in `local-prototype/` — same v11 app,
no sign-in, no upload, recordings stay in IndexedDB on the device:
https://stopspeak.netlify.app/local-prototype/

## Profile persistence (v11)

Your setup profile is now saved, so signing in with Google (or reloading)
no longer resets Setup. It is saved on every change and when you finish
Setup, and loaded back on page load and on sign-in:

- **Primary store: `localStorage` key `stopspeak-profile-v1`** — always works,
  signed in or not, survives reload. A saved profile that was finished goes
  straight to Ready; a half-finished one reopens Setup with your answers
  pre-filled.
- **Cloud sync: Firestore document `users/{uid}/profile/main`** — written
  only when signed in. If the cloud copy is newer it wins; if the local
  copy is newer it is pushed up. Nothing is ever overwritten with defaults.
- **"Edit profile"** on the Ready screen reopens Setup in edit mode with
  all current values pre-filled — change one thing and it saves, no need to
  redo every step. Back on the first step in edit mode returns to Ready.

One honest note: profiles saved before v11 were never stored anywhere, so
the first run after v11 asks for Setup **one last time** — after that it
sticks.

## Recording files (v12)

Kyle could not open a downloaded `.webm` recording on iPhone. Cause:
the recorder preferred WebM (VP9/VP8 + Opus) first and MP4 last, so
Chrome recorded WebM — and iOS Safari / Files only plays WebM from
iOS 17.4, older iPhones refuse it, and MediaRecorder WebM has no
duration/seek index, so some players reject the file outright.

- **Format now: MP4 (H.264/AAC) first** — Safari records it natively
  since 14.1 and it opens in iOS Files/Photos; Chrome 130+ records it
  too. WebM is the fallback when a browser cannot record MP4, and the
  download extension always matches the recorder's actual mimeType.
- **Compression: video capped at 720p / 24 fps, ~1 Mbps video +
  64 kbps audio.** Kyle's test log was 58.8 MB for 3:52 of video+audio
  (~2 Mbps); at this cap the same stop is ~30 MB, and each 6-second
  chunk is ~0.8 MB instead of ~1.5 MB.
- **Timestamped filenames:** `stopspeak-2026-12-09-0859-recording.mp4`
  (or `.webm`) and `stopspeak-2026-12-09-0859-log.txt`, local time from
  the stop start time. The log itself also now has a Date line.
- **"Some not saved":** no single smoking gun in the code — no error
  was logged or stored, so the exact failure is unknown. Most likely
  cause is IndexedDB write pressure from large uncompressed video
  chunks plus the dashcam loop writing to the same database. This
  version halves chunk size and retries each failed chunk write once
  after 400 ms; a chunk that still fails stays in memory and is
  included in the download, and the log now says how many were not
  saved and the last error name, instead of just "some not saved".

Phone test still owed: can Kyle open the downloaded MP4 in Files /
Photos on his iPhone, and does a real stop still show "some not saved"?

## Trigger matrix expansion (v12)

Kyle tested the app speaking as the officer and some lines did not
register but should have. The hands-free matcher was expanded from real
traffic-stop language (bodycam/dashcam transcripts, police training
guides, court cases, "what police say" sources — see
`trigger-gap-list.md` for the full list with sources).

- **Keyword phrases: 166 → 434.** Softened search requests ("do you mind
  if I take a look", "pop the trunk"), speed questions, window/engine
  orders, high-risk movement orders, Miranda, K-9, "stop recording me",
  "if you don't cooperate", and dozens more variants now match.
- **Two new tap triggers: C6** ("Roll down your window / turn off the
  engine") **and C7** ("Turn around / walk backwards / hands behind your
  back"), both COMPLY lines. Combined arrest phrases ("hands behind your
  back, you're under arrest") score under F3, never as a movement order.
- **Ambiguous pieces (AMB1–AMB5):** fishing small talk, "you seem
  nervous", "just a couple questions", "is there a reason…?", "how fast
  were you going?" have no single safe answer, so the app shows 2–3 calm,
  collected replies to choose from (tap, or "StopSpeak, option 2") and
  stays silent until the driver picks. B1/B4 small-talk and speed phrases
  moved here from the fixed matcher.
- **Custom triggers (up to 10):** Setup has a "Your own triggers?" step —
  "When the officer says [___], I want the app to say [___]" — saved with
  the profile (localStorage + Firestore), editable/deletable, matched by
  the same fuzzy matcher (custom wins ties), labelled user-written, not
  attorney-reviewed, in Setup, the tap list ("Yours" group), and the log.
- **Log labels:** each "What was said" entry now carries its note, so a
  custom line shows as user-written in the log view and the downloaded log
  text too.

Attorney review owed for the C6/C7 lines, all five AMB option sets, and
the mapping itself. The 19-page matrix PDF has **not** been updated with
any of this — a new appendix page is owed; `trigger-gap-list.md` is the
gap record until then. Spanish translations for C6/C7 and AMB1–AMB5 do
not exist yet (English fallback applies).

## Speaking rate slider (v12d, Dec 10, 2026)

Kyle asked for the speaking rate to be a variable the user selects on a
slider. It is now a Setup step ("How fast should it speak?", right after
"Choose a voice") and also changeable on Ready, under Details.

- **Range 0.5×–1.5×, step 0.01, default 0.88× (Calm).** Labels: ≤0.60×
  Slow, ≤0.95× Calm, ≤1.10× Normal, above that Fast. The value shows
  live as you drag, e.g. "0.88× — Calm".
- **"Hear it at this rate"** speaks the opening's first line ("Officer,
  hello. Please give me a moment.") at the chosen rate, with the chosen
  voice — so the user hears exactly what the officer will hear.
- **Saved with the profile** (`profile.speechRate`, in
  `stopspeak-profile-v1` localStorage + Firestore `users/{uid}/profile/main`),
  so it survives reload and sign-in. Old profiles without a rate keep
  the 0.88 default.
- **Applies to every spoken line** — opening, trigger lines, AMB options,
  custom triggers, early-stop watch suggestion — through
  `effectiveSpeechRate()`. No hard-coded 0.88 remains in the speech path.
  The de-escalation ladder still caps the rate at 0.82 on step 1, however
  fast the user set it. Live screen has no slider on purpose: changing
  the rate mid-stop is a distraction; set it before the stop, and Repeat
  re-speaks at the chosen rate.

## Google sign-in fixed on iPhone — redirect, not popup (v12g, Dec 10, 2026)

Kyle tapped "Sign in with Google" on his iPhone and got a blank page at
`just-genius-423911-r8.firebaseapp.com` saying "The requested action is
invalid." Root cause: the app used `signInWithPopup` as the primary path
everywhere. On iOS Safari and in in-app browsers (WKWebView — e.g. the
Muse in-app browser) `window.open` opens as a separate tab with no opener
link back to the app, so the Firebase auth handler at
`just-genius-423911-r8.firebaseapp.com/__/auth/handler` cannot post the
result back. It renders its generic "The requested action is invalid."
page and strands the user on firebaseapp.com, with no error shown in the
app and no way back to StopSpeak.

- **iOS / in-app browsers now use `signInWithRedirect` first**
  (`googleSignInNeedsRedirect()`: iPhone/iPad/iPod, iPadOS, Chrome/Firefox/
  Edge on iOS, and in-app WebViews such as Muse/Facebook/Instagram).
  The handler then redirects straight back to `stopspeak.netlify.app`
  (already an authorized domain), so the user is never stranded on
  firebaseapp.com. Popup is kept only on desktop browsers, where
  `window.open` keeps its opener; popup-blocked still falls back to
  redirect there.
- **Redirect return is handled honestly:** `getRedirectResult()` is now
  read on load (its success result was previously ignored). A
  sessionStorage flag (`stopspeak-auth-redirect`) marks a redirect in
  flight, so the app shows "Completing Google sign-in…" while it
  resolves, and "Google sign-in didn’t complete. Try again, or continue
  without signing in." if it comes back with no user — never a blank
  page. New error lines for `auth/operation-not-supported-in-this-environment`
  (open in Safari, or continue without signing in),
  `auth/redirect-cancelled-by-user`, and `auth/web-storage-unsupported`.
- **Sign-in screen** shows "On iPhone, Google sign-in opens Google, then
  returns you to StopSpeak." under the Google button on iOS.
- **No Firebase Console change needed:** `stopspeak.netlify.app` is
  already an authorized domain and the redirect returns to the page the
  app was loaded from. Caveat: Google may refuse OAuth inside some
  embedded WebViews entirely — then the honest fallback is opening
  StopSpeak in Safari (share → Open in Safari), email sign-in, or
  continuing without signing in. Real Google sign-in on an iPhone cannot
  be proven headlessly; Kyle's phone test is still owed.
- Verified 25/25 headless with a stubbed Firebase Auth (see
  `fit-work/verify_v12g.mjs`): iPhone UA → redirect called, popup never
  called, flag stored; redirect-return with no user → honest message,
  flag cleared; redirect-return with a user → moves to Setup; desktop UA
  → popup first, redirect as fallback; Continue without signing in still
  works; no console exceptions, no overflow.

## Siren auto-start, 3-second cancellable countdown (v12h, Dec 10, 2026)

Kyle: when emergency sirens of any kind are heard through the
microphone, start a 3-second countdown that begins recording as
though a stop has begun — only in an active listening environment,
toggle on/off by the user, and the countdown can be cancelled if it
is not the driver's stop or not in their interest.

- **Toggle, OFF by default:** "Siren auto-start?" in Setup (after
  Hands-free) and on Ready. Saved with the profile (localStorage +
  Firestore), so it survives reload and sign-in.
- **Active listening only:** it listens only while the app is open,
  starting when the driver reaches Ready with the toggle on, and
  resuming after a stop ends. It never runs in the background when
  the app is closed — the web cannot do that. It never auto-starts
  while already in a stop. It reuses the dashcam mic stream when the
  dashcam is already recording; otherwise it opens its own
  audio-only mic stream. Mic denied → honest "microphone was
  denied" status, never a pretence of listening.
- **Detection — a heuristic, not a certified siren detector:**
  a strong narrowband tone sweeping in 600–1500 Hz, sustained
  ~2–3 seconds (at least 15 tonal frames, range ≥200 Hz, at least
  2 direction reversals or ≥800 Hz total movement — wail, yelp and
  hi-lo all fit). It WILL miss some real sirens (quiet, distant,
  doppler-shifted, drowned out by road noise) and it WILL
  false-trigger on music, horns, or a passing ambulance that is not
  stopping the driver. That is stated in Setup, Ready, About and
  the code — never described as a certified detector.
- **Countdown:** a full-screen overlay — "Siren heard — Starting
  a stop in 3… 2… 1…" — with a large Cancel button. Cancel does
  nothing and logs nothing as a stop, and suppresses re-triggering
  for 15 seconds. If hands-free is on and SpeechRecognition is
  supported, "StopSpeak, cancel" also cancels (the button is the
  cancel path on iPhone, where Safari has no SpeechRecognition).
  If not cancelled in 3 seconds, it calls the existing `startStop()`
  path exactly as if the user tapped Start stop — recording, GPS,
  opening line, dashcam pre-stop preserved. After an auto-start,
  re-triggering is suppressed for 60 seconds.
- **Verified 26/26 headless** (`fit-work/verify_v12h.mjs`, fake mic,
  simulated tonal peaks labelled simulated): toggle on/off persists,
  constant 900 Hz tone does not trigger, wail sweep triggers the
  countdown, Cancel stops it with no stop started, cancel cooldown
  suppresses an immediate re-trigger, letting the countdown finish
  starts a stop ("Siren auto-start"), listening resumes after End
  stop, toggle off means detection does nothing, landscape fit,
  no console exceptions. Real siren detection in a car is NOT proven
  headlessly — Kyle's phone test is still needed.

## Stopwatch — the stop timer renamed (v12i, Dec 10, 2026)

Kyle, on a voice call: call the feature that tracks the time for
the stop the Stopwatch.

- **Name:** Stopwatch is the name for the elapsed time of the
  stop. CORRECTION (Dec 10, voice call): "Stop Clock" is NOT the
  stop timer — it is the mph speedometer (see v12j below). Any
  earlier wording that put Stop Clock on the timer was wrong and
  has been fixed.
- **Where it appears:** a "Stopwatch" label above the timer on the
  Live screen, "Stopwatch" instead of "Length" in the log's Stop
  details, "Stopwatch 03:52" in the share screen subtitle, and
  "Stopwatch: 03:52" in the alert message, the share summary, and
  the downloaded log. Also noted in About.
- **Behaviour unchanged:** it still counts up from Start stop,
  same timer, same code — only the label/name changed.

## Silence log, minute timestamps, Stop Score, report card, Stop Clock (v12j, Dec 10, 2026)

- **Stop Clock (CORRECTION):** the mph speedometer on the Drive
  screen is now labelled "Stop Clock". It shows current speed in
  mph while driving; top speed is kept in the stop log and report
  card. It is not the stop timer — that is the Stopwatch.
- **Silence in the log:** any period of silence lasting 5 seconds
  or more is logged as its own line, "(Silence — N seconds)", with
  the timestamp when it was noted. Silence means no spoken
  trigger, no app speech, and no detected speech/transcript in
  that window. Silences under 5 seconds are not logged.
- **One-minute timestamps:** every log entry carries a full
  wall-clock timestamp with seconds and timezone (e.g.
  "Dec 10, 12:45:03 EST", device local timezone), and a MINUTE
  marker is inserted when each one-minute interval passes. The
  same format is used in the app, the downloaded log, and the
  share summary.
- **Stop Score (0–100):** shown at the end of a stop, in the log
  and in the report card, with a factor breakdown. Factors, each
  0–20, from only what the app observed/logged: reason stated
  (promptly / late / not stated), early minutes calm (no
  early-stop watch, or watch then asked for the reason), orders
  complied with (only if an order was given), search/tests/consent
  handled clearly (only if asked), how the stop ended. Factors
  that did not come up are marked N/A and excluded, and the
  score is rescaled over the applicable factors.
- **Disclaimer, in fine print under the score and in the log:**
  the Stop Score is NOT an official rating, is a personal
  reflection / de-escalation review tool only, is NOT evidence or
  proof of wrongdoing by any party, has no jurisdiction and no
  grounds in court, and is not a legal basis for any claim.
- **Report card:** a new "Report card" view from the log screen,
  and a REPORT CARD section in the downloaded/shared log. It
  pulls together what the app already knows: reason for the stop
  (the officer's actual words as heard, or "stated — exact words
  not recorded", or "Not stated" — never invented), date/time
  with timezone, Stopwatch duration, location/route, speed
  (top speed, Stop Clock), the trigger log with timestamps and
  silence durations, the early-stop watch if it fired, and the
  Stop Score with its factor breakdown and disclaimer.
- **Verified headlessly** (`fit-work/verify_v12j.mjs`): see below.
  Real-voice / real-car behaviour is NOT proven headlessly —
  Kyle's phone test is still needed.

## Header bar removed entirely (v12f, Dec 10, 2026)

Kyle's next screenshot: the header now showed a small StopSpeak logo, and
the sign-in screen below showed the same large logo again — redundant.
So the header bar is gone entirely, not just hidden: no `<header>`
element in either file, no brand-logo in the header, no screen-name
span. Content moves up and gains the ~52px the header took.

- **Sign-in screen:** the large logo above the single "Sign in" heading
  stays — that is where the logo belongs.
- **About screen:** the logo at the top of the About collapse stays.
- **Ready / Live / Setup:** no duplicate logo added — the `<h1>` /
  screen title is enough.
- **REC pill preserved:** the only functional thing in the header was
  the REC/DASH indicator. It now lives as a recording-only strip
  (`#rec`, first child of `.app`, right after the local-prototype
  banner in the local copy): `display:none`, zero height, unless a
  stop or the dashcam is actually recording, when it shows as a slim
  navy strip. `setScreen()` no longer writes a screen name anywhere,
  and `main` takes the top safe-area padding the header used to
  provide. Verified 34/34 headless (see `fit-work/verify_v12f.mjs`).

## Logo + redundant "Sign in" header fixed (v12e, Dec 10, 2026)

Kyle sent a phone screenshot: the app bar at the top said "Sign in" and
the large heading below also said "Sign in". The header was repeating
the screen name on every screen, not just sign-in.

- **Header now shows the StopSpeak logo** (`assets/stopspeak-logo.png`,
  teal speech bubble + white "StopSpeak" wordmark on dark navy) on
  every screen, 32px tall (26px on short/landscape screens). The old
  screen-name text is kept, visually hidden, so `setScreen()` still has
  somewhere to write it — it is no longer visible.
- **Sign-in screen:** the logo appears prominently above the single
  "Sign in" heading (320px wide on portrait, 240px on landscape).
- **About screen:** the logo appears at the top of the About collapse.
  Ready's header is the logo — no extra copy there.
- **Favicon** is the same logo. The local prototype uses
  `../assets/stopspeak-logo.png` (it lives in a subfolder).

## Early-stop escalation watch + calmer opening (v12c, Dec 9, 2026)

Kyle shared the Eberhardt study (Sep 10, 2024): the first 45 words / first
~27 seconds of a stop predict escalation (handcuff, search, arrest) with
over 70% accuracy. Two cues: the officer quickly begins giving orders, and
the officer does not explain the reason for the stop. Stops that ended in
escalation often *began* in escalation.

- **Early-stop watch:** if 2 order triggers (C1/C2/C3/C6/C7/C8/G2) fire in
  the first 30 seconds with no reason stated yet (A7), the app shows a
  suggested calm ask-reason line (A5: "I do not know, Officer. Please
  tell me.") for the driver to tap — or dismiss. It is **never spoken
  automatically**, and it is logged as a watch event. This is a prompt,
  not a prediction or a diagnosis of the officer. Thresholds
  (30 seconds, 2 orders) are configurable in code (`EARLY_WATCH`).
  If the reason is stated first (A7), no prompt appears.
- **Opening line was rushed and cut short — fixed.** Two causes found:
  (1) the firearm line fired on a fixed 3-second timer while the
  ~20-second opening was still speaking, and `speakWith()` cancelled
  whatever was playing; (2) hands-free listening started the instant
  the opening began, so a matched officer line could cancel it too.
  Now lines are **queued** behind a line already speaking instead of
  being cancelled, listening starts only after the opening finishes,
  and the firearm line fires 800 ms after the opening ends. Speech rate
  is 0.88 (calm) for all lines.
- **Opening line itself is fuller:** "Officer, hello. Please give me a
  moment. I am using a communication aid, so I can keep my hands on the
  wheel. … Please give me one instruction at a time." (Spanish likewise.)
  New wording — attorney review owed.

Verified headlessly 46/46 (main + local prototype + firearm-opening run):
3 orders in 30 s with no A7 → prompt appears, A5 not spoken, watch event
logged, tap "Say it" speaks A5; reason stated first → no prompt; opening
plays fully at rate 0.88 with zero cancels; queued lines play in order;
firearm line comes after the opening, never cuts it. Kyle's phone test
still owed: does the opening now sound calm and complete in a car?

## Watch-list gaps folded in (v12b, Dec 9, 2026)

Kyle said "Fold in" — the 5 gaps from `stop-watch-list.md` are now in the app:

- **GAP 1 — A7, log-only:** officer *states* the reason/speed ("You were going 66 in a 50"). No spoken reply — the app logs the stated reason/speed silently. A5 stays the driver *asking* why.
- **GAP 2 — AMB6:** criminal-history fishing ("Have you ever been arrested? / Are you on probation or parole? / Do you have any warrants?"). No single safe answer, so like AMB1–AMB5 the app shows 3 calm replies to choose from and stays silent until the driver picks. All three decline; none answers with history.
- **GAP 3 — C8:** "Come sit in my patrol car" / "Step out and come with me" — "I will come as instructed. Am I being detained?" COMPLY line.
- **GAP 4 — A8:** insurance on the phone ("Can you pull it up on your phone?") — "I will show my insurance on my phone. I do not consent to a search of my phone." Show, do not hand over, do not unlock for anything else.
- **GAP 5 — F7, log-only:** officer says you're free to go ("You're good to go"). No spoken reply — logs the closing words and end time. Note: F2's matcher keywords for the officer closing were moved to F7, because F2 is the *driver asking* "Am I free to leave?" — hearing "you're free to go" used to fire the wrong line.
- **Other gaps folded in:** softened pat-down ("pat you down right quick for my safety") added to C3; "verbal tests" and "willing to submit to standardized field sobriety tasks" added to E2; blood-after-a-negative-result demand ("blood or breath", "express consent") added to E4 — still the E4 decision gate, the app never answers the certified test; "How old are you?" was already in A4. Driver phrases in "Tell the officer something else": "There is a child in the car" and "Can you follow me home?"
- **Still gap, no line guessed:** "Who takes the little girl?" — who takes custody of a child during an arrest. No spoken line was invented; it needs attorney review and Kyle's decision. Also still gap: officer *stating* a citation ("I'm going to write you a citation") — no log-only row yet.

Tap triggers 41 → **45** (A7, A8, C8, F7). Ambiguous groups 5 → **6** (AMB6). All new spoken lines are draft, attorney review owed (Indiana), no Spanish yet (English fallback).

## Stop watch list (Dec 9, 2026)

`stop-watch-list.md` is a starter set of 20 full traffic stops to watch,
with officer phrases logged against the matrix (covered / v12 / GAP).
Mix of routine, search, sobriety, step-out, and escalations, from
The Chest Mount, FOIA Farm, Bodycam Map transcripts, and YouTube
bodycam channels — plus the BodyCam-VQA, Oakland 981-stop, and LAPD
transcript datasets as research sources. Top gaps found: officer
*stating* the reason/speed, criminal-history fishing, "come sit in
my patrol car", insurance on the phone, and the officer saying
you're free to go (no close trigger). Watch the routine stops first —
YouTube channels over-sample escalations.

## What it does

- **Dashcam (v9)** — always-on rolling loop, recording before any stop so
  the moments leading up to a stop are kept. Default loop 5 minutes, with
  2 / 5 / 10 minute choices. Video recording is opt-in. When a stop starts,
  the pre-stop loop is preserved into the incident, and recording continues
  in chunks.
- **Cloud upload (v9)** — real Firebase Storage upload (opt-in, signed-in
  only). Chunks upload to
  `users/{uid}/incidents/{incidentId}/chunk-######` in the project's
  default Storage bucket. The client-side Firebase config is already
  embedded in the app, as before. Owner-only Storage rules were published
  Dec 9, 2026, so signed-in uploads should now succeed (phone test still owed).
- **Sign-in** — Google and Email/Password, via Firebase Auth. You can also
  continue without signing in.
- **Setup, one question per screen** — Indiana jurisdiction and vehicle/Bluetooth
  pairing, medical and accessibility disclosures (opt-in), communication style,
  emergency and legal contacts, location permission (Precise / While Using,
  local-only by default), cloud auto-upload opt-in (local-only by default), and
  a firearm-disclosure gate (never-mention by default).
- **Drive / Map screen** — Leaflet + OpenStreetMap map with a live speedometer
  in mph (from the Geolocation API, no extra service) and route tracking.
  Tracking starts from Ready before a stop, draws the route, logs distance,
  duration, start/end, and top speed, and stops at End stop. The route lands
  in the incident log.
- **Hands-free listening (v10)** — opt-in in Setup or on Ready, off by default.
  During a stop only, the app listens (Chrome / Android, via SpeechRecognition)
  and matches what it hears against the officer trigger matrix — "license and
  registration" speaks the license line, "search" speaks the no-consent line,
  and so on — with the transcript and what it matched shown on screen, so a
  mis-hear is visible. The driver commands it by wake word, not by voiceprint:
  say "StopSpeak, tell the officer …", "StopSpeak, I need medical help", or
  "StopSpeak, end stop" (which asks "Say 'yes, end stop' to confirm" before
  ending, so an accidental end cannot happen). Listening pauses while the app
  itself is speaking, so it does not trigger on its own voice. If listening
  is unsupported or the mic is denied, the app says so honestly and the tap
  buttons still work. **Web limits, stated plainly:** the web cannot tell
  officer vs user by voice — there is no voiceprint / speaker ID here, only
  the "StopSpeak, …" wake word — and iOS Safari does not support
  SpeechRecognition at all, so hands-free does not work in the iPhone web
  app. Real iPhone hands-free and real speaker separation need a native app
  (see "Hands-free — native path" below). Listening never starts before a
  stop and never runs when the app is closed.
- **Live stop** — Start stop begins recording in 6-second chunks saved on the
  phone (IndexedDB), with a heartbeat and a live location stamp. Tap an officer
  line and the app speaks the exact line from the Indiana trigger-response
  matrix, in large text as well as voice. Includes the de-escalation ladder
  for when the officer cannot converse efficiently, and a "Tell the officer
  something else" card with open-response entry (for example, if you don't
  have your license on you).
- **Passenger mode** — switches the opening line and triggers to the passenger
  versions (passengers generally do not have to identify themselves).
- **Languages** — English (default) and Spanish. Spanish lines are bundled
  draft translations, flagged as draft and needing attorney review; anything
  not yet translated falls back to English. Legal lines are never
  machine-translated on the fly.
- **Voices** — a picker listing every voice on the device, grouped by
  language, with a Test button. On iPhone, a Personal Voice you created in
  Settings > Accessibility > Personal Voice appears here if Safari exposes
  it. Live Speech is an iPhone system feature (type in any app and it speaks
  with your voice) — the app cannot trigger it directly.
- **Safety and sharing** — emergency-contact alert (text / share / copy,
  nothing sends on its own), a long-stop prompt at 15 minutes, opt-in
  auto-upload with a real Firebase Storage upload queue (opt-in, signed-in
  only; chunks upload to
  `users/{uid}/incidents/{incidentId}/chunk-######`), and incident
  sharing / export. If a stop is force-stopped, the log is marked
  INTERRUPTED with the last chunk, heartbeat, and location.

## Source documents

- Indiana trigger-response matrix (19 pages): 30 trigger rows plus
  location/jurisdiction, seizure/auto-save, and de-escalation/statute
  appendices.
- Onboarding interview: 35 questions building the Driver Communication
  Profile.
- MVP technical architecture: deterministic trigger engine, offline-first,
  chunked recording, Bluetooth audio + text mode.

## Firebase

- Project: **My First Project** — project ID `just-genius-423911-r8`,
  Blaze (pay as you go) plan, linked to the "Firebase Payment" billing
  account since Dec 9, 2026 (Rochelle Health was unlinked from that
  billing account to free the slot).
- Auth: Google and Email/Password enabled.
- Analytics enabled (measurement ID in the app config).
- Cloud Storage: the app now uploads recording chunks to the project's
  default bucket (`just-genius-423911-r8.firebasestorage.app`, US-EAST1,
  created Dec 9, 2026, opt-in, signed-in only). Owner-only Storage rules
  are published: a signed-in user can only read/write their own
  `users/{uid}/**` path.
- **Firestore: database created Dec 9, 2026, 9:00 AM EST** — (default),
  Production mode, us-east1, with the owner-only rules below published
  (a signed-in user can only read/write their own profile document,
  nothing public):
  ```
  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {
      match /users/{userId}/profile/{docId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
  ```
  Do not enable billing for this — Firestore on Blaze is pay-as-you-go
  for use above the free quota, and a single small profile document per
  user is far inside it.

Note on the Firebase config: the `firebaseConfig` embedded in `index.html`
(apiKey, authDomain, projectId, etc.) is the **client-side web config**.
Firebase web API keys are meant to be embedded in client code and are not
a private secret on their own — access is controlled by Firebase Auth,
Firestore rules, and App Check, not by hiding that key. Do not add a
service-account key or any private credential to this repo.

## Run locally

No build step. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Mic, location, and speech work best on
a real phone over localhost or HTTPS. Firebase Auth authorized domains
currently cover `localhost` and the Firebase hosting domains — add the
deployed domain (below) to Firebase Console > Authentication > Settings >
Authorized domains before testing Google sign-in live.

## Deploy — Netlify from GitHub

This repo is set up to deploy on Netlify straight from GitHub, no build:

1. In Netlify, **Add new site > Import an existing project**, pick GitHub,
   and choose `Kmberry1989/stopspeak`.
2. Build settings are read from `netlify.toml` in this repo: no build
   command, publish directory is the repo root (`.`), which serves
   `index.html`.
3. Deploy. Netlify will give the site a `*.netlify.app` address
   (the site is `stopspeak.netlify.app`).
4. Add that exact `*.netlify.app` domain to Firebase Console >
   Authentication > Settings > Authorized domains, so Google sign-in
   works from the deployed site.
5. Every push to `main` redeploys automatically.

## APIs worth a look

- **Maps — now:** Leaflet + OpenStreetMap. Free, no API key, good for a
  prototype and for privacy (no tracking account needed).
- **Maps — later:** Mapbox GL JS (50,000 free web map loads/month, better
  styling and offline) or Google Maps Platform Routes (~10,000 free loads,
  then ~$7/1,000, billing required — best routing/traffic data).
- **Speed:** Geolocation API `watchPosition` — speed in m/s, converted to
  mph in the app. No extra API needed. Shows "—" when GPS returns no speed.
- **Translation — native, later:** Apple Translation framework (on-device,
  iOS 17.4+) for iOS, ML Kit Translate (50+ languages, on-device, free)
  for Android. There is no on-device translation API for the web, which is
  why this prototype bundles pre-translated Spanish lines instead.
- **Hands-free — native path (not built yet):** iOS Speech framework +
  speaker diarization, with voice enrollment for the driver, on-device
  processing; Android SpeechRecognizer + ML Kit, same enrollment. That is
  the only way to get reliable hands-free on iPhone and real speaker
  separation (officer vs driver by voice, not just by wake word).
- **Translation — newer Android:** ML Kit GenAI Speech Translation API
  (Gemini Nano, on-device, needs the beta TTS app and ~4 GB free storage,
  still in alpha).
- **Voices — native, later:** iOS `AVSpeechSynthesizer` with
  `requestPersonalVoiceAuthorization()` — a Personal Voice appears with
  the `.isPersonalVoice` trait, for AAC apps only. Android `TextToSpeech`
  with the device's Google TTS voices. On the web, `speechSynthesis.getVoices()`
  already lists whatever the device exposes.
- **Firebase — later:** Firestore (driver profiles, incident logs),
  Cloud Storage (recordings), and App Check (to protect the backend once
  one exists).
- **Emergency alerts — later:** Twilio / SMS, if the alert ever needs to
  send itself instead of opening the phone's share sheet.
