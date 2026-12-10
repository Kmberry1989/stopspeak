# StopSpeak — Features that can ONLY work in a native app

**Date: Dec 10, 2026. Status: RESEARCH — nothing here is built, native or otherwise.**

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

## What a native phase would need (checklist, not a plan)

- One codebase decision: Swift + Kotlin (two apps) or Flutter / React Native (one codebase, two stores). No decision made; cost it before choosing.
- App Store + Play Store listings, privacy policy, and review — including a justification for background location, microphone, and camera permissions (both stores ask; "safety" alone is not always enough — the exact user-facing benefit must be stated).
- Background modes declared and tested on real phones: location, audio (recording + speech), Bluetooth-central, remote notifications.
- Battery/heat budget measured on real devices for continuous listening + GPS + recording together.
- The web app stays live as the $0 no-install route; the native app is an addition, not a replacement. Features that exist in both must behave identically, and the server (Firestore + Cloud Functions + Twilio) is shared — it does not get rebuilt.

## Sources

- Feature list F133–F147, F162–F163, F191: `docs/feature-list/stopspeak-complete-feature-list-2026-12-10.md`
- Find My / Find Hub: no public API (verified Dec 10, 2026) — `docs/research/sharing-destinations-2026-12-10.md`, `docs/feature-list/...` F147
- Battery / Send Last Location: `test-silent-checkin/test.html` (battery section, simulated) + F147
- Sharing / Sheets / Drive routes: `docs/research/sharing-destinations-2026-12-10.md`
- Web platform limits as implemented in Safari 17 / Chrome for Android, Dec 2026: Web Bluetooth (Safari: not implemented), Web Speech API (Safari iOS: not implemented), `navigator.getBattery` (Safari: not implemented), background-tab suspension, Service Worker limits on geolocation/media capture. Re-verify against MDN / caniuse before building the native phase — browser capabilities change.
