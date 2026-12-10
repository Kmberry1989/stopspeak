# StopSpeak — Emergency / Resources

**Status:** data + design ready to wire. **Do not edit `index.html` in this pass** — this doc is the
handoff for the agent that does the fold-in. Data lives in `assets/emergency-resources.json`
(verified 2026-12-10, review due 2027-06-10). Nothing in this section was committed or pushed.

## 1. What it is

An **Emergency / Resources** section: a list of verified hotlines, local Kokomo / Howard County /
Indiana numbers, missing-persons resources, and a "find help near me" lookup — all **tap-to-call /
tap-to-open links the driver chooses**. It is a phone book, not a dispatcher.

### The rule, in the user's own words

> **These are links and calls you choose — StopSpeak does not dispatch, does not auto-call,
> does not report on your behalf.**

That line is the section's subhead, on screen, word for word. Nothing in this section may:

- place a call, send a text, or open a link without a tap;
- run a lookup in the background, at stop start, or at stop end;
- file a report, send a location, or contact anyone on the driver's behalf;
- appear, pop up, or speak during a live stop.

A `tel:` link opens the phone app with the number filled in — the driver still has to press
Call. An `sms:` link opens the messaging app with a draft — the driver still has to press Send.
That is a property of the platform, not something we built, and it is the whole point: there is
no code path in this section that dials or sends by itself.

## 2. Where it lives (placement)

Easy to find, never in the way during a stop:

| Entry point | How | Why |
|---|---|---|
| **Ready screen** (primary) | A `menu-btn` in the Ready screen's `.menu.compact` block, next to the Map / Dashcam buttons: **"Emergency / Resources"**. | The driver can open it before driving, or while parked. |
| **About screen** | A `menu-btn` at the bottom of the About view (`view.name === "about"`, ~line 3620), above the Back button. | Second way in, for anyone browsing settings/about. |
| **End-of-stop / log view** | A `menu-btn` under the Stop Score / report card (the view that renders `stopScoreHtml()`, ~line 2762): **"Emergency / Resources — help after a stop"**. | The moment a driver most plausibly wants a hotline or a non-emergency number is right after a stop. |
| **NOT on the Live stop screen** | Deliberately absent. | Mid-stop, extra buttons are a distraction and an accidental-tap risk. The driver can always dial 911 from the phone itself. |

Navigation follows the existing pattern: `go("resources", {from: "ready"})` (or `from: "about"` /
`from: "log"`), rendered by a new `else if(view.name === "resources")` branch in `render()`,
back via `data-act="resources-back"` returning to `view.from` (default `"ready"`), exactly like
`about-open` / `about-back` do today.

## 3. Exact labels (copy verbatim)

- **Section title:** `Emergency / Resources`
- **Emergency banner (top, always visible):** `In immediate danger, call 911.` — with a
  `tel:911` link on the whole banner.
- **Choice subhead (directly under the title):**
  `These are links and calls you choose — StopSpeak does not dispatch, does not auto-call, and does not report on your behalf.`
- **How tapping works (small note under the subhead):**
  `Tapping a phone number opens your phone app with the number filled in. You still have to press Call. Tapping a text link opens your messaging app with a draft — you still have to press Send. StopSpeak never places a call or sends a message by itself.`
- **Nearby section label:**
  `Nearby places use your location only when you tap — nothing is looked up or shared automatically.`
- **After-a-stop note (shown on the log entry point and at the bottom of the section):**
  `If something happened during a stop and you want it on the record, call the non-emergency line below or 911 — StopSpeak cannot file a report for you.`
- **Nearby result caveat (under every nearby result):**
  `Check hours and that this is the right place before you drive there. In a medical emergency, call 911 — do not drive yourself to a hospital.`

## 4. Section layout (render order)

1. **911 banner** — big, first, `tel:911`.
2. **National hotlines** — one row per hotline from `hotlines[]`: name, what it is for (one line),
   Call button (`tel:`), Text button (`sms:`) where one exists, Website / Chat link where one
   exists. Order in the JSON is the display order: 911, trafficking, domestic violence, 988,
   Veterans Crisis Line, RAINN, Crisis Text Line, Childhelp, Runaway Safeline, Poison Control,
   SAMHSA, Indiana 211.
3. **Local — Kokomo / Howard County / Indiana** (`local_default`):
   Kokomo PD (non-emergency first, then admin, then records), Howard County Sheriff, Indiana State
   Police District 16 (Peru), then the two Kokomo hospitals. Each with address, tap-to-call, and
   its official website link.
4. **Find your local department** (`local_default.find_your_local`): the USA.gov link plus
   Indiana 211 — for stops outside Howard County.
5. **Missing persons** (`missing_persons[]`): NCMEC, Indiana Clearinghouse, NamUs. Each row notes
   "call local law enforcement first" where it applies.
6. **Nearby help** (`nearby`): three buttons — **Nearest hospital**, **Nearest police**,
   **Nearest gas station** — plus a line that the Kokomo defaults above are shown when location
   is unavailable. See §5 for how the lookup works.
7. **Footer:** the data's verified date (`Verified Dec 10, 2026 — re-check due Jun 10, 2027`)
   and a link to this doc in the repo is NOT shown in-app; the date line is.

All links that leave the app (`https:`) open in a new tab (`target="_blank" rel="noopener"`).
All `tel:` / `sms:` links are plain anchors — no JavaScript dialling.

## 5. Nearby help — design (geography-first, driver-initiated only)

Same principle as the voice picker: geography first, but **only when the driver asks**.

### Chosen approach: Google Maps search link (primary)

- Tap **Nearest hospital** → open
  `https://www.google.com/maps/search/hospital/@{lat},{lng},15z`
  (police → `/search/police/…`, gas station → `/search/gas+station/…`) in a new tab / the Maps app.
- Coordinates come from the driver's last known location — the same location the Drive screen
  already uses, under the location permission the driver already granted.
- **Why this is primary:** no API key, no account, no scraping, and we store no copy that can go
  stale. Google returns live listings (name, address, distance, hours, phone) and the driver
  picks one and taps Call or Directions there. The app already uses Leaflet + OpenStreetMap for
  its own maps, but OSM place data is only as complete as its volunteers made it — a small-town
  clinic or police post can be missing or mis-tagged — so the live Maps link is the reliable
  default, and the OSM route below is the secondary.

### Secondary: Overpass API (structured in-app list, optional to build)

- One query, only when the driver taps, e.g.:
  `https://overpass-api.de/api/interpreter?data=[out:json];node(around:5000,{lat},{lng})[amenity=hospital];out;`
  (same with `amenity=police`).
- Show name, distance, and address when OSM has them, each with its own Maps link.
- **Limits:** the public Overpass instance is a shared, donated service — fair use only: one
  lookup at a time, only on tap, cache the result, never poll. Data can be incomplete or out of
  date, especially outside cities — hence the "check before you drive there" caveat on every
  result.

### Nominatim: label only

- `https://nominatim.openstreetmap.org` reverse-geocode is used only to label the search
  ("near Kokomo, IN") — never for the place search itself.
- Its usage policy (verified 2026-12-10,
  https://operations.osmfoundation.org/policies/nominatim/) requires: absolute maximum
  **1 request per second**, a valid **User-Agent / Referer identifying the app**, **attribution**,
  user-triggered use only, **no auto-complete, no systematic queries**, results **cached**.
  Respect all of it.

### Hard limits (all of these are in the JSON under `nearby.limits`)

- Nothing is looked up until the driver taps. No background lookup, no lookup on stop start,
  no lookup on stop end.
- Coordinates leave the phone only inside a link the driver tapped (Google) or a single lookup
  the driver tapped (Overpass / Nominatim). StopSpeak stores no location with these lookups and
  sends nothing to any server itself.
- Results are a starting point, not a guarantee — a place can be closed, moved, or mis-tagged.
- In a medical emergency, call 911 — do not drive yourself to a hospital.
- If location permission is off or unavailable, fall back to the Kokomo / Howard County defaults
  and say so plainly ("Location off — showing Kokomo defaults").
- Overpass and Nominatim are donated public services. If StopSpeak grows, move these lookups
  behind the app's own proxy/cache or a paid provider instead of leaning harder on the public
  instances.

## 6. Integration instructions (for the agent wiring this into `index.html`)

Do this **after** the fold-in, in `index.html` only. Do not change the JSON shape — the renderer
reads it as-is.

### 6.1 Data loading

```js
/* Emergency / Resources data — loaded once, on first open of the view. */
var resourcesData = null, resourcesFailed = false;
function loadResources(cb){
  if(resourcesData || resourcesFailed) return cb(resourcesData);
  fetch("assets/emergency-resources.json").then(function(r){
    if(!r.ok) throw new Error("resources json " + r.status);
    return r.json();
  }).then(function(j){ resourcesData = j; cb(j); })
  .catch(function(){ resourcesFailed = true; cb(null); });
}
```

- Same-origin `fetch` works on Netlify and on the local prototype server. It does **not** work
  from `file://` — that is expected; the fallback below covers it.
- **Offline / load failure:** still render the view, with the 911 banner and this note, and
  nothing else: `Could not load the resources list — check your connection. In immediate danger, call 911.` Do **not** invent a fallback list of numbers in code; the JSON is the single
  source of truth, and a stale hardcoded copy is worse than an honest error. (911 is the one
  exception: it is the same on every phone and is safe to hardcode in the banner.)

### 6.2 View branch

In `render()`, next to the `about` branch (~line 3620), add:

```js
else if(view.name === "resources"){
  setScreen("Emergency / Resources", 100,
    resourcesHtml(),   /* builds sections 1–7 of §4 from resourcesData; called after loadResources */
    '<button type="button" class="btn primary" data-act="resources-back" data-from="'+esc(view.from || "ready")+'">'+trLabel("Back")+'</button>');
}
```

`resourcesHtml()` builds the sections from the JSON. Rendering rules:

- Every phone number renders as `<a href="tel:+1…">` using the entry's `tel` field verbatim.
- Every text option renders as `<a href="sms:…">` using the entry's `sms` field verbatim.
- Every website/chat link renders as `<a href="https://…" target="_blank" rel="noopener">`.
- Entries with `number: null` (Crisis Text Line — text-only) render with **no** Call button.
- The Veterans Crisis Line `tel` is `tel:988,1` — the comma is a dialler pause, then 1. It works
  on iOS and Android diallers; the row's note also says "dial 988 and press 1 yourself".
- The Runaway Safeline text number (66008) is flagged secondary in its note — render the note.
- Reuse the existing `.rows` / `.menu-btn` / `.collapse` styles. Do not invent new visual
  language; hotline rows can reuse the About screen's `.about-rows` pattern
  (`<div><b>Name</b><span>one-line description</span></div>` plus the buttons).
- The verified-date footer reads `resourcesData.meta.verified_date` / `review_due` — do not
  hardcode the date in HTML.

### 6.3 Entry points and actions

Add to the click dispatcher (near the `about-open` / `about-back` handlers, ~line 5273+):

```js
else if(act === "resources-open"){ loadResources(function(){ go("resources", {from: view.name}); }); }
else if(act === "resources-back"){ go(view.from || "ready"); }
else if(act === "nearby"){ /* §6.4 */ }
```

Buttons to add:

- **Ready screen**, in the `.menu.compact` block after the Dashcam button (~line 3273):
  `'<button type="button" class="menu-btn" data-act="resources-open">Emergency / Resources</button>'`
- **About view**, above the Back button (~line 3661):
  `'<button type="button" class="menu-btn" data-act="resources-open">Emergency / Resources</button>'`
- **End-of-stop / log view**, under the Stop Score / report card (~line 2762):
  `'<button type="button" class="menu-btn" data-act="resources-open">Emergency / Resources — help after a stop</button>'`
  (with the after-a-stop note from §3 beside it.)
- Do **not** add any entry point on the Live stop screen, the sign-in screen, or Setup.

### 6.4 Nearby lookup

```js
/* "Find near me" — driver-initiated only. Uses the last known location the
   Drive screen already holds (route.current), or one fresh geolocation read
   if there is none. Never runs on its own. */
function nearbyMapsUrl(kind){
  var c = (route && route.current) || lastKnownLocation /* whatever the app already stores */;
  if(!c || c.lat == null){
    /* Location off/unavailable: show the Kokomo defaults and say so. */
    return null;
  }
  return "https://www.google.com/maps/search/" + kind + "/@" + c.lat + "," + c.lng + ",15z";
}
```

- `kind` is `hospital`, `police`, or `gas+station`. Open the URL with `window.open(url, "_blank",
  "noopener")` from the tap handler.
- If `nearbyMapsUrl` returns null, show `Location off — showing Kokomo defaults.` and scroll to
  the local section; do **not** prompt for location permission from this screen (the Drive screen
  already owns that prompt — don't nag the driver twice).
- The Overpass in-app list is **optional** for the first wire-in: ship the Maps links first. If
  the wiring agent adds Overpass, it must follow the fair-use limits in §5 (one query per tap,
  cache the result, never poll) and show the "check before you drive there" caveat per result.
- Never attach coordinates to any StopSpeak upload, log, or share message from this section.

### 6.5 What NOT to do

- Do not add any auto-dial, auto-text, auto-share, or auto-report code path.
- Do not add this section to the Live stop screen or to any voice-triggered flow.
- Do not copy numbers into `index.html` — the JSON is the only copy. If a number changes, edit
  the JSON and this doc's verification log, not the HTML.
- Do not add a "report this stop" button. The section deliberately has no reporting action;
  the after-a-stop note points the driver at the non-emergency line instead.
- Do not localise / translate the hotline names or numbers for Spanish yet — the app's Spanish
  is draft text pending attorney review, and a mistranslated hotline name is worse than the
  English name. The section title and the choice label may use the existing `tr()` strings only
  if a translation already exists; otherwise render them in English with the same
  "Spanish: draft" honesty the Ready screen already uses.

### 6.6 Test checklist (before calling it done)

1. Open Resources from Ready, from About, and from the end-of-stop view; Back returns to each.
2. Every Call button opens the dialler with the right number (spot-check 911, 988,
   1-888-373-7888, 765-457-1105). Nothing dials without a second tap.
3. Every Text button opens the messaging app with the right short code and prefilled word
   (START → 88788, HOME → 741741, HELP → 233733). Nothing sends without a tap.
4. Every website/chat link opens in a new tab and lands on the right site.
5. "Nearest hospital" with location on opens Google Maps at the driver's coordinates; with
   location off shows the Kokomo defaults line.
6. Airplane mode / blocked JSON: the view still renders with the 911 banner and the honest
   error — no blank screen, no invented numbers.
7. Live stop screen has no Resources button and no new element.

## 7. Verification log — every number and link, checked 2026-12-10

All checks were fetches of the official source (search result or direct page fetch) on
Dec 10, 2026. "Official source" means the organisation's own site or a `.gov` page.

| # | Entry | Number / link | Official source checked |
|---|---|---|---|
| 1 | 911 | `911` | cityofkokomo.org PD page ("Emergency calls: 911"); usa.gov/report-crime |
| 2 | National Human Trafficking Hotline | Call 1-888-373-7888; text HELP/INFO to 233733; TTY 711; https://humantraffickinghotline.org; chat humantraffickinghotline.org/chat | https://humantraffickinghotline.org/en/get-help (also eeoc.gov, dhs.gov — same numbers) |
| 3 | National Domestic Violence Hotline | Call 1-800-799-7233; text START to 88788; TTY 1-800-787-3224; https://www.thehotline.org | https://www.thehotline.org |
| 4 | 988 Suicide & Crisis Lifeline | Call or text 988; chat https://chat.988lifeline.org; https://988lifeline.org | https://www.samhsa.gov/mental-health/988/faqs |
| 5 | Veterans Crisis Line | Dial 988, press 1; text 838255; chat https://www.veteranscrisisline.net/Chat; TTY 1-800-799-4889 | https://www.veteranscrisisline.net/about/about-us/ |
| 6 | RAINN National Sexual Assault Hotline | Call 1-800-656-4673; text HOPE to 64673; chat https://hotline.rainn.org; https://rainn.org | https://rainn.org/learn-about-rainn/what-we-do/support-and-services/ |
| 7 | Crisis Text Line | Text HOME to 741741; https://www.crisistextline.org | https://www.crisistextline.org/about-us/faq/ |
| 8 | Childhelp National Child Abuse Hotline | Call or text 1-800-422-4453; chat https://www.childhelphotline.org | https://www.childwelfare.gov/how-report-child-abuse-and-neglect |
| 9 | National Runaway Safeline | Call 1-800-786-2929; https://www.1800runaway.org | https://www.1800runaway.org/youth-teens — text 66008 only from a 2019 ISP pamphlet (see §8) |
| 10 | Poison Control | Call 1-800-222-1222; https://www.poison.org | https://www.poison.org/how-to-get-help-from-poison-control |
| 11 | SAMHSA National Helpline | Call 1-800-662-4357; text ZIP to 435748; TTY 1-800-487-4889; https://www.samhsa.gov/find-help/national-helpline | https://www.samhsa.gov/find-help/national-helpline/ |
| 12 | Indiana 211 | Dial 211 or 1-866-211-9966; text ZIP to 898-211; https://in211.org | https://www.in.gov/grow-rural-health/initiatives/initiative-2 |
| 13 | Kokomo PD | Non-emergency/dispatch 765-457-1105; admin 765-456-7100; records 765-456-7108; 100 S Union St, Kokomo IN 46901; https://www.cityofkokomo.org/departments/police_department/ | Same URL — page fetched directly 2026-12-10 |
| 14 | Kokomo PD alt. number | 765-459-5101 (also published on city pages) | https://www.cityofkokomo.org/departments/police_department/cold_cases.php and the city's tote-request form |
| 15 | Howard County Sheriff | Admin 765-456-2020; dispatch 765-457-1105; 1800 W Markland Ave, Kokomo IN 46901; https://sheriff.howardcountyin.gov/ | Sheriff site fetched directly 2026-12-10; admin number also in https://www.in.gov/counties/howard/files/important_numbers.pdf |
| 16 | Indiana State Police, District 16 — Peru | 765-473-6666; toll-free 800-382-0689; 1451 N Eel River Cemetery Rd, Peru IN 46970; https://www.in.gov/isp/districts/district-16-peru/ | Same URL — page fetched directly 2026-12-10 |
| 17 | Community Howard Regional Health | 765-776-8000; 3500 S Lafountain St, Kokomo IN 46902; ER 24/7; https://ecommunity.com/locations/community-howard-regional-health | https://preview.ecommunity.com/node/401 (hospital's own site) |
| 18 | Ascension St. Vincent Kokomo | 765-452-5611; 1907 W Sycamore St, Kokomo IN 46902 | https://www.in.gov/health/reports/QAMIS/bpd/wbpc33.htm (Indiana hospital directory) — no official URL verified, so none is listed |
| 19 | NCMEC | 1-800-843-5678 (1-800-THE-LOST); https://www.missingkids.org/gethelp | https://www.missingkids.org/gethelp |
| 20 | Indiana Clearinghouse (missing children / endangered adults) | 1-800-831-8953; missingchildren@isp.in.gov; https://www.in.gov/silveralert/about-us | https://www.in.gov/silveralert/about-us |
| 21 | NamUs | 1-855-626-7600; https://namus.gov | https://www.in.gov/isp/mcmea/files/QuarterlyDirectory-March2024.pdf (ISP clearinghouse directory) |
| 22 | Find your local department | https://www.usa.gov/report-crime | https://www.usa.gov/report-crime |
| 23 | Nominatim usage policy | Max 1 req/sec; identifying User-Agent/Referer; attribution; user-triggered only; no auto-complete/systematic queries; cache results | https://operations.osmfoundation.org/policies/nominatim/ (fetched directly) |

## 8. Omitted as unverified

These were considered and **left out** of the JSON. Do not add them without verifying against
the official source named.

| Item | Why it was left out |
|---|---|
| Indiana State Police tip line — call 1-800-457-8283 / text 1-888-311-1846 | Both numbers appear on the official District 16 page (in.gov/isp/districts/district-16-peru/), but the section heading/label did not survive extraction, so what the numbers are for could not be confirmed. |
| NCMEC CyberTipline direct URL | Online exploitation reporting is real and linked from missingkids.org, but the direct CyberTipline URL was not confirmed from an official source in this pass (older sources give conflicting domains). The NCMEC help page is linked instead. |
| FBI tip line and other federal tip numbers | Not checked in this pass. Verify against fbi.gov before adding. |
| Kokomo Fire Department non-emergency number | Not checked in this pass. Emergencies go to 911; verify against cityofkokomo.org before adding. |
| National Runaway Safeline text 66008 — flagged, not omitted | The call number is verified on 1800runaway.org. The text short code 66008 comes from a 2019 Indiana State Police pamphlet (in.gov-hosted) and was **not** listed on the current NRS homepage when checked. It is in the JSON with that caveat in its note, so the driver is not misled. If the wiring agent prefers, drop the `sms` field for this entry and keep call + website only. |

## 9. Maintenance

- **Re-verify every number and link by 2027-06-10** (6 months), and immediately if a user
  reports a dead number or link. Local agency numbers are the likeliest to change.
- When a number changes, edit `assets/emergency-resources.json` and the log in §7 — never copy
  numbers into `index.html`.
- If StopSpeak grows past a small user base, move the Overpass/Nominatim lookups behind the
  app's own proxy/cache or a paid provider (see §5) rather than leaning harder on the donated
  public instances.
