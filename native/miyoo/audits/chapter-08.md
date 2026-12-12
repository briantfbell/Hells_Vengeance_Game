# Chapter Eight audit - passed, build 10

Scope: the complete original ArmoryArc module through the Fort Estazano lead. Source armory-cast metadata is included. The story module differs only by a read-only native presentation-state export.

ARM input progression: Ingoe's warning, J'Mal's solo visit and river journey, body release, Doctor Rohalendi's tip, four-person armory approach, ballista/tripwire preparation, J'Mal hearing the intruders outside, the full ambush and original Shocking Grasp, El Guapo's solo porch duel and the surviving guard fleeing, the duel inside the jail, Freya/Jason/J'Mal joining Guapo, Rhona releasing Cimri and escaping, the bucket line, fire extinguished, Cimri treated and prisoners questioned at Ash House, and the final Fort Estazano lead. Fixed roster changes and the completed checkpoint round-trip were verified.

Visual review: examined river-release.bmp, burning-jail.bmp, jail-fire-out.bmp and armory-shocking-grasp.bmp at 640 x 480. Original source river ripples, smoke, fire glows, electric effects and crossbow rotation use native Canvas primitives. Alpha/color/gradient blending and transformed polygons are implemented by the host; no browser is used. The fire and smoke stop and the map changes after cimriRecovered. Five enemy names and HP fractions fit across the combat header.

Additional regressions: inventory A cannot re-equip the disposed scimitar; returning to the main menu after defeat preserves the checkpoint; unsupported audit chapter numbers fail rather than reporting an empty success. Source support/roster interfaces remain active across earlier chapters.

Validation: 43 native Node scenarios passed, including complete earlier-chapter input regressions. ARM compilation with warnings as errors, Onion audio/startup shell tests, rotation/alpha/radial-gradient/audio foundation tests, all recorded and synthesized score files, targeted Chapter Eight input/render audit, and fresh-process checkpoint/backup/corruption checks passed. Evidence: build/chapter8-tests.log, build/package-v10.log and build/checks/*.bmp.

Memory: final JavaScript 1,900,200 bytes; overall peak assets 6,023,676 bytes plus 3,686,400 bytes of framebuffers. The 16 MiB JS cap/watchdog remain unchanged. Compatibility fixture: tests/fixtures/checkpoint-chapter8-v10.json.

Release: dist/Hells-Vengeance-Miyoo-Chapter-08-v10.zip, 45,776,636 bytes, SHA-256 95815E04E23E3B8AAE993844FDBE8CC829BD24A503E7A193B0E860DFB12F4497. Optional Boot-v10.zip. Neither archive includes saves. Physical Miyoo frame timing, audible output and power-cycle behavior still need confirmation. No SD card writes, GitHub pushes, paid services or credit/reset purchases occurred. Last usage check: ordinary included usage available, 3% consumed / 97% remaining.
