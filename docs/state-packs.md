# StopSpeak — State packs (multi-state, Phase 0)

**Status: Phase 0 LIVE Dec 10, 2026 (v12w); E3 crash check LIVE in v12aa, Dec 10, 2026. Only Indiana has a pack. Every other state is Core-Only.**
**Nothing in this document is legal advice. Attorney review is owed for the Indiana pack and for every future pack, before public release.**

## Why packs exist

StopSpeak started Indiana-first: the trigger matrix (`docs/legal/indiana-trigger-response-matrix.pdf`, Dec 8, 2026) is an Indiana document, and some of its spoken lines state Indiana law — most sharply E4, the certified chemical test, whose advisory quotes Indiana refusal suspensions (one year, two with a prior OWI conviction, IC 9-30-6). Playing those numbers to a driver in Ohio would be wrong. Phase 0 makes that impossible by construction: state-specific lines live in a pack, and a state with no pack gets Core-Only mode, never a guessed pack.

## The pack format

A pack is one entry of the `STATE_PACKS` object in `index.html` (bundled in the page so it works offline in a car — no fetch, no network at stop time). Field by field:

```js
STATE_PACKS = {
  IN: {
    code: "IN",                    // USPS code, matched case-insensitively
    name: "Indiana",               // matched case-insensitively against the Setup "Which state?" field
    version: 1,                    // bump on any content change
    source: "…",                   // the document the pack was converted from (file + date)
    status: "pack",                // "pack" — a complete pack. Nothing else is a valid value.
    attorneyReview: "…",           // review state, e.g. "owed — draft for attorney review at public release"
    stateSpecificTriggers: ["E4"], // triggers whose SPOKEN line states this state's law.
                                   // These MUST NOT play outside this pack.
    statutes: [                    // every statute the pack relies on. Cite + paraphrase
      { cite: "IC 9-30-6-1, -2, -7, -9",
        provides: "…",             // paraphrase, copied from the source matrix appendix.
                                   // Paraphrase is NOT the statute.
        rows: ["E4"],              // trigger ids that rely on it
        note: "…" },               // optional: open questions / queued gaps
    ],
    lines: {                       // the state-specific SPOKEN content, by trigger id
      E4: { en: "…", es: "…" }     // English + bundled draft Spanish (same attorney-review flag)
    },
    caveats: {                     // warnings about where THIS state differs, on
      C4: "…",                     // otherwise-generic lines. A caveat is never a
      E3: "…"                      // claim about another state's law.
    }
  }
}
```

Rules for adding a pack (a later phase — NOT done here):

1. **Start from that state's own code and its own matrix.** Convert a real document the way Indiana's was converted from the Dec 8 matrix. Never copy Indiana's numbers into another state.
2. **Every statute gets cite + paraphrase + rows.** If a paraphrase cannot be verified against the state's published code, the trigger it supports stays out of the pack (Core-Only covers it).
3. **Every state-specific spoken line gets `en` + `es`.** Spanish is draft, same attorney-review flag as `ES_LINES`.
4. **Attorney review is owed for the pack** before it ships to strangers (same standing rule as the Indiana matrix).
5. **Bump `version`** on any content change, and record the change in the About entry + this doc.

## Core-Only mode (the fallback)

When Setup says "Another state" and the typed state matches no pack (by exact name or code — a near miss is Core-Only, never a guessed pack), the app runs Core-Only:

| What | Core-Only behaviour |
|---|---|
| Generic lines (silence, consent, compliance, de-escalation — the bulk of A–G) | Play unchanged. They make no state-specific legal claim. |
| State-specific lines (`stateSpecificTriggers`, today only E4) | Replaced by a clearly-labelled notice. E4 says: "No {State} pack — Core-Only mode. This is the certified test. StopSpeak does not know {State}'s refusal consequences, and the Indiana numbers do not apply here. Ask the officer to state the consequences, then decide yourself. The app never answers this one." (Spanish equivalent when language is Spanish.) No Indiana numbers, no claim about the other state's law. |
| Ready screen + Live screen | Loud amber `CORE-ONLY MODE — no {State} pack. Indiana-specific lines are OFF (including the certified-test consequences). This is not legal advice.` banner. |
| Setup step 1 | Explains packs + Core-Only before the driver picks. |
| About | "State packs & Core-Only mode" entry (v12w). |

Core-Only is a limitation, stated loudly — not a degraded guess. A driver in Core-Only mode is never told anything false about their state.

## The Indiana pack (v1, Dec 10, 2026)

Converted from `docs/legal/indiana-trigger-response-matrix.pdf` (Dec 8, 2026). Statutes, paraphrases, and row mappings are copied from the matrix appendix ("Each statute as it currently stands", checked Dec 8, 2026 against the Indiana Code text then published; counsel verifies against the official code at iga.in.gov before any build).

| Trigger | Indiana content in the pack |
|---|---|
| E4 (certified chemical test) | Spoken advisory (EN + ES): refusal suspends one year, two with a prior OWI conviction; anything short of a clear yes may count as refusal; driver answers personally. Statutes: IC 9-30-6-1, -2, -7, -9. Decision gate unchanged: the app never answers the test. |
| E3 (roadside breath test) | Caveat only: Indiana PBT decline has a crash exception (IC 9-30-7-2, -3, -5). **LIVE in v12aa (Dec 10, 2026):** the app asks about a crash before playing E3 — tap or voice ("StopSpeak, crash" / "StopSpeak, no crash"); a crash means the decline is NOT played and the crash-exception line plays instead, and the answer + the line actually played are logged. Outside Indiana, Core-Only: the generic decline plays as before, with no Indiana crash question. New wording — attorney review owed. Code: `fireTrigger` / `answerE3Crash` / `e3GateHtml` in `index.html` (+ `local-prototype/index.html`), `STATE_PACKS.IN.lines.E3crash`. |
| C4 (firearm disclosure) | Caveat only: Indiana has permitless carry (IC 35-47-2-3(a); IC 35-47-2-1.5(b)) and no general proactive-disclosure duty; disclosure stays the driver's onboarding choice. |
| A2 / A8 / D3 | Statutes recorded: IC 9-24-13-3 (license display; mobile-credential limits), IC 9-18.1-4-2 (registration), IC 9-25-4-1 / IC 9-25-8-2 (financial responsibility — neither section itself states a roadside display duty; attorney question stands). Spoken lines are generic. |
| A4 / A5 / D3 / G4 | Statutes recorded: IC 34-28-5-3 (detention scope; no phone-data extraction without consent absent probable cause / warrant / other authority), IC 34-28-5-3.5 (refusing ID is a Class C misdemeanor). |
| D6 (recording) | Statutes recorded: IC 35-31.5-2-176 / IC 35-33.5-5-5 (interception is electronic-communication based; counsel to confirm basis), IC 35-44.1-2-14 / -15 (25-foot encroachment). |

## Queue (not done — needs real research + attorney review)

- **A second state pack.** No state is next until Kyle picks one. Each pack needs that state's code + a matrix-style source + attorney review. Do not start one from memory or from a web summary.
- **E3 crash check.** ~~The matrix requires asking about a crash before playing the PBT decline (IC 9-30-7). Not built.~~ **LIVE in v12aa (Dec 10, 2026)** — Kyle approved it Dec 10, 2026. Built as above; the prompt is the app's own question ("Before answering about the breath test: was there a crash in this stop?"), attorney review owed.
- **Pack versioning / update channel.** Packs are bundled in `index.html` today; a future phase may load them as versioned JSON. Not needed while there is one pack.
- **AMB6 probation/parole disclosure.** The matrix flags Indiana law on probation/parole disclosure as attorney-review-owed; all three AMB6 options decline, none answers with history. If a future pack changes that, it changes here, not in the option text.

## Indiana pack v2 — December 12, 2026

Passenger identification wording, Pirtle/K-9/testing/recording qualifications and manual checkpoint/personal-bag replies were updated after review of supplied notes. Source comparisons, exceptions and remaining encounter modes are in [the review supplement](legal/indiana-notes-review-2026-12-12.md). This is not attorney approval.
