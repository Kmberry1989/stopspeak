# StopSpeak — Membership and Pricing Tiers

**Date:** December 10, 2026. **Status: PROPOSAL — prices are Kyle's to pick, nothing is live, nothing is paywalled yet.**

**The rule this model is built on:** pricing covers costs, it never gates safety. The whole live-stop core — the trigger matrix, hands-free listening, speaking for the driver, local recording, the log, the report card, the Stop Score — is free, forever, for every driver. What paid tiers buy is *somebody else doing work on the driver's behalf after the stop*: server text messages, cloud storage and egress, server-side uploads after the phone closes, and longer history. **StopSpeak will not sell user data.** That is not a tier feature, it is a rule for every tier, including Free. No ads in the app during a stop, ever.

**Cost base:** `stopspeak-cost-model-2026-12-10` (same folder). Typical use: 100 users $11.36/month, 1,000 users $13.27/month, 10,000 users $59.21/month, 100,000 users $389.95/month. Heavy use at 100,000 users: $2,165.88/month. The dominant cost is Twilio server SMS; Storage is cheap; the share sheet costs $0. The cost model excludes developer time, attorney review, app-store fees, a native app, support, and taxes — this tier model adds those back in as an explicit, labelled assumption in §4, because a price that only covers the cloud bill would not pay for the app to exist.

## 1. Summary — the tiers at a glance

| Tier | Price (proposed) | Who it is for | Cloud cost to StopSpeak, Typical, per user per year |
|---|---:|---|---:|
| **Free** | $0 | Every driver | ~$0.00–$0.07 (see §2) |
| **Plus** | $2.99/month, or $29/year | One driver who wants the server to do the sharing and backup | ~$0.05–$0.16 |
| **Family** | $4.99/month, or $48/year, up to 5 people | A household / a driver + their emergency contacts as members | ~$0.05–$0.16 per person |
| **Lifetime** (one-time, optional) | $149 individual / $249 family | A driver who will not subscribe to something they hope to rarely use | ~$0.50–$2.60 over 10 years, Typical–Heavy |
| **Community / sponsored** | $0 to the driver, paid by a sponsor | Income-qualified drivers, students, community groups | Same as Free + Plus costs, paid by the sponsor |
| **Business / Fleet** | $3–$5 per driver per month (B2B, see §6) | Driving schools, fleets, employers | Per-driver cloud cost + admin dashboard cost (not modelled) |

All paid tiers: 30-day free trial, cancel in the app in the same number of taps as signing up, no card required for Free, annual billing saves ~19% on Plus and ~20% on Family. Prices are proposals — Kyle picks the names and the numbers. The names below are proposals only.

> **Why $2.99, not $0.99 or $9.99?** At Typical usage the cloud cost per user is $0.004–$0.11 a month, so almost any price covers the cloud bill many times over. The price is really paying for everything the cost model excluded — keeping the legal scripts updated, support, the native app, attorney review at public release — and for keeping Free genuinely free. $2.99 matches 1Password Individual ($2.99/month) and sits well below TurnSignl Standard ($60/year), Attorney Shield ($16/month), Life360 Gold ($16.99/month), and LegalShield Basic ($29.95/month). It is deliberately *not* priced like a live-attorney service, because StopSpeak does not provide a live attorney.

## 2. What can ABSOLUTELY be free — and what cannot

### 2.1 Free, because the marginal cost is ~$0

These cost StopSpeak nothing extra per stop, so they are in Free with no cap, no trial, no countdown:

| Feature | Why it is $0 to StopSpeak |
|---|---|
| Full Indiana trigger matrix, all 45 tap triggers, ambiguous options, custom triggers | On-device text and matching; no server call |
| Hands-free listening, officer-phrase matching, wake commands, early-stop watch | On-device speech recognition / matching |
| Speaking every line, voice picker, speaking-rate slider, Spanish lines | On-device text-to-speech; voices are the phone's |
| Siren auto-start detection | On-device audio analysis |
| Local recording (MP4, 720p), local log, report card, Stop Score | IndexedDB on the phone; no server |
| Map, Stop Clock / speedometer, route tracking, stop pins | Leaflet / OpenStreetMap, free tiles; GPS is the phone's |
| Share-sheet sharing (WhatsApp, Signal, Telegram, Messenger, email, SMS via the driver's phone) | Sent from the driver's own phone plan and apps; no server sends anything |
| CSV / PDF download of the log and report card | A local file; no account, no server, no fee |
| Google Drive export and Google Sheets row, done from the phone | API is free; storage is the driver's own 15 GB free pool; the Sheet is the driver's file |
| Driver profile, emergency contacts (1 contact), mark-safe, silent check-in (local timer) | Local storage; the local timer is a page timer |
| Visualiser options, driving-behaviour / gyroscope log, battery log | On-device sensors and logging |

**Free is genuinely useful, on purpose.** A driver on Free can do the whole job StopSpeak exists for: be spoken for during a stop, record it, keep the evidence, and share it with a contact from their own phone. Free is not a demo with the safety removed.

### 2.2 What cannot be free at scale — and why it sits in a paid tier

| Feature | What it costs StopSpeak | Why it is not in Free |
|---|---|---|
| Server SMS alerts via Twilio (automatic, phone closed, no tap) | ~$0.013 per text + $1.15/month number + $10/month campaign (fixed, dominates the bill under ~1,000 users) | Every text is a real per-message charge; at Heavy 100,000 users it is $1,636/month, 76% of the bill |
| Firebase Storage cloud upload + egress (recording survives a lost / taken phone) | $0.020/GB-month stored, $0.12/GB egress after 100 GB/month free | Storage is cheap ($14/month at Typical 100k), but egress grows with every contact download |
| Server-side upload after the phone closes (Drive / Sheets / Storage via Cloud Function) | Cloud Functions are $0 inside the 2M/month free tier, but the storage and SMS above still apply | It only works because a server holds a refresh token and retries — that is a running service, not a local file |
| Long cloud retention (beyond 90 days) and long history (beyond 30 days on-device) | Storage roughly 4× going 90 → 365 days ($0.78 → ~$3.46/month at Typical 10,000 users) | Small in dollars, but it is still a per-user stored cost that grows forever |
| Server-held silent check-in deadline + possible-danger flag (works after the phone closes) | ~$0 in Functions at modelled scale | The *mechanism* is cheap; it is grouped with Plus because it only makes sense alongside server alerts |
| X link posts ($0.20 per post with a URL) | $0.20 per post | Never per stop; a weekly awareness post at most, and only on a paid / project account, not per driver |
| Live human dispatch / live attorney | A human's time, per minute — not in the cost model at all | **Not a StopSpeak feature.** If it ever exists it would be a partner service with its own price, not bundled silently into a tier |

**The line is simple:** if the phone can do it alone, it is free. If a server has to do it — send a text, hold a file, keep a deadline after the phone closes — that is what a paid tier pays for.

## 3. The tiers in full

### 3.1 Free — $0, forever

- Everything in §2.1, uncapped.
- 1 emergency contact, share-sheet alerts, manual mark-safe.
- Local recording kept until the driver deletes it; on-device history 30 days.
- Drive / Sheets export from the phone (driver's own account, driver's own storage).
- No card, no trial, no ads during a stop, no data sale.
- **Cost to StopSpeak, Typical:** $0.00 per user per month at 1,000–10,000 users (inside free tiers); $0.004 at 100,000 users. The only Free cost at scale is the shared fixed Twilio number/campaign and Netlify bandwidth, both spread across all users — see §4.

### 3.2 Plus — $2.99/month or $29/year (proposed)

Everything in Free, plus:

- **Server SMS auto-alerts:** up to 60 server texts a year (about 20 stops at 3 texts each, Typical). Share sheet is still unlimited and free.
- **Cloud backup:** Firebase Storage upload of the recording + log + report card, 90-day retention, 2 GB per driver. Survives a lost, broken, or taken phone.
- **Auto Drive + Sheets after the stop:** server-side upload to the driver's Drive folder and a Sheets row, even after the phone closes, with honest queued / uploaded states.
- **Server-held silent check-in + possible-danger:** the deadline lives on the server, not the page; the contact gets the Drive link + last known location if the driver does not mark safe.
- **3 emergency contacts**, each with their own share list (which pieces — Stop Score, reason, duration, location, battery — each contact gets) and auto / manual choice.
- **1-year on-device + cloud history**, searchable; 365-day retention available as a Plus add-on, not a separate tier.
- **Priority support** (a human reply, not a bot) and early access to new states as they are added beyond Indiana.
- **Cost to StopSpeak, Typical:** ~$0.05–$0.16 per user per year in cloud costs (from the cost model: $0.071/user/year at 10,000 users, $0.047 at 100,000). At $29/year, the gross margin after the 15% store fee is $24.65 − ~$0.10 ≈ **$24.55 per paying user per year** — the margin pays for the things the cost model excluded (§4), not for the cloud bill.

### 3.3 Family — $4.99/month or $48/year, up to 5 people (proposed)

Everything in Plus, for up to 5 people under one bill:

- Each person gets their own profile, voice, triggers, and contacts; one shared "safe circle" so a parent can see a teen driver's mark-safe status (with that driver's consent — a member can leave the circle at any time).
- 5 emergency contacts per person; shared Drive folder option (viewer-only, set up in advance).
- One bill, one renewal date, centralised billing; adding a 6th person is a second Family plan, not a per-seat upsell maze.
- **Cost to StopSpeak:** ~5× the Plus per-person cloud cost, ~$0.25–$0.80 per family per year, Typical. At $48/year, net after the 15% store fee is $40.80, so the margin is ~$40 per family per year.
- **Why it is cheaper per head than Plus:** the fixed costs (Twilio number, campaign, Netlify) are already paid; a family is five users for one billing relationship. This is the 1Password Families / Dashlane Friends & Family pattern — see §7.

### 3.4 Lifetime — $149 individual / $249 family, one-time (proposed, optional)

Kyle's own note, from the first review of this project: *"Subscription is a tough sell for something you hope to rarely use."* Lifetime answers that directly.

- Same as Plus (individual) or Family (family), for life, one payment.
- **Why the numbers work:** the cloud cost per user per year is $0.047 (Typical, 100k users) to $0.26 (Heavy, 100k users). Over 10 years that is $0.47–$2.60 per user. $149 is 57–317× the 10-year cloud cost. The risk is not the cloud bill — it is a user who is stopped constantly *and* uses server SMS every time, for decades. So Lifetime carries fair-use caps, stated up front, not hidden: 60 server texts a year, 2 GB cloud storage, 90-day retention (365-day retention is a $9/year add-on for Lifetime holders). Over the cap, the driver falls back to the share sheet (free, unlimited) — the safety never stops, only the server-paid convenience is capped.
- **Why it is optional, not the default:** Lifetime takes all the revenue up front and all the cost over years. It only works if it is a limited, founding-member offer (for example, the first 1,000 buyers, or the first year), or if the caps above are enforced. An unlimited, uncapped, forever Lifetime at any price is a promise the maths cannot keep if usage changes.
- **Alternative if Lifetime feels too risky:** a 3-year plan — $69 individual / $119 family, one payment, same as Plus/Family for 3 years, then renew or drop to Free. Same "I don't want a monthly bill" answer, with a bounded promise.

### 3.5 Community / sponsored — $0 to the driver

Borrowed directly from TurnSignl: a no-cost tier for drivers who qualify (TurnSignl's threshold is under $40,000 income; StopSpeak's threshold is Kyle's to set — income, student, community-group membership, or a referral from a partner organisation are all workable).

- Same as Plus, paid for by a sponsor: a local business, a community fund, a church, a legal-aid organisation, or an employer. The sponsor pays the Plus annual price per sponsored driver, or a bulk rate (see §6).
- Funded the same way TurnSignl funds theirs — corporate sponsors and a foundation — not by charging the driver, and not by selling the driver's data.
- **Cost to StopSpeak:** the same as a Plus user; the revenue is the sponsor's payment, not the driver's.

## 4. Break-even — how many paying users cover the bill?

All figures are net of the app-store fee: **15%** under $1M a year (Apple Small Business / Google Play 15% on the first $1M), **30%** above it. Web checkout (where the rules allow it) avoids the store fee entirely and is the cheapest route — worth offering alongside in-app purchase.

### 4.1 Cloud-only break-even (the cost model's bill, nothing else)

| Users | Monthly bill, Typical | Paying Plus users needed ($2.99/mo, net $2.54) | As % of users | Paying Plus users needed ($29/yr, net $2.05/mo) |
|---:|---:|---:|---:|---:|
| 100 | $11.36 | 5 | 4.5% | 6 |
| 1,000 | $13.27 | 6 | 0.5% | 7 |
| 10,000 | $59.21 | 24 | 0.2% | 29 |
| 100,000 | $389.95 | 154 | 0.2% | 190 |

| Users | Monthly bill, Heavy | Paying Plus users needed ($2.99/mo) | As % of users |
|---:|---:|---:|---:|
| 100 | $12.88 | 6 | 5.1% |
| 1,000 | $28.65 | 12 | 1.1% |
| 10,000 | $215.26 | 85 | 0.9% |
| 100,000 | $2,165.88 | 853 | 0.9% |

**Read it plainly:** at 10,000 users, 24 people paying $2.99 a month cover the entire Typical cloud bill. At 100,000 users under Heavy use, 853 paying users — under 1% — cover it. The cloud bill is not the reason to charge; it is almost free. Any price above ~$1 a month covers it at any scale modelled.

### 4.2 All-in break-even (cloud bill + an assumed fixed operating cost)

The cost model excludes support, legal-script updates, the native app, attorney review, and admin. Those are real, so this table adds them as an **explicit assumption, not a measured cost**: $500/month (a small operation — a few hours of support and upkeep a week) and $2,000/month (a real operation — support, legal updates, native-app upkeep).

| Scenario | Total monthly cost | Paying Plus users needed ($2.99/mo, net $2.54) | As % of users |
|---|---|---:|---:|
| Typical, 10,000 users + $500/mo fixed | $559.21 | 221 | 2.2% |
| Typical, 100,000 users + $500/mo fixed | $889.95 | 351 | 0.4% |
| Typical, 10,000 users + $2,000/mo fixed | $2,059.21 | 811 | 8.1% |
| Typical, 100,000 users + $2,000/mo fixed | $2,389.95 | 941 | 0.9% |
| Heavy, 100,000 users + $2,000/mo fixed | $4,165.88 | 1,641 | 1.6% |

**The honest conclusion:** even with a $2,000-a-month operation behind it, StopSpeak breaks even at 100,000 users with under 1% of users paying. At 10,000 users with a $2,000-a-month operation, it needs 8.1% paying — which is why the early years are the expensive ones, and why a sponsor, a B2B customer, or a Lifetime founding offer matters more at 1,000 users than at 100,000.

### 4.3 What conversion actually pays

Net revenue from Plus ($2.99/month, after the 15% store fee) at different conversion rates:

| Conversion (paying share of users) | 1,000 users | 10,000 users | 100,000 users |
|---:|---:|---:|---:|
| 1% | $25/month ($305/year) | $254/month ($3,048/year) | $2,540/month ($30,480/year) |
| 2% | $51/month ($610/year) | $508/month ($6,096/year) | $5,080/month ($60,960/year) |
| 5% | $127/month ($1,524/year) | $1,270/month ($15,240/year) | $12,700/month ($152,400/year) |
| 10% | $254/month ($3,048/year) | $2,540/month ($30,480/year) | $25,400/month ($304,800/year) |

For scale: Life360 has ~2.8 million paying circles out of ~95.8 million monthly actives (about 3%, from its 2025 results) — a 2–5% conversion is a realistic planning range for a family-safety app, not an optimistic one. At 2% conversion and 10,000 users, Plus alone brings in ~$6,100 a year against a ~$710 Typical cloud bill.

## 5. Price alternatives — what if Plus were $1.99 or $4.99?

| Plus price | Net after 15% store fee | Paying users to cover Typical bill, 10,000 users | Paying users to cover Heavy bill, 100,000 users |
|---|---:|---:|---:|
| $1.99/month ($19/year) | $1.69/month | 35 (0.4%) | 1,281 (1.3%) |
| **$2.99/month ($29/year)** | **$2.54/month** | **24 (0.2%)** | **853 (0.9%)** |
| $4.99/month ($49/year) | $4.24/month | 14 (0.1%) | 511 (0.5%) |

$1.99 is the cheapest defensible price — it still covers the bill at under 0.5% conversion at 10,000 users — and it is the friendliest answer to "a subscription is a tough sell for something you hope to rarely use." $4.99 matches Noonlight Total Protection and Ring Solo, and is still a third of Attorney Shield. The recommendation in this proposal is **$2.99**, with $1.99 held as the launch / founding-member price if Kyle wants a lower barrier at the start. The price is not load-bearing: the bill is so small that the choice between $1.99 and $4.99 changes the break-even by a few dozen users, not by whether the service survives.

## 6. Non-subscription revenue — the routes that are not a monthly bill

### 6.1 One-time purchase

- **Plus, one year, $29** — the annual price as a single purchase, no auto-renew. The driver is reminded at expiry and drops to Free, never charged silently.
- **Lifetime, §3.4** — $149 / $249, capped, preferably limited to founding members.
- **3-year plan, $69 / $119** — the bounded alternative to Lifetime.

### 6.2 Family and gift

- **Family, §3.3** — $4.99/month or $48/year for 5 people; the per-head price is what makes it sell (under $1 a head a month).
- **Gift a year of Plus** — $29, delivered as a code, no card from the recipient, no auto-renew for the recipient. A natural fit for a parent buying it for a new driver, and for the holiday / new-driver moment.
- **Sponsor a driver** — §3.5, same $29/year, paid by someone else.

### 6.3 B2B — fleets, driving schools, employers, insurers

This is where the money is at small user counts, because one customer is hundreds of drivers at once.

| Buyer | What they would pay | What StopSpeak would need to build | What it must never do |
|---|---|---|---|
| Driving schools | $3–$5 per student per month, or a flat $99–$299 per term per school (estimate — no driving-school price was verified in this pass) | A school dashboard: students, stop counts, no per-stop detail without the student's consent | Share a student's stop recording or location with the school without that student's consent |
| Fleets / delivery / trucking | $3–$5 per driver per month (TurnSignl sells B2B per-employee-per-month; its exact PEPM price is not public) | Admin dashboard, bulk enrolment, a fleet-level anonymised report (stops per month, reason-stated rate) | Turn a safety app into driver surveillance — no live tracking of employees, no per-driver leaderboard |
| Employers (as an employee benefit) | Per-employee-per-month, as TurnSignl does with Children's Minnesota, Fairview, and Morehouse College | Same admin dashboard; enrolment by work email; the employee's data stays the employee's | Let the employer see an individual employee's stops |
| Insurers | A referral / partnership fee, or a discount the insurer offers its policyholders (the insurer's saving is fewer disputed claims, not StopSpeak's data) | Aggregated, anonymised statistics only — stop counts by area, reason-stated rates — with driver consent, and a co-branded enrolment page | Sell or share identifiable stop data, locations, or recordings with an insurer, ever |
| Legal-aid / community organisations | Bulk sponsored Plus, $29/year per driver, or a grant-funded block | Sponsored-tier enrolment codes; a sponsor dashboard that shows *how many* codes were used, not *who* used them | Identify individual sponsored drivers to the sponsor |

**What B2B needs before it can be sold:** an admin dashboard, bulk enrolment, and a written data rule (the driver's stop data belongs to the driver; the buyer sees counts, never contents, unless the driver shares them). None of that exists yet — B2B is a Phase 2 revenue line, not a launch line.

### 6.4 Grants, nonprofit, donations

- **Grants:** traffic-safety, civil-rights, disability-access, and community-safety grants fit StopSpeak's actual purpose (a communication aid for drivers who are misread during stops). A grant would fund a state expansion or a sponsored tier, not a feature, and would need a nonprofit fiscal sponsor or a 501(c)(3) — not verified in this pass, listed as a route to explore, not a promise.
- **Donations / tip jar:** a voluntary "support StopSpeak" button, $5 / $10 / $25, no feature attached. Works for a project people believe in; it will not pay a $2,000-a-month operation on its own, and it should never be a nag screen during a stop.
- **Crowdfunding a state expansion:** a one-off campaign ("bring StopSpeak to Ohio") with a stated target and a stated deliverable. Honest, bounded, and a good fit for a project with a visible community — but a campaign is a job in itself.

### 6.5 What StopSpeak will NOT do to make money

- **No sale of user data** — not location, not recordings, not stop logs, not aggregated data that can be re-identified. Life360's data line was $32.7M in 2025 (6.7% of its revenue) and it cost them years of trust; StopSpeak's answer is to not have a data line at all.
- **No ads during a stop, and no ads in the app at all in this proposal** — an ad-funded safety tool works against its own purpose (it needs your attention to earn; a stop needs your attention to stay safe). Life360's advertising line grew to 15% of revenue in Q3 2026 after buying the ad platform Nativo — that is the road not taken here.
- **No partner offers in push notifications** — the lock screen is for safety alerts, not offers.
- **No paywall on the live stop** — no "subscribe to speak," no trial that expires mid-stop, no feature that disappears while a driver is pulled over. A lapsed Plus subscription drops to Free at the next app open, never during a stop.

## 7. How other apps cover these overheads — what to borrow, what not to

Prices below were checked December 10, 2026, from the companies' own pricing pages and current guides. They change; re-check before publishing any comparison.

| App | Free | Paid | What the paid tier actually pays for | What StopSpeak can borrow | What does not fit |
|---|---|---|---|---|---|
| **TurnSignl** | $0, income-qualified (under ~$40,000) | Standard $60/year ($6.99/month); Plus $99/year | **Live attorneys on video, 24/7** — the cost is human time, $50–$200 per 15-minute session to the attorney. Plus adds immigration support and a Loved Ones Plan (share with up to 5 loved ones, free) | The no-cost tier funded by sponsors + a foundation; the Loved Ones Plan (share with 5, free); B2B as an employee benefit (per-employee-per-month, with Children's Minnesota, Fairview, Morehouse College as customers); annual-first pricing ($60/year vs $6.99/month pushes people to annual) | The price level. TurnSignl charges $60/year because a human answers. StopSpeak has no live attorney, so it must not charge like it does |
| **Attorney Shield** | 7-day limited trial | FreedomPlus $16/month ($141/year, $75/6 months); FreedomFAMILY $38/month for 3 accounts | Live attorneys on video, 24/7, plus emergency alerts, session recording and storage, a Digital Glovebox | The family bundle (3 accounts, one bill); the trial that ends when you *use* live support, not just after 7 days; the warranty framing (Member Protection Warranty) | $16/month for a software-only product would be over-charging. Attorney Shield's cost is the attorney network; StopSpeak's cloud cost is cents |
| **LegalShield** | None (paid only) | Basic $29.95/month (member + spouse); Preferred $39.95/month (family); Premium $49.95/month | A provider law firm on retainer: unlimited consultations, document review, wills, traffic-ticket help (1–3/year), trial defence hours | The three-tier ladder (Basic / Preferred / Premium) with a clear "best value" middle tier; the 10% annual discount | The price and the model. LegalShield is a law-firm retainer, not a safety app; $30–$50/month would price StopSpeak out of the drivers who need it most |
| **Life360** | $0 — live map, 2 days of history, 2 Place Alerts, crash detection, family driving summary | Silver $9.99/month; Gold $16.99/month; Platinum $24.99/month (annual saves ~17%); 7-day trial | History (7 → 30 days), unlimited Place Alerts, **real-world services a phone cannot fake**: emergency dispatch, roadside assistance, towing (5 → 50 miles), ID-theft protection, stolen-funds reimbursement ($25k → $1M) | **The most borrowable model in the set.** A genuinely useful free tier that spreads through families; paid tiers that add *services*, not just software; pricing per *family*, not per person; a 7-day trial; annual discount | The data and ads lines. Life360 made $32.7M from data (6.7% of 2025 revenue, $489.5M total) and $35.7M from partnerships/ads (7.3%); subscriptions were 75% ($369.3M). StopSpeak takes the subscription 75% and leaves the data 7% behind. Also: Life360's free tier is *narrower* than StopSpeak's Free — 2 days of history, 2 alerts — where StopSpeak's Free keeps the whole live stop |
| **Noonlight** | $0 — Safety Button, emergency response, Timeline, Safety Network (iOS) | Instant Access $4.99/month; Total Protection $9.99/month; 30-day trial; paid tiers iOS-only | Convenience and integrations (lock-screen widget, Apple Watch, Uber/Lyft sync) and Automatic Crash Response. **The core — the button and a real dispatcher — is free** | **The second most borrowable model.** The safety core is free forever, with no card required; paid tiers are convenience + automation; a 30-day trial (longer than most); the hold-to-confirm / PIN pattern for proving safety | The iOS-only paid tiers (Android users cannot upgrade at all). StopSpeak's paid tiers must work on both platforms from day one |
| **Ring / Neighbors** | $0 — live view, two-way talk, motion alerts, Neighbors feed (no Ring hardware needed) | Ring Protect: Solo $4.99/month ($49.99/year, 1 device, 180 days history); Multi $9.99/month ($99.99/year, all devices at one address); Pro $19.99/month ($199.99/year, 24/7 professional monitoring) | **Cloud video history and replay** — without a plan, there is no playback: if you miss an alert, the clip is gone. Plus monitoring and smart alerts | The cleanest version of StopSpeak's own line: *live is free, history is paid.* Ring charges for keeping and replaying what happened; StopSpeak charges for keeping and sending what happened. The per-address (not per-device) Multi plan is the family-plan analogue | Ring's free tier *deletes* the evidence (24-hour local storage, no download/share without a plan). StopSpeak's Free must never delete a driver's recording — the local copy stays until the driver deletes it |
| **1Password / Dashlane** | None — 14-day trial only (Dashlane retired its free plan September 16, 2025) | 1Password Individual $2.99/month, Families $4.49/month (up to 5, regular $3.99 / $5.99); Dashlane Premium ~$4.99–$5.42/month, Friends & Family ~$7.49–$8.13/month (up to 10) | The whole product (there is no free product, only a trial); family plans add seats and admin controls, not different features | The family maths: 1Password Families is $4.49/month for 5 people (about $0.90 a head); Dashlane Friends & Family is ~$7.49/month for 10 (about $0.75 a head). StopSpeak Family at $4.99 for 5 is the same shape, and the same price point as 1Password Families | No free tier at all. Dashlane *retired* its free plan in 2025 and 1Password never had one — that is the opposite of StopSpeak's rule, and it is why neither is the model for Free |
| **Bitwarden** | $0 — unlimited passwords, one device (free tier, permanent) | Premium $10/year; Families $3.33/month (up to 6) | Priority support, extra two-factor options, encrypted file storage; Families adds seats | **The cheapest honest premium in software: $10 a year.** It proves a $10–$30/year price can sustain a security product when the free tier is generous and the paid tier is a small step, not a second product | Bitwarden's free tier is one-device only — a real limit. StopSpeak's Free has no device limit |

### The 3–4 most borrowable models, in order

1. **Life360 — the tier shape.** Free that is genuinely useful and spreads through families; paid tiers that add *services and history*, priced per family, with a 7-day trial and an annual discount. Borrow the shape, not the data line.
2. **Noonlight — the safety rule.** The core that keeps you alive is free, forever, no card required; paid tiers are convenience and automation. Borrow the rule verbatim: the live stop is free, the server doing work after it is paid.
3. **TurnSignl — the sponsored tier and the B2B route.** A no-cost tier for drivers who qualify, funded by sponsors and a foundation, plus B2B sold per-employee-per-month as an employee benefit. Borrow both — they are how the drivers who can least afford it still get Plus.
4. **Ring — the line.** Live is free, keeping and replaying what happened is paid. Borrow the line, but not Ring's version of it: StopSpeak's Free never deletes the driver's own recording.

## 8. What this proposal does NOT decide

- **Names and prices are Kyle's to pick.** Plus / Family / Lifetime are proposals. Alternatives: Safe / Safe Family / Safe for Life; or Free / Pro / Household. The numbers ($2.99 / $4.99 / $149) are proposals, not a launch.
- **When paid tiers launch.** Free can launch first; Plus and Family can follow once server SMS and cloud backup are built and tested. Nothing in this model requires launching paid tiers on day one.
- **Whether Lifetime is offered at all.** It is the riskiest promise in the document and should be a limited founding offer if it is offered — see §3.4.
- **The sponsored-tier threshold.** TurnSignl uses under ~$40,000 income; StopSpeak's threshold, and who verifies it, is undecided.
- **B2B pricing.** $3–$5 per driver per month is an estimate by analogy to TurnSignl's per-employee-per-month model, whose exact price is not public. No driving-school or fleet price was verified in this pass.
- **Attorney review.** Per Kyle's Dec 10 direction, attorney review is set aside until public release — it is not a blocker for this pricing proposal, and no tier promises legal advice or a live attorney.

## 9. Sources and what could not be re-verified

- **Cost base:** `stopspeak-cost-model-2026-12-10.pdf` / `.xlsx` (Dec 10, 2026). All cloud costs, break-evens, and per-user costs in this document come from that model.
- **TurnSignl:** turnsignl.com/plans — Standard $60/year ($6.99/month), Plus $99/year, no-cost subscriptions for those who qualify, Loved Ones Plan (up to 5, free); B2B per-employee-per-month and customers (Children's Minnesota, Fairview, Morehouse College) from a company profile summarising TurnSignl's own materials.
- **Attorney Shield:** attorney-shield.com/plans — FreedomPlus $16/month, FreedomFAMILY $38/month (3 accounts), 7-day limited trial; annual $141 and semiannual $75 from its offering statement.
- **LegalShield:** associate storefronts, checked Dec 7, 2026 — Basic $29.95/month, Preferred $39.95/month, Premium $49.95/month, 10% annual discount.
- **Life360:** life360.com/plans-pricing — Free $0, Silver $9.99/month, Gold $16.99/month, Platinum $24.99/month, 7-day trial, ~17% annual saving; revenue mix (FY2025: $489.5M total, subscriptions 75% / $369.3M, hardware 11%, partnerships/ads 7.3% / $35.7M, data 6.7% / $32.7M; ~95.8M monthly actives, ~2.8M paying circles) from its 2025 results as reported in Dec 2026 guides.
- **Noonlight:** $0 Basic, Instant Access $4.99/month, Total Protection $9.99/month, 30-day trial, paid tiers iOS-only — from its marketing page and US App Store listing, checked September 2026.
- **Ring:** Ring Protect Solo $4.99/month ($49.99/year), Multi $9.99/month ($99.99/year), Pro $19.99/month ($199.99/year) — checked Dec 4, 2026. Older $3/$30 Basic and $10/$100 Plus prices still appear in some guides; the $4.99/$9.99/$19.99 figures are the current ones used here.
- **1Password / Dashlane:** 1Password Individual $2.99/month promotional ($3.99 regular), Families $4.49/month promotional ($5.99 regular, up to 5); Dashlane Premium ~$4.99–$5.42/month, Friends & Family ~$7.49–$8.13/month (up to 10); Dashlane free plan retired September 16, 2025. Promotional vs regular prices vary by source — the regular prices are the ones to budget on.
- **Bitwarden:** free tier (unlimited passwords, one device), Premium $10/year, Families $3.33/month (up to 6).
- **App-store fees:** Apple 15% under $1M/year (Small Business Program), 30% above; Google Play 15% on the first $1M/year — standard published rates, not re-read off the store pages in this pass.
- **Not verified in this pass:** TurnSignl's exact B2B per-employee-per-month price (not public); any driving-school or fleet price; grant eligibility or amounts; the StopSpeak Netlify account type (legacy vs credit plan) from the cost model; X API prices (flagged by X as subject to change). All of those are labelled estimate / check-before-publishing where they appear above.

*Spreadsheet with every table in this document, the break-even calculator, and the conversion-revenue table: `stopspeak-membership-tiers-2026-12-10.xlsx`.*
