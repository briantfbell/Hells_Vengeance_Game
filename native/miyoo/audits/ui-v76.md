# Passed Miyoo v76 enemy-label build audit

Date: 2026-11-29. Completed build checks and final read-only package verification passed; published as a separate Miyoo prerelease.

Enemy names, health/status and HP bars move beside the artwork in encounters with up to three total enemies. Four-plus formations retain the original top row, including dead actors still in their source roster. Source-authored removal of a combatant may change the formation size. Gold names, cyan values and target highlighting remain. Hidden-health scripts continue to show their original numeric-free conditions.

The native host reads actual opaque pixel-row extents from prepared BMP atlases. A battle-local cache retains source idle/attack/prone bounds and placement decisions; current health values remain fresh. The bounded three-actor solver finds compatible candidates using pairwise bitsets. Full short names are tried first; wide unicorns retain unique numbered abbreviations with full source names still in details. Source support drawing is measured with painting suppressed, so allied artwork and its fixed labels are also reserved. Native bindings are restored and the original support drawing is emitted only once. Source actors, combat outcomes, resources and saves remain unchanged.

Validation:
- 372/372 native regressions across 95 files; 196/196 desktop regressions. Ten new regressions cover Oppian/Archon, resolve/health, target backing, one/three/four-enemy layouts, solo giant, scripted conditions, wide unicorns, initiative and exact bounds/rejected inputs, strict enemy association and source-support clearance/pure measurement.
- Entire recorded controller route: 213 visits, 175 scenes, 74 battle starts/71 kinds, 647 render samples and 3,787 source assertions, with the original ending and no runtime errors.
- All 73 historical/current checkpoint fixtures load/render, with 97 unchanged source hashes and the 101-script contract preserved.
- Independently checked 2,904 layouts including 2,716 animation-phase samples: 59 initially sparse encounters/57 kinds, 7,197 readouts plus independent enemy, allied-support and fixed support-label comparisons. All 7,197 readout centers are strictly closest to their own enemy; no artwork collisions, inter-label overlap, missing encounter or gameplay mutation. One source convoy encounter removes an actor from 4 to 3, explaining 60 serials with sparse samples.
- Actual ARM 21-frame presentation audit covers Oppian/Archon, selected/low/dead targets, dense four-enemy control, solo guardian, wide unicorn/hog/GrayMen trios, attack samples and scripted Daggers statuses. Original fixture setup/explicit animation samples are presentation coverage, not a claim of a new uninterrupted hardware playthrough.
- Actual C bounds are checked against independently decoded BMP rows, including malformed arguments. Independent final proof compares rendered gold/cyan glyphs, bars, selection backings and source actor pixels. All 14 final core runtime hashes bind the test.
- Actual ARM 66/final cards/planning, fresh primary/padded/backup restore, corrupt-save rejection, native font/audio/battery/rotation foundations and unchanged 3-second/16MiB caps pass. There are 26 fresh final-section captures plus 21 fresh enemy-layout captures. The prior 509 v75 visual captures remain historical evidence; they were not all rerun for this scoped UI change.
- The first target ARM attempt caught an overly expensive placement tree. It is retained under build/enemy-labels-v76/attempts and excluded from final completed evidence. The optimized bitset solver passes the original deadline without raising limits. Final pixel checks also caught and repaired a target-corner stroke drawing over name ink; small-group readouts now draw above those annotations.

Evidence: build/package-v76.log, build/ui-v76-verification.log, build/enemy-label-ui-checks-v76/run.log, build/enemy-labels-v76/verify-layout.cjs, build/enemy-labels-v76/geometry/census.json and census-findings.md, plus build/release-v76/root/continuous.json and inventory.json.

UI archive: Hells-Vengeance-Miyoo-UI-v76.zip, 152358485 bytes; SHA-256 1143aadf063782fd3d2a4971120377ec3587cfb5f3d70b90b94045e578418a55.
Optional startup archive: Hells-Vengeance-Miyoo-Boot-v76.zip, 153151639 bytes; SHA-256 f74deed0abf5326580fb2c9e9c9d148a1e90db32fa91be88cd03f8e219f1b704.

Merge App/HellsVengeance, replace supplied files and retain the entire saves folder. Existing checkpoints and Onion startup/theme remain valid. Physical Miyoo frame timing, audible output and power-cycle behavior remain device playtest checks.

Final verification: PASS COMPLETE RECORDED NATIVE CAMPAIGN; both ZIP CRC/hash/runtime/doc checks passed. GitHub release: https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v76

Direct download: https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v76/Hells-Vengeance-Miyoo-UI-v76.zip

GitHub server size/SHA-256 match the tested ZIP; public HTTP200 download and ZIP signature verified. Main branch, Pages source and Latest designation are unchanged. Evidence: build/github-upload-v76.log and build/github-release-v76.json.
