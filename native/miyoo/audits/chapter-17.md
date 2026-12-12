# South Road audit - passed, build 19 (native section 17)

Scope: original SouthRoad with a read-only opening-state getter, through southRoadComplete. Original source/cast input hashes are recorded.

Button-driven ARM progression: departure recovery, forced Freya/Jason/Draymus/Reese escort, Silent Sentry marking, fireball opening and four injured infantry, Jason's wall of fire and four injured Sword Knights, mounted lance damage, Reese's fixed cleric rolls, Draymus's treatment, full-party night camp, short rest and Egorian approach. Departure/camp refresh health, spells and gear according to the source while preserving remaining potion stock. Completed checkpoint round-trips exactly.

Visual review: south-road-knights-combat.bmp, south-road-lance-charge.bmp and south-road-cavalry-opening.bmp. Freya's mounted sprite is 100 pixels high; knights use 79 pixels. Atlas sizing now includes source anchor offsets so lances fit. All four party members and numbered enemy HP fractions remain legible. Both original fire openings and the three mounted attack frames render.

Validation: 67 Node checks passed, including both Sentry choices, source lance-only damage scope, full sprite width and all prior input regressions. ARM warnings-as-errors compilation, audio/boot shell checks, native foundations and music cues, complete South Road input/render progression and fresh-process checkpoint/backup/corruption checks passed. Evidence: build/package-v19.log and build/checks/*.bmp.

Memory: final JavaScript 2,127,660 bytes; peak assets 6,613,500 plus framebuffers 3,686,400 bytes. JS cap remains 16 MiB. ARM fixture: tests/fixtures/checkpoint-chapter17-v19.json.

Release: dist/Hells-Vengeance-Miyoo-Chapter-17-v19.zip, 72,624,684 bytes, SHA-256 F9A58EB83F51BD6D14163D6C940F5AD27AFCABAB3BD0AABAC4008A2A4B7C755E. Optional Boot-v19.zip. Archives exclude saves. Physical Miyoo frame timing, audible output and power-cycle behavior need confirmation. No SD writes, pushes, paid services or credit/reset use. Latest included usage: 4% consumed / 96% remaining.
