# StopSpeak — LOCAL PROTOTYPE

Local-storage-only prototype of StopSpeak (v11 base, hands-free listening included). Working name — trademark check pending.

- **Storage is local only.** Recordings live in IndexedDB on this device.
  Nothing is uploaded. No sign-in, no Firebase Auth, no Firebase Storage.
  Download the recording or share the log from the device.
- Banner at the top of every screen says so: "LOCAL PROTOTYPE — local
  storage only — recordings stay on this device, nothing is uploaded".
- Profile persistence (v11): your Setup profile is saved in localStorage
  (`stopspeak-profile-v1`) on this device, so reloading no longer resets
  Setup, and "Edit profile" on Ready reopens it pre-filled. No cloud
  sync here — there is no sign-in in this variant.
- Everything else is the v11 app: onboarding, Ready, live stop with all
  triggers, hands-free listening (Chrome / Android only — iPhone Safari
  cannot listen in a web app), dashcam loop (2/5/10 min), video opt-in,
  map + speedometer, Spanish draft translations, voice picker,
  keep/discard pre-stop, incident log, share/download.
- This is the local-storage-only variant. It is NOT the production app —
  the production app (repo root) uploads to Firebase Storage when signed
  in and opted in.

## Open it

Live (Netlify auto-deploys from GitHub main):
https://stopspeak.netlify.app/local-prototype/

Locally:
```
python3 -m http.server 8000
# open http://127.0.0.1:8000/local-prototype/
```

## What changed vs v11 (repo root index.html)

- Firebase SDK script tags removed; sign-in screen falls back to
  "Sign-in unavailable. Continue without signing in."
- Setup "Save the recording where?" step has no "Phone and upload"
  option — it states local storage only and forces storage = local.
- `canUpload()` always returns false; `uploadChunk()` is a no-op.
  `uploadEnabled` is never true, so no upload status / retry UI appears.
- Ready screen, log, and About say "Local storage only — recordings
  stay on this device" instead of "Phone only / Phone + upload".
- `deleteSavedRecording()` no longer tries to delete a cloud copy.
- Title + sticky banner label it LOCAL PROTOTYPE.
