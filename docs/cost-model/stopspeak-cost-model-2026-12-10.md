# StopSpeak — Cost and Overhead Model

**Date:** December 10, 2026. **Status: ESTIMATE ONLY, to inform — NOT to limit feature development.** Nothing in this document is a reason to cut a feature. It exists so Kyle can see what each feature would cost if people actually used it, and where the bill would come from.

**Scope:** all StopSpeak features as of v12i/j plus queued ones — Firebase Auth, Firestore profile sync, Firebase Storage recording upload (~30 MB per stop, MP4), Drive export, Sheets row append, Twilio SMS server route, Firebase Cloud Functions, Netlify hosting, Leaflet / OpenStreetMap, share-sheet / CSV / PDF ($0), Threads / X APIs, silent check-in server timer, possible-danger notifications.

**How to read it:** the model is driven by three adjustable assumptions — how many users, how often each user is stopped, and how many of them turn on the opt-in uploads. Change any of those and the totals move; the spreadsheet has every input on its Assumptions sheet so the numbers can be re-run. All prices are in US dollars.

## 1. Assumptions (page 1 — change these first)

| Assumption | Light | Typical | Heavy |
|---|---:|---:|---:|
| Stops per user per year | 0.5 | 2 | 6 |
| Upload opt-in (Firebase Storage) | 20% | 30% | 40% |
| Twilio server-SMS share of stops | 20% | 30% | 50% |
| SMS per stop, server route (all contacts) | 1 | 3 | 5 |
| Contacts per stop | 1 | 2 | 3 |
| Drive export opt-in | 20% | 35% | 50% |
| Sheets opt-in | 10% | 20% | 30% |
| Monthly active users (share of users) | 40% | 60% | 80% |

Fixed assumptions, all profiles: recording 30 MB per stop (v12 MP4, 720p — measured); retention 90 days; one recording re-download per uploaded stop on average (Typical — a contact or the driver viewing it once); Cloud Functions ~7 invocations per stop at ~250 ms; ~6 app loads per user per month at ~1 MB each (app + map tiles + logo); ~8 production deploys a month.

**What the model does NOT include:** developer time, attorney review, app-store fees, a native app, Apple/Google push beyond FCM (free), support, or taxes. Those are real costs, just not cloud-overhead costs.

## 2. Headline numbers — Typical usage

| Users | Stops / month | Monthly total | Annual total | Per user / month | Per stop |
|---:|---:|---:|---:|---:|---:|
| 100 | 17 | $11.36 | $136 | $0.114 | $0.68 |
| 1,000 | 167 | $13.27 | $159 | $0.013 | $0.08 |
| 10,000 | 1,667 | $59.21 | $710 | $0.006 | $0.04 |
| 100,000 | 16,667 | $389.95 | $4,679 | $0.004 | $0.02 |

The headline is the shape, not the exact dollars: **the bill barely moves from 100 to 1,000 users, then grows roughly with stops, not with users.** At Typical usage the whole service costs about $60 a month at 10,000 users and about $390 a month at 100,000 users. Per user it gets *cheaper* as it grows, because the fixed costs (Twilio number, campaign) are spread thinner and Firebase's free tiers absorb the first tranche of everything.

## 3. Per-feature breakdown — Typical usage, monthly

| Users | Storage | Firestore | Functions | Auth | Twilio | Netlify | X API | Total |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 100 | $0.00 | $0.00 | $0.00 | $0.00 | $11.35 | $0.00 | $0.02 | $11.36 |
| 1,000 | $0.00 | $0.00 | $0.00 | $0.00 | $13.10 | $0.00 | $0.17 | $13.27 |
| 10,000 | $0.78 | $0.00 | $0.00 | $0.00 | $30.65 | $26.11 | $1.67 | $59.21 |
| 100,000 | $14.37 | $1.46 | $0.00 | $55.00 | $206.15 | $96.31 | $16.67 | $389.95 |

Read it row by row: at 100 users the entire bill is the Twilio fixed cost ($1.15 number + $10 standard campaign + a few texts). Firestore, Functions and Auth are $0 at every tier up to 10,000 users — the free tiers swallow them whole. Storage only becomes a real line at 100,000 users, and even then it is $14 a month.

## 4. All scenarios — monthly total

| Profile | 100 users | 1,000 users | 10,000 users | 100,000 users |
|---|---:|---:|---:|---:|
| Light | $11.16 | $11.28 | $38.56 | $121.49 |
| Typical | $11.36 | $13.27 | $59.21 | $389.95 |
| Heavy | $12.88 | $28.65 | $215.26 | $2,165.88 |

Heavy usage at 100,000 users is the only scenario that gets expensive — $2,166 a month, $25,991 a year — and even there it is $0.022 per user per month. The Heavy column is what happens if every user is stopped 6 times a year, half of them use server SMS, and every recording is downloaded twice.

## 5. What costs StopSpeak $0 — because it lands on the driver's own account

| Feature | Who pays | Why it is $0 to StopSpeak |
|---|---:|---|
| Google Drive export + storage | Driver | Driver's own 15 GB free pool; `drive.file` scope; API is free |
| Google Sheets row per stop | Driver | Sheets API is free (300 reads/writes per min per project); the Sheet is the driver's file |
| Share-sheet SMS / WhatsApp / Signal / Telegram / email | Driver | Sent from the driver's own phone plan / apps; no server sends anything |
| CSV / PDF download | Nobody | Local file; no account, no server, no fee |
| Leaflet / OpenStreetMap map tiles | Nobody | Free tiles under the usage policy; Mapbox is not used |
| Threads API posts | Nobody | Free; quotas only (App Review needed) |
| Firebase Cloud Messaging push | Nobody | FCM is no-cost |
| Silent check-in timer (server-held deadline) | StopSpeak, ~$0 | A handful of Cloud Function invocations per stop; inside the 2M/month free tier until ~100k users |

The design choice that matters most here is already made: **the share sheet is the default, Twilio is the opt-in server route.** Every stop that goes out by share sheet instead of Twilio saves the whole SMS line. Likewise Drive and Sheets cost the project nothing at any scale — they cost the driver a slice of their own free 15 GB.

## 6. Scaling cliffs — where the bill actually steps up

| Cliff | Where it bites | What happens | How to see it coming |
|---|---:|---|---|
| Netlify free credits (new accounts) | ~1,000–3,000 users | 300 credits/month ≈ 15 GB bandwidth; over it, Pro $20/month + ~$0.13/GB | Watch the Netlify usage dashboard; **check whether this account is legacy (100 GB/month free) or credit-based (15 GB)** — the two plans have different ceilings and the model assumes credit-based |
| Firebase Storage egress free quota | ~50,000–100,000 users, Typical | 100 GB/month free, then $0.12/GB | Egress grows with every contact download; at Heavy 100k users it is ~$129/month of the $164 Storage line |
| Firebase Auth 50,000 MAU | 100,000 users (Typical MAU 60,000) | $0.0055 per MAU over 50,000 — $55/month at 100k users, $165/month Heavy | Only bites above 50k monthly actives; email/social sign-in is free below that |
| Firestore free daily quotas | ~100,000 users | 50,000 reads / 20,000 writes per day free; then $0.03 / $0.09 per 100k — still only ~$1–$4/month at 100k users in this model | A chatty sync (10× the reads modelled) still costs ~$0 at 10k users |
| Cloud Functions free tier | Beyond ~250,000 stops/month | 2M invocations + 400,000 GB-seconds free; then $0.40/million — $0 in every scenario modelled | Functions are the cheapest line in the whole model |
| Twilio A2P 10DLC | Day one (fixed) | $1.15/month number + $10/month standard campaign + $61 one-time ($46 brand + $15 vetting); sole-proprietor is $2/month + $4.50 brand | Fixed cost dominates the bill under ~1,000 users — it is $11 of an $11 month |
| X API link posts | Per post | $0.20 per post containing a URL, $0.015 without | One link post per stop would be $333/month at 10k users — never post per stop |

There is no cliff that suddenly makes the service unaffordable. The steps are $20 (Netlify Pro), then egress and SMS growing smoothly with stops. The nearest real cliff is Netlify's 15 GB credit ceiling, and the honest fix if it bites is Cloudflare Pages (unmetered static bandwidth) or the legacy 100 GB plan if the account already has it — not cutting a feature.

## 7. Sensitivity — what actually moves the bill

| What changes | Effect (Typical, 10,000 users) | Note |
|---|---:|---|
| Retention 90 days → 365 days | Stored GB 44 → ~178; storage $0.78 → ~$3.46/month | Small in absolute terms — retention is NOT the cliff |
| Upload opt-in 30% → 100% | Uploads 500 → 1,667/month; stored GB 44 → 146; storage $0.78 → ~$2.82/month | Storage is cheap at a 30 MB recording size |
| Recording 30 MB → 60 MB (1080p) | Storage + egress roughly double | Keep 720p unless there is a reason to raise it |
| Twilio share 30% → 100% and 3 → 6 SMS/stop | Twilio ~$31 → ~$260/month at 10k users | SMS is the #2 driver; the share sheet is the $0 escape valve |
| Every contact downloads the full recording | Egress 15 GB → ~44 GB/month — still under the 100 GB free quota, $0 | Egress only bites at 100k users / Heavy usage |
| Firestore reads 10× (chatty sync) | Still ~$0 at 10k users (50k/day free = 1.5M/month) | Free tier absorbs it until ~100k users |
| Netlify: 15 GB credit ceiling crossed | $0 → $20/month Pro (plus ~$0.13/GB overage) | Check whether the account is legacy (100 GB) or credit (15 GB) |
| X posts: 1 link post per stop | $1.67/month → $333/month at 10k users | Never post per stop; weekly at most, without a link if possible |
| 100,000 users, Heavy usage | $2,166/month — Twilio $1,636 + Storage $164 + Auth $165 dominate | Auth only appears above 50k MAU |

**What dominates at scale:** Twilio SMS first, Storage egress second, Netlify bandwidth third. At Heavy 100k users Twilio alone is 76% of the bill ($1,636 of $2,166). **What stays near-$0 at every scale:** Firestore, Cloud Functions, Auth (under 50k MAU), Drive, Sheets, share-sheet, Maps, Threads, FCM. The model says the expensive thing about StopSpeak is not storing recordings — it is *texting people about them* — and the design already has the $0 alternative built in.

## 8. Pricing sources and what could not be re-verified

Verified December 10, 2026, from the pricing pages and current guides: Firebase / Cloud Storage / Firestore / Auth rates (firebase.google.com/pricing); Cloud Functions 1st-gen free tier and $0.40/million (cloud.google.com/functions/pricing-1stgen); Twilio US SMS $0.0083 base + carrier $0.0035–$0.005, long code $1.15/month, A2P 10DLC fees (Twilio US pricing page, October 2026); Netlify credit plan — 300 credits/month, 20 credits/GB, 15 per deploy (Netlify docs, verified November 2026); X API pay-per-use — $0.015/post, $0.20 with a URL (X developer pricing, October–November 2026).

**Labelled estimate / check before budgeting:** Netlify Pro at $20/month and the ~$0.13/GB paid-plan bandwidth overage are guide figures, not read off Netlify's own pricing page in this pass — and whether the StopSpeak Netlify account is on the legacy plan (100 GB/month free) or the credit plan (300 credits ≈ 15 GB) was not checked against the dashboard; that one fact moves the Netlify cliff by ~7×. Cloud Storage's $0.020/GB-month for the `*.firebasestorage.app` bucket is the GCS Standard us-east1 rate via Firebase's pricing guides, not a figure Firebase prints directly for that bucket. Twilio's standard-campaign $10/month and $46 brand fee are the standard-tier figures; sole-proprietor ($2/month campaign, $4.50 brand) would be cheaper and may fit better. X's prices are flagged by X itself as subject to change — re-check the Developer Console before budgeting. The model assumes even usage across the month; Firebase's daily free quotas mean a spiky month costs more than a smooth one at the same total.

## 9. Bottom line

- **At the scale StopSpeak is at now (tens to hundreds of users), the cloud bill is about $11–$13 a month, and $11 of that is Twilio's fixed number + campaign — the service itself is essentially free.**
- **At 10,000 Typical users it is about $59 a month, $710 a year — less than $0.01 per user per month.**
- **At 100,000 Typical users it is about $390 a month, $4,679 a year.**
- **The only scenario that gets real money is Heavy usage at 100,000 users: $2,166 a month, driven by server SMS ($1,636) and recording egress ($129 of the $164 Storage line).**
- **Nothing in this model argues for cutting a feature.** The levers, if cost ever mattered, would be: default to the share sheet instead of Twilio, keep recordings at 720p, keep the 90-day retention, and watch Netlify's credit ceiling — all of which are already the design.

*Spreadsheet with every scenario, the assumptions table, and the sensitivity notes: `stopspeak-cost-model-2026-12-10.xlsx` (sheets: Summary, All scenarios, Assumptions & pricing, Sensitivity) and `stopspeak-cost-model-2026-12-10.csv`.*
