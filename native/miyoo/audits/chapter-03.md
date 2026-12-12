# Chapter Three audit - passed, build 6

Scope: the original next-arc.js module, Allamar's sermon through the Hellfire Compact, Razelago's reveal and Reese joining the company. Chapter Two remains fully playable and its audited build-5 ZIP is retained.

Source fidelity: the complete source module is embedded unchanged except for a read-only native presentation-state export. QuestGuide, town/citizen dialogue, story gates, progression, inventory and combat routines come from the browser sources. Native staging uses the source sermonPose/compactPose methods and original timings. Source artwork includes the helm, manor servant and sentries, hellstone, curtains, devil reveal, citizens and Reese's walking/combat/attack frames. Loaded scene atlases are released on scene changes.

Button progression: opening, Chapter Two and all of Chapter Three completed in the ARM executable. The audit covers attending the sermon, dispersal, return/report/rest, the level-two milestone, posting all four decrees, Rhona's dismissal, subduing four former deputies alive, reporting, inspecting the torn decree, the manor approach/servant/office, Compact oaths, Jason's staging, curtain reveal/retraction and Reese joining. The final party has five members including Reese, with Guapo still absent.

Branches and mechanics: native tests cover both sermon approaches, questioning the Compact, the gate preventing Rhona's dismissal before the other notices, milestone idempotence, Freya's HP 38 -> 44/attack +6 -> +7/two skill uses, Reese entering at level one, invalid progression rejection and existing opening/Chapter Two saves. Shared source combat and resource use remain in effect.

Persistence: the completed version-2 checkpoint round trips exactly. Fresh ARM processes restore it, recover a corrupted primary using its validated backup, and reject two corrupt files. Preserved compatibility fixture: tests/fixtures/checkpoint-chapter3-v6.json; previous fixtures remain in place.

Validation: 29 Node scenarios passed; warnings-as-errors ARM compilation, Onion audio/startup shell tests and the full ARM input/render/audio/save-recovery audit passed. Evidence: build/package-v6.log and build/checks/*.bmp. Examined sermon-helm.bmp, compact-jason.bmp and curtain-open.bmp at 640 x 480; readable compact dialogue leaves the cast and ceremony visible.

Memory: final chapter JavaScript 817,124 bytes; peak loaded assets 7,305,456 bytes plus framebuffers 3,686,400 bytes. The 16 MiB JS cap/watchdog and final 180-degree display rotation remain intact.

Release: dist/Hells-Vengeance-Miyoo-Chapter-03-v6.zip (SHA-256 B47414AC45078A1315ECD1AA3E43EE8CFC45950F1CC500265D4CCCFA16950C4C), with optional Boot-v6.zip. No saves are included. Physical Miyoo frame timing, audio and power-cycle behavior still need testing; ARM QEMU uses dummy SDL drivers. No SD card writes, GitHub pushes, paid generation or credit/reset purchases occurred.

Build 7 additionally bridges the original detailed parchment decree pages into native dialogue. The complete Chapter Three input audit was rerun with that addition as part of the passing 32-scenario/ARM campaign audit.
