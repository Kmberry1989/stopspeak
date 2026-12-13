# State selection and traffic-law priorities

December 13, 2026

The dashboard, guided interview and Settings & interview offer all 50 states in alphabetical order. The local prototype has the same selector on its dashboard and interview. The current driving state, rather than the state that issued the driver's license, controls the existing legal pack lookup. Selection saves through the existing local and signed-in cloud profile flow. It is disabled during an active encounter so its legal context cannot change mid-stop.

Profiles retain the existing fields: Indiana is `jurisdiction: "Indiana"` with an empty `jurisdictionOther`; another state uses `jurisdiction: "Another state"` with its full name in `jurisdictionOther`. Old exact state names and postal codes remain readable. Unknown jurisdictions remain Core-Only and retain a manual name field. Existing Indiana profiles ignore stale other-state text. Selection uses exact names/codes, never approximate matching or automatic location detection.

Only the existing Indiana pack is enabled. Every other state explicitly shows Core-Only traffic-stop guidance. Picking a state does not import or certify the separate 50-state statutory research archive, and does not generate new legal or spoken advice. The statutory archive's source/currency gaps still apply. The legal review status of the Indiana pack remains unchanged.

Traffic laws are the priority for future state packs. Review each state's own sources for these topics before adding state-specific lines:

1. Driver license, registration and insurance presentation; electronic credentials.
2. Traffic-stop identification duties for drivers and passengers, and scope/duration of detention.
3. Recording, hands-free/device rules, and officer safety orders.
4. Vehicle, personal-container and consent searches; dog-sniff extensions.
5. Roadside screening versus certified chemical tests, implied-consent warnings and refusal consequences.
6. Collision duties, weapons disclosure during stops, citations/signatures, and release versus arrest.

Review effective dates, exceptions, controlling decisions and source provenance alongside statutory text. A state's general code inventory alone does not establish a reviewed traffic-stop pack. Existing pack authoring requirements are in state-packs.md.

Validation: `node --test scripts/state-selection.test.cjs scripts/legal.test.cjs scripts/sound-metrics.test.cjs`; rendered selection, persistence, editing, responsive layout and Core-Only behavior are exercised separately.
