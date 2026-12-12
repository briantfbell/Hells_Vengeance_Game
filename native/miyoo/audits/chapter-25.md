# Black Daggers audit - passed, build 27 (native section 25)

Scope: unchanged original SenaraDaggers through senaraTalismanRecovered. The source owns the scripted battle and spell effects; original input hashes are recorded.

Button-driven ARM progression: solo Draymus enters the sewers and finds visible J'Mal, the pair scouts the hideout, Glitterdust blinds all three guild members, the fixed initiative result is 17, Black Tentacles forces their surrender without reducing their 1 HP, Freya joins the terms, and the full six return with Fex's talisman and the guild's reporting agreement. Normal spell allowance stays unchanged. Completed checkpoint round-trips exactly.

Visual review: daggers-surprise-command.bmp, black-daggers-glitterdust.bmp, black-daggers-tentacles.bmp and daggers-blinded-command.bmp. Script title, single prompted command, description and ON WATCH/BLINDED states render. Gold dust, tentacles and the actual story die are visible.

Validation: 83 Node checks passed, including free script actions with normal spell allowance exhausted, safe details without battle.order, source fidelity and full previous input regressions. ARM warnings-as-errors compilation, audio/boot shell tests, native foundations/music, scripted input/render progression and fresh-process checkpoint/backup/corruption checks passed. Native commands now follow the original script.command/act contract and bypass ordinary targeting/resource checks for these story actions. Evidence: build/package-v27.log and build/checks/*.bmp.

Memory: final JavaScript 2,471,512 bytes; peak assets 4,696,572 plus framebuffers 3,686,400 bytes. JS cap remains 16 MiB. ARM fixture: tests/fixtures/checkpoint-chapter25-v27.json.

Release: dist/Hells-Vengeance-Miyoo-Chapter-25-v27.zip, 83,123,997 bytes, SHA-256 60950B1E8837E43C74A2488C8C9AECCFE5FF6C96E193905654590B83AE1763CC. Optional Boot-v27.zip. Archives exclude saves. Physical Miyoo frame timing, audible output and power-cycle behavior need confirmation. No SD writes, pushes, paid services or credit/reset use. Latest included usage: 4% consumed / 96% remaining.
