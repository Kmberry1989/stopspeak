# Traffic Stop Assistant — LOCAL PROTOTYPE

Local-storage-only prototype of the Traffic Stop Assistant (v9 base).

- **Storage is local only.** Recordings live in IndexedDB on this device.
  Nothing is uploaded. No sign-in, no Firebase Auth, no Firebase Storage.
  Download the recording or share the log from the device.
- Banner at the top of every screen says so: "LOCAL PROTOTYPE — local
  storage only — recordings stay on this device, nothing is uploaded".
- Everything else is the v9 app: onboarding, Ready, live stop with all
  triggers, dashcam loop (2/5/10 min), video opt-in, map + speedometer,
  Spanish draft translations, voice picker, keep/discard pre-stop,
  incident log, share/download.
- This is a stopgap while the real Firebase Storage setup is blocked
  (Blaze upgrade / billing-account quota). It is NOT the production app.

## Open it

Live (Netlify auto-deploys from GitHub main):
https://traffic-stop-assistant.netlify.app/local-prototype/

Locally:
```
python3 -m http.server 8000
# open http://127.0.0.1:8000/local-prototype/
```

## What changed vs v9 (repo root index.html)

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
