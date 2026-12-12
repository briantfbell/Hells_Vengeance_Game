# Fresh full audit and experience review - Miyoo v73

Audit completed November 26, 2026. The full recorded campaign remains playable from Corrine's briefing through El Guapo's Barleybridge banquet. Fresh regressions, continuous playthrough, all historical saves and every standard native ARM audit passed. Deeper optional-route, failure-path, accessibility and layout probes found **eight findings: four P2 defects/safeguard gaps, three P3 feedback/occlusion issues, and one P3 visual-hierarchy improvement**. No new campaign blocker or combat resource bypass was reproduced within the audited cases.

This is an audit result. v73 remains the current game. Production runtime, desktop source, generated assets, test suites, real saves, SD card, archives and GitHub releases were preserved. Only dedicated audit helpers, private temporary profiles, evidence and reports were written. A passing normal-path suite does not clear the specifically reproduced findings below.

## Prioritized findings

P2 denotes a reproducible functional, recovery, accessibility or readability issue without a demonstrated normal-route progression block. P3 denotes lower-impact feedback/polish. Each detailed report includes source/native lines, controller steps, observations, evidence and a proposed repair.

| ID | Priority | Finding and player impact | Evidence |
| --- | --- | --- | --- |
| A01 | P2 | **A failed-save warning disappears on entering Inventory/Party.** A real permission-denied native checkpoint write sets a permanent warning; opening X clears it even though saving has not succeeded. The prior checkpoint stays intact, but the player loses the warning about unsaved progress. Preserve persistent errors separately from ordinary menu messages until a successful save or explicit acknowledgement. | [Story S02](native/miyoo/audits/reaudit-story-v73.md) and [actual ARM log](native/miyoo/build/reaudit-v73/root/arm/write-failure/warning.log) |
| A02 | P2 safeguard | **New Game has no replacement confirmation or independent old-campaign recovery.** Starting a character overwrites the active checkpoint, and the next opening autosave replaces its only backup too. Manual slots remain safe if the player already made one. Desktop has a separate prior-campaign restore. Add Cancel-default confirmation and an independent recovery generation. This is deliberate New Game replacement behavior, not corruption. | [Story S01](native/miyoo/audits/reaudit-story-v73.md) and [desktop recovery comparison](native/miyoo/build/reaudit-v73/story/desktop-recovery.json) |
| A03 | P2 | **Reduced Motion is incomplete.** Saved On still allows dice faces/bounce, initiative movement and some healing/armored attack frames to animate. Actual released ARM captures confirm the first two; actual controller/Node probes confirm the other branches. Apply one consistent presentation policy while preserving authoritative dice, costs, impact timing and normal-motion behavior. | [Combat RC1](native/miyoo/audits/reaudit-combat-v73.md) and [actual ARM reduced-motion log](native/miyoo/build/reaudit-v73/root/arm/reduced/reduced.log) |
| A04 | P2 | **Long initiative names overlap dice totals.** In the actual Vokadus duel, Hellknight Vokadus Fex reaches x346 while its D20 breakdown starts at x333. Fresh ARM font analysis confirms twelve overwritten name pixels after settling. Give name/result separate width budgets; use the source short name or a bounded display label while retaining full details. | [Visual V01](native/miyoo/audits/reaudit-visual-v73.md) and [fresh screenshot](native/miyoo/build/reaudit-v73/root/arm/visual/reaudit-initiative-long-name.bmp) |
| A05 | P3 | **Spent combat commands still look available.** Smoke correctly consumes its charge and becomes unselectable, but its label stays the same gold text with no zero/Spent indication. Show unavailable styling and source-accurate counts while retaining the correct D-pad skip behavior. | [Combat RC2](native/miyoo/audits/reaudit-combat-v73.md) |
| A06 | P3 | **Current enemy intentions are behind old combat messages.** The new selected-command/history pages can put current plans on page two and initiative on page three. Keep command rules and current plans/order first, followed by history or a separate history page. | [Combat RC3](native/miyoo/audits/reaudit-combat-v73.md) |
| A07 | P3 | **Underlying HUD fragments peek around menus.** Fresh inventory pixels include 378 old-footer glyph pixels below the modal; initiative also exposes part of an underlying HP tag. Mask or suppress those underlays while retaining the approved map, header and reading-panel dimensions. | [Visual V02](native/miyoo/audits/reaudit-visual-v73.md) |
| A08 | P3 improvement | **New combat-details headings use the prose style.** SELECTED COMMAND and RECENT COMBAT are ivory alongside their prose. Preserve semantic row types so section labels use gold, prose ivory and changing values cyan, consistent with the rest of the interface. | [Visual V03](native/miyoo/audits/reaudit-visual-v73.md) |

## Game-experience improvements

After the four P2 items, the highest-value conveniences are:

1. **Make returning to the story quicker.** Open history at recent events or remember the last page, and add chapter/end jumps. The completed profile has 140 entries, 312 wrapped lines and 24 pages; all content is present, but the current entry always starts at the oldest page. Preserve the compact text panels.
2. **Make save slots identifiable.** Show chapter/objective and party condition alongside location/lead, with a timestamp if added safely. Four distinct section-18-to-21 checkpoints currently have the same Thorntown/Freya preview. A short load preview would also clarify a jump to substantially earlier progress.
3. **Improve combat scanning.** Add thin HP bars/low-health cues inside the existing badge area, dim unavailable actions, and bring current intentions forward. Keep artwork visibility and the compact command panel.
4. **Consider optional faster combat after fixing Reduced Motion.** A separate fast-roll setting could reduce repeated waits while retaining visible final rolls and source rules. Normal pacing should remain a player choice.
5. **Measure physical handheld responsiveness.** Frame-time, cold/warm scene loads, input-to-frame latency and actual audio output should guide further effects work. The local correctness and allocation results establish none of those physical measurements. An audio-test message should also explain when Effects is Off.

Existing optional browser/native save conversion and section replay remain documented future capabilities. They are not new omissions from this audit. The source's later Tathlum operations remain plans after the recorded banquet ending; no additional implemented chapters were found missing.

## Fresh verification

| Check | Actual result |
| --- | --- |
| Regression suites | **323/323 native** across 90 files and **196/196 desktop**; zero failures/skips/cancellations. `root/native-tests.log`, `root/desktop-tests.log`. |
| Continuous campaign | All **66 sections**, 213 scene transitions, **175/175 scenes visited and rendered**, 74 battles/71 distinct battle kinds, 647 unique draw-call capture labels and 3,787 assertions; completed original ending with no runtime errors. This is an in-memory Node playthrough, not 647 ARM images. |
| Source interaction gates | 175 first-scene-pause source/native comparisons: zero differences. Another 45 early route states: zero differences. All eight additional early citizens and all five captive Riley choices worked without changing mandatory quest progress. |
| Historical saves | **70/70** accepted and rendered, 51 checkpoint locations, zero runtime errors. Source point comparison found no missing IDs; a completed-opening fixture retains two benign extra optional citizens. |
| Native ARM standard checks | Fresh private runs of the released binary/current byte-matching runtime: foundations, section66 and fresh recovery/rejection/large saves, general UI, source story, effects, player/combat parity, five profile/preferences restart processes and final header/party checks. All completion markers and process exit statuses passed. |
| Fresh native images | **445 actual 640x480 BMPs**: 424 standard audit images, eight targeted finding images and thirteen incidental source/route captures. Each profile uses private temporary saves; no earlier evidence was overwritten. |
| Visual comparison | **377/424 standard BMPs are byte-identical** to retained v73 evidence. The remaining 47 differ only inside the documented final-v73 church header or transient-notice strip. These were the two final v73 display follow-ups, already part of the published runtime. No other changed pixel region was found. |
| Native finding proof | Actual ARM verified permanent-error warning loss using an OS-denied temporary checkpoint write, Vokadus initiative overlap, menu-footer fragments, and moving dice/initiative despite persisted Reduced Motion On. Node/source probes additionally cover New Game recovery, healing/plate motion, spent-command feedback and tactics paging. |
| Layout/NPC census | Across 70 profiles, all owned-item inspections, available party/history/settings/slot states had zero offscreen visible glyphs or visible collisions in the tested components. All 182 sampled NPC/citizen component draws were nonempty. The long-name initiative case is a separate targeted finding. |
| Source fidelity | All **97 source hashes** match; all **101 entrypoint scripts** retain contract classification/export checks. 70 full source modules, 34 read-only getters and 153 public presentation-hook exports remain included. All 563 statically named quest writes/549 fields have native schema coverage. |
| Audio | All **21 music cues** are valid and non-silent; all **nine effects** match source-derived PCM. Independent five-level music/effects and saved silent gains passed. Audibility on the physical Miyoo remains a device check. |
| Allocations | Largest reported/sampled JS allocation: **6,470,572 bytes**. Largest reported peak assets plus framebuffers: **11,872,764 bytes**. Each stayed within its separate 16 MiB guard; the callback deadline remains unchanged. This is not a frame-rate measurement. |
| Release preservation | Opening and closing read-only verifiers passed: 678 tracked desktop files plus the exact preexisting README/menu-CSS edits, matching shipped runtime/docs/assets, ZIP member CRCs, ARM ELF and archive hashes. GitHub's current v73 asset digest/size matches the tested local ZIP; main remains the existing commit. |

The former fourteen desktop-parity repairs remain represented in the actual inventory/potion/leader/Riley/citizen/grid/help/weapon/enlargement/projectile/fallen/gate/cleanup/journey tests and source/pixel evidence. They are not counted again as new findings.

## Evidence and reproduction

Detailed reports: [story/recovery](native/miyoo/audits/reaudit-story-v73.md), [combat/audio/accessibility](native/miyoo/audits/reaudit-combat-v73.md), [presentation/experience](native/miyoo/audits/reaudit-visual-v73.md). Each has exact source lines and replayable focused helpers.

Root evidence is under `native/miyoo/build/reaudit-v73/root`. The fresh continuous observer, all-profile inventory, immutable-runtime ARM runner, extra finding runner, all native logs/images/manifests and `validate-evidence.py` are retained there. The evidence validator enforces completion, dimensions, runtime hashes, allocation bounds and the permitted historical-image difference bands. `fresh-arm-evidence.json`, `continuous.json`, `inventory.json`, `remote-release.json`, opening/closing integrity logs and the two full-suite logs summarize the coverage. Parent independently replayed the frozen story, combat and visual probes successfully; the module census is run from repository root as documented.

Published game: [Miyoo v73](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v73). The UI ZIP remains 152,348,088 bytes, SHA-256 `4E82DEA336CAFBEB3682906D4E2FCD100A2E6D0C3C4EB3B9C423149288F77CAF`. No new release is produced by this audit.

This review does not exhaust every dialogue permutation, transient pose, rare death combination, physical SD/full-disk/power-loss condition, live-browser frame comparison or real Miyoo timing/audibility. Normal-path completion, optional-path samples, explicit failure injection and actual ARM observations are identified separately so their scope can be assessed.

Weekly allowance at closure: **19% consumed / 81% remaining**, ordinary usage available. The requested stopping point is 5% remaining. No paid generation/service, purchase, reset credit, SD write, source push or GitHub mutation was used.
