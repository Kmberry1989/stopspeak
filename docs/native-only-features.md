# StopSpeak — Features that can ONLY work in a native app

**Date: Dec 10, 2026. Status: RESEARCH — nothing here is built, native or otherwise.**

**Update, Dec 10, 2026 (evening):** the web workarounds evolved since this doc was first written — the server silent check-in is now deployed with Google secrets set, the Drive/Sheets server functions are live, and all six Cloud Functions are deployed (see `functions/README.md`). None of that changes what is native-only below: the server holds timers and uploads, but it cannot listen, watch, or act on the phone while the page is closed. The entries below are still the native-only list.

This is the honest list: features the web app (stopspeak.netlify.app, a page running in Safari/Chrome on the driver's phone) **cannot** do, no matter how well it is written — because the browser or the OS will not allow it. Each entry gives the specific API limit, what the web *can* do instead (labelled honestly), and what a native phase would need.

A note on scope: a native app is a separate build (Swift for iOS, Kotlin for Android — or one cross-platform build, e.g. Flutter/React Native), a separate App Store / Play Store listing, and a separate review process. It does not replace the web app; the web app stays the $0, no-install route. Nothing in this list is a reason to delay the web app — it is the list of what a native phase would *add*.

---

## 1. Real Bluetooth disconnect detection

**What it would do:** notice the moment the car's Bluetooth (or the driver's earbuds / car stereo link) drops, and treat that as a signal — e.g. the driver got out of the car, or the phone was taken.

**Why the web can't do it:** the Web Bluetooth API (`navigator.bluetooth`) can only connect to BLE GATT devices the user picks from a chooser, and only while the page is open and in the foreground. It cannot see classic Bluetooth connections (car hands-free / A2DP), cannot list already-paired devices, and gets no event when a car disconnects. iOS Safari does not implement Web Bluetooth at all.

**Workaround (web, honest label):** none that detects a disconnect. The web can use the Media Session / audio-route change only while playing audio in the foreground, which is not a disconnect detector. Do not claim Bluetooth monitoring in the web app.

**Native phase needs:** CoreBluetooth (iOS) / BluetoothAdapter (Android) background scanning of paired devices + a disconnect callback; on iOS, the `bluetooth-central` background mode and a paired BLE peripheral (classic car Bluetooth disconnects are still not reliably observable on iOS — the feature would need a BLE beacon/peripheral in the car, or it stays Android-only).

## 2. Double-blink gesture (blink twice to trigger)

**What it would do:** the front camera watches the driver's eyes; two deliberate blinks in a row silently arms or triggers an alert — a hands-free, silent trigger for when the driver cannot speak or tap.

**Why the web can't do it:** there is no web API for eye tracking or blink detection. `getUserMedia` can open the camera, but the page would have to run a face/eye model in JavaScript — which (a) only works while the page is open, screen on, and in the foreground, (b) drains battery and heats the phone within minutes, and (c) stops the instant the screen locks or the browser backgrounds. There is no background camera access on either mobile OS.

**Workaround (web, honest label):** camera-based presence *while the stop screen is open and the screen is on* — e.g. a photo/thumbs-up check-in (F140, TEST) where the driver taps to attach a photo. That proves presence at a moment, not continuous watching, and it cannot be silent or hands-free. Label it as what it is: a manual photo check-in.

**Native phase needs:** on-device face/eye tracking (ARKit face tracking on iOS, ML Kit face detection on Android) with a blink classifier, running as a foreground service; plus a clear battery/heat budget and a plain-language privacy note (camera frames never leave the device).

## 3. Background GPS / background recording when the screen locks or the app is backgrounded

**What it would do:** keep recording location (and audio/video) while the phone is locked, the browser is backgrounded, or the driver switches apps — the exact moments a stop gets dangerous.

**Why the web can't do it:** mobile browsers suspend or throttle background tabs within seconds to minutes. `navigator.geolocation.watchPosition` stops delivering updates when the page backgrounds; `MediaRecorder` stops when the tab is suspended; the screen locking ends the capture. There is no web API for background execution on iOS Safari or Android Chrome — Service Workers cannot hold a GPS or MediaRecorder session, and the Background Sync / Periodic Sync APIs do not cover continuous location or recording.

**Workaround (web, honest label):** keep the stop screen open and the screen on (the app already asks the driver to keep it open; a wake-lock via the Screen Wake Lock API helps *while the page is visible*, and it releases the moment the page hides). The server-side silent check-in timer (see `functions/index.js`) is the real mitigation: the deadline is held server-side, so a locked/taken phone does not stop the escalation — but the server only has the *last known* location, honestly labelled stale. Location updates themselves still stop when the page backgrounds.

**Native phase needs:** a foreground service (Android) / `location` + `audio` background modes (iOS) with a persistent notification ("StopSpeak is recording your stop"), plus `allowsBackgroundLocationUpdates`. iOS will still show the location indicator and may throttle; battery impact must be measured and disclosed.

## 4. iPhone battery level

**What it would do:** read the exact battery percentage and fire the low-battery behaviours the test page already simulates — auto-send last location at 10% (adjustable 5/10/15/20%), dead-zone toggle, manual "send my last location" button.

**Why the web can't do it:** `navigator.getBattery()` is **not available in iOS Safari** (Apple never implemented it). It exists in Chrome on Android, and even there it returns a rounded level and fires coarse `levelchange` events — no exact percentage guarantee, and it stops when the page backgrounds.

**Workaround (web, honest label):** on Android Chrome, `navigator.getBattery()` works while the page is open — the app can read it and offer the same thresholds, labelled "Android only, while the app is open". On iPhone, the web app cannot read battery at all: the honest substitute is (a) the manual "Low battery — send my last location" button (already in the test page), and (b) reminding the driver to use iPhone's built-in **Send Last Location** (Settings → [name] → Find My → Share My Location → Send Last Location), which fires automatically at critically low battery — Apple gives no percentage and no API, so StopSpeak can only remind, never trigger or read it.

**Native phase needs:** `UIDevice.current.batteryLevel` (iOS, `batteryMonitoringEnabled = true`) / `BatteryManager` (Android), read from a background task so the 10% auto-send fires even with the app closed.

## 5. iPhone Safari speech recognition / continuous listening

**What it would do:** the app listens continuously through the stop, hears the officer's phrases, and speaks the pre-verified response hands-free (the core of StopSpeak — triggers F001–F200 depend on it).

**Why the web can't do it (on iPhone):** the Web Speech API's `SpeechRecognition` is **not implemented in iOS Safari** (and `webkitSpeechRecognition` does not exist there either). Continuous listening is therefore impossible in the web app on an iPhone. On Android Chrome it exists but is fragile: recognition stops after ~60 seconds of silence, stops on network loss (it is a cloud service), stops when the page backgrounds, and the browser may show a microphone indicator / prompt repeatedly. Speech *synthesis* (`speechSynthesis.speak`) works on both, but a listening app that cannot listen is not hands-free.

**Workaround (web, honest label):** this is the biggest honest gap in the web app, and it must not be papered over. On iPhone the web app today is **tap-to-speak, not listen-and-respond**: the driver (or a passenger) taps the trigger button when the officer says the phrase, and the app speaks the response. On Android Chrome, continuous listening works *while the page is open and online* — usable in testing, not reliable enough to promise. The trigger matrix, the fixed opening line, and the queued-speech work all still function in tap mode; only the "hears the officer by itself" part is missing on iPhone.

**Native phase needs:** on-device speech recognition — `SFSpeechRecognizer` (iOS, requires a network round-trip for the default recognizer; on-device requires iOS 13+ with `supportsOnDeviceRecognition` and a downloaded locale) or Android's `SpeechRecognizer` / ML Kit. A native build is the *only* way to get continuous listening on iPhone, and even then it needs a foreground service + microphone background mode to keep listening with the screen locked.

## 6. Wearable / Bluetooth button (one-press trigger from a watch, pendant, or car button)

**What it would do:** a physical button — Apple Watch, Wear OS watch, a Bluetooth panic button, or a car steering-wheel button — silently arms the check-in, triggers an alert, or checks in safe, without touching the phone.

**Why the web can't do it:** the web page cannot receive input from a watch or a Bluetooth button. Web Bluetooth cannot pair with a watch or a HID button without a chooser and a foreground page, and there is no web API for watch apps, complications, or background button events. A web page also cannot install anything on a watch.

**Workaround (web, honest label):** the phone's own hardware is the only physical input the web can use — and even that is limited: volume-button detection is not available to web pages; the closest honest substitutes are the on-screen bank-button hidden dot (F134), the triple-tap gesture stand-in (TEST), and a lock-screen widget that opens the page (iOS 17+ / Android widgets can deep-link to the web app, but tapping still opens the browser — it is a shortcut, not a button that acts by itself).

**Native phase needs:** a companion watch app (watchOS / Wear OS) with a complication + a hard-press action, and/or a BLE panic-button peripheral paired via CoreBluetooth/Bluetooth LE with background connection. Both need the phone app running a background service to receive the event.

## 7. Find My / Android Find Hub integration

**What it would do:** show the driver's live location in Find My / Find Hub, or pull the driver's location from those services into an alert.

**Why the web can't do it:** there is **no public Find My API and no public Find Hub API** (verified Dec 10, 2026). Apple and Google do not let any app — web or native, third-party — read or write a device's Find My / Find Hub location. This is a platform wall, not a web limit: a native app cannot do it either.

**Workaround (web — and native — honest label):** StopSpeak shares location from its *own* GPS fix, with the driver's consent, to their chosen contacts — never via Find My. The contacts' fallback is the manual link: `icloud.com/find` / `android.com/find`, always labelled "phone's last known location, not the driver". Apple's own **Messages Check In** (iOS 17+) already does destination + ETA + 15-minute grace sharing of location + battery + route *only if unarrived* — StopSpeak can only remind the driver to start one; it cannot start, read, or extend it.

**Native phase needs:** nothing — there is no native route either. Do not put "Find My integration" on any native roadmap; it is not available to third parties at all. The native equivalent is the app's own background location sharing (§3).

## 8. Live location sharing in the background

**What it would do:** a contact opens a link and sees the driver moving live, updating every few seconds, for the whole stop — including after the driver locks the phone.

**Why the web can't do it:** same wall as §3 — the page stops getting GPS when it backgrounds or the screen locks, so the "live" link freezes at the last fix. There is no web API that keeps a page's geolocation alive in the background, and a Service Worker cannot call `watchPosition`.

**Workaround (web, honest label):** share the *last known* location with an honest timestamp ("last updated 2 min ago — phone may be locked") and a static map pin, plus the destination + ETA if set. The server timer keeps the escalation running, but the dot on the map does not move. Never present a frozen pin as live.

**Native phase needs:** background location updates (§3) writing to Firestore, plus a live map link that reads them — the same foreground-service + background-location permission as §3, with the location indicator disclosed to the driver.

## 9. Push notifications when the app is closed

**What it would do:** the server taps the driver's shoulder — "check in", "stop running long", "contact replied" — even when the browser is closed and the phone is locked.

**Why the web can't do it (reliably):** Web Push *exists* on Android Chrome (via Service Workers + FCM) but is fragile in this context: the driver must grant notification permission, the subscription must be kept fresh, and delivery depends on the browser staying installed/registered. On **iOS, web push for a plain website added to the Home Screen only arrived in iOS 16.4 and requires the app to be added to the Home Screen first** — a regular Safari visit cannot receive push at all, and even Home Screen web apps have delivery limits and no guarantee of timeliness. Either way, a web push cannot wake a suspended recording or GPS session — it can only show a notification the driver must tap.

**Workaround (web, honest label):** on Android, Web Push via FCM works well enough for "check in" nudges while the browser stays registered — worth wiring (it is $0, FCM is free). On iPhone, the honest route is SMS from the server (Twilio) to the driver themselves as the nudge channel, plus the server-side timer that does not need the phone to respond at all. In-app prompts while the stop screen is open cover the rest.

**Native phase needs:** APNs (iOS) / FCM (Android) with a native push token, background notification handling, and notification actions ("I'm safe" / "Send alert" buttons on the notification itself — which the web cannot offer on iOS).

## 10. Camera-based presence when the screen is off

**What it would do:** keep confirming the driver is present — face in frame, eyes open — with the screen off, as a silent proof-of-presence that a seized phone cannot fake by tapping.

**Why the web can't do it:** mobile OSes forbid camera access when the screen is off, full stop — for both web and native apps, as an anti-spying rule. `getUserMedia` stops when the screen locks; there is no background-camera API on iOS or Android. This one is a platform wall for everyone, not a web gap.

**Workaround (web, honest label):** presence checks only happen while the screen is on and the stop screen is open (photo/thumbs-up check-in, F140). If the screen goes off, presence is *unknown* — the server timer (silent check-in) is the backstop, not the camera. Never claim the camera watched anything while the screen was off.

**Native phase needs:** nothing — not available natively either. The native equivalent is the same screen-on check-in, plus the background timer and the duress-word path, which do not need the camera.

## 11. Lock-screen and home-screen widgets (F173)

**What it would do:** a widget on the lock screen (iOS) or home screen (Android) that shows StopSpeak's state — armed, stop in progress, check-in due — and lets the driver start a stop or check in safe with one tap, without unlocking the phone or opening a browser.

**Why the web can't do it:** a web page cannot install a widget. iOS widgets are WidgetKit extensions and Android widgets are AppWidget providers — both are compiled app extensions, not web pages. The closest a web app gets is a home-screen shortcut ("Add to Home Screen") that deep-links to stopspeak.netlify.app: tapping it opens the browser, loads the page, and the driver still has to tap Start. A shortcut cannot show live state (armed, stop running, check-in due) and cannot act while the phone stays locked.

**Workaround (web, honest label):** a home-screen shortcut that deep-links to the app, labelled as a shortcut that opens the page — not a widget. Do not call it a widget, and do not claim it shows state or works from the lock screen.

**Native phase needs:** a WidgetKit extension (iOS) / AppWidgetProvider (Android), a shared App Group / data store between the app and the widget so the widget can read state, deep-link handling for the tap actions, and the iOS widget refresh budget (refreshes are limited — state must be pushed, not polled). Decide what state may be visible on the lock screen: a stranger holding the phone can read it, so keep it minimal (e.g. "StopSpeak armed" rather than names, locations, or stop details).

## 12. Real Bluetooth-button + lock-screen start (F190, F042)

**What it would do:** the Ready screen's "Bluetooth" and "Lock screen" buttons become real triggers — pressing a paired Bluetooth button (a car steering-wheel button, a BLE remote) starts a stop, and a lock-screen control starts a stop from the lock screen. Today both buttons are labels that just call Start stop, and they only work because the page is already open and unlocked when the driver taps them.

**Why the web can't do it:** a web page cannot receive a Bluetooth button press — Web Bluetooth needs a chooser, a foreground page, and BLE GATT; it cannot see HID buttons or car buttons, and iOS Safari implements none of it. A web page also cannot put a control on the lock screen (see §11). The labels exist in the web app because there is no other way to offer the choice there.

**Workaround (web, honest label):** the labels as they are, honestly labelled as buttons that start a stop from the open page; the on-screen hidden-dot / triple-tap stand-ins; a lock-screen shortcut that deep-links to the page. None of these is a button press that acts by itself.

**Native phase needs:** BLE peripheral pairing with a background connection for the button press, and a lock-screen widget / Control Center control / App Intent for the lock-screen start (§11 is the surface, this entry is the trigger behaviour). This overlaps §6 (the watch / BLE button hardware) — the difference is that §6 is the physical device and this entry is the phone-side trigger that answers it.

## 13. Speaker separation / voiceprint enrollment (F192)

**What it would do:** tell the officer from the driver by voice, so an officer saying the wake word cannot trigger the app and the driver's own commands are recognised as the driver's. The driver enrolls with a few spoken samples; the app builds a voiceprint and scores incoming speech against it.

**Why the web can't do it:** no web API exposes speaker embeddings or voiceprints. Web Speech recognition returns text only, with no speaker label and no enrollment. A page could run a speaker-embedding model in JavaScript while open, but it would stop the moment the screen locks or the browser backgrounds, drain battery, and still could not enrol a voiceprint the OS trusts.

**Workaround (web, honest label):** separation by words only — the wake word plus command phrasing. The honest limit stands: an officer could in theory say the wake word. No enrollment exists in the web app, so never claim the app knows whose voice it heard.

**Native phase needs:** on-device speaker recognition — there is no public speaker-ID API on iOS, so this needs a third-party or on-device embedding model (e.g. a Core ML model) with samples stored on-device only; Android's options vary by vendor (ML Kit has no speaker-ID API either). Enrollment UX (3–5 short samples, re-enrollment after illness or a cold), a plain-language privacy note (the voiceprint never leaves the device), and a fallback to word-only separation when no enrollment exists. No enrollment means no separation — never claim otherwise.

## 14. Apple Personal Voice authorization + Live Speech (F029, F132, F192)

**What it would do:** the app speaks its lines in the driver's own banked Personal Voice — created in iOS Settings → Accessibility → Personal Voice from about 15 minutes of recorded samples — and/or hands a line to iOS Live Speech so the system speaks it.

**Why the web can't do it:** Safari exposes system voices through `speechSynthesis.getVoices()` and will list a Personal Voice *if the OS exposes it*, but the web cannot authorise, create, or guarantee use of a Personal Voice, and it cannot trigger Live Speech at all — Live Speech is a system feature with no web API. The web app can only use whatever voices Safari hands it.

**Workaround (web, honest label):** the voice picker lists device voices with Personal Voice badging where Safari exposes one (F029, F132 — LIVE, v8), and the driver picks the closest system voice. Real iPhone voice-list testing is still owed — nobody has confirmed which voices actually appear on Kyle's phone.

**Native phase needs:** the driver creates the Personal Voice in iOS Settings first (the app cannot create or enrol it); the app then uses it through `AVSpeechSynthesizer` with the personal voice identifier, falling back to a system voice when it is unavailable. Test that the voice actually renders in a car over Bluetooth. Live Speech, if used, is a system handoff, not something the app drives.

## 15. On-device translation for the Spanish matrix (F192)

**What it would do:** the Spanish trigger matrix works with no network — the officer's Spanish phrases are matched and the app's Spanish lines are spoken offline, e.g. in a dead zone on a rural road.

**Why the web can't do it:** the matrix text itself is local and the tap-to-speak Spanish lines work offline once the page is loaded, but *spoken* Spanish recognition depends on the browser's speech service — Android Chrome recognition is a cloud service and stops on network loss, and iPhone Safari has no recognition at all. There is no web API for on-device translation models.

**Workaround (web, honest label):** the matrix text and tap-to-speak lines work offline once loaded; recognition of spoken Spanish needs network on Android Chrome and does not exist on iPhone web. Label which parts are offline and which are not — do not call the Spanish flow "offline" as a whole.

**Native phase needs:** Apple Translation framework / on-device Speech framework with the Spanish locale downloaded (iOS), or ML Kit Translate with the on-device model downloaded (Android); an offline test of the full Spanish matrix; and the standing note that the translations are drafts pending attorney review before real use.

## 16. Geofencing + Significant-Change location for the not-marked-safe watch (F157, F192)

**What it would do:** while the driver has not marked safe, the phone watches for leaving a geofence around the stop (moved a long way — the research threshold is roughly 150–200 m) or Significant-Change location updates, and feeds that into the not-marked-safe watch — moved far from the stop, moving at driving speed, or the location gone stale.

**Why the web can't do it:** there is no web geofence API, and `watchPosition` dies when the page backgrounds or the screen locks (see §3). The web can only compare fixes while the page is open and visible.

**Workaround (web, honest label):** while the page is open, compare fixes and log movement honestly ("measured events only"); the server timer holds the deadline with the last known location, labelled stale. Movement alone never proves danger — it only feeds the contact heads-up, and the web version can only say so while the page is alive.

**Native phase needs:** `CLRegion` geofencing / Significant-Change location service (iOS) or the Geofencing API with Fused Location (Android), background ("always") location permission with the justification stated in plain language, the research thresholds (150–200 m exit, 2 fixes, 2–3 min dwell, hard stop 2 hours), a battery budget, and the honest rule that movement alone never proves danger.

## 17. Background siren listening (siren auto-start with the screen locked)

**What it would do:** the siren auto-start listener keeps working with the screen locked — hears a siren (the web listener watches the 600–1500 Hz band), runs the 3-second cancellable countdown, and starts the stop flow without the driver touching the phone.

**Why the web can't do it:** the AnalyserNode siren listener only runs while the page is open, screen on, and in the foreground. Locking the screen or backgrounding the browser suspends it (F194). The siren auto-start toggle exists in the web app (OFF by default) but only works while the stop screen is visible.

**Workaround (web, honest label):** siren auto-start while the page is open, labelled as working only while the page is open and visible; otherwise the driver starts the stop by voice or button.

**Native phase needs:** microphone background mode + audio session (iOS `audio` background mode; Android foreground service with microphone), an on-device siren classifier running continuously, a battery budget, and the same 3-second cancellable countdown before anything starts — siren auto-start must prompt, never start silently. This is the opt-in exception to the "never auto-start" rule, and it stays opt-in.

## 18. Notification actions — "I'm safe" / "Send alert" on the notification itself (§9, F135–F139)

**What it would do:** the push notification itself carries buttons — "I'm safe" and "Send alert" — so the driver can check in or escalate from the notification without opening the app.

**Why the web can't do it:** Web Push notifications on Android can carry actions, but on iOS a Home Screen web app cannot offer notification actions, and a web action cannot reach the server-side check-in state reliably when the page is closed. The §9 limits apply here too: a web notification can only show text the driver must tap.

**Workaround (web, honest label):** tapping the notification opens the app to the check-in screen; the server timer keeps running regardless. Label the tap as opening the app, not as acting from the notification.

**Native phase needs:** `UNNotificationAction` (iOS) / notification actions (Android) wired to the silent-check-in functions (`startSilentCheckIn` / `silentCheckIn`), with duress handling — an action pressed under coercion must not silently cancel an alert; the duress-word path still applies — and App Store justification for the actions.

## 19. Other facial-expression triggers — mouth open, smile, frown (F170)

**What it would do:** mouth open, smile, frown, and other expressions as hands-free triggers, alongside the double-blink (§2) — silent alternatives to saying the app name, to be tested as options, not picked yet.

**Why the web can't do it:** the same wall as §2 — there is no web API for facial-expression classification. `getUserMedia` plus a JavaScript model only works while the page is open, screen on, and in the foreground, drains battery and heats the phone, and stops the instant the screen locks or the browser backgrounds.

**Workaround (web, honest label):** the same as §2 — a manual photo/thumbs-up check-in while the screen is on, and the triple-tap stand-in (F138, TEST). Gestures are a good duress channel but a poor proof of safety; say so, and do not claim any expression was detected when it was only tapped.

**Native phase needs:** the same as §2 — ARKit face tracking on iOS / ML Kit face detection on Android with expression classifiers, running as a foreground service, with a battery/heat budget and a plain-language privacy note (camera frames never leave the device). Expressions stay test options until Kyle picks one.

---

## 20. System quiet mode — Do Not Disturb, brightness, volume, other apps' audio (F219)

**What it would do:** on stop start, silence the whole phone the way Robert Petersen's "I'm being pulled over" Siri Shortcut does (Engadget, Dec 12, 2026): pause music/podcasts, lower screen brightness and volume, turn on Do Not Disturb before recording — then restore everything when the stop ends.

**Why the web can't do it:** a web page has no API for system Focus/Do Not Disturb, screen brightness, system volume, or pausing another app's audio. `speechSynthesis` volume is per-utterance and only affects the app's own voice, which must stay audible to the officer — quieting it would defeat the product.

**Workaround (web, honest label):** F219 quiet mode (TEST, private Setup toggle, default off) dims the app screen itself during the stop and restores it at stop end. The app makes no other sounds and sends no notifications during a stop, so there is nothing else in-app to mute. The system-level pieces are bridged today by a companion Siri Shortcut the driver builds once — recipe in `docs/siri-shortcut-quiet-mode.md`. The web app never claims to have set Do Not Disturb or brightness.

**Native phase needs:** iOS Focus/DND is still not settable by third-party apps (Focus filters and App Intents can react to Focus, not switch it) — even natively this stays a Shortcut/App Intent handoff on iOS. Brightness (`UIScreen.brightness`) and audio-session ducking/pausing other audio (`AVAudioSession`) are native-settable. Android: notification-policy access for DND, window brightness, audio focus. Restore-on-stop-end must be as reliable as apply-on-start, including after a crash.

---

## Summary table

| Feature | Web can do it? | Honest web substitute | Needs native? |
|---|---|---|---|
| Bluetooth disconnect detection | No (no API; Safari: none at all) | None — do not claim it | Yes (CoreBluetooth / BT adapter; iOS classic-BT still limited) |
| Double-blink gesture | No (no eye API; camera dies on lock) | Manual photo/thumbs-up check-in while screen on | Yes (ARKit / ML Kit on-device) |
| Background GPS / recording | No (tabs suspended on lock/background) | Wake lock while visible; server-held timer as backstop | Yes (foreground service / background modes) |
| iPhone battery level | No (`getBattery` absent in Safari) | Android-only reading; manual button + iOS Send Last Location reminder | Yes (`UIDevice.batteryLevel`) |
| iPhone Safari speech recognition | No (Web Speech API absent) | Tap-to-speak; Android Chrome listening while open + online | Yes (SFSpeechRecognizer on-device) |
| Wearable / Bluetooth button | No (no watch or HID-button API) | On-screen hidden dot / triple-tap; lock-screen deep link | Yes (watch app + BLE peripheral) |
| Find My / Find Hub integration | No (no public API) | Own-GPS sharing; icloud.com/find fallback, labelled last-known | **No — not available natively either** |
| Live location sharing in background | No (GPS stops on background) | Last-known pin + honest timestamp | Yes (background location + live map) |
| Push notifications when closed | Partial (Android OK; iOS needs Home Screen add, unreliable) | Android Web Push; iOS via server SMS nudge | Yes (APNs/FCM + notification actions) |
| Camera presence, screen off | No (OS forbids for everyone) | Screen-on photo check-in only | **No — forbidden natively too** |
| Lock-screen / home-screen widgets (F173) | No (no widget API for web) | Home-screen shortcut that deep-links to the page | Yes (WidgetKit / AppWidgetProvider) |
| Real Bluetooth-button + lock-screen start (F190) | No (labels only; no BT-button or lock-screen API) | Labels that call Start stop from the open page | Yes (BLE background connection + lock-screen control / App Intent) |
| Speaker separation / voiceprint enrollment | No (no speaker API; text only) | Separation by wake word only | Yes (on-device embedding model; no public iOS speaker-ID API) |
| Personal Voice + Live Speech | Partial (lists exposed voices; cannot authorise or trigger) | Voice picker with Personal Voice badging where exposed | Yes (AVSpeechSynthesizer with banked voice; driver creates it in Settings) |
| On-device translation (Spanish matrix) | Partial (matrix text local; spoken recognition needs network) | Tap-to-speak lines offline once loaded | Yes (Apple Translation / ML Kit on-device models) |
| Geofencing + Significant-Change location | No (no geofence API; GPS dies on background) | Fix comparison while page open; server timer with stale last-known | Yes (CLRegion / Geofencing API + always-location permission) |
| Background siren listening | No (AnalyserNode stops on lock/background) | Siren auto-start while page open only | Yes (microphone background mode + on-device classifier) |
| Notification actions ("I'm safe" / "Send alert") | No (iOS web has no notification actions) | Tap notification to open the app | Yes (UNNotificationAction / Android actions wired to check-in functions) |
| Other facial-expression triggers (F170) | No (no expression API; camera dies on lock) | Manual photo check-in; triple-tap stand-in | Yes (ARKit / ML Kit expression classifiers) |
| System quiet mode — DND / brightness / volume (F219) | No (no system-settings API) | In-app screen dim during stop (TEST) + companion Siri Shortcut recipe | Partial — brightness/audio-session yes; iOS Focus stays Shortcut-only even natively |

## What a native phase would need (checklist, not a plan)

- One codebase decision: Swift + Kotlin (two apps) or Flutter / React Native (one codebase, two stores). No decision made; cost it before choosing.
- App Store + Play Store listings, privacy policy, and review — including a justification for background location, microphone, and camera permissions (both stores ask; "safety" alone is not always enough — the exact user-facing benefit must be stated).
- Background modes declared and tested on real phones: location, audio (recording + speech + siren listening, §17), Bluetooth-central, remote notifications.
- Battery/heat budget measured on real devices for continuous listening + GPS + recording together.
- Widget extension + App Group shared storage; decide what lock-screen state may show (§11) and get the lock-screen widget sizes right.
- App Intents / Siri Shortcuts for the lock-screen start and the vocal shortcuts (F173, §12) — a shortcut that opens the page is not a native action.
- Speech enrollment UX for the voiceprint (§13): 3–5 short samples, re-enrollment, on-device-only storage, fallback to word-only separation.
- Personal Voice: the driver creates it in iOS Settings first; the app uses it via `AVSpeechSynthesizer` and tests it over car Bluetooth (§14).
- On-device translation models downloaded per locale; offline test of the full Spanish matrix (§15).
- Geofence "always" location permission justified in plain language; thresholds from the research (§16).
- Notification actions wired to the silent-check-in functions, with duress handling (§18).
- The web app stays live as the $0 no-install route; the native app is an addition, not a replacement. Features that exist in both must behave identically, and the server (Firestore + Cloud Functions + Twilio) is shared — it does not get rebuilt.

## Sources

- Feature list F133–F147, F162–F163, F191: `docs/feature-list/stopspeak-complete-feature-list-2026-12-10.md`
- Feature list F029/F132 (voice picker, Personal Voice badging, Live Speech), F042/F190 (Bluetooth + lock-screen labels), F168–F173 (wake word, silent triggers, gestures, safe words, patterns/PINs, widgets), F179–F180 (tone/escalation, visualizer), F192 (native app: speaker separation, geofence, Personal Voice authorisation, Apple Translation / ML Kit, battery), F194 (background behaviour): same file
- Cloud Functions deployed Dec 10, 2026, Google secrets set: `functions/README.md`
- Find My / Find Hub: no public API (verified Dec 10, 2026) — `docs/research/sharing-destinations-2026-12-10.md`, `docs/feature-list/...` F147
- Battery / Send Last Location: `test-silent-checkin/test.html` (battery section, simulated) + F147
- Sharing / Sheets / Drive routes: `docs/research/sharing-destinations-2026-12-10.md`
- Web platform limits as implemented in Safari 17 / Chrome for Android, Dec 2026: Web Bluetooth (Safari: not implemented), Web Speech API (Safari iOS: not implemented), `navigator.getBattery` (Safari: not implemented), background-tab suspension, Service Worker limits on geolocation/media capture. Re-verify against MDN / caniuse before building the native phase — browser capabilities change.
