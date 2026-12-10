# StopSpeak Round 2 Fold-In Proposal — PROPOSAL ONLY, nothing wired

Date: 2026-12-10. Source bundle: `docs/research/traffic-stop-transcript-bundle-round2-2026-12-10.md` (+ 16pp PDF twin). App version checked against: **v12ah** (commit `a12d39f`).

Status: **PROPOSAL ONLY.** Kyle has not tapped fold-in. No app file was changed. A layout decision on the Ready-screen middle buttons is still pending, so this proposal is deliberately kept out of `index.html` / `local-prototype/index.html` until Kyle picks both.

## 0. How this proposal is grounded

- **Verbatim excerpts only** may become spoken lines, tap lines, or matcher keywords. That means: Section A (A1–A3, full YouTubeToTranscript transcripts) and the labeled VERBATIM EXCERPT / VERBATIM LINES blocks in Section B.
- **Paraphrase teaches lessons, design, and practice content — and, per Kyle's Dec 10 correction, it may also supply KEYWORD VARIANTS for the fuzzy matcher.** Officers will not always say the exact line, so the matcher needs variants. Paraphrase-derived keyword variants are listed separately in each item below and labeled as such.
- **The line that stays:** paraphrase never supplies a verbatim quote and never becomes a spoken line the app claims an officer said. Keywords yes, quotes no.
- **Spanish wording in this proposal is draft** and needs attorney review before public release, like all Round 1 Spanish. English lines are the proposal; Spanish is a draft translation, not a verified translation.

## 1. What the live spot-check actually verified

Checked Dec 10, 2026 with `browser.open` on the exact source URLs from the bundle:

- **A1** (qaO4hMI8nog): MATCH. "The reason we stopped you is you don't have a proper registration on your vehicle" and "I'm I'm not driving. I'm traveling" both appear verbatim on the live page.
- **A2** (2UgfdE7Behc): MATCH. "your tag is expired. I'll need your license, registration, and insurance, please", "This is not even my car", and "I'm traveling. I'm traveling" all appear verbatim.
- **A3** (7yqtHCenoZQ): MATCH. "I consent for you to go in my car and get the … information on my back seat", "Right to travel, passport", "You're being detained right now", and "where is the injured porn?" all appear verbatim.
- **B7** (Glasp): MATCH. The transcript excerpt ("you can go ahead and step out for me … if you don't step out I'm going to pull you out oka…") and the Q&A (field sobriety tests incl. following an object with her eyes and one-leg stand; disability mentioned without details; homeless / staying with boyfriend; arrested for refusing instructions) all match the live Glasp page.

Two honest discrepancies, recorded here because they affect the "verbatim" claim:

1. **The live YouTubeToTranscript pages interleave narrator commentary** ("Some people treat a simple traffic stop like a battlefield…", "He keeps insisting he's private property on wheels…", etc.) between the dialogue lines. The bundle's A1–A3 are **dialogue-only**: the narrator lines were stripped. The bundle's honesty note says narrator interruptions were kept; they were not. The dialogue lines themselves match; the pages are not reproduced whole.
2. **A1's "Pennsylvania versus [Mimms]"** — the live page reads "Pennsylvania versus out of the car." The "[Mimms]" is a bracketed editorial guess, not text on the page. Do not treat it as a verified quote; do not build a keyword on it.

Section B sources B1–B6, B8, B9 were **not** individually re-opened for this proposal (B7 was, as above). Their quoted lines are taken as published in the bundle; the paraphrase label in the bundle is trusted, not re-verified.

## 2. Coverage check against the app (v12ah `index.html`, read-only grep, Dec 10)

| Candidate from Round 2 | In the app today | Verdict |
|---|---|---|
| "I cannot safely exit" / "no wheelchair" (B5) | 0 hits. "disability" appears twice, both in the onboarding `medicalWhat` options (autism, speech disability, mobility disability). No exit line, no wheelchair mention anywhere. | **NEW — not covered** |
| Field sobriety refusal (B7/B8) | **E2 exists**: full keyword set ("field sobriety", "sobriety test", "walk a straight line", "follow my finger", "follow the pen", "stand on one leg", "verbal tests", "willing to submit to…") and spoken line "I decline roadside exercises. I will comply with your other instructions." (EN) / "Rechazo los ejercicios en la carretera. Cumpliré sus demás instrucciones." (ES). | **Covered as a trigger.** What is new is the DUI Field Test Mode (practice/design) + a driver tap line, see item 6. |
| Short "I do not consent to a search" (B4/B6 two-word model) | D1 exists: "I do not consent to any search of my person or my belongings." The only "do not consent to a search" hits are D1 and the phone-search line. No short car-search form. **Also found:** EN D1 omits "vehicle" while ES D1 includes it ("registren mi vehículo, mi persona ni mis pertenencias"). | **Partly covered.** Short form is new; the EN/ES mismatch is a fix to confirm. |
| "Provide ID first" / "May I reach" (A1/A2/A3) | `hands-visible` CUSTOM exists: "With respect, my hands are visible. May I reach for my license?" `short-answers` exists: "In good faith, I would like to keep my answers short. I am happy to provide ID and documents." No standalone "I will provide my license" commitment line. | **Partly covered.** The lesson is ordering (ID first, questions second) — a practice addition, plus one proposed tap line. |
| "Am I being detained" / "Am I free to go" (B3) | 12 hits. AMB6 option 3 is "Ask if free to go." F7's note already says asking "am I free to go" works best after ID and documents are provided. | **Covered — no new line.** B3 is the model exchange for practice. |
| Driver vs passenger ID (B9, A1–A3) | Driver: A2 license trigger + `hands-visible`. Passenger: `passenger-refuse-id` CUSTOM exists (v12ag): "In good faith, I am a passenger. I would prefer not to provide ID. I will follow your lawful instructions." | **Covered — no new line.** B9's Washington misdemeanor note must NOT be imported into the Indiana pack (see item 7). |
| K9 / dog sniff (B4/B6) | D5 K9 trigger exists (Round 1 found "K9" thin, 1 hit). | **Covered as a trigger.** Keyword variants proposed in item 4. |

Confirmed v12ah CUSTOM keys present (dependency for building): `hands-visible`, `short-answers`, `weapons-narration`, `passenger-refuse-id`, plus `officer-name`, `officer-bodycam`, `recording-disclosure`, `borrowed`, `child-in-car`, `follow-home`, `no-insurance`, `no-license`, `no-registration`, `passenger-id`, `passenger-leave`, `passenger-medical`, `passenger-search`. **Before building, re-confirm these keys against the landed v12ah tree** — this proposal was written against the v12ah grep, not a fresh checkout.

## 3. Per-item fold-in proposals (the 7 "What This Means" implications)

### Item 1 — Provide ID FIRST, ask questions SECOND (A1/A2/A3)

**What the transcripts prove (verbatim):** A1's driver had a valid license and kept saying "I can get my license" — only after refusing the exit order and a window-break threat. A2's driver argued "traveling" / "lawful vs legal" while the officer repeated "I'll need your license." A3's driver argued "right to travel" while refusing to identify. In all three, the arrest followed the refusal, not the violation.

**Proposed — new CUSTOM tap line `id-first` (driver-chosen, never auto-spoken):**

- EN: "With respect, I have my license. I will provide it now. May I reach for it with my hands visible?"
- ES (draft): "Con respeto, tengo mi licencia. La proporcionaré ahora. ¿Puedo tomarla con mis manos visibles?"
- Label: "I will provide my license"
- Why a new line when `hands-visible` exists: `hands-visible` asks permission to reach; `id-first` states the commitment to provide it, for the moment the officer first asks. Different job, different line.
- Keywords: none — driver-tapped line, no matcher change.

**Proposed — practice-mode addition:** one new practice step, "Provide ID first," walking the A1 arc in miniature: officer asks for license → driver taps `id-first` → officer states the reason (A7 log-only) → driver asks "Am I free to go?" only after ID. Teaches the ordering, not just the words.

**Attorney review:** the tap line wording (new legal surface). Low priority relative to items 5 and 6.

### Item 2 — ONE clear consent line, not both (A3)

**What the transcript proves (verbatim):** A3's driver said "I consent for you to go in my car and get the … information on my back seat" while also arguing "right to travel" — mixed signals in the same stop.

**Proposed — new CUSTOM tap line `search-refusal` (short form, driver-chosen, never auto-spoken):**

- EN: "With respect, I do not consent to a search. I will follow your lawful instructions."
- ES (draft): "Con respeto, no doy mi consentimiento para un registro. Seguiré sus instrucciones legales."
- Label: "I do not consent to a search"
- This is the B4/B6 two-word model in full-sentence form (see item 4 — items 2 and 4 share this one line; do not build it twice).
- D1 stays as the matcher-fired line ("I do not consent to any search of my person or my belongings."). The tap line is the short, calm, on-record refusal for when the driver wants to say it themselves.

**Proposed — fix to confirm (not a new line):** EN D1 omits "vehicle" while ES D1 includes it. Confirm with attorney whether EN D1 should read "…any search of my vehicle, my person, or my belongings" to match the Spanish, or whether the omission is deliberate. Do not change D1's wording in the same commit as adding the tap line without that answer.

**Keywords:** no matcher change for the tap line. D1's verbatim-grounded keywords already exist.

**Attorney review:** the tap line wording + the D1 EN/ES question. Medium priority.

### Item 3 — B3 is the model "Am I being detained?" exchange (B3)

**What the transcript proves (verbatim excerpts):** Driver: "Am I being detained?" Trooper: "Yeah, you are detained — for the duration of the traffic stop, for the initial violation." Driver: "Am I required to answer further questions?" Trooper: "You are not obligated beyond providing identification." Driver: "Can I refuse a search?" Trooper: "Yes, but if probable cause arises, search may proceed without consent."

**Proposed — ALREADY COVERED, no new line.** AMB6 option 3 ("Ask if free to go") and the F7 note ("am I free to go works best after ID and documents are already provided") already carry this. The B3 translation ("With respect, am I being detained, or am I free to go?") is already expressible with existing lines.

**Proposed — practice-mode addition only:** add the B3 exchange as the model dialogue in practice mode, labeled "Ask calmly, after ID, hands visible." It is the only clean detained-question in either bundle, and the reason it worked is the sequencing (ID first, calm ask) — practice is where that sequencing is taught.

**Keywords:** none. **Attorney review:** none for this item.

### Item 4 — The clean refusal, on the record (B4/B6) + the prolonged stop (Rodriguez)

**What the transcripts prove (verbatim excerpts):** B4 — Chacon, asked "Will you let police search his Mustang?": "I don't." Officer: "You can leave, but the car has to stay." B6 — Melbourne taxi driver "says no to a search of his car — calmly, out loud. The officers bring a dog anyway. The dog alerts. They search the car … and find nothing." Both refusals are on record; both stops were still searched. The refusal is the record, not a shield.

**Proposed — tap line:** the `search-refusal` line from item 2 (same line, do not duplicate).

**Proposed — D5 (K9) keyword variants:**

- Verbatim-grounded (from labeled excerpts): "dog" / "K9" already in D5's matcher; "what did I do that pointed to drugs" is a driver question, not an officer keyword — do not add as a matcher.
- Paraphrase-derived keyword variants (labeled, from the narrative vocabulary — Kyle's correction applies): "dog sniff", "bring the dog", "waiting for the dog", "how long will this take", "how long are we going to be here", "prolonged", "this is taking a long time". These are officer-speech variants the fuzzy matcher should hear; they are NOT quotes and must never be shown as something an officer said.

**Proposed — practice-mode addition:** a "long stop" practice step teaching the Rodriguez point from B4/B6: a stop may not be extended beyond the time reasonably required for its mission; the driver stays calm, repeats the short refusal once, and lets the log (not argument) carry the delay. No new auto-spoken line. Note: the app's 15-minute long-stop alert is currently inert — this proposal does not change that; reviving it is a separate decision.

**Attorney review:** the D5 keyword variants (a wrong match fires the wrong line; the mapping is legal surface). Medium priority.

### Item 5 — Accessibility Mode: "I cannot safely exit" as a separate branch (B5)

**What the transcript proves (verbatim excerpt):** Officer Rhodes, when Jackson asked for a catheter: "I'm just letting you know if you expose yourself, I'm charging you with it." The rest of B5 is paraphrase/reporting: paraplegic driver, blind passenger, broken license-plate light, ordered out at night on a highway shoulder with no wheelchair in the car, told to crawl, search found no marijuana. The failure mode — an exit order the driver physically cannot safely follow — is the reason this branch exists.

**Proposed — new CUSTOM tap line `cannot-exit-safely` (driver-chosen, never auto-spoken):**

- EN: "With respect, officer, I cannot safely exit without assistance. I have no wheelchair in the car. How would you like me to proceed? My hands are visible."
- ES (draft): "Con respeto, oficial, no puedo salir con seguridad sin ayuda. No tengo silla de ruedas en el auto. ¿Cómo le gustaría que proceda? Mis manos están visibles."
- Label: "I cannot safely exit"
- This is the bundle's B5 StopSpeak Translation, kept whole. It is the only item in this proposal where the tap line carries a medical fact (no wheelchair) — it must be driver-tapped, never suggested automatically, because the app cannot know the driver's body.

**Proposed — C1 (step-out) branch wiring:** when the officer orders exit (C1 matcher fires), the Tell screen already offers the compliance line. Proposal: if the driver's profile includes a mobility disability (onboarding `medicalWhat` already offers "a mobility disability"), offer `cannot-exit-safely` alongside the C1 line as the first choice, labeled as the accessibility option. If no mobility disability is in the profile, the line stays in the tap list only. This is a branch, not a footnote — that is the bundle's point 5, implemented as designed.

**Proposed — practice-mode addition:** one practice step, "Exit order I cannot safely follow," using the B5 scenario (night, shoulder, no wheelchair) with the driver tapping `cannot-exit-safely` instead of attempting the exit.

**Keywords:**

- Verbatim-grounded: none for the tap line (driver-tapped). For C1's matcher, no change.
- Paraphrase-derived keyword variants (labeled): "crawl", "get out and crawl", "step out" is already in C1. Do NOT add "crawl" as a matcher keyword — it is a paraphrase word from reporting, and adding it would fire C1 on an officer word that may never be said. Listed here only to record that it was considered and rejected.

**Attorney review: HIGHEST priority in this proposal.** New branch, disability law, safety-critical wording, and the line asks the officer for direction — the wording must be right before any driver relies on it. Do not wire this before review.

### Item 6 — DUI Field Test Mode (B7/B8)

**What the transcripts prove (verbatim excerpts):** B7 (Glasp, verified live): "you can go ahead and step out for me … I'm going to tell you to step out of the vehicle it's not an option anymore … if you don't step out I'm going to pull you out" and the officer's field sobriety tests "including following an object with her eyes and completing a one-leg stand." B8 (Glasp excerpt): "do me a favor can you just say the uh English alphabet from the letter c Charlie to letter W whiskey okay don't sing…" Both drivers debated the tests on the roadside and lost the stop there.

**Proposed — E2 is already covered; do not rebuild it.** E2's trigger + spoken line ("I decline roadside exercises. I will comply with your other instructions.") already handle the refusal. The new work is the mode around it.

**Proposed — new CUSTOM tap line `field-test-attorney` (driver-chosen, never auto-spoken):**

- EN: "In good faith, I am upset and nervous. I would prefer not to do field tests. I would like to speak with an attorney before answering further. I will follow your lawful instructions."
- ES (draft): "De buena fe, estoy molesto y nervioso. Preferiría no hacer pruebas de campo. Me gustaría hablar con un abogado antes de responder más. Seguiré sus instrucciones legales."
- Label: "Prefer not to do field tests"
- This is the bundle's B8 StopSpeak Translation, kept whole. It adds what E2 does not say: the driver's state (upset/nervous), the preference (not the roadside debate), and the attorney request.

**Proposed — practice-mode addition ("DUI Field Test Mode"):** two practice steps — (a) officer asks for the alphabet / eye-follow test → driver taps `field-test-attorney` instead of debating the test; (b) officer asks "have you been drinking?" → driver taps `short-answers` (already exists: "In good faith, I would like to keep my answers short. I am happy to provide ID and documents."). Rule taught: no admissions about drinking, short answers, request attorney, do not debate the alphabet or eye tests on the roadside.

**Proposed — E2 keyword variants:**

- Verbatim-grounded (already in E2's matcher): "field sobriety", "sobriety test", "follow my finger", "follow the pen", "stand on one leg", "walk a straight line".
- Paraphrase-derived keyword variants (labeled, from the Glasp Q&A vocabulary): "alphabet", "recite the alphabet", "say the alphabet", "eye test", "follow the object with your eyes", "one-leg stand", "do some tests on you". These are officer-speech variants; they are NOT quotes.

**Hard boundary — E2 vs E4 stay separate.** E2 is the roadside field-sobriety refusal. E4 is the certified chemical test, which is a decision gate (state consequences, then silence for the driver's decision) and must never be confused with E2. This proposal changes nothing in E4.

**Attorney review: HIGH priority.** The field-test refusal line + the attorney-request line + the E2 keyword variants. The B7/B8 translations also carry a factual risk: B7's driver "lies about disability" per the source title — the app's line must never be usable to fabricate a disability claim. The `field-test-attorney` line says "upset and nervous" (a state, not a diagnosis) and stays out of disability language deliberately.

### Item 7 — Keep DRIVER vs PASSENGER ID separate (B9, A1–A3)

**What the transcripts prove (verbatim excerpt):** B9 — Des Moines driver: "When did speeding become a crime?" The stop (48 in a 35) escalated to window-break, pepper spray, and a pull-out after she refused license, registration, and proof of insurance. A1–A3 prove the same pattern for drivers: refusal to identify is itself the arrestable act.

**Proposed — ALREADY COVERED, no new line.** Driver: A2 license trigger + `hands-visible` + proposed `id-first` (item 1). Passenger: `passenger-refuse-id` CUSTOM exists (v12ag). The separation the bundle asks for already exists in the app.

**Proposed — practice-mode addition only:** one practice step with two roles: driver provides ID (tap `id-first`); passenger declines ID (tap `passenger-refuse-id`). Teaches that the rules differ by seat.

**Flag — B9's Washington note (attorney review):** B9 says refusing documents is "a misdemeanor under Washington [law]." That is Washington law, not Indiana law. **Do not import it into the Indiana state pack, and do not let any new line imply a specific penalty.** The app's existing lines say "provide ID" without naming a penalty, and that stays. If a Washington state pack is ever built, this note belongs there, with that state's own code cited.

**Keywords:** none. **Attorney review:** only the B9 note above (do-not-import), low priority unless a second state pack is started.

## 4. What Section B's paraphrase taught that the verbatim excerpts alone did not

This section is explicit because the bundle's honesty note draws the line, and Kyle's correction sets how far paraphrase may go. Each entry names the lesson, the source, and what it may and may not become.

- **B1 — the deputy's technique (Arkansas).** The narrative shows the deputy narrowing every answer to the observed violation and the traffic code behind it, repeating the basis calmly instead of arguing the driver's constitutional theories. The verbatim excerpt alone ("I am not subject to law") shows the driver's line, not the deputy's method. *Lesson for the app:* the A5 "ask the reason" line and the A7 log-only row already embody this — let the officer state the basis, log it, do not debate it. *Becomes:* practice-mode content (the B1 deputy as the model officer in the "ask the reason" practice step) + paraphrase-derived A7 keyword variants ("observed violation", "legal basis", "lawful reason", "traffic code") for the officer-stating-reason matcher, labeled as paraphrase-derived. *Never becomes:* a quoted officer line.
- **B2 — the escalation arc (Jan 28, 2025, speeding).** The narrative shows the pivot at 02:36–02:46: a speeding ticket that could have stayed a speeding ticket becomes an arrest for failure to provide ID + obstructing, because the driver chose the theory over the document. The verbatim lines ("I do not consent to the stop", "I will give my name verbally but not produce a physical document") show the words, not the arc. *Lesson for the app:* the cost of refusal is the lesson, and it is taught by sequencing, not by a spoken line. *Becomes:* the item-1 practice step ("Provide ID first") and the opening-screen ordering (ID before questions). *Never becomes:* a spoken line or a keyword.
- **B4/B6 — the prolonged-stop pattern (Rodriguez).** B4: 40 minutes writing a speeding ticket while waiting for a Border Patrol K9; car impounded, warrant later, nothing found. B6: close to forty minutes from stop to ticket, dog sniff, search, nothing found. The verbatim excerpts show the refusal ("I don't") and the officer's "You can leave, but the car has to stay"; the *duration* and the *pattern* (stop stretched past its mission) only exist in the paraphrase/reporting. *Lesson for the app:* a stop's length is itself evidence, and the log — not roadside argument — is where it is carried. *Becomes:* the item-4 practice step + paraphrase-derived D5 keyword variants ("dog sniff", "waiting for the dog", "how long will this take", "prolonged"). *Never becomes:* a quoted officer line or an automatic accusation ("you are prolonging this stop") — the app must never speak that.
- **B5 — the accessibility failure mode (DeKalb).** The verbatim excerpt is one officer line ("I'm just letting you know if you expose yourself, I'm charging you with it."). Everything that makes B5 matter — paraplegic driver, blind passenger, night highway shoulder, no wheelchair in the car, ordered to crawl, search finding nothing — is paraphrase/reporting. Without the paraphrase there is no branch to build; with only the verbatim line there would be nothing to propose. *Lesson for the app:* this is why the paraphrase rule matters in both directions — paraphrase is what justifies the branch's existence, and the branch's spoken line still comes only from the bundle's own StopSpeak Translation wording, not from any paraphrased sentence. *Becomes:* the item-5 branch + practice step. *Never becomes:* a quote attributed to the officer or the driver.

**The rule, stated once more for the build:** paraphrase teaches lessons, design, practice content, and keyword variants. It never supplies a verbatim quote and never becomes a spoken line the app claims an officer said. Only the labeled verbatim excerpts and our own StopSpeak Translation wording become spoken lines. Keywords yes, quotes no.

## 5. Build checklist (for when Kyle taps fold-in)

1. Re-confirm the v12ah CUSTOM keys in the landed tree (see §2) before adding `id-first`, `search-refusal`, `cannot-exit-safely`, `field-test-attorney`.
2. CUSTOM count goes 17 → 21 if all four tap lines are approved (do not build any line Kyle has not picked).
3. D1 EN/ES "vehicle" question (item 2) — get the attorney answer before touching D1.
4. Item 5 (`cannot-exit-safely` + C1 branch wiring) is gated on attorney review — build last, or hold separately.
5. Item 6 (`field-test-attorney` + E2 keyword variants) is gated on attorney review — same.
6. E4 (certified chemical test) is untouched by this proposal. E2/E4 separation verified at build.
7. All new Spanish is draft; English fallback applies until reviewed.
8. After wiring, re-run the headless harness + a fresh coverage grep, and update the feature list (F206+) and the trigger-gap list §9 from "proposed" to "live" with the new version number.
9. The narrator-line discrepancy (§1) and the "[Mimms]" bracket note (§1) stay in the bundle's record — do not silently "fix" the saved bundle; if Kyle wants the bundle corrected, that is a separate docs edit.

## 6. What this proposal deliberately does NOT propose

- No new auto-spoken lines. All four proposed lines are driver-tapped CUSTOM lines, never spoken on their own — the same rule as v12ag.
- No new trigger that speaks. The only matcher changes are keyword variants on existing triggers (A7, D5, E2).
- No "you are prolonging this stop" line, no accusation of the officer, no line that debates the law on the roadside.
- No Washington law in the Indiana pack (item 7).
- No change to the 15-minute long-stop alert (inert), the siren auto-start, or the 2-second cancel window.
- No change to the saved Round 2 bundle itself (§1 discrepancies are recorded, not edited).
