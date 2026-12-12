# Draymus outing audit - passed, build 23 (native section 21)

Scope: original EgorianMort through egorianDraymusReturned, with only a read-only spell-state getter. Original disguise/spell metadata and input hashes are recorded.

Button-driven ARM progression: solo Draymus enters the lower lane, original fixed ambush/resistance rolls, Phantasmal Killer and fleeing lookout, Flesh Puppet and raised Joe Kek, antique wheelchair purchase, disguise, intermediate disguise save/resume and full-party return before dawn. Completed checkpoint round-trips exactly.

Visual review: phantasmal-killer.bmp, flesh-puppet.bmp and draymus-chair-disguise.bmp. Both original four-frame spell sequences render through mapped source-frame crops. The source wheelchair/pusher walking frames use a 128-pixel cell to retain their off-center anchors, while keeping the original 55-pixel character height. The source movement predicate ends the disguise after the ceremony.

Validation: 75 Node checks passed, including source fidelity, solo roster, source effects, disguise persistence/removal and all earlier input regressions. ARM warnings-as-errors compilation, audio/boot shell tests, native foundations and music cues, full outing input/render progression and fresh-process checkpoint/backup/corruption checks passed. Evidence: build/package-v23.log and build/checks/*.bmp.

Memory: final JavaScript 2,359,768 bytes; peak assets 6,157,832 plus framebuffers 3,686,400 bytes. JS cap remains 16 MiB. ARM fixture: tests/fixtures/checkpoint-chapter21-v23.json.

Release: dist/Hells-Vengeance-Miyoo-Chapter-21-v23.zip, 77,999,223 bytes, SHA-256 D4BF0C98E19D69EC19E71CF80553FA2DF39599402011808DC135C5633D86413A. Optional Boot-v23.zip. Archives exclude saves. Physical Miyoo frame timing, audible output and power-cycle behavior need confirmation. No SD writes, pushes, paid services or credit/reset use. Latest included usage: 4% consumed / 96% remaining.
