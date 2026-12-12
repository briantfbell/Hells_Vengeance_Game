# Presentation and experience re-audit - released Miyoo v73

Audit date: November 26, 2026. This is a new audit of the current v73 runtime against the existing desktop source and actual native captures. No production source, desktop source, asset, test suite, archive, real save, SD card or GitHub release was changed. Audit helpers, evidence and this report are the only writes.

The audit found one additional readability defect in initiative and a small overlay occlusion defect. It also identifies a specific hierarchy improvement in the new combat details screen. No additional missing sprite bank, silent NPC, offscreen player-menu text or source story-image omission was found within the inspected states. These findings do not reopen the fourteen v72 issues already addressed by v73.

## V01 - P2: long initiative names overwrite their dice totals

Reproduce from `checkpoint-chapter46-v48.json`: Continue, then follow `paleLeaveSalon`, `paleMeetGuests`, `paleMysterio`, `paleMeetQueen`, `paleChallenge`, `paleSummonArmor`, and `paleDuel` with normal source interactions. Wait for the initiative animation to settle. The enemy row prints **Hellknight Vokadus Fex** at x104 while its D20 breakdown starts at x333 on the same row.

[render.js:342](native/miyoo/render.js:342) prints the complete `entry.name` with no column-width limit; the following draw uses a fixed x333. The source [initiative.js:6](art-test/initiative.js:6) correctly retains the full enemy name. Vokadus's 22-character label has a 242-pixel advance, reaching x346. His source battle already supplies `shortName:'Vokadus'`; that is not carried into the initiative display.

This is visible after settling, not just while the row slides into place. The fresh isolated ARM screenshot [reaudit-initiative-long-name.bmp](native/miyoo/build/reaudit-v73/root/arm/visual/reaudit-initiative-long-name.bmp) shows the name's ending mixed into the cyan dice text. Exact packaged bitmap-font analysis finds **12 shared ink pixels**, all overwritten by the cyan D20 draw in that actual ARM image. Evidence: [initiative.json](native/miyoo/build/reaudit-v73/visual/initiative.json), [arm-proof.json](native/miyoo/build/reaudit-v73/visual/arm-proof.json), and the root's isolated native `visual.log`.

Recommended repair: give the name and dice result explicit nonoverlapping columns. Use the source short name or a bounded label in that column, retaining the full name in details. Include the `(DOWN)` suffix and reveal-slide positions in the width budget. The source name, initiative value, ordering and dice rules should stay unchanged.

## V02 - P3: underlying HUD fragments remain around modal edges

Open X inventory during ordinary free-roam. The world draws its control footer at y460 in [render.js:309](native/miyoo/render.js:309). The new menu frame ends its outside border at y469: [player-interface.js:50](native/miyoo/player-interface.js:50). The last four rows of the old footer remain visible below it. Storage uses the same panel bottom in [storage-interface.js:128](native/miyoo/storage-interface.js:128).

The fresh isolated ARM [reaudit-menu-footer.bmp](native/miyoo/build/reaudit-v73/root/arm/visual/reaudit-menu-footer.bmp) contains **378 exact old-footer glyph pixels** in `#a79eac` at y470-473, matching the shipped font mask. This is a decorative fragment strip, not missing text or a blocked menu. The initiative screenshot also leaves the top of the underlying enemy HP tag peeking above the initiative panel. These share an underlay-occlusion problem and are one polish finding, not multiple gameplay defects.

Recommended repair: suppress the underlying gameplay control footer while an overlay is open, or mask the full footer strip. During initiative, mask the old enemy-label band while retaining the intended battle heading. Keep the approved map/header positions and reading-panel sizes.

## V03 - P3 improvement: distinguish the new combat-details section labels

On an actual Church-entry party turn, press SELECT. The top **DETAILS** title uses gold `#f2dba9`, but **SELECTED COMMAND** and **RECENT COMBAT** use prose ivory `#f1ede7`, the same as their descriptions. Fresh controller/draw evidence is in [help-style.json](native/miyoo/build/reaudit-v73/visual/help-style.json). The source of the distinction is clear: [combat-interface.js:69](native/miyoo/combat-interface.js:69) and [combat-interface.js:83](native/miyoo/combat-interface.js:83) return plain strings, then [render.js:572](native/miyoo/render.js:572) paints every body row in the default prose color.

This is a follow-up to the new details component, not another claim that v73 lacks command help or that all UI colors are incorrect. Preserve semantic row types for section labels and changing values so the new component follows the existing gold-label/ivory-prose/cyan-value convention. The combat audit separately owns the more consequential ordering of current tactics versus recent history.

## Measured access improvements, not defects

- **Make manual saves easier to identify.** Four different valid saves from source sections 18-21 all display `Thorntown - Falco Residence` and `Saved lead: Freya`; only the slot number distinguishes them. The actual controller path is Start, Y, Save slots. Evidence in [detail-results.json](native/miyoo/build/reaudit-v73/visual/detail-results.json) uses four distinct original checkpoint payloads. Show a source chapter/objective summary alongside location, and a timestamp if one is added safely. Current slot integrity and backups are not defective. Relevant labels: [storage-interface.js:158](native/miyoo/storage-interface.js:158).
- **Provide a quick way through the history.** The final save's actual Y then X history has **140 entries / 312 wrapped rows / 24 pages**, always opening page 1. All content is present. Remembering the last page or adding chapter/end jumps would improve use on a D-pad without enlarging the panels. Evidence is the same `detail-results.json`; entry/page behavior is in [player-interface.js:117](native/miyoo/player-interface.js:117) and [player-interface.js:234](native/miyoo/player-interface.js:234).

## Positive coverage and boundaries

| Fresh check | Result and limit |
| --- | --- |
| Source presentation census | **70 complete embedded modules**, **34 read-only getters**, **153 public presentation-hook exports**. `module-hook-census.json` confirms verbatim inclusion after only getter removal. Source inclusion is not a claim of every rendered pose. |
| Dispatch and adapters | Reviewed generic map-image/effects/water/action/actor dispatch, source-backed combat/NPC banks, early manual props/poses, current art-parity selection, new overlays and illustration effects. Generic hooks are reached through `nativeStoryValue`, `nativeStoryEffects`, `nativeStoryCombatEffect` and `nativeStoryDrawActor`; other draw hooks intentionally use baked metadata or bespoke early adapters. No hook is marked omitted just because its original browser function is not invoked literally. |
| Historical-state menu geometry | **70 valid profiles**, every owned item inspection, all available party-member pages, history, inventory, details, pause, settings and slot component states: **zero runtime errors, zero offscreen visible glyph bounds, zero visible text collisions after opaque-occlusion accounting**. This is a component layout census, not a claim that every optional controller route was traversed. `layout.json` and `probe.log`. |
| Historical-state NPC draw presence | **182 source NPC/citizen instances** from those profiles each produce a nonempty component draw. No silent missing body was found in those saved states. This does not establish every transient animation or exact foreground occlusion. `npc-presence.json`. |
| Crowded battle HUD | The root's fresh continuous battle metadata covers 74 battle starts, with **one to five enemies**. The three five-enemy starting encounters have fitting shortened name/HP tags. A proposed six-enemy overlap was not reproduced and is deliberately excluded. |
| Fresh targeted controller route | Actual section-46 checkpoint to the original Vokadus initiative, plus actual free-roam X inventory; no runtime errors. Node and isolated actual ARM agree. The ARM route takes the existing released binary/current matching runtime through source interactions and saves only in temporary audit storage. |
| Retained images | Existing `build/*v73` images were inspected as historical comparison only. Old player captures containing the subsequently fixed stale refusal were not treated as a new regression. New conclusions above use new model evidence and the root's fresh isolated images. |

The root audit owns the fresh full regression suites, uninterrupted full-campaign observer, source/release/package checks and the broader isolated ARM rerun. That evidence should be joined to this report without implying every optional choice, every animation frame or physical Miyoo behavior was exhaustively tested. Screen readability in hand, real-device frame times/input latency and audibility still require device playtesting. No paid generation, service, purchase or reset credit was used for this audit.

## Reproduction helpers

From the repository root, run the audit-only files under `native/miyoo/build/reaudit-v73/visual/`: `census.cjs`, `probe.cjs`, `initiative-probe.cjs`, `detail-probes.cjs`, `help-style.cjs`, `npc-presence.cjs`, then `arm-proof.cjs`. The last file reads the root's newly produced ARM screenshots. `initiative-native.js` is the isolated native helper, installed as `parity-ui-checks.js` with `HV_PARITY_UI_AUDIT=1` and `checkpoint-chapter46-v48.json` in temporary save storage. Completion must include `PASS VISUAL REAUDIT INITIATIVE AND MENU CAPTURES`.
