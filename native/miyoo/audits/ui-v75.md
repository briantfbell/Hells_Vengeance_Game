# Passed Miyoo UI v75 build audit - follower restoration

Date: 2026-11-29. Final read-only package verification passed; published as a separate Miyoo prerelease.

The desktop combat engine stages the actual party actors in arena coordinates. Native exploration kept these coordinates. Reese's mine/cult cell and Reese/J'Mal's Perimeter Fort cells are isolated outside the walkable component. All six actors remain in the roster. Docks have no combat staging; Fastness explicitly reseeds the party.

The native bridge captures committed world poses before source startBattle runs. Once combat ends it restores only still-present actor objects, before aftermath callbacks and saves. Epoch, scene or trail changes discard stale poses, preserving explicit source placement, assigned rosters and retry recovery. Mid-step captures use committed grid cells and clear transient input. Health, inventory, outcomes and source startBattle remain unchanged. No desktop changes or save migration.

Validation:
- 362/362 native regressions across 94 files; 196/196 desktop regressions. Three sustained-follow tests failed on v74. All seven targeted comparisons and nine lifecycle guards pass after the fix.
- Uninterrupted 66-section controller campaign: 175 scenes, 213 visits, 74 battle starts/71 kinds, 647 snapshots and 3,787 assertions. All 73 source aftermaths plus 1 explicitly classified checkpoint recovery return the correct assigned party to connected passable cells. The recorded route is covered, not every optional branch.
- All 72 historical/current checkpoints load and render. Source inventory matches 97 hashed inputs and the 101-script contract.
- Actual ARM chapter66, ending/planning images, fresh primary/backup/large-save recovery, corrupt-save rejection, five profile processes, audio/battery/font/rotation foundations and retained UI/story/effects/player/combat checks pass within unchanged 3-second frame and 16MiB allocation caps.
- 509 fresh actual ARM captures: 425 standard, 48 retained experience and 36 follower captures. The new audit verifies all six walking after mine/cult/fort fights, docks, Fastness and actual post-mine Pause Save/Load, with 371 assertions and no forced outcomes or story flags.
- Nine bridge guards cover live combat, one-shot restore, explicit reseed/scene/epoch changes, actual defeat/retry, removed/replaced actors, mid-step starts and repeated initialization.
- Two initial heavily parallel ARM attempts reached the unchanged frame deadline. Final runs use the same binary/caps with lower host contention. Those failed attempts are retained under build/release-v75/root/attempts and excluded from completed-run evidence.

Evidence: build/package-v75.log, build/ui-v75-verification.log, build/release-v75/root/continuous.json, build/release-v75/root/inventory.json, build/followers-v75/census/results.json, build/followers-v75/census/findings.md and build/followers-ui-checks-v75/run.log. The read-only verifier binds 14 runtime hashes, movement traces, atlas pixels, source fixtures, package CRCs and desktop preservation.

UI archive: Hells-Vengeance-Miyoo-UI-v75.zip, 152354080 bytes, SHA-256 97f47ec930ec06b7709f9e4df6ffdba55e16e76f93d784d9f9ed4a055f290082.
Optional startup archive: Hells-Vengeance-Miyoo-Boot-v75.zip, 153147237 bytes, SHA-256 a738b8f5b82ef5dca312e6be08171e442030a6c29c36c720a7ffe5077d849b82.

Keep the entire saves folder when merging App/HellsVengeance. No Onion changes or chapter restart required. Physical Miyoo timing, audibility and power-cycle behavior remain device playtest checks.

Final verification: PASS COMPLETE RECORDED NATIVE CAMPAIGN, all 509 fresh captures, both archive CRC/hash/runtime/doc checks and preserved desktop baseline. GitHub release: https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v75

Direct download: https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v75/Hells-Vengeance-Miyoo-UI-v75.zip

GitHub server size/SHA-256 match the tested local ZIP; public download returns HTTP200 and ZIP signature. Main branch, Pages source and Latest designation are unchanged. Upload evidence: build/github-upload-v75.log and build/github-release-v75.json.
