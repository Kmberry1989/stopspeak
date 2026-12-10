# StopSpeak — Documents

All project documents, Dec 10, 2026. Live app: https://stopspeak.netlify.app/ · Repo: https://github.com/Kmberry1989/stopspeak

Status key: **LIVE** = in the main app at stopspeak.netlify.app · **TEST** = working only in the silent check-in test page (`test-silent-checkin/test.html`, https://kmberry1989.github.io/stopspeak-silent-checkin-test/) · **QUEUED** = researched/decided, not built yet · **RESEARCH** = research only, nothing built.

Attorney review is set aside until public release (Kyle, Dec 10, 2026) — it is not a blocker for alpha work. Nothing here is legal advice.

## Feature list — the complete inventory

- `feature-list/stopspeak-complete-feature-list-2026-12-10.pdf` (43 pp) and `.md` — **200 features, F001–F200**: 141 LIVE, 16 TEST-only, 37 QUEUED, 6 RESEARCH (corrected Dec 10, 2026 — F174–F177, F181–F184, F187 were wrongly QUEUED; they are LIVE in v12l/v12v/v12x. The PDF twin is a snapshot and still shows the old counts). Each entry: what it does, where it lives, default on/off, what still needs a phone test.
- `feature-list/shots/` — 11 real headless screenshots (390×844 portrait): sign-in, setup, Ready, drive/Stop Clock, live stop, live trigger, log/Stop Score, report card, About, silent check-in test. No landscape shots yet. Known issue in shot 09: the Report Card Stop Score box is dark-on-dark, low contrast.

## Costs and membership

- `cost-model/stopspeak-cost-model-2026-12-10.pdf` (8 pp), `.md`, `.xlsx`, `.csv` — **estimate only, not a limit on features.** Typical use: 100 users $11.36/mo, 1,000 $13.27/mo, 10,000 $59.21/mo, 100,000 $389.95/mo. Heavy 100k: $2,165.88/mo. Dominant cost is Twilio SMS, not storage; share-sheet is the $0 default.
- `membership-tiers/stopspeak-membership-tiers-2026-12-10.pdf` (16 pp), `.md`, `.xlsx` — proposed tiers (Kyle picks names/prices): Free $0 (whole live stop free forever), Plus $2.99/mo or $29/yr, Family $4.99/mo or $48/yr (up to 5), Lifetime $149/$249 capped, Community/sponsored, Business/Fleet $3–$5/driver/mo (estimate). Pricing covers costs, never gates safety. **StopSpeak will not sell user data.** Break-even at Typical 10k users: 24 Plus payers (0.2%).

## Legal / design source documents

- `legal/indiana-trigger-response-matrix.pdf` (19 pp, Dec 8) — Indiana trigger-response matrix, A1–F6 + G1–G7 de-escalation/statutes. Draft for attorney review at public release; the PDF is not yet updated for v12/v12b/v12c+ expansions.
- `state-packs.md` — **LIVE (v12w, Phase 0, Dec 10).** The state-pack format, the Indiana pack (converted from the matrix: E4 IC 9-30-6, C4, E3, A2/A8/D3, A4/A5, D6 statutes), the Core-Only fallback rules, and the queue (second state pack, E3 crash check). Only Indiana has a pack; nothing about another state's law is guessed.
- `legal/traffic-stop-onboarding-interview.pdf` (7 pp, Dec 8) — onboarding interview, 35 questions.
- `legal/traffic-stop-mvp-architecture.pdf` (10 pp, Dec 8) — MVP architecture. Architecture only.

## Research reports

- `research/hands-free-competitor-research-2026-12-09.md` — no existing app found that listens to the officer and speaks a pre-verified response hands-free without generative AI.
- `research/location-social-public-2026-12-10.md` — no legitimate ping-by-number; own GPS/consent only; social live location is app-only, no API.
- `research/sharing-destinations-2026-12-10.md` — Sheets/Drive/Facebook/Instagram and others. Own records are the easiest win ($0, private by default); Facebook personal-profile posting via API is gone (2018); Instagram personal accounts have zero API access.
- `oauth-setup.md` — **PREP ONLY, Dec 10.** Exact console steps for Kyle to create an OAuth 2.0 Client ID (Web application) in project `just-genius-423911-r8` for Drive (`drive.file` only) + Sheets, consent-screen settings, Apps Script webhook interim route, and where the Client ID goes in the app. No Client ID exists yet; every step needs Kyle's Google login.
- `twilio-setup.md` — **PREP ONLY, Dec 10.** Exact steps to create a Twilio account, buy a number (~$1.15/mo), register A2P 10DLC, and put the SID/token in Firebase secrets (server only, never in the page). Nothing bought or registered yet.
- `facebook-setup.md` — **PREP ONLY, Dec 10 (app code v12p is LIVE).** Exact Meta + Firebase steps for Facebook sign-in (Meta app, Facebook Login, redirect URI, App ID/Secret in Firebase, App Review for `email` later). No Meta app exists yet; every step needs Kyle's Meta login. The Share Dialog button (no Meta app needed) and the per-contact channel + driver socials fields are live in the app now. Personal-profile posting via API is not possible (removed 2018); Groups API removed Apr 2024.
- `native-only-features.md` — **RESEARCH, Dec 10.** Every feature that can only work in a native app (Bluetooth disconnect, double-blink, background GPS/recording, iPhone battery, iPhone Safari speech recognition, wearable button, live background location, push when closed — plus Find My and screen-off camera, which no native app can do either), with the specific web limit, the honest web workaround, and what a native phase would need.
- `research/officer-phrases-2026-12-10.md` — common officer phrases, name/badge/body-cam/recording.
- `research/traffic-stop-transcript-bundle-2026-12-10.md` (+ PDF twin) — 10 YouTube traffic stops with transcripts, coded for StopSpeak vocabulary: "For our safety" mirroring, calm driver lines, boundary lines in a cooperative frame, lines to avoid copying. Coverage checked Dec 10: "for our safety" / "officer safety" / "hands are visible" / "may I reach" / "kill the engine" are NOT in the app's matcher yet; fold-in proposed, not wired.
- `research/onboarding-if-then-interview-questions-2026-12-10.md` (+ PDF twin) — proposal only (Dec 10, 2026): 12 new "If this happens, then…" onboarding interview questions (Part 9), each grounded in the 10 transcripts, with answer choices, profile field, and behavior it would change. Top 3: Q9.11 ask before reaching, Q9.2 pre-choose the reply to "where are you coming from", Q9.1 mirror "for our safety". Q9.9 (field sobriety), Q9.10 (passenger ID), Q9.4 (weapons narration) flagged for attorney review. Not wired — Kyle picks first.
- `research/traffic-stop-transcript-bundle-round2-2026-12-10.md` (+ PDF twin, 16pp) — Round 2 bundle (Dec 10, 2026): 3 full verbatim YouTubeToTranscript transcripts (A1 Lake County FL, A2 Ocean Ridge FL, A3 Cleveland OH) + 9 "fullest available" stops (B1–B9), each with a StopSpeak Translation. Spot-checked live Dec 10: A1/A2/A3 dialogue and B7 Glasp excerpt match their sources; the live pages interleave narrator commentary the bundle stripped, and A1's "[Mimms]" is a bracketed guess (live page: "Pennsylvania versus out of the car").
- `research/round2-fold-in-proposal-2026-12-10.md` (+ PDF twin, 11pp) — proposal only (Dec 10, 2026): fold-in for the Round 2 bundle's 7 implications — 4 proposed CUSTOM tap lines (`id-first`, `search-refusal`, `cannot-exit-safely`, `field-test-attorney`), keyword variants on A7/D5/E2, practice-mode additions; B3 and driver-vs-passenger ID already covered. Paraphrase rule (Kyle): keywords yes, quotes no. Attorney review: `cannot-exit-safely` branch highest, field-test lines high. Not wired — Kyle picks first.

## Lists

- `trigger-gap-list.md` — trigger gaps folded into v12/v12b, with sources and review flags.
- `stop-watch-list.md` — 20 real stops watched/read, ~72 phrases, coverage vs the matrix.

## Everything in one file

- `stopspeak-documents-2026-12-10.zip` (3.9 MB, 28 files) — feature list, the 3 legal PDFs, trigger gap list, stop watch list, README, silent-checkin test page, 4 research reports, 4 PDF-system samples, 11 screenshots. Snapshot as of Dec 10; the files in this folder are the current copies.

## What is NOT in here

No recordings, no credentials, no `.env` files, no service-account keys. The Firebase web config is embedded in the app code by design (client-side config, restricted key); it is not stored in `docs/`.
