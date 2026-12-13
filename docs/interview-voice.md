# Optional spoken interview answers

December 13, 2026

The main app offers **Answer by voice (optional)** in the introduction, interview, and Settings & interview. It defaults Off, including for existing profiles with no `interviewVoice` field. Its preference is saved through the existing local/cloud profile fields. A saved On preference does not start microphone input on a new visit: the user must choose Listen for an answer to arm that session.

While armed, only a screen with one two-option field using yes/no or on/off values can listen. Screens with several choices, multiple option groups, free text, or private codes stay tap/type based. State selection remains a native state menu. The user can say yes/no (also sí/no), then next/siguiente to continue; next requires an answer on that question. The existing option and navigation handlers perform the actual change, preserving validation and permission flows. An answer is shown immediately, and read back if spoken guidance is enabled. Users can change it before continuing. Ambiguous phrases and interim results do not change answers.

Listening pauses while instructions/confirmation play, after 15 seconds without a usable result, on speech-service errors or permission denial, when hidden, and when leaving supported questions. Pause listening and the Off switch remain available. The dashboard microphone Off setting takes precedence. Active stops never use this interview recognizer. Recognition events are bound to their question and invalidated when stopped, preventing late results from answering a later screen.

Speech support is detected at runtime. Browsers without the SpeechRecognition API show unavailable and retain all tap controls. Browser permission and network availability may still prevent recognition even when the API exists. The browser may process speech remotely. StopSpeak creates no interview recording and persists no recognition transcript; it saves only the selected answer and mode preference. This does not provide speaker identification.

Automated validation: `node --test scripts/interview-voice.test.cjs scripts/state-selection.test.cjs scripts/legal.test.cjs scripts/sound-metrics.test.cjs` plus `node scripts/build-legal.cjs --check`. Recognition-service responses, denial, errors, silence timeout and stale events are tested with a deterministic fake recognizer. Real device microphone/network recognition requires device testing; simulated events do not establish acoustic accuracy. The local prototype remains the older non-narrated interview; this feature is on the main app.
