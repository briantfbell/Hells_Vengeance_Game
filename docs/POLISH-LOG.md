# A Campaign Reborn • Development log

## 12 December 2026 • v77

The campaign ends with El Guapo's party boat and the original final cards. The Tathlum material remains planning. No new ending has been established. The last published handheld reference is [v76](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v76). The installed startup hook and theme do not need an update.

The working branch is `campaign-polish-v77`. The desktop baseline is `bc708ad`. The load screen wrap and diagnostic link were local changes, preserved in `4fb960d`. The previously untracked port, diagnostic, audits and fixtures are in `615e13b`. A separate snapshot retains original bytes outside the repository. The prior cloud session identified storage denial, replacement before map load, pause and initiative input failures. These were recovered along with regression cases.

A fresh local checkout passed 196 desktop and 372 native Node tests with v76 data after creating the missing sound output directory. The local v76 ZIP matches the audit SHA-256. The previous WSL cache is no longer available. The new workflow bakes assets on Windows, then builds and runs the actual Cortex-A7 executable on Linux under QEMU. It uses a clean staging area, simulated controls, temporary saves and dummy SDL drivers. Physical SD latency, panel orientation, controls, speakers, suspend, frame rate and RSS need hardware checks.

## Priorities and acceptance checks

| Priority | Area | Verify before closing |
| --- | --- | --- |
| P0 | Save and recovery | Denied storage, quota, occupied slots, failure loading destination art, replay chaining, scene saves, backup and corruption in fresh processes. |
| P0 | Native build | Pinned toolchain and QuickJS, 16 MiB JS heap, unchanged interrupt guards, new install, upgrade without saves or Onion files, download and verify. |
| P1 | Combat art | Unique fallen party poses, alternate costumes and recurring NPCs. Check actor feet, occlusion, attack silhouettes and reduced motion at 640×480. |
| P1 | Combat decisions | Make actor, target, attack costs, enemy plans and damage easy to read. Check large groups, scripted HP, numbers and names. Simulate fights before altering balance. |
| P1 | Exploration | Remove post-fight teleports, check grid collision and party formation, dialogue reach and quest gates. Walk the campaign, verify old checkpoints, inventory and equipment. |
| P1 | Audio | Compare opening and later track levels, loops, ambience and transitions. Verify mute, independent effects, clipping and startup. |
| P2 | Atmosphere and interface | Ground actors in the world. Check lamps, water, portraits, text bounds, menus, travel, accessibility and frame cost. |
| P2 | Fresh audit | Revisit the full recorded route, representative optional paths, final cards, planning and resume. Record evidence and outstanding hardware work. |

Each candidate needs an isolated desktop run, native regressions, historical fixture checks, visual review and a fresh ARM audit. Keep generated caches, recovery data and device configuration out of Git. Record future observations below.

## Cycle 1 • v77 candidate 78b97b5

* [Save and controls](PLAYABILITY_V77.md) covers failed writes, retries, occupied slots, pause navigation and real browser checks. New campaigns keep a recovery copy. Post-combat formation restoration keeps the player on the field, and brief turns on the D-pad are retained through movement.
* The [fallen pose comparison](fallen-comparison.png) shows what changed for the company. Both renderers use the new poses. Other work includes the Fastness defenders, a revised target preview and damage feedback, restrained shadows, water highlights and menu frames. The audio work lengthens battle themes, gives the banquet a distinct cue and balances later music and effects. The opening and the recorded party-boat ending are intact.
* All 73 historical checkpoints validate, load and render in memory at 51 distinct locations. All 97 source hashes match. The continuous controller replay reports 3,787 checks, 213 visits across 175 scenes and 74 battles of 71 types. It returns to the title after the party boat with no errors. These are Node simulations. Separate ARM checks cover the finale, recovery and focused presentation routes.
* The clean desktop loading audit exposed a test harness that skipped the two fallen atlas constants. With the harness repaired, all 690 frame rectangles fit, all 496 section starts are valid, and every chapter has its required map.
* The four-route simulation in scripts/campaign-pressure.cjs ran 500 trials per policy per route, 4,000 attempts in all. It carries HP and supplies between encounters and stops on defeat. For Supply to the Fastness summit, 363/500 basic attack runs won vs 492/500 using specials and healing. Barrow to Malix and the three duels through the bear each recorded 500/500 under both policies. Dinyar to Ilnius recorded 493/500 and 496/500 respectively. The chapter 13 tactics difference supports keeping current damage and healing. The scripted delays on successful ten-fight runs sum to about 645 seconds before player input and travel. Test pacing controls without changing initiative, abilities or story.

## Cycle 2 • v78 in progress

An opening playthrough as J’Mal exposed tiny field labels in the browser handheld view. The new text uses the two 40px screen margins, the original pixel font and device-specific button hints. Headless Edge checked all 488 distinct goals, 510 prompt labels and 165 scene names from the replay starts at 640×480, 1084×814, 390×844 and 812×375 without overflow.

| Screen | v77 | v78 |
| --- | --- | --- |
| Kintargo | ![Old interaction](field-v78/v77-gate.png) | ![Revised interaction](field-v78/v78-gate.png) |
| Silver Star | ![Old objective](field-v78/v77-shop.png) | ![Revised objective](field-v78/v78-shop.png) |

The native preview exposed repeat work in the three-enemy label solver. Cache up to 48 arrangements inside one fight, share occupied rows across lanes and defer pair checks until required. Across 2,904 sampled layouts from the same source and assets, every coordinate, support draw, text value and sprite sample compared equal. The census tests 7,197 associations and independently checks collisions against pixels. Run it after asset preparation with `node tests/geometry/census.cjs` from the native directory. The 19,744-frame Windows SDL replay compared identical checkpoints and all 37 captures. With background conversion also moved out of the loop, p99 work fell from 18.22 to 4.70 ms on this PC. Retest on ARM and on the physical panel when possible.

### Recheck at the end of the second cycle

* [v77 release, ARM captures and checksums](../native/miyoo/audits/ui-v77.md) are public. The downloaded ZIP passed the same CRC, executable and isolated upgrade checks as the candidate. Keep the complete saves folder.
* [Native performance and checkpoint recovery](NATIVE_PERFORMANCE.md) records the Win64 SDL measurements. More work is needed on real speakers, physical controls, SD timing, suspend, resume and power cycling.
* [Inventory and journal](INVENTORY_AND_EQUIPMENT.md) now show weapon comparisons and campaign order. All 438 equipped slots across 73 fixtures agreed. Replays use the Pale Ball equipment change without overriding the player's saved choice.
* [Additional field poses](FALLEN_ENCOUNTERS.md) include 17 figures and three hornless variants. Combat reuses three poses per group to limit atlas memory.
* The [dialogue review](dialogue-v78/README.md) found a swapped portrait, a cropped face and six missing speaking portraits. The corrected speaker artwork uses existing cast sheets. The original responses and dialogue remain intact. All 124 choices across 82 menus worked in both editions. The desktop font now includes distinct arrows, punctuation and the accented letter. Miyoo displays the unaccented equivalent.
* The browser title and roster become interactive while the rest of the opening assets load. On a controlled 6 MiB/s link with 25ms delay the title took 1.81s vs 11.75s, selection 4.67s vs 11.82s, and the first briefing about 12s in both. The five title masks use 96,500 pixels instead of 1,536,000. Nine animation samples compared equal, and interrupted loads kept both save generations.
* Local v78 validation at 79ac0ac passed 230 desktop and 401 native JavaScript tests, 710 sprite bounds, 496 replay starts and 3,787 continuous controller checks. All 66 chapters also passed from ten section starts. The ARM build is [run 48994395043](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/48994395043). Wait for the ARM checks and verify the archive separately before publication.

### Next checks, in order

1. Inspect the fresh ARM captures and verify saves, package integrity and a v77 upgrade. Preserve existing release assets.
2. Play combat at 640×480. Look for confusing turn order, cursor, enemy intent and disabled action states. Measure the pace of mandatory waits.
3. Check the five-person formation, collisions at doors, blocked markers and rapid reversals in both editions. Inspect any lingering costume or animation mismatches on the recorded route.
4. Audit longer play sessions, memory retention across stage switches and the ability to restore an older checkpoint while offline. Releasing a shared request cache alone saved only two of 301 image objects in the browser test.
