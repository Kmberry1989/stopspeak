# StopSpeak — Onboarding Interview: If-Then Scenario Questions (Proposal)

**Compiled: December 10, 2026 — PROPOSAL ONLY. No code changes.**
**Status: RESEARCH / DRAFT FOR ATTORNEY REVIEW — NOT LEGAL ADVICE.**
**Source: the 10 transcripts in `docs/research/traffic-stop-transcript-bundle-2026-12-10.md`. Every situation below actually happened in one of those stops; no scenario is invented.**

## What this is

Kyle asked to "consider adding more to the interview at the beginning, as in some if-then situations for conversational occurrences of certain situations."

The existing interview (7 pages, 35 questions, 9 parts) already collects the big decisions calmly, in advance — firearm disclosure, medical sharing, recording, contacts. What it does **not** collect is the driver's preferred answer for the conversational moments that actually come up at the window: the officer asking where you're coming from, telling you to step out, saying "for our safety," asking for your phone. Today the app decides those in the moment — either by showing a 3-option picker mid-stop (AMB1–AMB6) or by playing its one fixed line. This proposal moves those choices into the interview, so the driver picks them once, calmly, and the app already knows what to say.

## Where it goes

A new **Part 9 — "If this happens, then…"**, inserted between Part 8 (Firearm disclosure) and Part 10 (Review, renumbered from Part 9 — no content change to Review). Placing it after Part 8 matters: three questions are gated on answers already given — the firearm choice (Part 8), passenger mode (Part 1), and the recording-disclosure setting (Part 7). Putting this part earlier would break that gating.

Added time: about 2–3 minutes. The interview becomes roughly 8–13 minutes, still pausable and resumable. Same design rules as the rest of the interview: one question per screen, large tap targets, read-aloud on every screen, Back and Skip always visible, a green **Default** tag on the pre-selected answer, "Prefer not to say" on sensitive questions, and skip always lands on the safest setting — which is the Default.

## The top 3 — if Kyle only wants a few

If the whole part is too much, add these three first. They cover the three most common and most dangerous moments in the bundle:

1. **Q9.11 — Ask before reaching** ("May I reach for it?"). Every stop involves reaching for documents, and an unwarned reach is the moment most easily misread as a threat. Transcripts 1 and 7 both turn on it.
2. **Q9.2 — What to say when the officer asks where you're coming from.** Small-talk fishing is the most common way a stop stretches (Transcripts 3 and 4). Picking the reply in advance means the app never shows a picker mid-stop.
3. **Q9.1 — Mirror "for our safety."** The bundle's headline finding: officers say it verbatim in Transcripts 4 and 7, and answering in the same words is the most de-escalating move in the whole set. The app currently has no line for it at all.

---

## The questions

### Q9.1 — If the officer says "for our safety," should the app answer in the same words?

**Exact wording, as the driver sees it:** "If the officer says 'for our safety' or 'for officer safety,' should the app answer in the same words?"

**Answer choices:**

- **Mirror it — "For our safety, my hands are visible."** **Default**
- Say it in plain words — "My hands are visible."
- Don't answer that line at all.

**Why we ask:** Transcripts 4 and 7. In Transcript 4 the officer frames the phone order as "for my safety" and "officer safety is my thing"; in Transcript 7 he says "For our safety, I don't know if you have a gun tucked underneath the seat." The bundle's finding #4: mirroring that exact phrase is the most de-escalating move in the whole set. The app today has no line for it — "for our safety" appears nowhere in the code.

**Transcript source:** Transcript 4 (Arkansas, I-40), Transcript 7 (Butler, PA).

**Profile field:** NEW `safetyMirror`: `"mirror" | "plain" | "never"`, default `"mirror"`.

**What it changes:** Gates the v12ag "safety-mirror" tap line and its matcher response (when the officer says the phrase, the app offers the mirror line). "Plain" speaks the same content without the phrase. "Never" hides the line entirely.

**Skip logic:** skip = mirror (the Default).

**Spanish draft (attorney review owed):** "Por nuestra seguridad, mis manos están visibles."

---

### Q9.2 — If the officer asks where you are coming from or going, what should the app say first?

**Exact wording:** "If the officer asks where you are coming from or where you are going, what should the app say first?"

**Answer choices:**

- **"I would rather not answer questions beyond identification and required documents."** **Default**
- "I am invoking my right to remain silent on questions beyond identification and required documents."
- "Officer, am I free to leave, or am I being detained?"

**Why we ask:** Transcripts 3 and 4. In Transcript 3 the Pennsylvania trooper keeps asking where the driver is from and how long he has been in Somerset; in Transcript 4 the trooper asks about the Oklahoma trip, the truck, the bag. Small talk is how a stop stretches past its purpose. The driver picks the reply now, calmly — the app never has to show a picker while the officer is waiting.

**Transcript source:** Transcript 3 (PA State Police, Somerset), Transcript 4 (Arkansas, I-40).

**Profile field:** NEW `amb1Pref`: `"decline" | "silence" | "freego"`, default `"decline"`.

**What it changes:** AMB1 ("Where are you headed / coming from?") plays the pre-chosen option instead of showing the 3-option picker mid-stop. The other two options stay available as tap choices on the AMB screen — the pre-choice only decides what plays first.

**Skip logic:** skip = decline politely (the Default).

**Spanish:** no new translation needed — all three lines already exist as AMB1 `esLine` options.

---

### Q9.3 — If the officer tells you to step out of the vehicle, how should the app answer?

**Exact wording:** "If the officer tells you to step out of the vehicle, how should the app answer?"

**Answer choices:**

- **Speak it — "With respect, I will step out slowly with my hands visible."** **Default**
- Stay silent and step out — no spoken line.

**Why we ask:** Transcripts 1 and 5. In Transcript 1 the exit order is repeated five times and the stop ends in an arrest; in Transcript 5 the driver argues about stepping out. The order itself is complied with either way — this question is only about whether the app narrates it. Deliberately, no "refuse" and no "ask for a supervisor first" option is offered: the step-out order is complied with on the spot, and the app never suggests otherwise.

**Transcript source:** Transcript 1 (Lake County Sheriff), Transcript 5 (Fort Worth, TX).

**Profile field:** NEW `stepOutLine`: `"speak" | "silent"`, default `"speak"`.

**What it changes:** Sets the C1 ("Step out of the vehicle.") spoken line — speak the narration, or log the order and stay quiet.

**Skip logic:** skip = speak (the Default).

**Spanish draft (attorney review owed):** "Con respeto, saldré despacio con las manos visibles."

---

### Q9.4 — If the officer asks about weapons, should the app offer the calm narration line? — SENSITIVE

**Shown only if** the Part 8 firearm answer is not "Never mention it." If Part 8 is "never," this question is skipped entirely and no line exists.

**Exact wording:** "If the officer asks about weapons, should the app offer the calm line about your firearm — or stay silent and let you answer yourself?"

**Answer choices:**

- **Offer it — "With respect, officer, I have a firearm [at the place you chose in Part 8]. How would you like me to proceed? My hands are visible."** **Default**
- Don't offer it — I'll answer myself.

**Why we ask:** Transcripts 6, 7, and 9. In Transcript 6 the driver announces a gun on his hip and a knife in his pocket as a taunt ("That make you feel better"); in Transcript 7 the officer says "for our safety, I don't know if you have a gun tucked underneath the seat"; in Transcript 9 the officer asks "Any weapons in the car I need to worry about?" Narrating calmly, with hands visible, matters more than the weapon itself.

**Transcript source:** Transcript 6 (Port Wentworth), Transcript 7 (Butler, PA), Transcript 9 (Buc-ee's, TX).

**Profile field:** NEW `firearmNarrate`: `"offer" | "silent"`, default `"offer"`. `when()`: `profile.firearm !== "never"`.

**What it changes:** Gates the v12ag weapons-narration tap line. The line uses the firearm location already chosen in Part 8 — no make, model, or license number is ever stored or spoken.

**Skip logic:** skip = offer (the Default). "Prefer not to say" is offered and means silent.

**Spanish draft (attorney review owed):** "Con respeto, oficial, tengo un arma de fuego [lugar]. ¿Cómo le gustaría que proceda? Mis manos están visibles."

**Flagged for attorney review:** inherits the Part 8 disclosure flag — the narration wording is new, and it must be checked against the same Indiana disclosure law as the Part 8 gate.

---

### Q9.5 — If the officer asks to search your car and then says they will search anyway, what should the app do?

**Exact wording:** "If the officer asks to search your car and then says they will search anyway, what should the app do?"

**Answer choices:**

- **Repeat the refusal once, then stay quiet — "I do not consent to a search."** **Default**
- Stay quiet after the first refusal.

**Why we ask:** Transcripts 4, 8, and 10. The first refusal is already the D1 line; this question is only about the second moment — the officer pressing past it ("I'm going to search anyway," Transcript 4's K9/search pressure; Transcript 10's pretext search, where the officer's own words were "bombard him with questions and see if he'll give us consent"). Either way the driver complies with the body; the question is only whether the app repeats the words once.

**Transcript source:** Transcript 4 (Arkansas, I-40), Transcript 8 (DUI, search refusal), Transcript 10 (Lufkin, TX).

**Profile field:** NEW `searchAnyway`: `"repeat" | "silent"`, default `"repeat"`.

**What it changes:** Sets the D4 ("I'm going to search anyway.") response — repeat the decline once, or log the order and stay quiet.

**Skip logic:** skip = repeat once (the Default).

**Spanish:** no new translation needed — reuses the D1 line, which already has an `esLine`.

---

### Q9.6 — If the officer tells you to turn off the engine, should the app confirm out loud?

**Exact wording:** "If the officer tells you to turn off the engine, should the app confirm out loud?"

**Answer choices:**

- **Speak it — "I will turn off the engine. My hands are visible."** **Default**
- Just do it — no spoken line.

**Why we ask:** Transcript 10 — "Go ahead and kill the engine. Go ahead and turn it off." C6 ("Roll down your window / turn off the engine.") already covers the order; this question only decides whether the app narrates compliance. It pairs with the v12ag matcher addition for "kill the engine," which appears nowhere in the app today.

**Transcript source:** Transcript 10 (Lufkin, TX).

**Profile field:** NEW `engineLine`: `"speak" | "silent"`, default `"speak"`.

**What it changes:** Sets the C6 confirmation — speak the confirmation, or comply silently and log it.

**Skip logic:** skip = speak (the Default).

**Spanish draft (attorney review owed):** "Apagaré el motor. Mis manos están visibles."

---

### Q9.7 — If the officer asks for your phone, what should the app say?

**Exact wording:** "If the officer asks for your phone, what should the app say?"

**Answer choices:**

- **Offer it — "I will place my phone where you can see it. My hands are visible."** **Default**
- Don't offer it — stay silent.

**Why we ask:** Transcript 4 — "Put your phone right here for my safety. I don't want you texting... You can record all you want." The officer's concern is the phone being used to text someone, not the recording. Placing it where the officer can see it is the compliant answer, and the app never hands over an unlocked phone (see the "I don't have insurance proof" line, which already carries that rule). If the recording-disclosure setting (Part 7) is on, the line adds the recording sentence: "I am recording this stop. I will place my phone where you can see it." If it is off, the line never mentions recording.

**Transcript source:** Transcript 4 (Arkansas, I-40). Also maps to D3 ("Give me your phone / unlock it.").

**Profile field:** NEW `phoneLine`: `"offer" | "silent"`, default `"offer"`.

**What it changes:** Gates a D3 tap line. The line adapts to the existing `recordingDisclosure` field — it mentions recording only when that setting is "yes."

**Skip logic:** skip = offer (the Default).

**Spanish draft (attorney review owed):** "Pondré mi teléfono donde pueda verlo. Mis manos están visibles."

---

### Q9.8 — If the officer says a K9 is coming, should the app say anything?

**Exact wording:** "If the officer says a K9 unit is coming, should the app say anything?"

**Answer choices:**

- **Stay silent and wait.** **Default**
- Speak — "I understand. I will wait here with my hands visible."

**Why we ask:** Transcript 4 — "I got a K9 on in route. If it alerts the odor of narcotics, I'm going to search this vehicle." The driver has nothing to gain by talking while waiting for the dog; silence is the safe default. Some drivers prefer to acknowledge the wait out loud, so the choice is theirs — made now, not while the dog is walking around the car.

**Transcript source:** Transcript 4 (Arkansas, I-40).

**Profile field:** NEW `k9Line`: `"silent" | "speak"`, default `"silent"`.

**What it changes:** Sets the D5 (K-9 unit called / dog sniff) response — log only, or speak the acknowledgement line.

**Skip logic:** skip = stay silent (the Default).

**Spanish draft (attorney review owed):** "Entiendo. Esperaré aquí con las manos visibles."

---

### Q9.9 — If the officer asks you to do field sobriety exercises, what should the app say? — SENSITIVE

**Exact wording:** "If the officer asks you to do field sobriety exercises — walking a line, standing on one leg, following a light — what should the app say?"

**Answer choices:**

- **Decline and ask for a lawyer — "In good faith, I do not submit to field tests. I would like to speak with an attorney before answering further. I will follow your instructions."** **Default**
- Decline briefly — "I would prefer not to do field tests."
- Stay silent.

**Why we ask:** Transcripts 5 and 8. In Transcript 5 the officer offers SFST and the driver refuses combatively ("I don't submit to anything"); in Transcript 8 the driver does the walk-and-turn and nearly falls. The bundle's translation keeps the refusal and removes the challenge. The driver pre-chooses here, calmly — the same way Part 8 pre-chooses the firearm decision — so the app is never deciding a rights question on its own at the roadside.

**Transcript source:** Transcript 5 (Fort Worth, TX), Transcript 8 (DUI, field sobriety).

**Profile field:** NEW `fieldTest`: `"decline-lawyer" | "decline-short" | "silent"`, default `"decline-lawyer"`.

**What it changes:** Sets the E2 (Field sobriety exercises) spoken line.

**Skip logic:** skip = decline and ask for a lawyer (the Default). "Prefer not to say" is offered and means silent.

**Spanish draft (attorney review owed):** "De buena fe, no me someto a pruebas de campo. Me gustaría hablar con un abogado antes de responder más. Seguiré sus instrucciones."

**Flagged for attorney review:** the refusal wording itself, and — critically — the line must never be confused with the certified chemical test (E4), which carries different consequences under implied consent. E2 and E4 stay separate triggers with separate lines; this question touches E2 only.

---

### Q9.10 — If you are a passenger and the officer asks for your ID, what should the app say? — SENSITIVE

**Shown only if** passenger mode was set up in Part 1 ("Might you use this as a passenger?" — Yes).

**Exact wording:** "If you are a passenger and the officer asks for your ID, what should the app say?"

**Answer choices:**

- **Softer refusal — "In good faith, I am a passenger. I would prefer not to provide ID. I will follow your lawful instructions."** **Default**
- Firmer refusal — "Officer, I am a passenger, not the driver. I am not providing identification." (the line the app uses today)
- Stay silent.

**Why we ask:** Transcript 2 — East Palo Alto, a teenage passenger refuses ID. The legal point was right; the delivery was confrontational ("I'm not giving you my name. I'm not giving you anything."). The soft version keeps the same right in a cooperative frame — the bundle's core rule: same right, different delivery.

**Transcript source:** Transcript 2 (East Palo Alto, CA).

**Profile field:** NEW `passengerIdPref`: `"soft" | "firm" | "silent"`, default `"soft"`. `when()`: passenger mode enabled.

**What it changes:** Sets which PASSENGER_CUSTOM `passenger-id` line plays — the v12ag softer passenger-refusal tap line, or the existing firmer `PASSENGER_ID` line.

**Skip logic:** skip = softer refusal (the Default). "Prefer not to say" is offered and means silent.

**Spanish draft (attorney review owed):** "De buena fe, soy pasajero. Preferiría no proporcionar identificación. Seguiré sus instrucciones legales."

**Flagged for attorney review:** the transcript is California (East Palo Alto). Confirm the passenger-ID position for Indiana before this line ships. The line states a preference ("I would prefer not to"), not a legal claim — the app must never state the law as fact.

---

### Q9.11 — Before you reach for your license or documents, should the app ask the officer first?

**Exact wording:** "Before you reach for your license or documents, should the app ask the officer first?"

**Answer choices:**

- **Yes — ask before reaching: "With respect, my license is in my wallet. May I reach for it?"** **Default**
- No — hand them over without a spoken line.

**Why we ask:** Transcripts 1 and 7. In Transcript 1 the driver won't present ID and the stop ends in an arrest; in Transcript 7 the officer literally offers a warning if the license is produced, and the driver refuses. Reaching without warning is the moment most easily misread as a threat — narrating the reach is the cheapest de-escalation in the whole bundle, and it happens on every stop, not just the hard ones.

**Transcript source:** Transcript 1 (Lake County Sheriff), Transcript 7 (Butler, PA).

**Profile field:** NEW `reachNarrate`: `"ask" | "silent"`, default `"ask"`.

**What it changes:** After A2 ("License and registration.") / A3 ("Proof of insurance.") fires, the app offers the v12ag hands-visible / may-I-reach tap line, using the `licenseLoc` / `regLoc` already chosen in Part 1 ("my wallet," "the glove box," etc.). If `commStyle` is "speak," the line plays; if "tap," it is offered as a tap.

**Skip logic:** skip = ask before reaching (the Default).

**Spanish draft (attorney review owed):** "Con respeto, mi licencia está en mi billetera. ¿Puedo tomarla?" — the location word follows the stored `licenseLoc`, as the English line does.

---

### Q9.12 — When should the app offer "Am I free to go?"

**Exact wording:** "When should the app offer 'Am I free to go?'"

**Answer choices:**

- **Only after I have provided ID and documents.** **Default**
- Whenever I tap it — offer it from the start.
- Never offer it — I will ask myself.

**Why we ask:** Transcripts 3 and 10, plus bundle finding #5: "Am I free to go?" works best when it comes after you have already provided ID and documents, not as the first thing you say. Transcript 1 shows the opposite — asking "What crime did I commit?" four times before presenting ID turned a citation into an arrest. Transcript 10 shows the good version: the driver apologises for the missed signal, offers to take the ticket, and only then asks. This question sets the app's timing; it never stops the driver from asking — "never offer it" only hides the app's suggestion, not the driver's own voice.

**Transcript source:** Transcript 3 (PA State Police), Transcript 10 (Lufkin, TX). Counter-example: Transcript 1.

**Profile field:** NEW `freeToGoWhen`: `"after-docs" | "always" | "never"`, default `"after-docs"`.

**What it changes:** The "Ask if you are free to go" option in AMB1 / AMB3 / AMB6 (and the F7 help) is offered only after A2 / A3 have fired — i.e. documents provided. "Always" offers it from the start; "never" hides the app's offer.

**Skip logic:** skip = only after ID and documents (the Default).

**Spanish:** no new translation needed — reuses the existing "Am I free to leave" line.

---

## Mapping table — question to transcript to app behavior

| Q | Situation (transcript) | App behavior it sets | Profile field (new) |
|---|---|---|---|
| 9.1 | Officer says "for our safety" (T4, T7) | v12ag safety-mirror tap line + matcher response | `safetyMirror` |
| 9.2 | "Where are you coming from?" (T3, T4) | AMB1 pre-chosen option, no mid-stop picker | `amb1Pref` |
| 9.3 | Ordered to step out (T1, T5) | C1 spoken line: narrate or stay silent | `stepOutLine` |
| 9.4 | Asked about weapons (T6, T7, T9) | v12ag weapons-narration tap line (gated on Part 8) | `firearmNarrate` |
| 9.5 | "I will search anyway" (T4, T8, T10) | D4 response: repeat once or stay quiet | `searchAnyway` |
| 9.6 | "Kill the engine" (T10) | C6 confirmation: speak or comply silently | `engineLine` |
| 9.7 | Asked for your phone (T4) | D3 tap line; mentions recording only if Part 7 says yes | `phoneLine` |
| 9.8 | K9 called (T4) | D5 response: log only or acknowledge | `k9Line` |
| 9.9 | Field sobriety offered (T5, T8) | E2 spoken line | `fieldTest` |
| 9.10 | Passenger asked for ID (T2) | PASSENGER_CUSTOM passenger-id line: soft / firm / silent | `passengerIdPref` |
| 9.11 | Reaching for documents (T1, T7) | v12ag hands-visible / may-I-reach tap line after A2/A3 | `reachNarrate` |
| 9.12 | "Am I free to go?" timing (T3, T10) | AMB "free to go" option offered only after documents | `freeToGoWhen` |

## New profile fields (for the build)

All twelve fields are new. Types and defaults, following the existing profile conventions (`PROFILE_FIELDS` in `index.html`):

| Field | Type | Default | Gated on |
|---|---|---|---|
| `safetyMirror` | `"mirror" \| "plain" \| "never"` | `"mirror"` | — |
| `amb1Pref` | `"decline" \| "silence" \| "freego"` | `"decline"` | — |
| `stepOutLine` | `"speak" \| "silent"` | `"speak"` | — |
| `firearmNarrate` | `"offer" \| "silent"` | `"offer"` | `firearm !== "never"` |
| `searchAnyway` | `"repeat" \| "silent"` | `"repeat"` | — |
| `engineLine` | `"speak" \| "silent"` | `"speak"` | — |
| `phoneLine` | `"offer" \| "silent"` | `"offer"` | — |
| `k9Line` | `"silent" \| "speak"` | `"silent"` | — |
| `fieldTest` | `"decline-lawyer" \| "decline-short" \| "silent"` | `"decline-lawyer"` | — |
| `passengerIdPref` | `"soft" \| "firm" \| "silent"` | `"soft"` | passenger mode enabled |
| `reachNarrate` | `"ask" \| "silent"` | `"ask"` | — |
| `freeToGoWhen` | `"after-docs" \| "always" \| "never"` | `"after-docs"` | — |

Existing profiles: the new fields take their defaults. The new part appears the next time the driver opens Setup (Edit profile). Nothing already saved changes, and no existing answer is re-asked.

## Flagged for attorney review (3 questions)

1. **Q9.9 — field sobriety refusal.** The refusal wording, and the E2/E4 separation: the line must never be confused with the certified chemical test (E4), which carries different consequences under implied consent.
2. **Q9.10 — passenger ID refusal.** The source transcript is California; confirm the passenger-ID position for Indiana before the soft-refusal line ships. The line states a preference, not a legal claim.
3. **Q9.4 — weapons narration.** Inherits the Part 8 disclosure flag; the narration wording is new and must be checked against the same Indiana disclosure law as the Part 8 gate.

Everything else is wording or sequencing, not a legal claim — but the whole part, like the rest of the interview, is draft until counsel reviews it.

## Considered and left out

Occurrences in the bundle that were deliberately **not** turned into questions:

- **Officer asks for the driver's phone number (Transcript 10).** No driver-number field exists in the profile, so there is nothing to give and no line to change. If a driver-number field is ever added, revisit.
- **"Kill your lights / spotlight" (Transcript 5).** An order in the C6 family (window / engine / lights). Complied with silently; no spoken line is needed.
- **"Unlock your doors" (Transcript 6).** Complied with by the body; narrating it adds nothing. No question.
- **"What crime did I commit? / What is your reasonable articulable suspicion?" (Transcripts 1, 5).** Already covered by A5 ("Do you know why I stopped you?") and AMB4 ("Is there a reason…?"). No new question.
- **"I'm not driving, I'm traveling" (Transcript 1).** A line to avoid copying, not a choice to offer. The interview never offers it.
- **"I'm not giving you my name" (Transcripts 2, 7).** Covered by Q9.10 for passengers; for drivers, A4 already expects ID to be provided, and refusing ID as a driver is not offered as an option.
- **Criminal-history fishing (AMB6) and "anything illegal in the car" (B3).** Triggers and options already exist; nothing new to pre-choose.
- **Rental-agreement questions (Transcript 4).** Covered by the Part 1 `regStatus` "borrowed / not my vehicle" path.

## Build notes

- **Review screen (Part 10, renumbered from 9):** the summary screen lists the scenario answers in plain words alongside the other choices — e.g. "If asked where you are going: decline politely," "Before reaching for documents: ask first," "If a K9 is called: stay silent." The opening-line read-back itself does not change; scenario lines are not part of the opening.
- **Practice stop:** the existing practice script (A1, A2, A5, B1, C2, F7) could gain one scenario rehearsal — AMB1 played with the driver's pre-chosen reply — so the driver hears their own choice once before a real stop. Optional; not required for the part to ship.
- **Spanish:** every new spoken line in this proposal carries a draft `lineEs` above, marked for attorney review — the same rule as the rest of the app. Any line not yet translated is spoken in English.
- **"Prefer not to say":** offered on the three sensitive questions (Q9.4, Q9.9, Q9.10) and means the safest setting in each case (silent / no line). Every other question offers Skip, which lands on the Default.
- **Nothing here auto-decides a rights question at the roadside.** Each answer is the driver's own choice, made calmly in advance, changeable at any time in Setup — the same principle as the Part 8 firearm gate. If the driver changes their mind mid-stop, the tap lines for the other options stay available.

## Sources

- Transcript bundle: `docs/research/traffic-stop-transcript-bundle-2026-12-10.md` (10 stops, compiled Dec 10, 2026)
- Existing interview: `traffic-stop-onboarding-interview.pdf` (7 pages, 35 questions, 9 parts, Dec 8, 2026)
- App code checked Dec 10, 2026: `index.html` — profile defaults, `STEPS` array (Setup steps), `CUSTOM` / `PASSENGER_CUSTOM` tap lines, `AMBIGUOUS` (AMB1–AMB6), triggers A1–F7, D3/D4/D5, E2/E4, F7
