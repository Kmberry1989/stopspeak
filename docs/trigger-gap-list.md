# StopSpeak trigger gap list — v12 conversational expansion

What this is: the officer phrases that were **missing** from the Dec 8
Indiana trigger-response matrix (A1–F6 + G1–G7, 37 triggers) and from the
v11 hands-free matcher, found by researching real traffic-stop language,
and what the v12 build now does with each one.

**Status:** implemented in the app (`index.html` and
`local-prototype/index.html`, StopSpeak v12). The 19-page matrix PDF has
**not** been regenerated — this file is the gap record until the PDF gets
a new appendix. Attorney review is still owed for everything flagged
below, and for the new lines generally.

## Sources researched

- SpeedersGuide — "What to Say to Police During a Traffic Stop"
- CopDefender — police terminology guide
- FindLaw — "What To Do and Say During a Traffic Stop"
- Ramsay Results, LawJustic, Puryear Law, HowStuffWorks, Avvo — traffic-stop
  guides and "what police say" pages
- HuggingFace dataset `tunedai/myguardian-guidance` — traffic-stop transcripts
- A Cops TV subtitle file and a bodycam transcript
- A police high-risk pull-over assessment script
- The hands-free competitor research in
  `~/workspace/research_notes/traffic-stop-apps-hands-free-voice-20261209-1350/report.md`
  (§14 officer phrases, §15 accidental activation, §16 platform limits)

Kyle's own test words are still the ground truth: he spoke as the officer
on 2026-12-09 and some lines did not register. If any exact words he said
are still missing after this expansion, he should send them verbatim and
they go straight into the matcher.

## What changed, in numbers

| | v11 | v12 |
|---|---|---|
| Tap triggers in the app | 39 | **41** (new C6, C7) |
| Hands-free keyword phrases (built-in) | 166 | **434** (+268) |
| Matcher keys | 29 | **34** (added B2, C6, C7, F4, G2, G7; B1 moved to AMB5) |
| Ambiguous groups | 0 | **5** (AMB1–AMB5), 3 reply options each, 117 keywords |
| Custom triggers | 0 | **up to 10**, user-written, stored with the profile |

## 1. New tap triggers (genuinely new — no existing trigger covered them)

### C6 — "Roll down your window / turn off the engine"
- **Maps to:** new trigger, group Orders, COMPLY.
- **App says:** "I am complying."
- **Phrases matched:** "roll down your window", "roll your window all the way down",
  "lower your window", "turn off the engine", "turn off the car", "turn on the
  interior light", "turn your headlights on/off".
- **Attorney review owed:** yes — new line, not in the Dec 8 matrix.

### C7 — "Turn around / walk backwards / hands behind your back"
- **Maps to:** new trigger, group Orders, COMPLY.
- **App says:** "I am complying. I will not resist."
- **Phrases matched:** "turn around", "walk backwards", "get on the ground",
  "kneel down", "lock your hands on your head", "hands behind your back"
  (without an arrest line — a combined "hands behind your back, you're
  under arrest" scores higher under F3, so an arrest is never misread as
  a movement order).
- **Attorney review owed:** yes — new line, not in the Dec 8 matrix.

## 2. Variants added to existing triggers (the phrase was missing, the answer was not)

### B1 — speed (moved to AMB5, see §3)
The matcher had **no speed keywords at all** even though matrix B1 covers
speed. "How fast were you going?" did not register. Now handled as an
ambiguous piece (AMB5) instead of a fixed line — see §3.

### B2 — "Why won't you answer me?" (previously excluded)
- Was deliberately left out of v10/v11 matching: no distinct spoken phrase.
- Now included with distinctive phrases only: "answer the question",
  "why won't you answer", "why are you not answering", "you're not
  answering me".
- **Maps to:** B2, existing line.

### B3 — weapons / contraband fishing
- Added: "anything in the car I should know about", "anything I should
  know about", "is there anything in the car", "what's in the trunk/bag",
  "I smell marijuana / weed".
- **Maps to:** B3, existing line.

### B4 — small talk / "just one more question" (moved to AMB1/AMB3, see §3)
- "Where are you headed / coming from", "is this your car", "where do you
  work", "just one more question", "before you go", "while I'm here" did
  not register as anything. Now ambiguous pieces (AMB1, AMB3).

### C1 — step out
- Added: "get out of the vehicle", "step out for field sobriety tests"
  (the last one also scores under E2 — the higher score wins in context).

### C5 — "sit tight / I'll be right back"
- Added: "sit tight", "I'll be right back", "stay put", "stay in the car".
- **Maps to:** C5, existing line.

### C6 — see §1 (new).

### D1 — search, softened requests (the biggest gap)
- Officers rarely say "I am going to search your car." They say:
  "do you mind if I take a look", "can I take a look", "let me take a
  quick look", "can I just look inside real quick", "mind if I look
  around", "pop the trunk", "open the trunk / glovebox".
- Added all of these. **Maps to:** D1, existing line
  ("I do not consent to any search.").

### D4 — "I can get a warrant / I have probable cause"
- Added: "I can get a warrant", "I have probable cause", "I'm searching
  anyway".
- **Maps to:** D4, existing line.

### D5 — K-9
- Added: "I'm calling the K-9", "bringing the dog", "the dog is coming".
- **Maps to:** D5, existing line.

### D6 — "Put that phone away / stop recording me"
- Added: "put that phone away", "stop recording me", "turn that off".
- **Maps to:** D6, existing line.

### E1 — drinking / smell
- Added: "have you had anything to drink tonight", "how much have you had
  to drink", "I smell alcohol", "I smell marijuana / weed".
- **Maps to:** E1, existing line.

### E2 — field sobriety exercises
- Added: "follow my finger (with your eyes)", "walk heel to toe",
  "stand on one leg".
- **Maps to:** E2, existing line.

### E3 — breath / blood test
- Added: "blow into this", "preliminary breath test", "submit to a
  breathalyzer", "blood draw".
- **Maps to:** E3, existing line. (Certified-test gate unchanged: the app
  states consequences, then goes silent for the driver's decision.)

### F3 — arrest, combined phrases
- Added: "you're under arrest for DUI", "hands behind your back, you're
  under arrest", "turn around, you're under arrest".
- Combined phrases score over their parts so an arrest line is never
  misread as a movement order (C7). **Maps to:** F3, existing line.

### F4 — Miranda
- Added: "you have the right to remain silent" (the officer reading
  Miranda). **Maps to:** F4, existing line.

### F5 — tow / impound
- Added: "we're going to tow your car", "your car is being impounded".
- **Maps to:** F5, existing line.

### F6 — "Are you okay / are you hurt"
- Added: "are you okay", "are you hurt", "do you need an ambulance".
- **Maps to:** F6, existing line.

### G2 — "Listen to me" / conflicting orders (previously excluded)
- Was left out: tone, not words. Now included with distinctive phrases
  only: "listen to me", "do what I say", "stop talking".
- **Maps to:** G2, existing breakdown line.

### G5 — language / understanding
- Added: "do you speak English", "do you understand what I'm saying".
- **Maps to:** G5, existing line.

### G6 — supervisor
- Added: supervisor variants ("can I speak to your supervisor",
  "I want a supervisor here"). **Maps to:** G6, existing line.

### G7 — threats / "if you don't cooperate" (previously excluded)
- Was left out: no distinct phrase. Now included: "if you don't
  cooperate", "I'll arrest you", "you're making this worse".
- **Maps to:** G7, existing breakdown line.

### Still deliberately excluded from the matcher
- **G1, G3, G4** — shouting / contradiction / device rejection. These are
  tone and situation, not words; the app must not guess them from a vague
  transcript. They stay tap-only on the "Conversation breaking down" screen.
- **A1** — opening, already spoken. **C4** — firearm gate, onboarding
  opt-in only, never auto-fired.

## 3. Ambiguous / not-cut-and-dry pieces (AMB1–AMB5)

Some officer lines have **no single safe answer**. For these the app does
NOT fire one line. It shows the driver 2–3 calm, collected replies — the
replies the driver would give if calm enough to speak them properly — and
the driver picks: tap, or say "StopSpeak, option 1 / 2 / 3". The app stays
silent until the driver picks. Every option is short, admits nothing,
volunteers nothing, and carries a one-line note on what it does / risks.

| Group | Officer says | Options |
|---|---|---|
| AMB1 | "Where are you headed / coming from?" (incl. "is this your car", "where do you work", "who owns this car") | 1 Decline politely · 2 Invoke silence · 3 Ask if you are free to go |
| AMB2 | "You seem nervous / why are you shaking?" | 1 Name it, calmly · 2 Ask for one instruction at a time · 3 Invoke silence |
| AMB3 | "Just a couple questions / mind if I ask…" (incl. "one more question", "before you go", "while I'm here") | 1 Ask if you are free to go · 2 Decline politely · 3 Invoke silence |
| AMB4 | "Is there a reason…?" | 1 Do not guess ("I do not know, Officer. Please tell me.") · 2 Invoke silence · 3 Ask if you are free to go |
| AMB5 | "How fast were you going?" (incl. "do you know what the speed limit is", "what's the speed limit") | 1 "I do not know, Officer." · 2 Invoke silence · 3 "I was not watching my speed closely." — **only pick if true** |

- B1 and B4 small-talk/speed phrases moved out of the fixed matcher into
  AMB1/AMB5. Their tap triggers still exist with their original lines.
- The ambiguous groups appear in the tap list under a new **"Choose a
  reply"** group, so the driver can open them by tap too.
- **Attorney review owed:** yes — all five option sets are new wording,
  not in the Dec 8 matrix. AMB5 option 3 is labelled "only pick this if
  it is true" in the app; the driver chooses it, the app never asserts it
  on its own.

## 4. Custom triggers + responses (user-written)

- Setup / Edit profile has a new step, **"Your own triggers?"**:
  "When the officer says [___], I want the app to say [___]."
- Saved with the profile (localStorage `stopspeak-profile-v1` + Firestore
  `users/{uid}/profile/main`, same as v11), editable and deletable.
- Cap: **10** custom triggers.
- Matched by the same hands-free fuzzy matcher as built-in triggers; on a
  tie a custom trigger wins, because it is the driver's own wording.
- Labelled everywhere as **user-written, not attorney-reviewed**: in
  Setup, in the tap list under a new **"Yours"** group (officer line shown
  as "…" (yours)), in the Live "you do" line, and in the incident log
  ("What was said" view and the downloaded log text).
- No generative AI: the line is exactly what the user typed, nothing more.

## 5. What still needs attorney review

- New tap lines C6 and C7.
- All five AMB option sets (AMB1–AMB5), especially AMB5 option 3.
- The expanded keyword mapping itself — a wrong match fires the wrong
  line, so the mapping is legal surface too, not just the wording.
- Spanish lines for the new triggers/options: C6/C7 and AMB1–AMB5 have
  no Spanish translations yet in the app (English fallback applies).
  The bundled Spanish lines elsewhere in the app are still draft and
  need attorney review before real use.
- The Dec 8 matrix PDF (19 pages) has not been updated with any of this.
  A new appendix page is owed, listing the new conversational variants
  with sources.

## 6. What still needs Kyle's real-voice test

- The exact words he said as the officer on 2026-12-09 that did not
  register — send them verbatim if any are still missing after this
  expansion.
- Real Android Chrome: do the new variants actually trigger from real
  speech in a car (road noise, overlapping speech)?
- iPhone Safari: confirm the honest "listening not supported" panel
  (web SpeechRecognition does not exist on iOS Safari; native needed).
- Ambiguous options under pressure: does picking by voice ("StopSpeak,
  option 2") work when the officer is talking?
- Custom trigger end-to-end on his phone: create one, reload, it
  persists; speak its phrase, it fires.

## 7. Watch-list gaps folded in (v12b, Dec 9, 2026)

Source: `stop-watch-list.md` (20 stops). Kyle said "Fold in".

| Gap | What was added | Spoken line / behaviour |
|---|---|---|
| GAP 1 — officer states reason/speed | **A7**, Opening, log-only | No reply. Logs the stated reason/speed, silently. |
| GAP 2 — criminal-history fishing | **AMB6**, 3 options, app silent until driver picks | 1 Decline politely · 2 Invoke silence · 3 Ask if free to go. All decline; none answers with history. |
| GAP 3 — "come sit in my patrol car" | **C8**, Orders, COMPLY | "I will come as instructed. Am I being detained?" |
| GAP 4 — insurance on the phone | **A8**, Opening | "I will show my insurance on my phone. I do not consent to a search of my phone." |
| GAP 5 — officer ends the stop | **F7**, Close, log-only | No reply. Logs closing words + end time. F2's officer-closing keywords moved to F7 (F2 is the driver asking). |

Other gaps folded in the same pass: softened pat-down → C3 matcher; "verbal tests" + "willing to submit to standardized field sobriety tasks" → E2 matcher; blood demand after a 0.000 ("blood or breath", "express consent") → E4 matcher, still the decision gate; "How old are you?" was already in A4's matcher. Driver phrases added to "Tell the officer something else": "There is a child in the car" and "Can you follow me home?"

**Still gap, no line guessed:** "Who takes the little girl?" (child custody during an arrest) — needs attorney review and Kyle's decision; no spoken line invented. Officer *stating* a citation ("I'm going to write you a citation") — no log-only row yet.

**Attorney review owed:** A7/A8/C8/F7 lines, AMB6 option set, and the new keyword mapping. No Spanish for any of these yet (English fallback). Tap triggers 41 → 45; ambiguous groups 5 → 6.

## 8. Round 2 transcript bundle coverage (Dec 10, 2026) — FOLDED IN as v12aj

Source: `docs/research/traffic-stop-transcript-bundle-round2-2026-12-10.md` (+ 16pp PDF twin). 3 full verbatim transcripts (A1 Lake County FL, A2 Ocean Ridge FL, A3 Cleveland OH) + 9 "fullest available" stops (B1–B9). Full fold-in proposal: `docs/research/round2-fold-in-proposal-2026-12-10.md`. Kyle tapped "Fold it all in now" Dec 10, 2026; folded in as v12aj the same day (headless 158/158 both files, harness `~/workspace/smoke-v12aj.js`; v12ag regression harness still ALL PASS).

Spot-check (live, Dec 10): A1, A2, A3 dialogue lines MATCH their YouTubeToTranscript pages; B7 Glasp excerpt + Q&A MATCH the live Glasp page. Two discrepancies recorded in the proposal: the live transcript pages interleave narrator commentary the bundle stripped (bundle is dialogue-only, not the whole page), and A1's "Pennsylvania versus [Mimms]" is a bracketed editorial guess — the live page reads "Pennsylvania versus out of the car." No keyword was built on "[Mimms]".

| Round 2 item | Coverage in v12ah | Folded in (v12aj) |
|---|---|---|
| ID first, questions second (A1/A2/A3) | Partly: `hands-visible` + `short-answers` exist; no standalone "I will provide my license" line | CUSTOM tap line `id-first` + practice step "Provide ID first" |
| One clear consent line (A3) | Partly: D1 exists; no short form. Correction to the proposal's record: the proposal quoted D1 as "I do not consent to any search of my person or my belongings." — that is the PASSENGER D1 line. The driver D1 already read "…of my vehicle, my person, or my belongings." (since v8) and already matched the Spanish. | CUSTOM tap line `search-refusal` (shared with B4/B6 item). D1 checked, no change — EN already matched ES. |
| "Am I being detained?" model (B3) | Covered: AMB6 option 3 + F7 "free to go after ID" note | Practice step only — B3 as the model exchange |
| Clean refusal on record (B4/B6) | Partly: D1 exists; D5 K9 trigger exists but thin | `search-refusal` tap line (see above); D5 keyword variants: "bring the dog", "waiting for the dog", "how long will this take", "how long are we going to be here", "prolonged" (removed in v12al — legal-analysis word, not officer speech; see below), "this is taking a long time" ("dog sniff" was already in D5) |
| Accessibility — cannot safely exit (B5) | NOT covered: 0 hits for wheelchair / "cannot safely exit"; "disability" only in onboarding `medicalWhat` options | CUSTOM tap line `cannot-exit-safely` + C1 branch wiring (offered first on the Tell screen after a C1 order when the profile has a mobility disability) + practice step. Attorney review HIGHEST priority |
| DUI Field Test Mode (B7/B8) | Covered as a trigger: E2 exists with full keyword set + spoken refusal line | CUSTOM tap line `field-test-attorney` + "DUI Field Test Mode" practice steps + E2 keyword variants ("alphabet", "recite the alphabet", "say the alphabet", "eye test", "follow the object with your eyes", "one-leg stand"). E2/E4 separation untouched; E4 `says` still null |
| Driver vs passenger ID (B9, A1–A3) | Covered: driver A2 + `hands-visible`; passenger `passenger-refuse-id` exists | Practice step only (two roles). B9's Washington misdemeanor note was NOT imported into the Indiana pack |

Also folded in from proposal §4 (paraphrase-taught, keyword variants only): A7 hears "observed violation", "legal basis", "lawful reason", "traffic code" (B1 deputy technique). "Crawl" was considered for C1 and rejected (paraphrase word from reporting, may never be said). Practice grew 6 → 13 steps, F7 still last; new steps resolve through PRACTICE_EXTRA. Zero existing `says:` lines changed in v12aj.

**Still gap, no line guessed:** "Who takes the little girl?" (child custody during an arrest) — carried over from §7, still needs attorney review and Kyle's decision. Officer *stating* a citation — no log-only row yet (§7 carry-over).

**Paraphrase rule (Kyle, Dec 10):** paraphrase teaches lessons, design, practice content, and keyword variants — it never supplies a verbatim quote and never becomes a spoken line. Keywords yes, quotes no. Per-item entries in the proposal list verbatim-grounded keywords and paraphrase-derived keyword variants separately.

**Attorney review owed:** `cannot-exit-safely` + C1 branch (highest), `field-test-attorney` + E2 variants (high), `id-first` and `search-refusal` wording (medium), D5/A7 keyword variants (medium), B9 Washington note (do-not-import — not imported). All new Spanish is draft. CUSTOM count went 17 → 21 in v12aj. D1 EN/ES question resolved in v12aj: already aligned, no change.

**v12al (Dec 10, 2026) — power-trip trigger + matcher hygiene.** Kyle asked whether the matrix accounts for officer power trips ("I can do whatever I want"). G7 (arrest/jail threats), F3 (arrest order), the supervisor ask, and the early-stop watch covered the threat form, not the boast. New AMB8 (silent-until-pick, never auto-speaks): keywords "i can do whatever i want", "i can do what i want", "because i said so", "i am the law", "i don't need a reason", "i don't need any reason", "do what i want", "shut up", "watch your mouth" (+ draft Spanish); options acknowledge-and-keep-recording, ask for a supervisor, stay silent (logged only). Every firing logs an escalation event (id "AMB8" on match, "AMB8-optN" on pick). Guard: arrest/jail threats yield to G7/F3. "Do you know who you're talking to" not added (the driver says it too). "Prolonged" removed from D5: it came from Rodriguez analysis in the B4/B6 reporting, not from any officer's mouth, and the driver saying it would misfire D5; the P-LONGSTOP practice step stays. "ABCs" ("abcs"/"abc's") added to E2 as an alphabet synonym; bare "alphabet" kept. Keyword rule refined: matcher keywords must be officer-side words — the matcher cannot tell speakers apart — so paraphrase is a keyword source only when it paraphrases officer speech, never legal analysis or driver words. Attorney review owed: AMB8 wording (new lines; Spanish draft).
