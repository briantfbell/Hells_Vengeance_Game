# A Campaign Reborn • Development log

**Current workflow** — Develop, test, commit and push milestones directly on `main`. Use tags and GitHub Releases for versioning. The branch names and publication instructions in the dated entries below describe the earlier workflow.

[Start with v108](PLAYTEST-v108.md) for both downloads, installation steps and before-and-after comparisons.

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
* Local v78 validation at 79ac0ac passed 230 desktop and 401 native JavaScript tests, 710 sprite bounds, 496 replay starts and 3,787 continuous controller checks. All 66 chapters also passed from ten section starts. The ARM build is [run 48994395043](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/48994395043). A new [mine reload test](../native/miyoo/audits/ui-v78.md) failed. Withhold v78 and carry the changes forward into v79.

### Next checks, in order

1. Inspect the fresh ARM captures and verify saves, package integrity and a v77 upgrade. Preserve existing release assets.
2. Play combat at 640×480. Look for confusing turn order, cursor, enemy intent and disabled action states. Measure the pace of mandatory waits.
3. Check the five-person formation, collisions at doors, blocked markers and rapid reversals in both editions. Inspect any lingering costume or animation mismatches on the recorded route.
4. Audit longer play sessions, memory retention across stage switches and the ability to restore an older checkpoint while offline. Releasing a shared request cache alone saved only two of 301 image objects in the browser test.

## 12 December 2026 • v79 candidate

The [source](https://github.com/briantfbell/Hells_Vengeance_Game/tree/2b8df3f6a2b1c3e8e9743bfd91179d36ab9c14c9) is on `campaign-polish-v79`. GitHub Pages and main are unchanged. The previously released handheld build remains [v77](../native/miyoo/audits/ui-v77.md) during the new [ARM build](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49001303405).

| Part | Result and evidence |
| --- | --- |
| Opening | `219ca42` adds an original pixel-art hall and fitted portraits for all five leads. [Compare the roster](roster-v79/README.md). `c83dbe0` frames each speaker in the briefing and shows the destination on [ordinary journeys](journey-v79/README.md). |
| Combat | `d7c0633` keeps target, action, health and restrictions together. [Target review](battle-v79/README.md) covered 2,101 combinations at six sizes. Optional [Quick dice](QUICK_DICE.md) in `c965d55` shortened the chapter 14–15 simulation from 765.53 to 605.73 seconds with the same 383 rolls, 185 commands and 153 contacts. The standard pace remains the default. |
| Characters | `8baa3ef`, `70585e4` and `5c7599e` fix costume continuity, stray atlas pixels, outer-slot attacks and Reese's aim. [Actor comparisons](ACTOR_CONTINUITY.md) include Jason in disguise and Freya in plate. All 4,112 desktop edge samples stayed in bounds. |
| Exploration | `fbbebf1` improved clear arrivals from 68 to 432 of 496. No arrival obscures a quarter of the lead. [Field notes](EXPLORATION_V79.md) include 7,022 leader steps and 570 pointer targets. The [long path stress test](FORMATION_PERFORMANCE.md) exposed a remaining problem with distant followers. |
| Music | `b6a78ef` differentiates the city and covenant, extends the wilderness theme and gives the party boat a woodwind reply. [Score notes](SCORE_V79.md) cover loop lengths, mixing and memory. A missing cue no longer causes constant storage reads. |
| Recovery | `6502771` protects [desktop loads and campaign replacement](SESSION_RECOVERY.md) during cancellation, failed requests and a second tab. `5b0b9d9` and `e17f4d4` restore input on reload, handle SDL loss of focus and give a safe default after a [failed checkpoint](MIYOO_RECOVERY.md). |
| Distribution | `5d1920f` lists only current assets. The packager rejected an absent bow sheet on the first trial. After rebuilding it found 563 required files and omitted three leftovers. `3317f5f` adds ARM music and mine-reload checks. |

Local results include 253 desktop and 434 native Node tests, 3,789 checks in a continuous controller replay to the boat and boot menu, all ten independent chapter ranges, plus 2,904 geometry samples with 7,197 label associations. Windows SDL preview, browsers and simulated controller tests cannot verify the physical display, buttons, storage speed, speakers, suspend or battery behavior.

### Follow-up priorities

1. **Delivery.** Check ARM logs and captures, unpack the candidate against the exact source and simulate v76 and v77 upgrades. Verify the public download after publishing. Recheck on a physical Mini Plus when accessible.
2. **Party movement.** Recover separation on long routes through Senara and Remesiana. Preserve one-tile legal movement, spacing on arrival, responsiveness and bounded frame cost.
3. **Battle sound.** Listen for a menu chime at attack windup and miss sounds before contact. Compare releases, impact and spell cues with normal and short rolls, muted settings and reduced motion.
4. **Art.** Review the remaining quarter-turned figures. Start with Balisse and Vokadus in combat and the field, the manticore and Arego. Preserve Sethic's living captivity and all intentional flight, sleeping and revival sequences. Compare actual outdoor and indoor environments for distinguishing details and depth.
5. **Campaign clarity.** Revisit optional conversations, blocked quest objectives and interactions that require backtracking. Keep the final planning session and party boat intact.

### Candidate correction

The first v79 run passed ARM reload and music recovery. It was superseded when a local preview showed that the cache released Reese's left-facing bow row during combat. A controlled SDL replay of the three chapter 12 fights at seed 48283 opened the file 288 times before `2b8df3f` and three times after it. The 19 captures and both checkpoint files were byte-identical. The new assertion failed on the previous code and passed on the corrected executable. The follow-up [ARM workflow](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49001303405) includes that test.

## 12 December 2026 • v80 development

Work continues on [campaign-polish-v80](https://github.com/briantfbell/Hells_Vengeance_Game/tree/54eaaa55f0651367ecd49eda301ea5720942fbee) while the v79 release checkout stays separate.

* **Movement.** `2a2dd51` closes gaps left by corners. All 322 stops passed at 30 and 60 updates per second, with no invalid moves or duplicate destinations across 13,408 directional inputs in each edition. `1bcb00a` advances a footfall per tile when running. [Formation and stride comparisons](FORMATION_PERFORMANCE.md) include the retained limit on temporary overlaps.
* **Combat sound.** `cd95fd7` separates release cues from hits and misses. A replay removed 998 duplicate target confirmations and kept all 901 contact callbacks at the same times. The small-speaker simulation prompted a second mix with a softer windup. [Listen to the comparisons](COMBAT_SOUND_V80.md).
* **Locations.** `55acc89` lights six fields, preserves the party's trail at night and redraws the front of the two tower gates over passing feet. The native packager uses the existing six map slots. [Edge and Windows SDL evidence](lighting-v80/README.md).
* **Quest route.** `8411dee` fixes the jail marker if the gate notice went up before the square was finished. All six decree orders complete. The desktop now observes the same Chapter 13 NPC positions as Miyoo. All 118 simulated saves on a newly blocked position could load and walk away.
* **Character art.** `1dfdef9` grounds six more [adversaries](FALLEN_ADVERSARIES.md), including the manticore. Its landing persists through the Chronicle line with and without motion. The 74-battle route shows no enemy combat rotations.
* **Asset lifetime.** `9fd6a8d` keeps the fallen poses through combat. The isolated paired Windows SDL runs reduced repeated reads from 2,295 to six and matched 649 captures, both save files and peak asset memory. Host timing and file request counts cannot establish physical SD speed.
* **Townsfolk.** `65c6d70` restores two missing [Kintargo residents](townsfolk-v80/README.md). A regression caught one resident moving during the approach. With motion held during movement and taps, all eight pre-sermon and four post-sermon conversation checks pass. The full controller replay and ten separate chapter ranges still return to the original party boat.
* **Travel cards.** `1cfff13` reduces walking sheet loads from 321 to 76 across a complete run. The [before and after](MIYOO_ATLAS_LIFETIME_V80.md) includes atlas counts, retained memory and repeated boots.
* **Field poses.** `e33d940` replaces the last 13 observed rotated figures. The [field gallery](FIELD_POSES.md) distinguishes the sleeping Ovinnik, captive Riley, the live Sethic and multiple antagonists. The campaign audit observed all 74 battle starts.
* **Party equipment.** `3cd2ffb` explains the katana at the Pale Ball and stops a potion from being spent on J’Mal during the scripted recovery. [Edge screenshots and checkpoint checks](inventory-v80/README.md) include a pre-fix weapon save and the menu after victory.
* **Opening.** `a5fd25d` introduces an [original harbor scene](loading-v80/README.md) before the title. A held confirm no longer stalls controller retry or advances beyond the restored title. Completed requests are counted while downloading a chapter.
* **The Pass of Dark Rain.** `bd3e65f` uncovers the two figures in the ice and lets each later portal close behind its traveler. [Both editions](wights-v80/README.md) keep the original map, inspection point and rescue sequence.
* **Script memory.** `dee7126` retains debug line numbers while releasing function source text and loading native art metadata as JSON. The median QuickJS heap at 65 chapter boundaries fell from 6,929,547 to 5,053,709 bytes. Both Windows SDL runs matched all 649 captures, the checkpoint and its backup.

### Priorities at this checkpoint

1. Verify v79 against the frozen checkout. Check the v76 and v77 upgrades and the public download. The current build branch remains separate.
2. Close the full-health combat healing loophole. Preserve the original costs, dice and restrictions for valid uses. Recheck the forced temple and covenant events.
3. Run the complete version through the ARM workflow. Inspect the native startup image, controller routes, script memory, recovery tests and actual ZIP. Physical controls, frame timing, battery, speaker and suspend tests remain open until a handheld is connected.
4. Revisit item and party layouts on both displays. The small, crowded text on desktop leaves most of the screen empty. The handheld pause menu has space to show useful party context.
5. Refine the silhouette and alignment of large downed opponents, especially the final statues. Check the staging around the basin and Skadi’s throne.
6. Listen through the longest uninterrupted harbor and capital sequences. Compare a second phrase at sea and a quieter arrangement in the lanes. Keep the final waltz and closing dialogue intact.
7. Profile loading a later section directly. Audit the remaining cost of loading the entire prologue on a late checkpoint and identify a safe split before changing asset lifetimes.


## 12 December 2026 • Publication and recovery

* [v79](../native/miyoo/audits/ui-v79.md) was published from `2b8df3f`. All ten ARM ranges passed. A fresh, anonymous download of the 158,264,065-byte package matched the local build. The v76 and v77 upgrade exercises left all 20 protected files alone. The archive audit and six ARM captures are in `1043255`. The v78 release remains withheld.
* v80 fixes full-health combat healing in `1c4907d`, protects the turn header in `c723047` and adds ARM requirements for the [startup image and full-health turn](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49005749120) in `1e92355`. All 270 desktop and 461 native tests passed in the release candidate. The local full SDL run and the ARM workflow exercise separate binaries. Hardware remains unavailable.

## 12 December 2026 • v81

* **Staging.** `26f5eef` places the late fallen giants, bear, archons and Sylvestra on their shadows. [Skadi and St. Ilnius](late-staging-v81/README.md) show the space around the throne and basin.
* **Score.** `4142c86` doubles the Western Star phrase to 12.48 seconds, adds the lantern cue in Egorian, and places the covenant and bath sounds at their story beats. [Audio comparisons](LOCATION_SCORE.md) include the earlier mixes. The 22 generated music files total 10,454,432 bytes. The final waltz is unchanged.
* **Bag.** `b0f94e1` gives both editions [eight rows per page and sixteen original icons](inventory-v81/README.md). The final desktop bag dropped from eight pages to four. The SDL preview read the 36 KiB atlas once during 32 items and seven detail views. Edge passed 2,304 layout and navigation checks.
* **Battle order.** `b31efda` samples 74 openings and [compares linked routes](COMBAT_SURVEY.md). `62f24db` marks the [first eligible actor](initiative-v81/README.md), including Viggo’s already-spent surprise turn. A quiet field reminder appears if most of a large party is down and a potion can help. Stats and dice are unchanged.
* **Costumes.** `9258a5f` keeps [Freya, Jason and Draymus](costumes-v81/README.md) in their current clothes during dialogue. Draymus changes before addressing Joe in the chair. The same checkpoint follows the line. The native faces still fit 14 pages.
* **Direct return.** `88f7140` restores Reese’s face when [resuming on the boat](FINALE_LOADING.md). A completed opening now allows 21 image requests instead of 44. Older saves with outstanding early scenes retain the complete opening. A local file and HTTP both reached the end cards and the main menu.
* **Input.** `ad7111e` fixes [a wrong answer at Skadi’s feast](choices-v81/README.md) when a tap takes focus from a D-pad selection. All 124 answers across 82 panels passed controller, direct activation and native reread tests.
* **Party.** `4b8afe2` and `68ae30b` show [current health and equipment](party-v81/README.md) with portraits. A held face required one atlas read for 600 redraws. Every character fit at 73 historical checkpoints. The desktop touch buttons stay put across roster changes. All 636 layout checks passed.
* **Sound continuity.** `f3505c3` lets the last splash drop play under rapid confirmations and fades interrupted browser music. The [before and after recordings](AUDIO_CONTINUITY.md) cover both. Eight SDL traces found no clipping.
* **Main menu.** `9a03f68` releases an abandoned dialogue, battle or ending card before returning to the native main menu. Previously Save Slots and Restore Previous could refuse the next load. Three regression cases failed on the old code. Checks covered 753 checkpoint restores and 35 interruptions in temporary Windows profiles. A stopped process cannot simulate physical SD power loss.

### Next priorities

1. Finish the previous ARM audit and verify its actual Onion archive. Document the menu workaround on earlier builds. Verify the new recovery path with the next binary.
2. Keep natural spacing on the church, market and Belde approaches without sacrificing the wall, quay and rapid-reversal checks. Retain the two rates and whole-tile comparisons.
3. Compare enemy impact text and Quick dice waits under full, reduced and normal settings. Verify long enemy sequences never lose their last hit or cover the result.
4. Inspect gates, wagons, props and masks in the middle chapters for hidden faces. Compare the two renderers on the original maps.
5. Recheck save recovery on the actual SD card, input, shutdown and resume, amplifier balance, frame timing and memory on a physical unit when accessible. Until then keep hardware performance claims out of the audit.

### v81 candidate checks

* `f81f44c` makes space on [crowded approaches](spacing-v81/README.md). An earlier trial obscured fewer actors but stranded companions behind corners. The final settings reduce heavy overlap from 95 to 34 figures and pass all 322 stops at two rates and the whole-tile tests on both editions.
* `58d8f20` moves [Quick dice feedback](QUICK_DICE.md) to the impact frame with the same 384 rolls, 1,557 sounds, party HP and saves in the two-chapter comparison. The desktop enemy panel no longer covers the first two companions’ hit or miss text.
* `0188478` exercises Main menu and a manual slot from a live mine battle, including verification of the preserved backup. The Windows SDL profiles also require the matching Reese portrait and the active roster on Pause.
* `a95dcad` draws [the wagon, gates, market bays, standing stones and coffin](scenery-v81.png) before the cast. Across 2,073 sampled field states on 172 maps, 105 of 15,809 actor draws recovered visible pixels. Actor positions and game state matched.

Next checks cover the v81 ARM workflow, an exact source and package comparison, and Reese’s position during the Chapter 15 muster. On earlier releases, use Continue before trying manual recovery if a menu still thinks a scene is busy.

## 12 December 2026 • v82

### Release record

- [v80 verification](../native/miyoo/audits/ui-v80.md) covers the new harbor, held input and full HP guard. The download and all four isolated upgrades, including a repeat using the public file, passed. The v80 tag points at `1e92355`.
- [v81 verification](../native/miyoo/audits/ui-v81.md) covers the active roster, audio timing, main-menu recovery and all ten chapter ranges. The tag points at `b160094`. The public file retained the expected checksum and passed another upgrade. Both releases leave the desktop publishing branch and Pages untouched.

### Field, conversations and saves

* `67dd80d` moves the [three reanimated soldiers](courtyard-v82.png) off the approach to the Fastness gate. Reese is visible again, all 30 muster tiles stay open and the charge reaches the same defenders. Click and controller approaches stop at the same point.
* `b47fc05` and `d297da4` fix [browser replay and defeat recovery](recovery-v82/README.md). The old bookmark survives an unsuccessful jump. Loading a slot and replaying from the new run preserves its progress. An unmarked legacy save keeps the original bookmark. All 495 field checkpoints round-tripped through two jumps. The introductory briefing ran separately.
* `bf844f4` lets [nearby listeners turn toward the speaker](listeners-v82.png). Turning the actual travel direction had altered a later formation at Dark Rain. The final change affected 123 poses in 62 conversations and preserved all 1,089 sampled arrival and conversation states.
* `1b95ce3` prevents [two queued A taps](confirm-v82/README.md) from committing an unseen answer. Tests reproduced the original at Viggo and Skadi. The correction keeps natural timing and requires a frame in which the choice can be seen.
* `bc3727a` adds [current area maps](field-guide-v82/README.md) in both editions. The handheld uses the existing background buffer. The browser reuses the planning canvas. Checks cover 1,775 native states, 73 historical saves, 3,968 browser layouts and an SDL pixel comparison.

### Combat and music

* `96a707f` separates [battle numbers and health bars](combat-v82/README.md), fits Fex’s longest plan and suppresses a stale disabled selector during a hit. Tests covered 12,606 browser previews and matched both seeded fights.
* `d69498a` identifies the [potential victim of a conditional attack](forecasts-v82/README.md) in both editions and explains Shocking Grasp at the Armory. The 560 Fastness runs matched all 11,135 player decisions. The change leaves the original rules and balance intact.
* `bd356ce` times the [Fort Arego seal and Word of Recall](recall-v82/README.md) to the existing animations. `693e891` gives [Remesiana](harbor-score-v82/README.md) an 18.72-second arrangement. The generated score shrank by 88 bytes by sharing two pairs of identical recordings. Campaign mix tests found no clipping.

### Verification and next priorities

1. Verify the frozen v82 ARM candidate, especially the exact street pixels, guide controls, queued dialogue taps, music aliases, existing slots and upgrade from v81. The local suite passed 297 desktop tests, 491 native Node tests, 3,789 continuous campaign checks and 7,197 combat geometry assertions. The installer manifest has 573 assets.
2. Compare native combat, water and map frame times in the next branch. Require matching frame pixels, encounter outcomes and checkpoints. Distinguish software-host measurements from physical hardware.
3. Revisit the main Controls page, battle instructions and new-player feedback. Play from the start with no shortcuts. Look for paths where a missing or late instruction causes an avoidable stop.
4. Reassess palette separation and character silhouettes in the darkest interiors, especially draped or dark-armored actors. Inspect the actual 640×480 frames before choosing a treatment.
5. Test physical display, speaker, controls, SD latency, battery, shutdown, focus and resume when hardware is available. No real card, Onion configuration, theme, startup or player save has been modified.

## 12 December 2026 • v83

### Release safety

The first v82 candidate at `0bd4f1d` was withheld. A separate SDL simulation showed an A press arriving during lost input focus could replace a slot. `e0a722a` suppresses queued input while inactive, clears held directions and still handles Quit. The dedicated focus check passed on the replacement [ARM run](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49017424558). Both package paths now require this check.

### Playing and saving

* `cdb21a5` makes the [Controls card](controls-v83/README.md) available through START then SELECT. Back returns to the existing Pause row.
* `ebb058a`, `2ec3b2f` and `097a432` make [field prompts, diamonds and the bell rope](field-input-v83/README.md) respond where they appear. Previously only 176 of 507 marker taps selected the intended action. Now all 507 work, including 264 above blocked terrain. A fresh browser run reached Pezzack. A separate controller sweep covered 7,352 directions across all 51 battle grids.
* `d24e124` and `9bb998e` keep the [battle cursor and recovery card](battle-focus-v83/README.md) on the intended recipient. Two A presses in a single native input queue can no longer spend a turn before the target appears. Browser checks covered 12,606 previews.
* `ba14c2a`, `51da09d` and `6b5233e` give [browser imports](import-v83/README.md) an explicit Cancel default and protect the reviewed checkpoint. A held direction cannot cross the confirmation. Changing the checkpoint in another tab blocks the stale replacement. A torn save no longer replaces a sound backup.

### Painting, timing and sound

* `062981b` removes a [QuickJS reference cycle](FRAME_TIMING_V83.md) and batches shoreline sampling. Steady frames entering the cycle collector fell from 227 to zero in a 2,304-frame host sample. All 24,231 replay digests and both save files matched. This is a Windows software timing comparison.
* `b1e88a4` adds [lamplight](lamplight-v83.png) to Freya’s plate and Jason’s cloak in seven dark interiors. `c66533d` follows [Bruce’s flight over Pezzack](pezzack-v83/README.md) from first breath to burning windows. Five Strix bank above the ruins. Flight sheet size and prisoner timing stayed fixed.
* `71da31a` distinguishes [Back and successful manual saves](menu-audio-v83/README.md). Running and empty actions stay quiet. `e424d70` varies [pipe and reed phrases](battle-music-v83/README.md) in the third battle track while keeping its bass figure, duration and generated score budget.

### Verification and next priorities

1. Verify v82 and v83 separately under ARM emulation and through public downloads. The v83 local suite passed 313 desktop and 503 native Node tests, 3,789 continuous checks, 7,197 combat associations and 747 art checks. The Windows SDL replay reached chapter 66 with 649 captures. Of these, 495 match v82 byte for byte. Both final checkpoint files also match. The v83 installer manifest contains 575 assets.
2. Check native health bars where they cross enemy faces, particularly the five-person Armory fight. Measure actual coverage and association across all battles before changing the spacing.
3. Inspect the coffin procession, the rescue and the escape in chapter 63. Check field access, launch positions, reduced motion and actor visibility. Review scripted spell sounds against contact frames.
4. Play through the browser controls on a phone-sized screen and a laptop. Check control reach, keyboard and controller handoffs, and the cost of added scrolling.
5. Test the physical display, speaker, controls, SD latency, battery, shutdown, focus and resume when hardware becomes accessible. Real saves, startup, theme and Onion configuration remain untouched.

## 12 December 2026 • v84

### Exploration and the browser interface

* `8bf3095` restores [four missed prompts](north-v84/README.md). Approaching from the north could stop one pixel short of speaking to Bruce, the Wight Mother, Violetta or Skadi. The revised points preserve all 15,364 prior prompts and 130,219 walkable tile instances per edition. The original marker positions and footprints remain intact.
* `72d42ac` stages [the Molthune escape](molthune-v84/README.md) so the coffin stays visible and Violetta has a clear route. Two departures used to leave floating shadow bars after the party faded. The new flight keeps the original launch tiles. The group can still overlap briefly at takeoff.
* `4d8bc55` moves [touch controls](field-controls-v84/README.md) directly under the field in portrait. Forty layouts, both keyboard and touch flows and six frozen field comparisons passed. Larger controls require more scrolling to reach some secondary tools.
* `436ef3e` stops [held directions](input-v84/README.md) from changing a new selection. Two Down repeats could cause J’Mal to spend Freya’s potion on Jason. The new action also waits for its own visible target. Tests include switching targets, reopening a command, returning from inspection, losing focus and pressing twice before a frame.

### Battle presentation

* `d1bfbef` raises [the crowded readout row](enemy-row-v84/README.md). Previously, 602 of 734 newly sampled crowded frames had at least one reserved label area intersecting artwork. The expanded test now checks all 74 starts and the change from four to three enemies at Senara. All 10,267 associations passed.
* `5ea9b31` uses [six fallen defender poses](defenders-v84/README.md) in 25 encounter types. Lencia’s earlier escape is unchanged. The new sheet costs 243 KiB when loaded. A field survey found no sideways fallback among 101 sampled figures across 51 aftermaths. Some other enemies still stand and fade in battle.
* `aff3baf` adds [18 missing contacts](impact-v84/README.md) and distinguishes a spell charge and Bo’s crossbow. The two new WAVs cost 30,784 bytes. The Windows mixer neither clipped nor dropped a non-chime voice at the four tested offsets.
* `f412e7f` shows [current combat messages](action-v84/README.md) as a move begins and its effect lands. In the old gallery shot Jason’s hit and Draymus’s earlier miss appeared at the same time. The visible result now agrees with the numbers. Battle history still receives one completed entry.

### Checks and priorities

1. Verify the separate v82, v83 and v84 ARM packages and anonymous downloads. The original v82 workflow at `0bd4f1d` passed its existing checks but remains withheld because the added focus-loss test exposed a save hazard. Use the replacement commit `e0a722a` for v82.
2. The integrated v84 checks passed 319 desktop tests, 511 native Node tests, 3,789 continuous controller checks, ten chapter ranges, 747 art checks and 578 declared package assets. A separate Windows SDL replay reached the party boat, checked Continue and returned to the boot selector. Of 649 scenes, 592 were byte-identical to v83. Both checkpoints matched exactly.
3. Audit music returning to the field after each fight. Repeated short openings may keep a player from hearing the rest of the score. Check buffer usage, mute, reset, defeat and late returns before changing playback.
4. Compare recurring acolytes, rangers, sentries and the Armory opponents with their aftermaths. Preserve escapes, prisoners and story-driven departures. Review dialogue readability and speaker identity across both editions.
5. Check physical Miyoo controls, display, SD latency, speaker, frame pacing, battery and suspend when accessible. No real player save, Onion setting, startup selection or theme changed.

## 12 December 2026 • v85

### Field and menu work

* `2856c33` gives [a first step and turn](detour-v85/README.md) at blocked compass bearings. In both builds, 3,890 hints shortened the route to the right interaction. Walkable positions and prompts stayed unchanged. This is local guidance. It does not automate walking or replace a multi-objective map.
* `12f4b3c` balances [the last four lines](dialogue-v85/README.md) of a handheld passage. The 1,733-panel comparison removed 100 isolated final lines without adding a button press or changing the text.
* `e156b58` fixes [potion focus](potion-v85/README.md) after healing. Desktop could spend Jason’s second dose on Freya. Both handheld directions could choose Freya when J’Mal reached full HP. Checked 424 movements, 254 page jumps and 1,752 inventory items across 73 native fixtures, plus 2,304 browser layouts. `3f8e8c1` adds an isolated ARM test of saved healing and the sixth trail stone.

### Art and music

* `db81471` stages the [downed defenders](ranks-v85/README.md) in 11 encounters, including the Armory veterans and the acolytes at the church. The new native sheet uses 324 KiB on demand. Returning characters remain available for their questioning.
* `5f71406` [continues the field melody](music-v85/README.md) after ordinary fights. All 73 returns in the mixer replay picked up at the expected position. A missing or corrupt destination clears the old position. The SDL guard deliberately tries one absent cue.

### Verification and priorities

1. Verified the corrected [v82 download](../native/miyoo/audits/ui-v82.md) and [v83 download](../native/miyoo/audits/ui-v83.md), including tag identity, public checksums, clean source comparisons and all protected files. The v84 ARM run is underway. Verify the release assets and upgrades for v84 and v85 in order.
2. The v85 candidate passed 323 desktop and 515 native Node tests, 753 inspected art frames, 579 package assets, 3,789 controller checks, 10 chapter ranges and 10,267 battle label associations. The Windows SDL campaign reached the original closing cards, continued and exited. Of 649 captured scenes, 637 matched v84 exactly and both checkpoint files were identical. An additional 1,775 native map cases and 12,606 Edge HUD checks passed.
3. Compare the described falling ash with the gate and ledge in motion. Look at the frost giant settlement and snowy slope. Keep effects subtle at 640×480 and preserve the still image under reduced motion.
4. Review surviving opponents and scripted casting against the story. Check speaker identity as conversations turn between different people. Listen to the silent church breaches with new effects in context.
5. Hardware checks still needed include the physical controls, display, frame pacing, amplifier, SD timing, battery, suspend and shutdown. All checks so far use test profiles and leave the installed game, saves, Onion settings, theme and startup alone.

## 12 December 2026 • v86

### Scenes and sound

* `963c6c8` keeps Visperthul and the party in sight through the [closing gate](arego-v86/README.md). `9068bfc` restores [six more scenes](scenery-v86/README.md), including the Pezzack escape. The same 608 drawing calls run in a different order. `396d116` shows [four falling fireballs](road-v86/README.md) and Jason’s wall on the South Road. The seeded combat, saves and camp matched.
* `75dbf94` makes the company [turn to the speaker](cast-v86/README.md). Checked 1,396 conversation events. `3040e26` gives [nine defeated opponents](survivors-v86/README.md) poses suited to the story. `f5a20b9` stages [two of Jason’s spells](casting-v86/README.md) and restores his equipped stance afterward.
* `e2d2df2` gives five [church moments](church-sound-v86/README.md) distinct sounds for glass, wood and fire. `61da729` adds [footprints and flurries](snow-v86/README.md) in the north. The full suite caught a missing scene in the isolated stride test. It now also checks the exact moment of each new footprint.

### Verification and priorities

1. [v84](../native/miyoo/audits/ui-v84.md) passed public verification. The first v85 run stopped at the strict C compiler check. `d6fe259` clarified the mixer’s indentation without changing logic and passed compilation and the audio probes. Verify both pending ARM builds, their upgrades and their public downloads.
2. v86 passed 326 desktop tests, 534 native tests, 759 frame checks, 583 declared asset checks, 3,789 controller checks, 10 chapter ranges and 10,267 battle label associations. Checked 1,775 map cases and 12,606 Edge HUD cases. The Windows SDL campaign reached the party boat, closing cards, Continue and Exit. Of 649 scene captures, 590 matched v85 pixel for pixel and both checkpoints matched byte for byte.
3. Prioritize the St. Ilnius input case. Under SDL, a direction and A in one poll can spend J’Mal’s Phase before its selection appears. Check other one-press actions and distinguish the two spiders at Whisperwood.
4. Review the fallen Sword Knights and Fort Arego guards, check J’Mal’s moving silhouette against his shadow, and compare icy and sea encounters with the original quiet infernal backdrop. Listen to the revised second march during active combat and measure its browser load time.
5. The original campaign ending and save format remain intact. A physical Miyoo is still needed to verify controls, speaker balance, frame pacing, SD latency, battery, suspend and shutdown. All local and emulated play uses disposable profiles.

## 12 December 2026 • v87

### Control and encounter fixes

* `58edc52` and `567575c` protect against queued confirmation on [SDL](commands-v87/README.md) and [desktop](controls-v87/README.md). Left and A in the same poll could spend an unseen Phase charge. The new SDL test reproduced it on v86. After the fix, both extra confirmations in the poll were ignored and the next press spent exactly one charge. In Edge a secondary click could attack, and Down in the enemy list could choose Guard. Primary clicks, taps, number shortcuts and direct actions retain their timing.
* `160ddf3` distinguishes [Whisperwood’s spiders](whisperwood-v87/README.md) from initiative to the result. `526bb84` gives [the riders, pirates and guards](riders-v87/README.md) fallen poses. The same living, surrendering and scripted actors remain in place.
* `24fc2e3` restores the [original combat proportions](backdrop-v87/README.md), saving 280 KiB per decoded surface. `94cc536` [centers J’Mal](stride-v87/README.md) through his strides, lead selection and illusion. A few small shoulder highlights reverse on the second front and back contacts.

### Listening

* `3e1dc24` gives [the second battle march](march-v87/README.md) four distinct bars. `57f2734` reduces the [uncached music cost](march-v87/loading.md) in Edge. In 21 trials each, median time on the first march fell from 16.0 to 10.6 ms. The revised audio path matched all 8,874,495 Float32 samples.
* `4e925d6` adds [one water contact](river-v87/README.md) at the pier. The sound starts with the visible ring. Both dice modes kept their other 24,061 events and saved outcomes. The 25th effect adds 20,772 bytes on disk.

### Verification and priorities

1. The [v85 public ZIP](../native/miyoo/audits/ui-v85.md) passed anonymous checksum verification and upgrade testing. The corrected ARM run passed all ten chapter ranges. Repeat the archive and public checks for v86 and v87.
2. v87 passed 332 desktop and 543 native Node tests, 765 art frames, 586 declared assets, 3,789 controller checks, all ten chapter ranges, 10,267 label associations, 1,775 map cases and 12,606 browser HUD cases. The Windows SDL replay reached the original ending, Continue and Exit. Both checkpoint files matched v86. Of 649 captures, 99 matched completely. 349 changes fit within 31 × 55 pixels, 198 involved the battlefield, one showed the updated selection sheet and two included J’Mal beside his illusion. Peak tracked assets fell from 10,574,006 to 10,308,014 bytes.
3. Address St. Ilnius next. Victory can accidentally unlock the desktop Leader list. Check the scripted party at every victory and reload. Make Bruce’s escape and the empty spot beneath the hammer clear of Reese.
4. Compare subtle regional colors using the existing combat artwork. Keep the gold tracery, quiet background and legible HUD. Evaluate real loading costs in the native host before changing cache behavior.
5. Hardware frame rate, amplifier balance, controls, SD speeds, suspend and power events still require a physical Miyoo. Main and Pages, all player data and the original party boat ending remain unchanged.

## 12 December 2026 • v88

### Readable battles and reliable checkpoints

* `f55262c` gives 16 battles a [regional palette](battle-color-v88/README.md) using the original painting. The Western Star, Whisperwood and Dinyar tint the red smoke and leave the gold markings intact. The ARM workflow now checks actual scene pixels against the same algorithm, including an unchanged control at South Road.
* `621aa91` lets Bruce escape before the St. Ilnius impact. [Watch the paired opening](blink-v88/README.md). The statue leaves Reese clear, even in reduced motion. `2256e16` gives [a quick second combat result](results-v88/README.md) its own line and keeps the face visible.
* `e94558d` keeps the [desktop expedition together](leader-v88/README.md) after victory. An exposed Leader selector could send J’Mal away and summon an absent Freya. Reloading keeps the same party and leader.
* `45f2baa` [speeds up late checkpoints](CHECKPOINT_COST_V88.md) by retaining quest flag names. The final save benchmark fell from 12.239 to 3.232 ms on Windows. The cost is 45,524 bytes of retained memory. All 7,376 validation decisions and 753 replay writes matched.

### Verification and priorities

1. [v86](../native/miyoo/audits/ui-v86.md) passed the public ZIP and checksum checks. Nine prior packages passed isolated upgrade tests. Verify v87 and v88 on ARM, test their upgrades and compare the downloads with the exact build outputs.
2. v88 passed 338 desktop and 551 native tests, 765 art frames, 586 declared assets, 3,789 continuous checks, ten chapter ranges, 10,267 battle label associations, 1,775 guide cases and 12,606 browser HUD checks. Tested keyboard, shortcuts, primary and secondary clicks and touch in Edge. Windows SDL reached the original party boat, Continue and Exit. Both checkpoint files and 593 of 649 captured frames matched v87. The other frames show regional smoke (42), Bruce’s opening (3) or combat results (11). The tracked asset peak remained 10,308,014 bytes.
3. Fit all ten ranked entries on the handheld initiative screen. The last actor falls on a separate page in four recorded encounters. Check opening skips, duplicate labels, long names, both dice modes and reduced motion. Give short duels a look at the fighters.
4. Fix the detour loop in Egorian and check single-destination hints against walkable ground. Review the archon, tower defender and druid who stand long after defeat. Compare distinctive party impacts in the full mix and on a small speaker model.
5. Physical buttons, frame pacing, screen contrast, speaker balance, SD writes, suspend and power remain open hardware checks. No installed game data, startup settings, Onion configuration, theme, main branch or Pages settings changed.

## 12 December 2026 • v89

### A difficult checkpoint and a misleading guide

* `93210fe` offers [Rally and retry](rally-v89/README.md) after a defeat in the ten linked Supply and Fastness fights when the checkpoint has less than a quarter of combined party HP. A real controller route left Freya alone with 1 HP and no resources. Ordinary Retry won none of 4,000 sampled attempts at the summit. It remains the default. Rally raises each low party member to a quarter of maximum without restoring supplies. Edge and the native simulation won after the same 24 attacks and reloaded at Oppian’s rescue. The release probe now plays the one-HP save twice before winning the rematch.
* `517b208` fixes [dead ends](guide-v89/README.md) on both maps. The tailor exit could direct the player in a loop. On 128,441 reachable positions per edition, the fix corrected all 36 misleading bearings and preserved the prior 3,961 detours.

### Combat

* `772194e` shows the [full order](order-v89/README.md) in all 71 recorded initiative reveals, including four with ten actors. Short lineups leave both sides visible. `8fd439a` gives [the angel, Archon and druid](wardens-v89/README.md) grounded poses while the rest of the encounter continues.
* `5fdc165` gives three groups of [melee hits](contact-v89/README.md) distinct sounds. All 10,785 effect times matched. The 474 substitutions added 24,920 bytes of loaded PCM. The full replay had no clipping.

### Verification and priorities

1. [v87](../native/miyoo/audits/ui-v87.md) passed all ten ARM ranges and isolated upgrades from ten versions. Verify the v88 and v89 packages and anonymous downloads in order. Keep the earlier versions available.
2. v89 passed 342 desktop and 559 native tests, 768 art frames, 590 declared assets, 3,789 controller checks, all ten chapter ranges, 10,267 label associations, 1,775 guide cases and 12,606 browser HUD checks. Windows SDL reached the party boat, Continue and Exit. Both final saves and 581 of 649 frames matched v88. The differences were 65 initiative captures and three Barrowood combat frames. Peak tracked assets were 10,332,934 bytes.
3. Check fresh desktop loads, especially old checkpoints. On a cold local server the Remesiana save requested more than 500 MiB of images, many from previous regions. Require story and replay access before deferring any of them.
4. Follow the wind described in the Chronicle in Senara. Compare the sound of the basin at St. Ilnius. Review Jason’s equipment at the end of a spell, Draymus’s casting direction and the reduced-motion replay assertions.
5. Actual Miyoo controls, screen, speaker, clock, SD timings, suspend and power events remain unverified. The original campaign ending, main branch, Pages, saves, theme and Onion startup remain untouched.

## 12 December 2026 • v90

### Wind among the graves

* `61dfe7b` and `edc00b1` let [a gust lift three feathers](senara-v90/README.md) under the Chronicle. The score fades beneath the rustle and rests until A. A fast tap never waits. On reduced motion the cleared field held a single still frame through 122 samples. The St Ilnius basin sounds at the original contact point. The two effects add 57,552 bytes in memory. `6e20153` checks both story cues and `a69b229` gives ARM a separate held reading.
* `50f236c` reduced fresh [desktop image downloads](desktop-resume-v90.md) on a Remesiana Continue from 545.27 to 223.08 MiB. A local Edge trial under a 64 MiB/s cap took 4.16 seconds, down from 10.43. All 496 replay entries and 73 old checkpoints matched on map and sprite draw sources. A failed court download, retry, four stage crossings and restoring the boat bookmark worked.
* `dbbdc49` clears [Rhona and Cimri](porch-v90/jail.png) during the duel without moving the original targets. `4726d59` lets [Jason and Draymus turn](casts-v90/README.md) toward the selected target. At contact Jason returns to his current equipment. A paired replay using the same 640 × 368 background changed only the caster on 42 of 81 sampled frames. All ten primary and backup files matched.
* `27c9335` checks the expected motion and immediate results separately. All four combinations of Quick dice and Reduced motion matched primary and backup hashes within each of 71 routes, including four complete campaigns.

### Verification and priorities

1. The [v88 audit](../native/miyoo/audits/ui-v88.md) records the public ZIP and protected upgrades. Finish v89 and v90 in order. All new section commits are visible together in [campaign-polish](https://github.com/briantfbell/Hells_Vengeance_Game/commits/f681cf454603a16d37e1ab0d16f47f7dc7c9ba33/) and on each version branch. Keep main and Pages untouched.
2. v90 passed 345 desktop and 567 native tests, 768 art frames, 593 declared assets, 3,789 controller checks, ten ranges, 10,267 combat label checks, 1,775 guide cases, 2,304 inventory layouts and 12,606 browser HUD checks. Windows SDL reached the boat, Continue and Exit. Both saves and 645 of 649 captures matched v89. Only the two casts, duel and graveyard changed. Peak tracked assets were 10,537,942 bytes.
3. Next, check why desktop Razelago can stay hidden after the reveal, move diamonds off speakers, compare Loran and Lacall in the hall and sanctuary, and listen for repeated bass figures in the Longacre square, jail and procession. Inspect the pale, flat hand in Shocking Grasp alongside the detailed fire effect.
4. Continue checking the longer route for avoidable pauses and for interaction errors. The campaign ending and the party boat stay intact. Physical controls, display, sound, SD latency, suspend and power behavior still need a handheld.

## 12 December 2026 • v91

### The helm and the brothers

* `6d33744` gives [Loran and Lacall](twins-v91/README.md) different ways of yielding the hall. Lacall falls for good only in the sanctuary. All three new poses share an 81 KiB native sheet. In Chapter 7 the new figures changed 22 of 78 frames. All 15 repositioned values stayed legible.
* `e6309ab` introduces [the helm theme](longacre-v91/README.md). The pipe call in the square breaks off at the empty jail and returns on horn with the rider. The second half of the longer town track carries the hospice bass line. The 19 generated tracks take 10,454,300 bytes in total, down 44 bytes. The two largest playing together still fit in 2 MiB.
* `8bae55a` and `16f49b5` pair [Draymus’s Spectral Hand](grasp-v91/armory.mp4) with twin crackles. The second sounds 228 ms after release. The first visible sparks follow at 233 ms. We sampled 71 frames at each of five positions. Adding sound changed just four releases on the full route and kept all 319 paired images. `97b3dd7` documents the independent count of 1,167,744 consecutive samples through a browser recorder timestamp anomaly.
* `9e3822c` raises thirteen quest diamonds and fixes desktop Razelago after his reveal. `019e25e` adds worn stone steps and a runner at the [council](council-v91/README.md). A v17 checkpoint led to the three conversations, deed, Silent Sentry and transport orders. Both editions kept all 507 objective paths. `5ecf477` and `3ad1cdb` bring test expectations for the Molthune flight and shared town music up to date.

### Verification and priorities

1. The [v89 audit](../native/miyoo/audits/ui-v89.md) records public download and protected upgrades. Verify v90 and v91 on ARM, publish each passing package and check its public contents.
2. v91 passed 350 desktop and 573 native tests, 771 art frames, 594 assets, 3,789 controller checks, ten chapter ranges, 10,267 combat label checks, 1,775 guide cases, 2,304 inventory layouts and 12,606 browser HUD checks. Keyboard, gamepad and touch reached combat. Windows SDL reached the boat, Continue and Exit. Peak tracked assets were 10,557,920 bytes.
3. Both saves and 640 of 649 captures matched v90. The nine differences were one cast, five quest diamonds, two council views and Lacall’s nameplate. Reserving room for the new fallen silhouette moves the label two pixels right while he is standing. It stays clear of his figure.
4. Next, time the four late-game save previews, compare the Arego ambush effects to its narration, and look at the gray bands over J’Mal in the sanctuary. Check how to tell older saves apart in Falco’s residence. Preserve the party boat and keep physical D-pad, sound, SD, suspend and power checks open.

## 12 December 2026 • v92

### At the Inferno Gate

* `149775a` skips earlier chapters when reading [a slot objective](save-preview-v92.md). With four Chapter 66 saves the journal reads fell from 220 to eight and warm median host time fell from 41.2 to 9.6 ms. Both versions validated 1,056 saves across 132 menu cycles. The 73 historical objectives matched full journal attribution.
* `9ba127e` and `093a200` give the [Arego ambush](ambush-v92/README.md) a rolling cloud and two-stage lightning. The bolt follows both targets down, with a separate group impact. Only the new cloud and chain cue names changed in the 21,654-event trace. The native bank gained 41,766 bytes of PCM.
* `43a963f` separates DOMINATED from Reese’s HP. [Six seconds of combat](ambush-v92/inferno.mp4) show the 180-frame sequence through the crossing. The status adjustment changed 101 of 194 captures, all confined to the readout row.
* `21af96d` leaves [Riley’s blue handprint](sanctuary-v92/README.md) on J’Mal and stops his idle motion while he cannot act. Cimri’s portrait clears Freya’s blade. Only four of 78 paired Chapter 7 frames changed. The original initiative, dialogue and ritual outcome are intact.

### Verification and priorities

1. The [v90 ARM audit](../native/miyoo/audits/ui-v90.md) covers 1,205 captures and upgrades from 13 published packages. Verify and publish v91 and v92 separately when their ARM runs pass.
2. v92 passed 351 desktop and 579 native tests, 771 art frames, 596 declared assets, 3,789 controller checks, ten ranges, 10,267 combat label checks, 1,775 guide cases, 2,304 inventory layouts and 12,606 browser HUD checks. Keyboard, gamepad and touch reached combat. Windows SDL reached the party boat, Continue and Exit. Both saves and 642 of 649 captures matched v91. Six Arego frames and one sanctuary frame changed. Peak tracked assets were 10,599,686 bytes. The physical display, buttons, speaker, SD, suspend and power behavior remain open.
3. Next, distinguish four desktop campaigns at Falco Residence, smooth the click when Music wraps to Off, and replace Freya’s sliding walk in the dress outside the Egorian keep. Retest redirection by tapping a speaker’s face during a walk. Check the spell caption that lingers from a previous action at the Inferno Gate. Listen to Guapo’s Wish and watch the Gray Men at Nicolo’s rescue.

## 12 December 2026 • v93

### The keep gates and the return journey

* `eb29616` shows [the saved chapter](return-v93/README.md) in desktop Continue and the slot list. Across 496 replay points and 73 historical saves, eleven groups of identical descriptions from different chapters fell to zero. All 266 entries fit across 38 viewport and input combinations. Two saves within a chapter can still look alike.
* `e59a4f7` [eases native music volume](music-v93/README.md) over 128 samples. Median discontinuity across 72 off and on transitions fell from 2,910 to 48. Outside the transition, 3,330,048 samples from 24 SDL pairs matched.
* `7975309` and `137ea8a` give [Freya a four-direction dress walk](egorian-v93/freya.mp4) and move three quest markers off her route. Desktop shows the civilian contact shadows. Two SDL runs matched across 21 steps and five stops. The street uses 144 KiB less sprite memory and the stored sheets save 132 KiB. Checked 6,020 taps from 1,204 starting points and 18 map states.
* `673d3d1` lets a [tap on a speaker](speakers-v93/README.md) redirect an ongoing desktop walk when the speaker’s face is above blocked ground. Across 113 actors and five display heights the unambiguous misses fell from 256 to 22. All 507 objective routes still match.
* `084c30e` and `8e5df78` show the chapter and location on the [optional Onion launcher](launcher-v93/README.md) and confirm backup recovery only after loading. Checked 24 sessions, 148 previews and 175 locations. The ARM workflow now exercises a corrupt primary with a valid v44 backup and checks the music ramp.

### Verification and priorities

1. v93 passed 357 desktop and 583 native tests, 771 registered art frames, 596 declared assets, 3,789 controller checks, ten chapter ranges and 10,267 combat label checks. Browser keyboard, gamepad and touch reached combat. Checked 12,606 HUD cases, 1,775 guide cases and 2,304 inventory layouts. Windows SDL reached the party boat, Continue and Exit. Both save files and 643 of 649 images matched v92. Two optional launcher panels and four keep views changed. Peak tracked assets were 10,599,686 bytes.
2. Finish the independent ARM and public package checks for v91 through v93. Physical display, sound, controls, SD performance, suspend and power still need a handheld.
3. Prioritize the desktop gamepad overwrite when Right and Confirm arrive together. Retest simultaneous Back and Confirm. Clear the previous action from the Inferno Gate spell captions, separate the pair after Pezzack, distinguish retreat from defeat during Nicolo’s rescue, and let followers settle during dialogue. Listen to Guapo’s Wish and the Silver Star alarm.

## 12 December 2026 • v94

### Deliberate save choices

* `dbe86f1` prevents [one input sample from moving off Cancel and overwriting a save](save-review-v94/README.md). The first prototype missed returns to the original focused button. The final version preserved all files in seven Edge tests with diagonal movement, rapid keys and double Tab. In 48 handoffs, ten double outlines and four missing selections fell to zero. The native event loop also lets a later Back, direction or loss of focus veto a queued A before the write.
* `25fa4ce` follows [all eight actions at the Inferno Gate](captions-v94/README.md). The previous spell and actor no longer carry over. Across 194 paired Windows SDL frames, all changed pixels stayed in the heading, highlight and captions. Both saves and the audio cue trace matched. All 15 distinct captions fit in four Edge layouts.
* `5d182f3` fixes the [Pezzack turn](pezzack-v94/README.md) after the ambush. Shared stops fell from 653 to zero across 555 routes at each of two frame rates. `d4522da` lets [followers stand at ease](dialogue-v94/README.md) during a conversation. Movement and timing matched across 9,132 field samples.
* `cd610e7` gives the [Gray Men](nicolo-v94/README.md) three distinct retreat poses. Nicolo keeps both support frames. The atlas adds 39 KiB for the encounter. Normal and reduced motion finished Chapter 46 at the same 8,056,070 bytes of peak assets.
* `4b7a1e9` brings in [the sanctuary bells for Guapo’s Wish](vyre-v94/README.md). Chapters 33–66 at reading speed reproduced 6,544 events and both saves, with one extra cue. The two tracks use 1,651,104 bytes together.

### Verification and priorities

1. `dd43ca3` draws the load choice in the mine recovery test. Its headless clock had advanced without showing the new selection, so the guard refused to write. With the review shown, SDL returned the same primary file and the same abandoned battle backup after both victory and defeat. Confirmed the earlier [v91 public download](../native/miyoo/audits/ui-v91.md) and 14 upgrade paths. Complete the separate v92–94 ARM and release checks.
2. v94 passed 362 desktop and 591 native tests, 774 registered art frames, 596 declared assets, 3,789 controller checks, ten ranges and 10,267 enemy label checks. Edge keyboard, gamepad and touch ran alongside 12,606 HUD, 1,775 guide and 2,304 inventory cases. Windows SDL reached the party boat, Continue and Exit. Both saves and 640 of 649 captures matched v93. Only two Belde poses and seven Inferno Gate views changed. Peak tracked assets stayed at 10,599,686 bytes. Display, sound, D-pad handling, SD timing, suspend and power still need a physical device.
3. Next, check the toast on the party boat. Keep all six companions present and preserve the closing words, illustration and score. Review the Whisperwood spiders and ettercap, the failed Silver Star bluff, the Menador family illustration, the Fourteenth Stone and the Tathlum giants. Review other scripted combat captions for stale text. Check retries after a lost battle.

## 12 December 2026 • v95

### Recovering after a loss and keeping the company together

* `172287c` protects [Retry and Rally](retry-v95/README.md). A second Edge tab loading Chapter 13 no longer takes over a Chapter 15 retry. A failed read during defeat used to put six downed heroes on the field and allow an automatic write. The native game restores the last validated party in memory, blocks replacement of an unreadable checkpoint, and still allows independent manual saves. In SDL, Freya returned on one HP. A manual slot retained that party. The original primary then restored normal saves and the Rally rematch reached the parapet rescue.
* `45aa175` and `33e879f` keep [slot feedback and HP](slot-notices-v95/README.md) with the right selection. The load and replace previews were the only changes in 57 player screens. All 73 historical saves kept names beside their values. A second line shows a slot result while a checkpoint error is visible.
* `4af1b78` gives [both spiders and the ettercap](webs-v95/README.md) distinctive grounded poses. The Whisperwood retained 9,220,358 bytes of peak assets. Across 659 sampled battles and 5,238 actors, 15 actor images changed.
* `1febf62` sounds [the Silver Star alarm](silver-star-v95/README.md) on a failed bluff. Across 120 mixer pairs there was no clipping. Two extreme double presses lost a duplicate confirmation with all four voices busy. The first confirmation and full ring remained audible.
* `67eb2b7` keeps [the party on deck](toast-v95/README.md) through both closing pages, tested across 264 resumed formations. `14750f3` gives four-line story panels a sentence break where possible. Of 1,396 panels, 95 used four lines. Natural page turns rose from 16 to 60. Neither the ending nor its music changed.

### Verification and priorities

1. Full runs passed 366 desktop and 605 native tests, 777 art frames, 597 assets, 3,789 controller checks, ten chapter ranges and 10,267 label checks. Edge keyboard, gamepad, touch and 12,606 HUD checks passed, along with 1,775 guide and 2,304 inventory cases. Windows SDL reached the party boat, Continue and Exit. Both saves and 647 of 649 captures matched v94. Reviewed the two changes at the Crown’s choice and on the party boat. Peak tracked assets grew by the 29,592 bytes of alarm audio to 10,629,278 bytes.
2. The [v93 public build](../native/miyoo/audits/ui-v93.md) passed 16 upgrade paths. The v94 QEMU build passed ten chapter ranges and the load confirmation in the mine. Complete the v94 and v95 release checks. Frame pacing, display, SD access, speaker balance, controls, suspend and shutdown still need hardware.
3. The first v95 candidate passed its route, but a failed file open could still make an occupied slot appear empty at launch or during play. We held the candidate for [the native file fix](storage-v95/README.md). Fourteen of 15 protected scenarios changed files in the old build. The revised reader and writer preserved all 15, with a further 11 checks for ordinary recovery and successful saves. Linux CI also simulates a read error with a writable directory. The [v94 public download](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v94) passed 17 upgrade paths. Prefer the new protections for real saves.
4. Check concurrent desktop play and temporary saves outside defeat. Review Church support and healing feedback, the Hinji escort, the Nidal giants, the Fourteenth Stone, Menador and audio on player exit.

## 12 December 2026 • v96

### Party movement, feedback and keeping a second game

* `5289095` restores [the Angel Knight’s sunburst](angel-v96/README.md) and removes the stray gold pixels below the Ash House guardian. In the new pose her visor stays closed, her shield upright. Both rioters can still flee. Three spare cells kept the Chapter 6 peak unchanged at 7,429,382 bytes. The desktop chapter loads a new 1.58 MiB PNG.
* `6f08387` and `b682942` put [Cimri on screen at the pinning shot](church-v96/README.md) and give the arrow a short wooden impact in both motion modes. The readout shows the acting character and actual HP restored or lost. All 12 captions fit four Edge layouts. The new sound preserved all 71 revised Windows SDL frames and both saves.
* `5f1ac7f` protects the [second browser game](tabs-v96/README.md) when an older tab wakes up. In Edge, one tab went from Chapter 42 to 43 while the other advanced to 14. Continue opened 14, and both the export and Slot 3 restored 43. The check catches a change visible before writing. Simultaneous writes can still race. `0ce757c` prevents [confirming a hidden interaction while following a click or tap](routes-v96/README.md). Seven of 40 routes passed a total of 49 such actions.
* `470cc09` takes [Titus and the watchman through gaps at Hinji](hinji-v96/README.md) across 2,789 formations. `5e76fd8` [staggers the giants at Nidal](cave-v96/README.md). Face overlaps in the 19 entrance frames fell from eight to zero. Reduced motion now shows the whole group behind the Chronicle. Both scenes clear the completed prompt during the entrance.
* `367b5a4` distinguishes the two Covenant arrivals and [returns to Remesiana’s reed at Menador](menador-v96/README.md). The extra music read costs 825,552 bytes. All 2,286 previous timed events and 28 party boat entries matched. `5c9b601` keeps the [march audible between Freya’s duels](duels-v96/README.md). Native already restored all 73 field positions.
* `e0c9f27` [fades one buffer on Exit](exit-v96/README.md). In 16 SDL tests, all player exits reached silence. Median close time went from 20 ms to 63 ms. System quit still closes immediately.

### Verification and priorities

1. Passed 378 desktop and 615 native tests, 778 art frames, 3,789 controller checks, ten chapter ranges and 10,267 label checks in 74 battles. Keyboard, gamepad and touch checks passed in Edge. The matrices covered 12,606 HUD checks, 1,775 guide cases and 2,304 inventory cases.
2. The Windows SDL route finished the party boat, Continue and Exit. Both saves and 639 of 649 frames matched v95. Reviewed the four Ash House frames, three Dusk Square frames, the Hinji escort and both Nidal changes. The pin sound accounts for the 6,176-byte increase in peak assets to 10,635,454 bytes. Packaging checked 598 declared assets.
3. The [v94 public build](../native/miyoo/audits/ui-v94.md) passed 17 isolated upgrades. Check Linux file protection on the v95 ARM build and repeat the upgrade matrix for both builds. Display, speaker, SD latency, suspend and shutdown still need a real Mini Plus.
4. Prioritize directional input when Riley and the church door are both in reach, HP and captions during scripted turns, the mounted charge at Dusk Square and Freya’s approach to Bolgart. Check the Bellflower Barn elemental’s feet, the opening watch music and mid-battle D-pad selection.

## 12 December 2026 • v97

### On your feet

* `6b0179f` waits for the player to see the [new field prompt](prompt-v97/README.md) when a direction and A arrive together. Checked 102 switches between competing actions and 379 direct approaches over 7,264 steps. `9912cc3` clears markers during [scripted action](staging-v97/README.md). The normal route lost 70 premature A prompts, the reduced route 35. Hinji and Nidal keep their two authored captions. All 753 checkpoint hashes matched on each route.
* `fbec292` follows [scripted combatants](turns-v97/README.md) from windup through impact. The acting character, HP change and conditions now match Viggo, the Warpriest, Malix, the guild, the retreat and the prison wagon. All 16 messages fit four Edge layouts. `73f93c4` explains [healing and revival](healing-v97/README.md) in Details. Tested 6,250 target selections in 1,044 turns across 68 encounters.
* `ca2a3a8` differentiates the [church and gate watches](watch-v97/README.md) on the same bass notes. `5092765` gives [damage and healing dice](dice-v97/README.md) a lower bounce. In the reduced Chapter 27–34 route, tosses overlapping the next roll fell from 142–147 to zero across 355 rolls. Scripted and initiative throws retain their original sound.
* `3e2a6ff` corrects a [Bellflower Barn sprite seam](barn-v97/README.md) visible in 46 of 160 samples. `7359d9b` turns [Freya toward the jail and clears the charge](rides-v97/README.md) at Dusk Square. `0f87604` stages [J’Mal’s fall at the gate](gate-v97/README.md) on the Chronicle line. The wider audit found dedicated art for all 101 downed field actors in 51 groups.
* `6b23c4d` keeps [party portraits and two walking outfits](portraits-v97/README.md) until combat or title. Windows SDL requested 63,058,446 fewer bytes across 389 avoided loads. Captures, saves and peak assets matched before and after this change. Physical storage timing is open.
* `8cb8dc0` lets [desktop hints](hints-v97/README.md) follow keyboard, gamepad and touch. Edge passed control switching, combat, shortcuts and touch. One comparison initially mixed an old reference engine with the current chapter. Restoring its matching reference chapter fixed that run. Refresh the browser after changing builds.

### Verification and priorities

1. Passed 384 desktop and 630 native tests, 778 art frames, 3,789 controller checks, ten chapter ranges and 10,267 label checks across 74 fights. Checked 12,606 browser HUD cases, 1,775 guide cases and 2,304 bag cases.
2. Windows SDL finished the party boat, Continue and Exit. Both saves and 556 of 649 frames matched v96. Reviewed the field marker changes, Dusk Square, the open gate, the Citadel roll and Malix’s spell. Peak assets reached 10,650,096 bytes. The two extra dice sounds account for the 14,642-byte increase. Packaging checked 600 declared assets.
3. The [v95 public build](../native/miyoo/audits/ui-v95.md) passed 18 protected upgrade cases. Check v96 and v97 downloads, ARM screenshots, updates and save recovery. Physical Mini Plus display, controls, speaker, storage timing and suspend remain open.
4. Prioritize stalled desktop map loading and recovery, the readability of four and five enemy names, lamp reflections at Kintargo, and missing sound during Pezzack and the barn collapse. Measure the longest battles before changing the pace.

## 12 December 2026 • v98

### The crossing

* `2ba9837` and `31e7f2f` tie the [Kintargo card](docks-v98/README.md) to the actual checkpoint. Tested a full disk, a protected read failure, manual slot recovery, retries and backups. Guide checks exposed a stray line behind the map. The card now clears for all four menus.
* `93bbe45` fits [enemy names and full HP](names-v98/README.md) above four or five opponents with hand-lettered figures. Across 734 crowded frames, 2,869 of 3,070 headers use the authored full or short name, up from 1,038. Only rows 23–44 changed during 20 paired D-pad selections.
* `44359e4` shortens the tumble for [Quick dice](quick-v98/README.md). Six accelerated campaign replays retained all 2,299 results and both checkpoint files. A run fell from 4,896 to 4,629 simulated seconds. In Edge, 19 results held at least 330 ms.
* `916305d` breaks the [harbor lamp reflections](quay-v98/README.md) across the water. `53e92f0` warms the [Uskwood hearth](hearth-v98/README.md) until the scripted blaze. Paired runs left reduced motion still. `c4fd58a` gives [Pezzack and the barn](fire-v98/README.md) distinct cues. Checked 120 mixes for clipping, 12 Edge replays and 73 paired SDL frames.
* `843d04b` reserves space around [Bob in the cellar](cellar-v98/README.md). Fifteen approaches left him visible, including the pose where Reese covered 145 pixels. Checked 965 steps and 100 legacy positions in both editions.
* `cb46dac` loads [desktop chapter maps](loading-v98/README.md) together and allows an immediate retry after a failed transfer. Compared 18 file sets and injected 12 failures and cancellations. Adding 65 ms per request saved about a second across three stages. The local difference was 5–8 ms.

### Verification and priorities

1. Passed 387 desktop and 642 native tests, 778 art frames, 3,789 controller checks, ten chapter ranges and 10,267 label checks across 74 battles. Browser checks covered 12,606 HUD, 1,775 guide and 2,304 inventory cases, plus shortcuts and changes of input.
2. Two full Windows SDL runs reached the party boat, Continue and Exit. Both checkpoints matched v97. Compared 649 captures with 170 differences, then 649 identical frames after the menu correction. Inspected Kintargo, Sethic’s cellar, the Armory, the Uskwood Inn and Dinyar. Peak tracked assets reached 10,723,878 bytes. The three additional sound effects account for 73,782 bytes. Checked 603 declared assets.
3. [v96](../native/miyoo/audits/ui-v96.md) and [v97](../native/miyoo/audits/ui-v97.md) passed public download and protected upgrade tests. Check v98 on ARM and from the public ZIP. Mini Plus display, speaker, D-pad, storage speed and suspend still need a device.
4. First protect the newer checkpoint if an older browser tab fails to load it, and ensure Export captures the intended game. Use one tab until verified. Next check stale desktop scripts, the Remesiana pier boundary, continuity of the Egorian score and shared battle poses.

## 12 December 2026 • v99

### Back to the harbor

* `1cd659d` identifies a [missing desktop script](DESKTOP_SCRIPT_LOADING.md) and offers Reload game. Cached Chapter Six movement code works in both directions across the pose rename. Edge passed eight missing-script recoveries and 13 revised combinations, including partial updates and offline copies.
* `87674e4` protects [Continue and Export](CONTINUE_AND_EXPORT.md). A failed Load checkpoint in the older tab used to authorize an overwrite on exit. Reproduced it with two parties and verified the surviving position in a fresh third tab. Eight integrated Edge scenarios passed, including cancellation, denied reads, a competing write during loading and a dialogue export. This guards against observed changes. The browser cannot combine reads and writes in different tabs into one transaction.
* `5a915c5` keeps the party on the [Remesiana pier](pier-v99/README.md). Compared 1,683 steps per edition, 385 restores and 612 route probes. Four paired SDL runs retained both save files. `94aba24` adds a [small swell](tide-v99/README.md) against the posts and steps. Fixed a one-pixel contact with the east post. All 160 revised frame pairs changed only over water.
* `5f8dc5e` lets [Egorian’s score](city-v99/README.md) play across two returns to the salon. The harbor theme returns for Brado. The integrated SDL runs matched all 125 frames and both saves with two fewer loads, saving 2,095,720 bytes of WAV requests.
* `742eea6` returns to the menu after a successful second [party-boat checkpoint](BANQUET_RECOVERY.md). With permanent simulated ENOSPC or EACCES, Windows SDL retained both files, stayed aboard and selected Cancel before a possible exit. Normal play and a single interrupted write reached the menu. The final cards and story are untouched.
* `2b8a121` keeps [desktop target markers](targets-v99/README.md) clear of large enemies’ names and their neighbors. All 195 enemy positions passed at 16 phases. `a3ef527` distinguishes the [three Armory rangers](rangers-v99/README.md) by their hoods, collars and headband through turns, strikes and falls. Chapter 8 uses 36 KiB more tracked assets. Both saves matched at both motion settings.

### Verification and priorities

1. Passed 395 desktop and 649 native tests, 778 frame checks, 3,789 controller checks, ten chapter ranges and 10,267 label checks across 74 battles. Passed 12,606 browser HUD, 1,775 guide and 2,304 bag cases. Verified the manifest of 603 assets and rebuilt all 432 cached images after the change to the preparation script.
2. Windows SDL reached the party boat, Continue and Exit with both checkpoints byte-identical to v98. Only six of 649 captures changed, two in the Armory and four in Remesiana. Peak tracked assets remained 10,723,878 bytes.
3. [v97](../native/miyoo/audits/ui-v97.md) passed the public ZIP and upgrade checks. Verify v98 and v99 on ARM and from the public downloads. Test physical buttons, display, SD latency, sound and suspend when a handheld is connected.
4. Prioritize the old MISS still visible during fast rolls, enemy labels spread across the gaps in sparse formations, failed volume saves, the repeated march and distinguishing pirates. Measure replay memory and check the contents of a portable desktop ZIP before publishing.

## 12 December 2026 • v100

### Knowing who acted

* `a2194df` clears [old results](results-v100/README.md) as the next roll settles. In three paired campaign runs all 5,988 events and timestamps matched per pair. Stale figures at the end of a throw fell from 708 to zero in Reduced motion and from 380 to zero with Quick dice.
* `371ab60` and `edc3d5b` reserve the [full stride](labels-v100/README.md) for sparse Miyoo fights. Across 2,904 frames, 278 side switches and 138 abbreviated names fell to zero. An additional spacing pass keeps three-enemy labels at least eight pixels clear of the midpoint between neighbors.
* `0d11383` follows [each pirate](pirates-v100/README.md) across the courtyard, the attack and the fall. `5de6b8d` gives [El Guapo](pezzack-v100/README.md) a three-pose performance with empty hands at Pezzack. The boarding fight retains its costumes. The extra strips and new gloves fit the existing chapter peak.
* `cb64d02` gives the [first battle march](march-v100/README.md) a horn answer and four bass phrases. Twenty-two Windows mixer checks found no clipping or extra buffer requirement.
* `cfe7bc4` marks [temporary preferences](settings-v100/README.md) independently from Quick dice and keeps focus on the chosen row. Verified in Edge with full storage, denied storage and a successful retry. A Windows SDL build with simulated write failures retained both checkpoints.
* `1ae4a27` preserves [J’Mal’s dose](tower-v100/README.md) before the manticore opening. Both versions won 32 paired encounters. The number of wins ending without potions fell from 31 to 13 under the same controller policy.
* `3d8261c` builds the [offline PC package](PC-PACKAGE.md) from a frozen commit. In Edge, imported a Chapter 66 export from an earlier folder, reloaded, continued on the party boat and launched all five studios.

### Verification and priorities

1. Passed 402 desktop and 657 native tests, 778 sprite frame checks, 3,789 controller checks, ten chapter ranges and 10,267 label checks across 74 battles. Passed 12,606 browser HUD, 1,775 guide and 2,304 bag cases. Verified 603 assets, strict ARM compilation and the PC packager’s 20 rejection cases.
2. Windows SDL reached both original cards, Continue and Exit with both saves byte-identical to v99. Of 649 captures, 97 changed. Only Pezzack and three Rachikan courtyard views had a changed pixel below row 174. Checked the new positions against Nicolo, Fex’s allies and the church support. Peak tracked assets remained 10,723,878 bytes.
3. [v98](../native/miyoo/audits/ui-v98.md) and [v99](../native/miyoo/audits/ui-v99.md) passed public ZIP and protected upgrade checks. Verify the v100 ARM and offline PC packages from their public downloads. On a real handheld, check motion, label spacing, SD latency, audio, suspend and button feel.
4. Next, check the transition into Guapo’s invitation, revisit memory after a long local replay session, review urban lighting and test keyboard and controller focus through nested panels. Preserve the full party-boat scene and both closing cards.

## 12 December 2026 • v101

### By lantern light

* `482a766` fits the [Tathlum journal and map list](journal-v101/README.md) on two complete screens. On PC, `bde5ee4` makes all three [notes and the passage prompt](planning-pc-v100/README.md) readable. `75b94cd` returns the player to Load game after Back.
* `16f032d` carries the [Covenant music](invitation-v101/README.md) from the first plan through Guapo’s invitation. A comparison of 914 events found no timing changes. The original party-boat recording and both closing cards remain.
* `35c35da` and `d8dee67` align [Kintargo and the interiors](lamps-v101/README.md) with their painted light sources. Inspected 144 interior frames and 4,000 shadow placements. The three shelter visits now share one light mask and save 25,900 bytes.
* `9fc109e` requires a visible [potion recipient](potion-v101/README.md). `fa1d3ed` protects [unseen pages](pages-v101/README.md) between frames. On eight paired Windows SDL routes through Chapter 33 all 51 encounters and 16 primary and backup files matched with ordinary inputs.
* `d58604f` and `cc7863c` release old [local PC maps](replays-v101/README.md). A paired Edge sweep drew the same images across 496 replay states with 116 fewer loader references at the boat. Memory at the title fell by 142 MiB in that run. Peak usage varied.

### Verification and priorities

1. Passed 407 desktop and 665 native tests, 778 sprite frame checks, 3,789 controller checks, ten campaign ranges and 10,267 label checks across 74 encounters. Passed 12,606 browser HUD, 1,775 guide and 2,304 bag cases. Strict ARM compilation and all 602 declared asset checks passed.
2. Full Windows SDL replay reached both closing cards, Continue and Exit. Both checkpoint files matched v100. Twelve of the 649 captures changed. Checked the journal, armory, cold refuge and Kintargo in context. Peak tracked assets remained 10,723,878 bytes.
3. Verified all 515 files of the [public PC v100 download](pc-v100/README.md). In a separate offline Edge lighting audit, local canvas read restrictions silently removed field flicker, title highlights and regional battle colors. Restore these without asking players to change browser security. Keep hosted play and Reduced motion intact.
4. Finish public ARM and protected upgrade checks. Test the lamps, reading pace, SD latency, audio, suspend and rapid presses on physical hardware when available. Next, revisit Cimri at the church and Rhona at the jail, the Fort Estazano creature sounds and the early chapters’ remaining light placements.

## 12 December 2026 • v102

### The flank and the feint

* `e62fce7` restores [lighting from a local PC folder](offline-v101/README.md) with a baked sheet. The [PC v101 download](pc-v101/README.md) includes the fix. Verified 517 files and imported a v100 save. [Miyoo v101](../native/miyoo/audits/ui-v101.md) passed 24 protected upgrades and a public download check.
* `9186df2` and `168c7fe` give [Cimri a directional attack and a brace](cimri-v102/README.md). Checked 756 combinations of actor poses and 12,740 placements of the strike marks. `8367e47` stages the [jail duel](jail-v102/README.md). `f85b062` carries the [same costume into the rescue](rescue-v102/README.md). The earlier jailbreak stays intact.
* `a470863` clears [stale combat numbers](support-v102/README.md) after a 400 ms minimum. `3b517fb` shows [Sneak Attack eligibility](sneak-v102/README.md) for the selected foe. In 4,680 simulations, 1,828 charges went to attacks with no extra die and the same dice as Attack. The display left the underlying results unchanged.
* `1a1c949` gives the [manticore at Fort Estazano](manticore-v102/README.md) a growl and a three-part rattle. `8c2ae66` separates [page turns from decisions](dialogue-v102/README.md). The four full simulations each kept all 79 answer cues. None of 44 additional native mixes clipped.

### Verification and priorities

1. Passed 417 desktop and 675 native tests, 778 sprite frame checks, 3,789 controller checks, ten campaign ranges and 10,267 label checks across 74 encounters. Passed 12,606 browser HUD, 1,775 guide and 2,304 bag cases. Strict ARM compilation and all 607 declared asset checks passed.
2. The full Windows SDL run reached the party boat, Continue and Exit. Both checkpoints matched v101. Of 649 frames, ten changed. Six show J’Mal’s skill status, three cover the church or jail and one clears Reese’s prior −12 at the Inferno Gate. Peak tracked assets reached 10,772,302 bytes. Chapters 7 and 8 passed separately with ordinary and reduced motion.
3. Finish native ARM, protected upgrades and public download checks. On hardware check speaker balance, rapid presses, cold launches, sleep and SD stalls. Inspect the opening bell-rope loop, the light on Longacre’s pews and Kantaria’s repeated inns, and the cost of reading the same field music again after battle.
4. Revisit the guard’s idle motion and Rhona’s departure. The current shot puts Cimri at her feet during the carry line. Party members can partly obscure the dropped figure. Preserve the existing footprints, saves and interaction timing.

## 12 December 2026 • v103

### The rescue and the road home

* [Miyoo v102](../native/miyoo/audits/ui-v102.md) passed 25 upgrade tests. The public ZIP, checksum and release tag matched the tested build.
* `9781872` and `c719f8a` put [light on painted lamps](lamps-v103/README.md) in 18 rooms and keep earlier scenes optional in standalone chapter tests. In Windows SDL, 133 of 133 sampled light sources responded, up from 34. All 72 reduced-motion views were unchanged. Paired local and hosted Edge screenshots differed at 25 pixels by one channel level. `2fe26e1` adds [two original hearth animations](hearth-v103/README.md).
* `00e795c` resolves [the Silver Star rope loop](silver-star-v103/README.md). Checked both ways back to the shop and all three encounter sizes. A gamepad run with 186 events reached the Western Star. Older saves can still need one decision at the rope.
* `ee87d78` and `1fb9540` change [the patrol](patrol-v103/README.md) in 18 battles and on the street. Overlap fell from 385 pixels to eight. The two Chapter 11 runs kept all previously reachable tiles and identical checkpoints. `4514b08` stages [Rhona’s escape](carry-v103/README.md). A new shared cel fits inside the existing sheet. All 1,120 tested approaches left the carry and landing unobstructed.
* `2cd9167` keeps [field music through battle](music-return-v103/README.md) when memory allows. The replay skipped 65 reads and 51,525,772 bytes. Sample comparisons at two volume and timing schedules matched. The median measured return with a simulated 120 ms read penalty fell from 127.59 ms to 5.92 ms. Actual SD timing needs a physical test.

### Verification and priorities

1. Passed 422 desktop and 687 native Node tests, 778 sprite frame checks, 3,789 controller checks, ten campaign ranges and 10,267 label checks across 74 encounters. Passed 12,606 browser HUD, 1,775 guide and 2,304 bag cases. Strict ARM compilation and all 605 declared asset checks passed.
2. The Windows SDL run finished all 66 chapters, Continue and Exit. The two checkpoints matched v102 byte for byte. Compared all 649 captures. Seventy changed, including firelight, the revised guard poses and their street spacing. Reviewed the broken church, burning jail and Citadel Dinyar in the integrated build. Peak tracked assets stayed at 10,772,302 bytes.
3. Stopped the initial ARM workflow when the Windows log showed 24,738 reads of one sleeve. Corrected the scope, checked all 649 captures and both saves against the first run, and added a check to the ARM runner. The file now loads 17 times. Finish ARM runs, protected upgrades and public download verification. Still check SD timing on battle exits, cold and resumed starts, button rollover, speaker balance and suspend on a physical handheld.
4. Revisit the difference between the two title screens. Verify the church diamonds follow available actions and the Chapter 3 detours point to present characters. Listen for quiet gaps at the jail and the Whisperwood watch. Review the Chapter 47 crowd and J’Mal’s movement during the search.

## 12 December 2026 • v104

### Through the gate

* `f2d174f` moves [the church diamonds](aisle-v104/README.md) to the reachable aisle and altar. `3734493` fixes [Ash House detours](longacre-v104/README.md) and keeps Cimri at the jail after the deputies fall. Compared 96,680 reachable cells per edition across 159 replay starts and 275 action states. Both campaigns kept the same passability and action IDs. Two older checkpoints finished their chapters.
* `401dee1` and `f94be28` bring [firelight, a centered prompt and clearer focus](title-v104/README.md) to the opening. START then Y opens settings and manual saves. On a clean card, A on the menu leads straight to the choice of hero. The handheld still favors Continue when storage is unavailable. The optional startup selector keeps its own behavior.
* `4ebf87c` fixes a PC startup failure caught by loading the new title with a cached earlier engine. Normal hosted and offline art matched in 32 paired Edge frames. The 96 Windows SDL animation samples touched at most 272 pixels each.
* `171562b` adds [two fire approaches](embers-v104/README.md) from a single 29,768-byte recording of synthesized coals. The 66-chapter audio comparison kept 19,598 events and added two. With the corrected patrol sleeve and normal effect loading, the mixer reused 67 field tracks in 73 returns. A stress test with all effects loaded up front reloaded Woodland once more than before.

### Verification and priorities

1. Passed 426 desktop and 698 native Node tests, 778 sprite frames, 3,789 controller checks and ten chapter ranges. Passed 10,267 associations in 74 fights, 12,606 browser HUD, 1,775 guide and 2,304 bag checks. The Edge keyboard, touch and gamepad replays passed. The Windows SDL interface exercise covered 80 pages and 171 captures. Strict ARM compilation and all 606 asset checks passed.
2. The complete Windows SDL replay reached the party boat, entered Continue and exited. The two saves matched v103. Changes in five of 649 captures were confined to the two boot screens, title, menu and broken altar. The new repeated-read check passed all 75 combat backdrops. Tracked assets reached 10,802,026 bytes and the patrol sheet loaded 17 times.
3. Check ARM runs, release contents and upgrades. Hardware priorities remain physical D-pad rollover, speaker levels, suspend, exit and SD access. Compare the first and returning menus on a physical screen.
4. Follow up the missing figures at the Inferno Gate, Corrine’s departure and the Night of the Pale. Check the search, Mysterio’s audience and the weight of the coffin landing in Molthune. Prepare the next offline PC release with the same changes.

## 13 December 2026 • v105

### The Great Mysterio

* `30750c5` gives [J’Mal a kneeling search](pale-search-v105/README.md) and a surprised glance at the Queen. `afec149` gives [the Great Mysterio](pale-show-v105/README.md) a greeting, a flourish, an audience and a bow. Reviewed 180 paired frames and checked 1,896 poses and placements.
* `58a58f5` and `83bd6d6` keep [Fex and Razelago](gate-v105/README.md) visible during their exchange, gone for the ambush and back when Jason reveals them. `2ccd1c6` puts [Corrine at Egorian’s south gate](guide-v105/README.md). The 4,416 possibilities per edition included parties that saved at her new position.
* `8e18efa` draws [the paladins’ two combat orders](reclamation-v105/README.md) separately in eight fights. A previous swing crowded the labels. The final gestures cleared 5,704 samples per renderer with no font or placement changes. `44c2270` adds [Molthune’s growl, portals and landing](molthune-v105/README.md) with 16,936 bytes of new sound. Matched the cues to the story under both motion settings and checked 375 native mixes.
* `f202ce7` fixes [Enter restarting a chapter after walking](focus-v105/README.md) on PC. Six Edge runs brought the whole field back into view, entered the Silver Star or opened Pause and returned control to the player. The PC builder passed its 20 rejection checks.
* [Miyoo v103](../native/miyoo/audits/ui-v103.md) passed the public download and 26 protected upgrade checks. `069d66d` records its ARM evidence.

### Checks and next priorities

1. Passed 434 desktop and 709 native Node tests, 496 replay entries, 778 frames, 3,789 controller checks, ten chapter ranges and 10,267 label associations across 74 starts. The Edge input routes, 12,606 HUD, 1,775 guide and 2,304 bag checks passed. Strict ARM compilation, 609 packaged asset checks and the Windows SDL mixer continuity and recovery tests passed.
2. Completed the Windows SDL campaign, Continue and exit. Both save files matched v104. Of 649 captures, two changed at the Inferno Gate and the Great Mysterio’s reveal. Tracked assets peaked at 10,859,718 bytes plus 3,686,400 in framebuffers. All 75 combat backdrops passed the repeated-load check.
3. Verify the standalone PC game against a v101 export and the native candidate in ARM emulation. Prioritize the physical controls, speaker, SD latency and suspend on a real device.
4. At the altar, keep J’Mal down until the story restores him and give Viggo room to be seen. Check landscape touch controls while the field fills the available height. Test lossless trimming of transparent walking art, then listen through the long cavern sections.

## 13 December 2026 • v106

### Reading the next turn

* `b219ec0` marks [Guard and Phase](defense-v106/README.md) beside HP. `c2a4de8` and `ca35281` count [Smoke Bomb rounds](smoke-v106/README.md) through the final command. A two-digit round pushed the duration onto a second line beside El Guapo’s name. The shorter heading fits. A separate width check caught the 14-character subtitle on the smallest PC card. The count now fits in 12 characters.
* `2ecc00b` stops the [Bellflower forecast](boarding-v106/README.md) at the rescue. Of 180 seeds, 68 had shown someone acting in a nonexistent next round. `2802cf4` shows [healing before a strike](plans-v106/README.md) and updates cleric plans for fallen targets or allies. The survey covered 12,600 fights, including 191 channels by Allamar. The actual turns and effects are unchanged.
* `05d2e57` stages [J’Mal’s reply at the altar](altar-v106/README.md). `712bc23` gives [the shopkeeper](shop-v106/README.md) a glance, a warning and a shout. Checked 720 altar positions and 2,000 shop configurations, both threats, both altar choices and reloading. All eight new poses are drawn from the same pixel runs on both platforms.
* `456fa5e` adds [pipe and reed to the Cavern loop](cavern-v106/README.md). Checked the seam, 240 music returns and 132 mixer combinations per version. `8fd262d` trims [four walking sheets](crops-v106/README.md). The isolated comparison saved 66,063,816 requested bitmap bytes in one full replay with 649 identical images.
* `9abe0e3` fixes [touch interaction while walking](touch-v106/README.md) and places controls beside the field when space allows. `fa95fc3` records [PC v105](pc-v105/README.md) and the v101 import. [Miyoo v104](../native/miyoo/audits/ui-v104.md) and [Miyoo v105](../native/miyoo/audits/ui-v105.md) both passed public download checks and 27 and 28 protected upgrades respectively.

### Checks and next priorities

1. Passed 441 desktop tests, 717 native Node tests, 496 replay entries, 778 art frames, 3,789 controller checks, ten chapter ranges and 10,267 label associations in 74 starts. Edge shortcuts and touch, 12,606 HUD checks, 1,775 guide checks and 2,304 inventory checks passed. The ARM objects compiled with warnings treated as errors. All 612 declared assets passed.
2. In the Windows SDL campaign, Continue and exit passed. Both saves matched v105. Of 649 captures, 22 changed at the defense badges, one at the Bellflower objective and one at the altar. Tracked assets peaked at 10,859,718 bytes plus 3,686,400 for framebuffers. The backdrop check passed 75 loads.
3. Verify the ARM candidate, upgrade and public archive. Hardware priorities remain button timing, SD latency, speaker balance, sleep and shutdown. Test a quick direction and A on every Pause action that abandons progress. Check the music and clock when SDL reports a hidden application.
4. Revisit the Western Star spyglass, directions to Riley on the hill, Lencia’s music and the timing of the initiative screenshots. Prepare another offline PC package with the touch and combat changes after integration.

## 13 December 2026 • v107

### Finishing the playability pass

* `c62629a` waits for the player to see [Load, Main menu or Exit](pause-v107/README.md) before accepting A. Up and A in the same event group once exited the Kantaria mine fight. Three real-time Windows SDL cases now stay in battle until a fresh A. The inventory case also checks canceling a potion roll by deliberately loading.
* `c2ce6d9` holds [the scene clock and mixer](hidden-v107/README.md) on SDL visibility loss. The hidden window continued polling events but stopped drawing. A simulated 620 ms delay previously advanced the first frame by 350 ms. Returning now discards that time.
* `65ab992` gives [Riley’s clue on the hill](hill-v107/README.md) priority over the optional chat at 12 more positions. The 496 replay entries and 623 recorded stops covered 289,307 position and state combinations per edition. The native simulation reached all 1,140 advertised targets tested, including nine which required a correct answer.
* `bbae811` fixes [a repeated load after a late sync error](retry-v107/README.md). On the earlier build a retry wrote Chapter 3 to both checkpoint files. On the revised executable the new party reopened in Chapter 3 and the old Chapter 66 party remained recoverable. The change cannot guarantee recovery from media damage or power loss.
* `747c955` and `54a6de6` correct the replay evidence. Nine initiative screenshots had been taken after a guarded opening and showed the next command instead. All 69 named pairs now show different screens. The test driver lets the dice settle before pressing A. This changes the timing of later screenshots without changing player controls or waits.
* `49351ad` prepares the standalone PC archive for the Riley, touch, combat and presentation work since PC v105. All 20 negative package tests passed.

### Release checks and stopping point

1. Passed 442 desktop and 721 native Node tests, 496 replay entries, 778 sprite frames, 3,789 controller checks and ten independently loaded ranges. The geometry sweep covered 10,267 label associations over 74 starts. Also passed keyboard and touch routes, 12,606 combat layout checks, 1,775 guide cases, 2,304 inventory cases, strict ARM compilation and 612 asset checks.
2. The final Windows SDL run reached the party boat, continued and exited. The save and backup matched v106. All 649 captures matched the run before the late write correction. With the same initiative timing, Riley’s hill was the only frame that changed from the earlier control. Verified all 75 combat backdrop loads. Tracked assets peaked at 10,859,718 bytes plus 3,686,400 for framebuffers.
3. Running `node scripts/campaign-pressure.cjs 500` with injuries and remaining supplies carried forward produced the following completions. The first figure uses basic attacks. The second uses specials and healing below 45% HP. Supply through Fastness finished 363 and 492 times, Barrowood 500 and 500, Tathlum through Dark Rain 500 and 500, Dinyar through St. Ilnius 493 and 496. These are strategy samples from the same starting saves. Leave encounter values alone pending human feedback.
4. Both public ZIPs and the upgrade checks passed. General polish stops here. The highest-value next evidence is a physical Mini Plus playthrough. Check cold boot, D-pad and face buttons, readable text, speaker balance, a manual save and restart, returning from sleep, and a crowded battle. Record chapter, location, lead and last input for any stall. Flag confusing prompts and long turns even if the story advances.
5. The story still closes aboard El Guapo’s party boat. No published continuation was established. Defer optional spyglass and captive poses, the empty display case at Narikopolus Manor and the music reprise until the playtest identifies a need.

### Published and ready for playtesting

[Playtest guide, downloads and comparisons](PLAYTEST-v107.md) · [PC v107](pc-v107/README.md) · [Miyoo v106](../native/miyoo/audits/ui-v106.md) · [Miyoo v107](../native/miyoo/audits/ui-v107.md)

* Both v107 releases use [4da5336](https://github.com/briantfbell/Hells_Vengeance_Game/commit/4da533682155023e4a06889495a3cbacb7e0023f). Fresh public downloads matched the tested bytes and their checksums. The 634 Miyoo entries and 517 PC entries passed verification. The v106 and v107 upgrade runs preserved all 20 protected files across 29 and 30 prior releases respectively.
* One uninterrupted Edge route passed through all 66 chapters and 70 initiative screens in 8,168 keyboard presses. The title offered Continue in Chapter 66 and the saved party held the completion flag. The run used reduced motion and an accelerated browser clock. A separate offline test continued from a PC v105 export.
* The [v107 ARM run](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49075411837) passed ten chapter ranges and the focused checks under QEMU. Its 1,209 captures include the initiative dice, the hill objective and the original ending. Use the [device checklist](PLAYTEST-v107.md#what-to-play-next) for the next cycle. Physical hardware remains untested.
* The combined `campaign-polish` history includes the commits from all 31 development branches. The public site still serves the original `main` branch. Stop here for player feedback.

## 15 December 2026 • v108 in development on main

### Casting, combat music and sound

The v107 desktop and Miyoo tags resolve to the same source. All 396 commits from the last campaign branch are on `main`. The earlier branch names below are historical.

* A spell now builds at the caster's hand, crosses the battle and blooms at the original impact. Maximize calls up a horned crest. Mending opens a pair of feathered fans. Phase, mental attacks, lightning, thorn volleys and the fatal spell have their own silhouettes. The two renderers share the drawing code. Existing frame strips, damage timing and the 120 ms reduced-motion action remain available.
* Nine major battles have their own score. Church interiors now lead into the sanctuary music. The 64 sound effects include separate cast, contact and movement sounds. Contact still belongs to one callback at 62% of the action.
* Checked staged casts in Edge and the native Windows SDL host. Reduced the crest's overlap with the burst, bounded the light and checked that drawing leaves the dice and inventory alone. At full music and effects settings the simulated campaign mix stayed within 16-bit range in four callback alignments. Physical speaker response still needs a listening pass on the device.

### Physical combat, the gallery and the Wish

The combined desktop and native pass gives each attack a windup, a brief extension through contact and a recovery. The active pose faces its target, including on the far side of the handheld. Normal and critical strikes, dodging, blocking and falling read differently. In the gallery, the case empties after the theft. In Vyre, El Guapo steps clear of the cot. Night fires share a new layered animation behind the actors.

[See five spells in motion](spells-v108/README.md) · [Listen to the score and effects](sound-v108/README.md) · [Compare the story scenes](world-v108/README.md)

All 449 desktop and 730 native Node tests passed together. Packaging now targets one v108 release per platform. The next checks are continuous play, an independent review, the ARM campaign, isolated installation and public download verification.

### Release qualification

The first combined campaign census caught 95 samples where a sprite crossed a label or a label was too close to the next enemy. Limit enemy recoil under the name row and allow extra room on the outside of the three-unicorn formation. The census now reads the same mirrored bitmap columns as SDL. All 74 encounter starts, 3,638 samples and 10,267 label associations passed on the rerun.

An independent review also found a quiet 36 ms pickup missing at the end of the Judgment loop. The mixer now wraps it across the downbeat, matching the reference sample for sample. The final local suites passed 449 desktop and 731 native tests. [Compare eleven attacks](attacks-v108/README.md).

### Published and verified

[PC v108](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/desktop-v108/Hells-Vengeance-PC-v108.zip) and [Miyoo v108](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v108/Hells-Vengeance-Miyoo-UI-v108.zip) are separate GitHub prereleases from [the tested main commit](https://github.com/briantfbell/Hells_Vengeance_Game/commit/481b3634f1a34899f29f21d21392edab80ab38fd). Each anonymous download matched its SHA-256, source and tested archive. The previous 42 tags, 42 releases and 76 assets are intact.

The standard-motion Edge run used 8,216 keys and recovered from two defeats at Fastness Summit. It reached the party boat and saved completion. The full Windows SDL simulation recorded 3,808 passes. [ARM qualification](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49671335991) passed the ten chapter ranges, input, save, sound and presentation checks. Each of 31 isolated Miyoo upgrades preserved 20 protected files.

The independent review cleared the corrected renderings, score and combat. No known material issue remains within the tested environments. Physical controls, SD writes, display, speaker and headphone output are still unverified. [Installation, comparisons and evidence](PLAYTEST-v108.md).
