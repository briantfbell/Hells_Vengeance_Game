# Desktop parity audit: story, interactions and player systems, v72

Audit date: November 26, 2026. This is a read-only audit of the released Miyoo v72 runtime against the current desktop sources. It excludes previously discussed text-panel styling, portraits, artwork, dice, markers, water, pikes, coffins, menu wording, battery and music changes. No production code, generated campaign, archives, source branch, save files or SD card were changed.

The main recorded story and the optional player-facing systems require separate conclusions. The source modules and the existing completion checks retain the recorded campaign through the banquet. The omissions below concern optional conversations and player control over healing, equipment, viewpoint and recorded history. None is evidence of a missing canonical chapter after the source ending.

## Confirmed functional omissions

### S1. Captive Riley's optional conversation is unavailable (P2)

Desktop [presentation-polish.js:16](art-test/presentation-polish.js:16) provides `captivePoints()`, with `rileyBanter` gated by captured/not escaped/not Chapter Seven. [The following function:21](art-test/presentation-polish.js:21) provides four questions about his music, importance, admirers and future, plus leaving. Desktop [chapter-engine.js:394](art-test/chapter-engine.js:394) appends those points to the ordinary story points; [line 409](art-test/chapter-engine.js:409) dispatches the interaction to `banter()`.

Native [runtime.js:361](native/miyoo/runtime.js:361) returns ordinary module points without the supplementary captive points. [Its dispatch:419](native/miyoo/runtime.js:419) also lacks the banter case. At runtime `typeof PresentationPolish.banter` is `undefined`.

Reproduced by running the actual Chapter Four input driver from the retained Chapter Three checkpoint, without inventing quest flags. After questioning Riley in the cells, visiting the hospice, reaching the church front and reaching Angel Hill, the original desktop hook returns a live `Talk to Riley` point while native `visiblePoints()` omits it. All five desktop choices were executed separately against the same real captured state. This optional dialogue cannot be reached on Miyoo, although the compulsory interrogation and hill-search dialogue remain present.

Recommendation: port the original supplementary interaction hook and original banter function, respecting the exact source gate. Coordinate with the presentation audit's captive actor visibility finding as one Riley feature, rather than counting the dialogue and drawing as unrelated missing chapters.

### S2. Ambient townsfolk cannot be addressed in several early scenes (P2)

Desktop [chapter-engine.js:395](art-test/chapter-engine.js:395) appends townsfolk to the opening/early-story fallback and to `LastStand.points()`. The actual citizen dialogue is defined at [line 922](art-test/chapter-engine.js:922).

Native [runtime.js:361](native/miyoo/runtime.js:361) appends citizens only in its Chapter Three fallback. Earlier returns for Chapter Two and Last Stand, plus the initial scene fallback, omit them. The dialogue dispatcher itself is present at [runtime.js:431](native/miyoo/runtime.js:431); the missing points make it unreachable in these scenes.

Actual-input probes confirmed two Kintargo street citizens after the briefing, three Remesiana citizens after completing the original voyage, three Last Stand patrons before Bolgart's fight, and two jail citizens after escorting the prisoners. Their actors exist in `townsfolk()` but none of their IDs is in native `visiblePoints()`. Chapter Three citizens are a positive contrast: that branch does append them. This is an interaction-availability omission, separate from the previously fixed talking-head identity/style issue.

Recommendation: append optional source citizens after selecting the active source story points, while preserving routes, availability gates and the NPC interaction reach already implemented.

### S3. Potions cannot be used outside combat (P2)

Desktop [handheld-ui.js:30](art-test/handheld-ui.js:30) exposes a companion target for the shared potion inventory item. [Its `usePotion`:31](art-test/handheld-ui.js:31) rolls `2D4+2`, caps HP, consumes one shared potion and saves. It rejects full-health/absent companions and locks this inventory operation during combat.

Native [render.js:520](native/miyoo/render.js:520) flattens inventory into reading pages. Native [runtime.js:1099](native/miyoo/runtime.js:1099) handles inventory A only as the Freya katana/scimitar toggle. There is no consumable target/action path.

Actual Chapter Four combat left Jason at 31/37 HP with two potions still available. Opening X and using A/directions left HP and stock unchanged. The source inventory description still advertises healing, so the item appears usable while offering no way to use it there. Healing remains available as a combat command, but entering another fight and spending a turn changes the practical option compared with desktop preparation between encounters.

Recommendation: reuse the original inventory item type, current party roster and shared damage/stock implementation for an out-of-combat target picker, including the original full-health and busy guards.

### S4. Most equipment choices are absent (P2)

The same desktop item interface at [handheld-ui.js:30](art-test/handheld-ui.js:30) supports inspecting weapon attack/damage values, comparing the currently equipped weapon and equipping an owned weapon for its present owner. The shared [inventory.js](art-test/inventory.js:1) model supports these alternatives.

Native renders their descriptions but only exposes the scimitar switch at [runtime.js:1099](native/miyoo/runtime.js:1099), with the explicit sole action hint at [render.js:566](native/miyoo/render.js:566). Once the scimitar is disposed of, even that action disappears.

The real completed Church checkpoint lists eleven owned weapons, including the starting weapons, naginata, lucerne hammer, kukri, gifted blades and masterwork daggers. Its equipped loadout is correctly carried through automatically. The source model accepts changing Freya from naginata to her katana; native inventory A does nothing. The story awards and default equipment are intact, but player-directed changes are lost.

Recommendation: make inventory entries selectable and delegate equip validity/stats to the existing `Inventory.equip()`/`applyProgression()` functions. Preserve forced-party and combat locks. This also supplies the missing attack/damage comparison and gear inspection without rewriting the underlying equipment rules.

### S5. In-play lead changes, including selecting joined Reese, are unavailable (P2)

Desktop [chapter-engine.js:896](art-test/chapter-engine.js:896) changes the lead through the character selector, swaps the current leader into the party formation, clears movement and saves. [next-chapter.js:95](art-test/next-chapter.js:95) disables unavailable members and locks forced source rosters/scenes. Desktop [save-files.js:7](art-test/save-files.js:7) accepts the core roster, including Reese after he joins.

Native [runtime.js:1134](native/miyoo/runtime.js:1134) limits selection to the five opening choices, while the [party overlay:503](native/miyoo/render.js:503) only pages status text. Native [save validation:498](native/miyoo/runtime.js:498) explicitly rejects any lead outside `OPENING_ROSTER`.

Using the actual Chapter Three checkpoint, Reese is present and joined. Y/A/directions do not change the lead. The same checkpoint with only `lead:'reese'` is accepted by the original desktop `SaveFiles.validate()` and rejected by native `validateSave()`. That controlled mutation demonstrates a source-supported viewpoint the native model cannot represent; the native UI cannot create it, so this is not a claim that a normal native checkpoint becomes corrupt. Scripted roster/viewpoint changes still work; this finding is specifically the player's free-roam lead selection and Reese as an available viewpoint.

Recommendation: provide a present-member lead action in the party view, preserving all source forced-roster/solo locks. Use quest-aware available membership in native save validation rather than permanently restricting the player to the opening roster.

## Source features retained as data but not exposed

### S6. Campaign progression history has no native view (P3)

Desktop [handheld-ui.js:50](art-test/handheld-ui.js:50) exposes `Progression.history(quest,progression)` with pages. The original [progression.js:9](art-test/progression.js:9) is retained verbatim by native generation. At the actual final v72 checkpoint it produces 140 entries, but [native pause rows:999](native/miyoo/runtime.js:999) and the party/objective overlays contain no history route.

Expose this existing journal as a low-risk handheld improvement. It would help returning players recall plot, rewards and changes across the long campaign. This does not imply a missing scripted event or missing numerical level-up: the progression model and milestone continue to function.

### S7. Desktop save management and section replay have no handheld equivalents (P3; documented adaptation/opportunity)

Desktop has four manually selected slots at [handheld-ui.js:57](art-test/handheld-ui.js:57), export/import and restore controls in [save-files.js:514](art-test/save-files.js:514), and searchable section replay with return-to-prior-progress at [chapter-engine.js:1352](art-test/chapter-engine.js:1352). The replay controls are in the ordinary visible page toolbar at [index.html:139](index.html:139), rather than an inaccessible debug function.

Native [runtime.js:832](native/miyoo/runtime.js:832) reads one current checkpoint and its recovery backup; [pause rows:999](native/miyoo/runtime.js:999) provide one save/load action. This offers corruption recovery, not four separately selectable campaigns. The native [README:43](native/miyoo/README.md:43) explicitly documents that browser save import is unsupported, so cross-format import is a known adaptation rather than a newly discovered broken claim.

Useful follow-up order: selectable native save slots and a clearly protected current campaign; optional source section replay with a return checkpoint; explicit desktop/native transfer only after a proper compatibility layer. Do not treat desktop `.json` files as native saves by renaming them.

## Checks that did not produce omissions

- All 563 statically named `quest` writes across the current desktop JavaScript files refer to 549 distinct fields, all recognized by the current native boolean/typed save metadata. This checks whitelist completeness; it does not prove every combination of flags satisfies both validators.
- `PresentationPolish.decree()` and `hospiceLetter()` are deliberately extracted into the generated campaign with all three decree pages and the letter text. Their original NextArc/DebtsRumors calls remain functional through native `parchment()`. They should not be reported as omitted because the full PresentationPolish object is not installed.
- Existing shared `Inventory`, `Progression`, normal combat mechanics and source quest modules remain present. The inventory omissions are UI/action reachability, not absent item definitions or missing automatic story rewards.
- The main Chapter Two and Four input drivers completed in this audit. Parent audit evidence separately covers the complete continuous new-game run through all 66 sections. No additional recorded post-banquet chapter was identified.

## Reproducible evidence and limits

Run `node build/desktop-parity-audit-v72/story/probe.cjs` from `native/miyoo`. It writes only its own results JSON in the audit evidence directory and uses the existing Node Native mock, so its checkpoint writes remain in memory. The final run passed 19 named probes/check groups, including actual source input progression, paired original desktop helper/validator calls and the static quest-write sweep. Evidence: [probe.cjs](native/miyoo/build/desktop-parity-audit-v72/story/probe.cjs), [results.json](native/miyoo/build/desktop-parity-audit-v72/story/results.json).

These are functional source/Node confirmations. This sub-audit did not claim a full live-browser run, an exhaustive enumeration of every optional choice permutation, or physical Miyoo measurements. Existing story/module equality and main-path tests support fidelity but do not detect the missing optional hook/overlay actions documented above. Separate presentation, combat/audio and parent reliability reports complete the broader audit.
