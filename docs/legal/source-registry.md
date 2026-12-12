# Legal source foundation — milestone 1

The Indiana pack now has an editable build-time JSON source, a provisional authority registry, a generated trigger/manual-reply inventory, and a standalone read-only dashboard at `/legal-sources.html`. About links to the dashboard. It does not require an account or access encounter data.

## Commands

Run from the repository root with Node.js:

```
node scripts/build-legal.cjs
node scripts/build-legal.cjs --check
node --test scripts/legal.test.cjs
node scripts/demo-legal-impact.cjs
node scripts/build-legal.cjs --impact before-registry.json candidate-registry.json
```

The builder validates the schema version, IDs, safe source URLs, source provenance fields, trigger dependencies and pack statute mappings. It generates `legal/manifest.json`, `legal/response-inventory.json`, `legal-sources.html`, and the marked inline `STATE_PACKS` block in `index.html`. Generated output must be committed; Netlify's build runs the read-only freshness check before publishing. No packages, vendor credentials or network requests are required for the build. Do not hand-edit the marked pack block.

`legal/packs/IN.json` is the source of the existing shipped pack. `legal/baseline-IN.json` captures the pack at extraction from commit 207db922085895db1d823ad4a40bb431f6a8ad49. Tests prove it remains identical in this milestone. Future reviewed legal changes should deliberately update the baseline policy and pack version rather than accidentally bypassing this test. Existing `lineFor`, `doesFor`, Spanish and decision-gate logic remains in the app; extracting it is a separate migration.

## What each status means

- `needs-source-verification`: imported statute citation/paraphrase; no complete current official text or snapshot imported. A general legislative portal link is explicitly labeled `portal-only`.
- `prior-source-review`: a case/order referred to in the preceding December 12 comparison, not newly retrieved or certified in this build.
- `not-approved`: no attorney approval record. This first schema deliberately rejects approval labels; a later workflow must add reviewer evidence and transitions.
- `null` currency/effective/fetched/hash fields: unknown, not current. Inventory date is the catalog authoring date, not law currency.
- `provisional-dependency`: a source has been connected to the trigger, not proof the entire response is legally supported.
- `unmapped-needs-triage`: no authority relationship yet; some rows may be factual or purely communicative. They must be classified before claiming comprehensive legal coverage.
- All custom/manual replies remain `individual-review-pending`; case discussions may concern them but individualized rule dependencies are not yet modeled.

Registry IDs are app-owned stable IDs. Citations are preserved exactly from the prior pack; range citations and portal links still need resolution to distinct complete provisions and dated snapshots. `official` describes the URL host, not whether a reproduced opinion is authentic or a proposition is controlling. Rights metadata remains a review task; no commercial corpus was imported.

## Change impact

The impact tool compares complete source records and returns added/changed/removed authority IDs and the union of old/new affected trigger IDs. Every proposed item is `review-required` and `autoPublish:false`. A metadata-only change can intentionally overflag review. The demo changes a case note in memory and identifies D5; it does not fetch legal updates, write a registry, alter a response, or publish a pack. The dashboard is not an ingestion/job monitor.

## Offline and integrity limits

The app still embeds its pack, without a new runtime fetch. The generated dashboard contains all of its own styles, data and filtering behavior; a saved copy works offline. A never-visited web page cannot be fetched without a network; this milestone does not add a service worker or guarantee a full offline installation. External source links require internet access.

SHA-256 hashes make builds reproducible and detect changed content; they are not signatures, trust attestations, attorney approval or a signed-update distribution system. Active-stop version pinning, expiry/revocation handling and remote pack updates remain later phases.

## Provider evaluation scorecard

No subscription, API trial, recurring job or purchase was created.

| Candidate | Proposed role | Documentation review | Authenticated sample results | Distribution/contract review | Decision |
|---|---|---|---|---|---|
| Official OLRC/GovInfo/state sources | Primary source/snapshot input | Initial source strategy in saved integration plan | Not run in this milestone | Collection-specific terms pending | First adapter target |
| CourtListener | Case discovery | Initial strategy documented | Not run | Terms/quotas pending | Evaluate after source schema |
| OpenLaws | Managed normalized statutes | Public documentation consulted in plan | Not run | Cache/offline/attribution rights pending | No selection |
| Vaquill | Alternate normalized statutes | Public documentation consulted in plan | Not run | Dataset/API license review pending | No selection |
| LawDiver | Combined research/treatment | Public documentation consulted in plan | Not run | Redistribution/database restrictions pending | No selection |
| LexisNexis | Enterprise research/treatment | Public product page consulted in plan | Not run | Quote/contract pending | No selection |

## Next concrete milestone

Implement a read-only official-source adapter and immutable snapshots for a small set of Indiana/federal authorities. Resolve source locators, record actual retrieval/currency/effective dates separately, compute raw snapshot hashes, and demonstrate a real candidate diff. Only then add editorial review records and approval transitions. Do not auto-update spoken legal content. Previously documented classifier negation, legal review, real contact-provider and acoustic-accuracy limitations remain open.
