# StopSpeak — 20 traffic stops to watch

A starter watch list for expanding the trigger matrix from real stops,
not just guides. Built Dec 9, 2026, at Kyle's request.

## Read this first — how to use it, and its limits

- **Watch the routine ones first.** YouTube bodycam channels over-sample
  escalations — a tense stop gets views, a calm 4-minute speeding ticket
  does not. Routine stops sound very different, and they are what most
  drivers will actually face. The list is mixed on purpose: routine,
  search, sobriety, step-out, and a few escalations.
- **Verification, honestly:** I verified the source pages listed below
  (The Chest Mount homepage, FOIA Farm's footage index, the BodyCam-VQA
  dataset page, and Bodycam Map transcripts returned in search), and the
  titles/descriptions/transcript excerpts for the individual stops.
  I did **not** watch all 20 videos end-to-end in this pass — no
  subagent can watch 20 full bodycam videos in one run and transcribe
  them reliably. Treat each entry as "listed, with its title/description
  or a transcript excerpt verified", not as "fully watched and
  transcribed". Where a full transcript was available in search, that
  is noted. Where only a title/description was verified, that is noted
  too.
- **Do not copy full transcripts wholesale.** Phrases below are short
  excerpts for trigger-mapping only. Link to the source; watch there.
- **Indiana note:** most of these stops are **not** Indiana. Indiana
  law is what the matrix is built on — the phrases travel, the law
  does not. A phrase that maps to a trigger in Georgia or Florida
  still needs an Indiana attorney to confirm the response line.
  One exception is #6, which *is* Indiana.
- **Mapping key:** `Covered` = already in the Dec 8 matrix (A1–F6,
  G1–G7). `v12` = added in the v12 expansion (434 matcher phrases,
  C6/C7, AMB1–AMB5, custom triggers — see `trigger-gap-list.md`).
  `GAP` = not covered, with a proposed home. `AMB` = ambiguous group.
  Attorney review is owed for every GAP and for any new line proposed.

## Source hubs (start here)

- **The Chest Mount** — https://thechestmount.com/
  Full bodycam case files obtained through public-records requests,
  shown start to finish. 34 full case files listed on the homepage
  when checked Dec 9, 2026. Illinois-heavy.
- **FOIA Farm** — https://www.foiafarm.com/footage
  Complete public-record releases (bodycam, dashcam, interview room,
  911 audio where released). 14 traffic-stop bodycam cases listed,
  plus 13 DUI cases. **Caution:** full files are sold / quoted —
  previews are free, the complete case file is paywalled. Useful as
  an index, not as free viewing.
- **Bodycam Map** — https://bodycammap.com/
  Bodycam videos with machine transcripts on the page. Several entries
  below come from here — the transcript is the most useful part for
  trigger work, even when the video is edited.
- **BodyCam-VQA / BWC-VideoText-359** — https://huggingface.co/datasets/BodyCam-VQA/BWC-VideoText-359
  359 one-minute Chicago COPA bodycam segments, WhisperX transcripts
  in JSON, videos as MP4 (288 train / 71 eval). The dataset viewer
  was broken when checked Dec 9, 2026 (UnicodeDecodeError), but the
  files are downloadable. Best used as a transcript corpus to mine,
  not as 20 stops to watch one by one.
- **Research datasets (not watchable stops):**
  - Oakland, 981 stops, April 2014 — Voigt et al. 2017, 36,738 officer
    utterances, hand-transcribed. Raw transcripts **not** released;
    the paper and its dialog-act scheme are the useful part.
    https://web.stanford.edu/~eberhard/downloads/2017-LanguageFromPoliceBodyCameraFootage.pdf
  - LAPD Respect Dataset — ~1,000 stops, Sep 2021–Sep 2022, transcripts
    annotated for respect.
  - DeEscalWild — 1,500 scenarios, 285,887 dialogue turns, from
    in-the-wild video. A benchmark, not a watch list.

## The 20 stops

### Routine stops — watch these first

#### 1. Oklahoma City — 66 in a 50, in Mom's car (routine speeding, citation)
- **Source:** Oklahoma City Police Dept. video, via Facebook
  https://www.facebook.com/reel/1088740069869036/
- **What happened:** Motorcycle officer with radar clocks a white SUV
  at 66 mph in a 50 zone. Driver says the car is registered to their
  mother. Officer requests licence, insurance, registration, reviews
  them, writes an electronic speeding citation, explains signature /
  payment, returns documents, ends the stop.
- **Officer phrases:**
  - "You were clocked at 66 in a 50" — **GAP 1** (officer *states* the
    reason/speed; matrix has A5 for the driver *asking* why, no row
    for the officer stating it — see Gaps below)
  - "Can I see your license, insurance, and registration?" — **A2 / A3, covered**
  - "I'm going to write you a citation" — **F1/F2, partial** (no
    dedicated "officer states citation" row; log-only, see Gaps)
- **Why watch:** the calmest stop on the list. This is the baseline
  a routine StopSpeak stop should sound like.

#### 2. Fairfax County, VA — 92 in a 55, "is there any reason?"
- **Source:** Fairfax County Police, via Instagram
  https://www.instagram.com/reel/DNO1_Uoyt5E/
- **What happened:** Dash/bodycam stop, driver "way too fast" —
  92 mph in a 55. Officer asks if there is any reason for the speed.
  Driver: "umm no, empty road", "yeah my bad." Officer requests
  licence and registration.
- **Officer phrases:**
  - "Is there any reason for the speed?" — **AMB4, v12**
    ("Is there a reason…?")
  - "Your license, registration" — **A2, covered**
  - "You were going way too fast — 92 in a 55" — **GAP 1** (states reason)
- **Why watch:** short, calm, and the exact "any reason?" phrasing
  AMB4 was built for.

#### 3. Fairfax County, VA — Officer Vesper, 86 in a 55, reckless driving
- **Source:** Fairfax County Police, via Instagram
  https://www.instagram.com/reel/DQCmCrCkWm7/
- **What happened:** Sep 18, 2025. Officer Vesper pulls a silver
  Camry, 86 mph in a 55. Driver says she was trying to pass other
  cars. Officer says the primary reason is reckless driving by speed.
- **Officer phrases:**
  - "The speed limit is 55 and you were clocked at 86" — **GAP 1**
  - "Can I see your license and registration?" — **A2, covered**
  - "The primary reason for the stop is reckless driving by speed"
    — **GAP 1**
- **Why watch:** same department, same script, different driver
  excuse ("trying to pass") — good for testing whether AMB4/AMB5
  options fit, or whether a new "passing" variant is needed.

#### 4. Buffalo Grove, IL — "Traffic Stop Escalates Quickly" (Chest Mount File 009)
- **Source:** The Chest Mount, File 009
  https://thechestmount.com/ — 13:24, incident Aug 10, 2024
- **What happened:** Listed as a traffic stop that escalates
  quickly. Full video on the Chest Mount / YouTube channel.
  **Not fully watched in this pass — title/description verified only.**
- **Officer phrases:** not transcribed in this pass — watch and log.
  Expect A2 (documents), C1 (step out), and G-row breakdown language.
- **Why watch:** a Chest Mount full-length file, start to finish,
  with context — the opposite of a 30-second clip.

#### 5. Bartlett, IL — 104 MPH chase (Chest Mount File 056)
- **Source:** The Chest Mount, File 056
  https://thechestmount.com/ — 6:34, posted Nov 5, 2026
- **What happened:** Driver leads police on a 104 mph chase,
  ends in a crash.
- **Officer phrases:** not transcribed in this pass — watch and log.
  Likely C2 (hands), C7 (movement orders), F3 (arrest).
- **Why watch:** escalation / pursuit language — useful for the
  high end of the matrix, **not** as a model for a routine stop.

#### 6. Indiana — Kohberger, pulled over twice in 10 minutes, both warnings (Indiana State Police)
- **Source:** YouTube, Indiana State Police bodycam/dashcam,
  Dec 15, 2022, Hancock County, IN (public-records release Jan 2023)
  https://www.youtube.com/watch?v=CFYnbR7Vjzk
- **What happened:** Bryan Kohberger, one month after the Idaho
  murders, is pulled over twice in ~10 minutes on I-70 in Indiana,
  first by a Hancock County deputy, then by an Indiana State Police
  trooper. Both times he gets a warning and drives away. This entry
  uses the second stop's real bodycam/dashcam; the first stop is
  illustrated, no footage.
- **Officer phrases:** not transcribed in this pass — watch and log.
  This is the **only Indiana stop on the list**, so its phrasing
  matters most for StopSpeak's Indiana-first wording.
- **Why watch:** Indiana trooper language, a warning (not a ticket),
  and a stop that ends cleanly — a closing the app currently has
  no row for (see GAP 5).

#### 7. Sarasota, FL — Martin Hyde, speeding / texting, refuses registration, demands a supervisor
- **Source:** YouTube, Real Patrol Footage, Sarasota PD bodycam
  https://www.youtube.com/watch?v=xpznZQ7RXSU
- **What happened:** Businessman / congressional candidate Martin
  Hyde pulled over for speeding and texting while driving. Refuses
  to provide registration, questions the citations, name-drops
  officials, challenges the officer, demands a supervisor, refuses
  to step to the sidewalk. Supervisor arrives, defends the stop.
- **Officer phrases:**
  - "License and registration" / "failure to produce registration"
    — **A2, covered**
  - "I'm going to explain the citations" — **F1, partial**
  - Driver demands a supervisor — **G6, covered** (driver's request;
    note the app's G6 is the *driver* asking, this stop shows how
    an officer/supervisor responds)
- **Why watch:** a driver who argues, and an officer who stays
  professional — good for G-row / de-escalation language, and for
  what *not* to say.

#### 8. Orlando, FL — simple stop, unregistered vehicle, cancelled licence
- **Source:** YouTube, Police In Motion, Aug 21, 2023, Orlando
  https://www.youtube.com/watch?v=5cF4Pcynavw
- **What happened:** Routine stop on a grey Chevy Traverse with
  heavy window tint. Driver cannot provide registration; vehicle
  unregistered, licence cancelled. Escorted to the patrol vehicle,
  resists without violence. Inventory search finds multiple
  temporary tags hidden inside.
- **Officer phrases:**
  - "Can I see your license and registration?" — **A2, covered**
  - "Step out / come to the patrol vehicle" — **C1, covered**;
    "come to my patrol car" is **GAP 3** (see Gaps)
  - Inventory search — **F5, covered**
- **Why watch:** documents-missing + step-out + inventory, in one
  stop, without a DUI or search-consent fight.

#### 9. Marion County, FL — speeding Mercedes, refuses licence/registration, step-out standoff
- **Source:** YouTube, Florida Crime Cam, Marion County
  https://www.youtube.com/watch?v=3XqEJXsgL-4
- **What happened:** Driver pulled over for speeding in a white
  Mercedes. Refuses to provide licence or registration, grows
  agitated, briefly tries to drive away, steps out, takes a fighting
  stance, is taken to the ground and arrested for resisting without
  violence.
- **Officer phrases:**
  - "License and registration" — **A2, covered**
  - "Step out of the vehicle" — **C1, covered**
  - "Hands behind your back" — **C7 / F3, v12 / covered**
    (movement order vs. arrest — the disambiguation v12 added)
- **Why watch:** refusal + step-out + arrest in sequence — tests
  the C1 → C7 → F3 chain.

### Search / consent / identity

#### 10. Conyers, GA — Berry v. State, no tag, "step out", "where you headed?"
- **Source:** Court transcript, *Berry v. State* (Ga. Ct. App. 2001),
  videotaped stop, full transcript in the opinion
  https://caselaw.findlaw.com/court/ga-court-of-appeals/1358599.html
- **What happened:** ~10:00 a.m., I-20, Conyers. Stopped for no tag
  / dealer's drive-out tag. Two officers, drug dog present. Driver
  steps out, is questioned, patted down, VIN checked.
- **Officer phrases (verbatim from the transcript):**
  - "Hey, how are you doing? May I see your driver's license and
    insurance please?" — **A2/A3, covered**
  - "Mr. Berry, you step out here and I'll explain why I stopped
    you." — **C1, covered**
  - "Where you headed to?" / "Where you coming from?" —
    **AMB1, v12**
  - "You don't have any guns or knives or weapons or anything?
    You don't mind if I pat you down right quick for my safety?"
    — **B3, covered**; "pat you down right quick for my safety"
    is **GAP 4** (softened pat-down phrasing — C3 exists, the
    softened variant is not in the matcher)
  - "I'm going to run a quick check on your license" — **C5, covered**
- **Why watch/read:** the **best transcript on this list** for
  conversational fishing — "where you headed", "how often you
  travel back and forth", "everything all right; he wasn't sick
  now was he?" — small talk that extends a stop.

#### 11. Georgia, I-85 — improper lane change, consent to search, meth found
- **Source:** YouTube, Bodycam Base, Georgia
  https://www.youtube.com/watch?v=_DBm3-FYj80
- **What happened:** Routine stop for improper lane change on
  I-85 spirals: driver steps out for questioning, **consents to
  search the van**, over half a kilo of meth found, escape attempts,
  taser, hospital escape, 30-year sentence.
- **Officer phrases:**
  - "Consent to search the van" — **D1, covered** (the *ask*;
    this stop shows what happens when the driver says yes)
  - "Step out for questioning" — **C1, covered**
- **Why watch:** the consent moment itself — how the ask is
  phrased, and how quickly a "yes" changes everything. Useful
  for why D1 must stay unqualified.

#### 12. Athens, GA — 77 in a 55, fake identity, Indiana licence
- **Source:** YouTube, full Athens-Clarke County PD bodycam,
  Aug 2024
  https://www.youtube.com/watch?v=qxeSk3hFEGs
- **What happened:** Grey Lexus clocked at 77 in a 55 on the Loop.
  Driver has no licence on her, says her Indiana licence is valid,
  spells out a name — nothing comes back in Indiana or any other
  state. Officers try the car's owner, a fingerprint scanner, a
  photo search. One question about her age changes everything.
  Booked under the name Indiana had on file; fraudulent ID,
  obstruction, speeding, suspended licence.
- **Officer phrases:**
  - "How old are you?" — **GAP 2, partial** (age / identity
    fishing; A4 covers name/DOB/address, not "how old are you?"
    as a standalone probe — see Gaps)
  - "What's your name? / Spell your name" — **A4, covered**
  - "Do you have your license on you?" — **A2, covered**
- **Why watch:** identity fishing, and an **Indiana licence**
  in a Georgia stop — relevant to how Indiana records are checked
  from out of state.

#### 13. Pinehurst, NC — sovereign citizen, refuses ID, window broken, vehicle search
- **Source:** YouTube, How They Were Caught, Pinehurst PD
  https://www.youtube.com/watch?v=RUE-52-wxMY
- **What happened:** Pulled over for a possible suspended licence.
  Driver refuses to show ID, demands a business card, claims he
  is not required to identify himself. Deputies break his window,
  pull him out, search the vehicle, smell marijuana, discover his
  real identity — four pending charges.
- **Officer phrases:**
  - "Show me your ID / license" — **A2/A4, covered**
  - "Easy way or hard way" — **G7, v12** (threat / "if you don't
    cooperate")
  - "I smell marijuana" — **B3/E1, v12**
  - Miranda rights read at 14:27 — **F4, covered**
- **Why watch:** refusal + G7 threat language + a search after
  the window break — the breakdown ladder in real life.

### Sobriety / DUI — the E-section in real life

#### 14. Ohio — 95 mph at 5 a.m., OVI, field sobriety, station breath test
- **Source:** YouTube, Ohio State Highway Patrol, Sep 23, 2023,
  ~5:07 a.m., Dayton
  https://www.youtube.com/watch?v=8giCOmqCAGU
- **What happened:** Grey Chevy Cruze clocked at 95 mph; trooper
  takes ~8 miles to catch up. Driver coming home from work at a
  club, first says nothing to drink, then says two shots. Field
  sobriety tests, portable breath test, arrested for OVI, station
  breath test.
- **Officer phrases:**
  - "Have you had anything to drink?" — **E1, covered**
  - "Follow my finger / walk heel to toe / stand on one leg"
    — **E2, v12**
  - "Blow into this / portable breath test" — **E3, v12**
  - Station breath test / implied consent — **E4, DECISION GATE**
    (app states consequences, then goes silent — this stop shows
    why that gate matters)
- **Why watch:** the full E1 → E2 → E3 → E4 chain in one stop,
  with the driver's story changing mid-stop.

#### 15. Princeton, NJ — professor, DWI, flat tyre, "verbal tests"
- **Source:** Bodycam Map, transcript on page, Princeton PD
  https://bodycammap.com/en/video/9QkOvb5Gc3I/
- **What happened:** Driver with a flat tyre, coming from the
  train station / Princeton Junction, wants to get home. Officer
  Tombs, Princeton PD, audio/video recording. Licence, registration,
  insurance requested; registration/insurance expired Sep. Driver
  admits "Sorry, I'm high." Verbal tests, then "Turn around.
  You're being placed under arrest for DWI. Put your hand behind
  your back."
- **Officer phrases (from the transcript on the page):**
  - "Can you roll all your windows? Just do your window down for
    me, please." — **C6, v12**
  - "Can I please see your license, registration, insurance?"
    — **A2/A3, covered**
  - "Where were you at earlier today? / What'd you do in New York?"
    — **AMB1, v12**
  - "Do you remember what I asked you for?" — **B2, v12**
    (repeat / pressured questioning)
  - "I want to start off with doing some verbal tests on you."
    — **E2, v12** (field sobriety, phrased as "verbal tests" —
    a variant worth adding to E2)
  - "Turn around. You're being placed under arrest for DWI."
    — **F3, covered**
- **Why watch/read:** transcript available, and the officer's
  phrasing is soft and conversational throughout — "just letting
  you know", "hop onto this side real quick" — exactly the
  conversational register v12 was built for.

#### 16. Miami, FL — drunk driver tries to hide, "anything to drink tonight?"
- **Source:** Bodycam Map, transcript on page, Miami / "Moth Beach" PD
  https://bodycammap.com/en/video/Fsi4NlH6868/
- **What happened:** Driver pulls into a lot, shuts off lights,
  tries to hide after speeding. Insurance just changed to Geico,
  on the phone, no paper yet. Admits a vodka club, last drink
  ~5 minutes ago. Officer does horizontal gaze, walk-and-turn,
  then tow / headquarters for DWI processing.
- **Officer phrases (from the transcript):**
  - "Can I see your license, registration, insurance?" — **A2/A3**
  - "Where you guys coming from tonight?" — **AMB1, v12**
  - "Anything to drink tonight? What'd you have? When was your
    last drink?" — **E1, covered**
  - "I'll be right back with you" — **C5, covered**
  - "I just want to do some tests on you real quick." — **E2, v12**
  - "She's being taken back to headquarters… the car needs to get
    towed." — **F5, covered**
- **Why watch/read:** "Can I pull it up on my phone?" for
  insurance — **GAP 4** (insurance on the phone, A3/D3 conflict;
  see Gaps).

#### 17. Long Branch, NJ — swerving, "how much did you have to drink?", step out for tests
- **Source:** Bodycam Map, transcript on page, Long Branch PD
  https://bodycammap.com/en/video/N4z-oHC0gxo/
- **What happened:** Ocean Avenue, swerving across lanes, crossed
  the white shoulder line twice, yellow centre line once, cut
  across three lanes. Driver: two glasses of wine, last drink
  two hours ago. Officer checks licence, then: "would you mind
  stepping out? I want to do a few field sobriety tests."
  Walk-and-turn, Romberg balance test, counting. "Turn around.
  You're being placed under arrest for DWI."
- **Officer phrases (from the transcript):**
  - "Can I have your registration [and] insurance, please?"
    — **A2/A3**
  - "Do you know why I'm stopping you tonight, miss?" — **A5, covered**
  - "How much [did] you have to drink tonight? When was your
    last drink?" — **E1, covered**
  - "Would you mind stepping out? I want to do a few field
    sobriety tests." — **C1 + E2, covered** (softened step-out —
    "would you mind" is the v12 softened-request pattern)
  - "Turn around. You're being placed under arrest for DWI.
    Put your hands behind your back." — **F3, covered**
  - Implied-consent / liability warning form at the station —
    **E4, DECISION GATE**
- **Why watch/read:** the cleanest E-section transcript on the
  list, with the officer narrating each test by name.

#### 18. Gulf Breeze, FL — "roll the window down", reckless, "are you willing to submit…?"
- **Source:** Bodycam Map, transcript on page, Gulf Breeze PD
  https://bodycammap.com/en/video/mLQJKDqtE2I/
- **What happened:** Driver going fast on a bridge, swaying in
  and out of traffic, almost hitting the concrete barrier. Officer
  Shank: "Why are you going so fast…? That's driving recklessly."
  Repeated window-down requests, licence/registration/insurance,
  "I suspect you of driving under the influence."
- **Officer phrases (from the transcript):**
  - "Can you roll the window down for me, ma'am? All the way."
    — **C6, v12**
  - "Why are you going so fast on the bridge…? What's going on?"
    — **AMB4, v12**
  - "Do you have your license [and] registration on you?"
    — **A2**
  - "Where are you coming from?" — **AMB1, v12**
  - "Listen to me." — **G2, v12**
  - "I suspect you of driving under the influence… Are you
    willing to submit to standardized field sobriety tasks…?"
    — **E2, v12** (note the formal "submit to" phrasing —
    different from "do some tests")
  - "You are currently under arrest for DUI." — **F3, covered**
- **Why watch/read:** "Listen to me" + repeated window orders +
  the formal sobriety ask — G2 and C6 in the same stop.

#### 19. Newport, WA — mom with toddler, fog, field sobriety, implied consent at the station
- **Source:** YouTube, Newport PD bodycam, Dec 2023, fog
  https://www.youtube.com/watch?v=HQdfDMXLutU
- **What happened:** White pickup in thick fog, Newport, WA.
  Driver is a mom with a young daughter in the back seat. Field
  sobriety tests (horizontal gaze, walk-and-turn, one-leg stand),
  roadside breath test, a fight over her phone, a long argument
  about who takes the little girl. At the station she is read
  Washington's implied-consent warning and asked: will she take
  the breath test?
- **Officer phrases:**
  - Field sobriety test names — **E2, v12**
  - Roadside breath test — **E3, v12**
  - "Will you take the breath test?" (implied consent, station)
    — **E4, DECISION GATE**
  - Phone fight — **D3/D6, covered** (phone search / stop recording)
  - "Who takes the little girl?" — **GAP** (child/passenger
    present — the matrix has a profile flag for a child passenger,
    but no spoken line for "who takes the child?" — see Gaps)
- **Why watch:** the E4 gate in real life, plus a child in the
  car — the hardest edge case in the matrix.

#### 20. Loveland, CO — sober driver blows 0.000, officer still demands blood, $400,000 settlement
- **Source:** YouTube, Loveland PD bodycam, Jan 4, 2020, Fort Collins
  https://www.youtube.com/watch?v=LJ4F0Kv_hBg
  Full 3h20m original via the driver's attorney; this cut is ~11 min.
- **What happened:** Harris Elias stopped for an unsignalled lane
  change and driving 15–18 mph in a 45. Blew 0.000 on the breath
  test. Officer still demanded his blood. Blood test came back
  negative for alcohol and drugs; case dismissed Mar 2020; City
  of Loveland paid $400,000 in Dec 2023, no admission of liability.
  Officer resigned Mar 2023.
- **Officer phrases:**
  - "Express consent: blood or breath?" — **E4, DECISION GATE**
    (the exact moment the gate is supposed to protect the driver)
  - Breath test 0.000 — **E3, covered**
  - Blood demand after a 0.000 — **GAP** (no trigger for "officer
    demands a test *after* a negative result" — see Gaps; the
    app's E4 line is the closest, but it does not cover a repeat
    demand after a pass)
- **Why watch:** the E4 gate failing in real life, and why the
  app must never answer the certified test for the driver.

## Count — mapped vs. gap

Counted from the phrases logged above (not from full transcripts,
which were not all watched in this pass):

- **Phrases logged:** ~72 officer phrases across the 20 stops
- **Covered (Dec 8 matrix):** ~38
- **Covered by v12 expansion:** ~24
- **GAP (not covered, or only partially):** ~10 — listed below.
  The rest are repeats of covered lines in different words.

## Top 5 gaps found

### GAP 1 — Officer *states* the reason / speed ("You were going 66 in a 50")
- **Seen in:** #1, #2, #3 (and in almost every stop — it is the
  first thing most officers say after the greeting).
- **Current matrix:** A5 covers the *driver asking* "Do you know
  why I stopped you?" There is no row for the officer *stating*
  the allegation. The app currently has nothing to do with that
  line — it should not reply to it, but it should **log it** as
  the stated reason for the stop, silently.
- **Proposed:** new log-only trigger — no spoken reply, record
  the stated reason/speed in the incident log with a timestamp.
  Attorney review: is silence the right response, or should the
  app acknowledge ("Understood, Officer")? Do not add a spoken
  line without counsel.

### GAP 2 — Criminal-history fishing ("Have you ever been arrested? / Are you on probation or parole? / Do you have any warrants?")
- **Seen in:** implied in #12 (identity / "how old are you?"),
  and in the research report's §14 list; not as a verbatim line
  in the 20 stops above, which is itself a finding — it is a
  common guide-book phrase, less common on camera.
- **Current matrix:** B1 covers speed/drinking/travel, B3 covers
  illegal items/weapons. No row covers criminal history.
- **Proposed:** new AMB group (AMB6) or a B1 variant — 2–3 calm
  options, all declining, never answering. Attorney review owed:
  Indiana law on probation/parole disclosure during a stop.

### GAP 3 — "Come sit in my patrol car" / "Step out and come with me"
- **Seen in:** #8 (escorted to the patrol vehicle), #17 (step out
  for tests, then to the station).
- **Current matrix:** C1 covers "step out", C5 covers "wait here /
  in my patrol car". No row covers the officer *ordering* the
  driver to come to / sit in the patrol car.
- **Proposed:** C5 variant — "I will come as instructed. Am I
  being detained?" — COMPLY, with the detention question.
  Attorney review owed.

### GAP 4 — Insurance (or documents) on the phone ("Can you pull it up on your phone?")
- **Seen in:** #16 (insurance just changed, on the phone),
  #19 (fight over the phone).
- **Current matrix:** A3 covers showing insurance; D3 covers
  "unlock your phone / hand me your phone" (decline). No line
  covers the middle case: the officer asks the driver to *use*
  the phone to show a document.
- **Proposed:** new A3 variant — "I will show my insurance on
  my phone. I do not consent to a search of my phone." —
  show, do not hand over, do not unlock for anything else.
  Attorney review owed, and it interacts with IC 9-24-13-3(b)–(c)
  (mobile credential limits, already in the matrix).

### GAP 5 — Closing: officer says you're free to go ("You're good to go / Have a nice day")
- **Seen in:** #1 (stop ends, documents returned), #6 (both
  stops end in warnings, driver drives away).
- **Current matrix:** F2 covers the *driver asking* "Am I free
  to leave?" There is no row for the officer *saying* the stop
  is over.
- **Proposed:** new log-only close trigger — record the end time
  and the officer's closing words, mark the stop ended normally.
  No spoken reply needed. This also fixes a real app gap: the
  app currently only ends when the *driver* ends it.

### Other gaps noted (not top 5, but log them)
- **Softened pat-down:** "You don't mind if I pat you down
  right quick for my safety?" (#10) — C3 exists, add the softened
  variant to the C3 matcher.
- **"How old are you?"** as a standalone probe (#12) — A4 covers
  name/DOB/address; add "how old are you" to A4's matcher, or to
  AMB1 as an identity-fishing variant.
- **"Verbal tests"** for field sobriety (#15) — E2 exists, add
  "verbal tests" as a variant.
- **"Are you willing to submit to standardized field sobriety
  tasks?"** (#18) — E2 exists, add the formal "submit to" phrasing.
- **Child in the car — "Who takes the little girl?"** (#19) —
  the matrix has a profile flag for a child passenger, but no
  spoken line for custody of a child during an arrest. Attorney
  review owed; do not improvise a line.
- **Blood demand after a 0.000** (#20) — E4 is the closest row,
  but a repeat demand after a negative result is not covered.
  Propose: repeat the E4 gate line once, then silence. Attorney
  review owed.
- **Driver asks the officer for a favour** — "Can you just
  follow me home?" (Sturtevant, WI, not in the 20 above — see
  Sources below) — this is a *driver* phrase, not an officer
  trigger, so it does not belong in the officer matcher. It
  belongs in the "Tell the officer something else" card, as a
  pre-written option the driver can choose.

## What still needs Kyle / attorney review

- **Kyle:** watch the routine stops first (#1, #2, #3, #6, #15,
  #17, #18 — the ones with transcripts or clean descriptions),
  then #10 (Berry transcript) for conversational fishing.
  Send the exact officer words that still do not register, verbatim,
  if any are missing after v12 — they go straight into the matcher.
- **Attorney (Indiana):** all five GAPs above, plus the C6/C7 lines,
  AMB1–AMB5 option sets, and the keyword mapping itself (already
  owed from v12). GAP 1 and GAP 5 are log-only, so they are lower
  risk than GAP 2–4, which need new spoken lines.
- **Not in this file:** the 19-page matrix PDF has not been updated
  with v12 or with these gaps. `trigger-gap-list.md` is the gap
  record; this file is the watch record. A new PDF appendix is
  owed for both.
- **FOIA Farm caveat:** its 14 traffic-stop cases are listed, not
  freely watchable — full files are quoted/sold. Do not treat
  FOIA Farm as a free viewing source.
- **BodyCam-VQA caveat:** the dataset viewer was broken when
  checked Dec 9, 2026. The files are downloadable, the preview
  is not.

## Sources

- The Chest Mount — https://thechestmount.com/
- FOIA Farm — https://www.foiafarm.com/footage
- Bodycam Map — https://bodycammap.com/
- BodyCam-VQA — https://huggingface.co/datasets/BodyCam-VQA/BWC-VideoText-359
- Stanford Open Policing / Oakland 981 stops — https://web.stanford.edu/~eberhard/downloads/2017-LanguageFromPoliceBodyCameraFootage.pdf
- *Berry v. State* transcript — https://caselaw.findlaw.com/court/ga-court-of-appeals/1358599.html
- Individual video links are in each entry above (YouTube / Facebook /
  Instagram / Bodycam Map / FindLaw). All were verified as live
  links in search on Dec 9, 2026; video availability can change.
