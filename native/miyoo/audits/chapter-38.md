# Remesiana rival market audit - passed, build 40 (native section 38)

Scope: Original RemesianaMarket through remesianaFlorioReported, with a read-only evacuation/ignition timing getter. Source hashes recorded.

Button-driven progression and mechanics: Company meets Florio, opens holding bays, gets all four captives through the exit, then destroys the empty market and reports at the harbor. Source gates prevent destroying before evacuation. Completed checkpoint round-trip and missing-evacuation prerequisite rejection pass. Original open-bay crop is 44,45,194,82.

Visual review: remesiana-captives-evacuating.bmp, remesiana-market-igniting.bmp and remesiana-market-destroyed.bmp. Moving captives, source fire/fade and original ruined platform render.

Validation: 109 Node checks passed, including full previous input regressions and source fidelity. ARM warnings-as-errors compilation, audio/boot shell tests, native foundations/music, targeted input/render progression and fresh-process checkpoint/backup/corruption recovery passed. Evidence: build/package-v40.log and build/checks/*.bmp.

Memory: final JavaScript 3,615,612 bytes; peak assets 5,801,480 plus framebuffers 3,686,400 bytes. JS cap remains 16 MiB. ARM fixture: tests/fixtures/checkpoint-chapter38-v40.json.

Release: dist/Hells-Vengeance-Miyoo-Chapter-38-v40.zip, 100,720,226 bytes, SHA-256 85BD753DB7DA15501BA3F5E33BFCDC15AB5DD8DE3E04323BEE75F6657CA2B6C7. Optional Boot-v40.zip. Archives exclude saves. Physical Miyoo frame timing, audible output and power-cycle behavior need confirmation. No SD writes, pushes, paid services or credit/reset use. Latest included usage: 5% consumed / 95% remaining.
