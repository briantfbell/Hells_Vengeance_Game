# Whisperwood night camp audit - passed, build 29 (native section 27)

Scope: Unchanged original WhisperwoodCamp through whisperwoodNightComplete. Input source hashes are recorded.

Button-driven progression and mechanics: Full six reach camp, recover half health and spell uses without adding potions, set watch, defeat spiders/ettercap, the forest giant and bear. Original fixed evade 3 and rescue 18 rolls render. The safe checkpoint remains before the bear battle; the injury persists after victory. Bob is visibly prone and JMal/Guapo carry him to the recovery spot. Dawn and completed checkpoint round-trip pass. Additional Node coverage tests exact recovery and rejects missing giant prerequisites.

Visual review: whisperwood-web-intruders.bmp, whisperwood-bob-mauled.bmp and whisperwood-rescue-die.bmp. Source camp, creature sizes, injured coachman and actual die are visible.

Validation: 87 Node checks passed, including full previous input regressions and source fidelity. ARM warnings-as-errors compilation, audio/boot shell tests, native foundations/music, targeted input/render progression and fresh-process checkpoint/backup/corruption recovery passed. Evidence: build/package-v29.log and build/checks/*.bmp.

Memory: final JavaScript 2,637,732 bytes; peak assets 7,166,460 plus framebuffers 3,686,400 bytes. JS cap remains 16 MiB. ARM fixture: tests/fixtures/checkpoint-chapter27-v29.json.

Release: dist/Hells-Vengeance-Miyoo-Chapter-27-v29.zip, 85,074,244 bytes, SHA-256 FC5DF449602F06D5361277AC58AA6CD4525E1A89DBF4DF51D6A952CDA5385135. Optional Boot-v29.zip. Archives exclude saves. Physical Miyoo frame timing, audible output and power-cycle behavior need confirmation. No SD writes, pushes, paid services or credit/reset use. Latest included usage: 4% consumed / 96% remaining.
