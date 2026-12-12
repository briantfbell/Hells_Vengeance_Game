# Chapter Five audit - passed, build 7

Scope: the complete original DebtsRumors module. Its hospice and church visits were audited in Chapter Four in their original place in the chronology. Chapter Five continues at the north docks, inspecting cargo, contracting with Ingoe for ten gold per week and reporting the agreement to Razelago.

The ARM button bridge enters Chapter Five only after Chapter Four completes its checkpoint/round-trip/error/memory audit. It then reaches the north docks, reads the cargo interaction, secures Ingoe's weekly reports, returns to Ash House, completes the original report and round-trips the completed Chapter Five checkpoint exactly. The original module and dialogue remain embedded with only a read-only visual-state export.

Validation: 32 Node scenarios passed; the complete opening and Chapters Two through Five passed the ARM input/render/audio audit. Fresh ARM processes restore the Chapter Five checkpoint, recover a corrupt primary using its valid backup and reject two corrupt files. Evidence: build/package-v7.log, build/chapter4-5-tests.log, build/checks/north-docks.bmp and chapter-five-complete.bmp. Preserved ARM compatibility fixture: tests/fixtures/checkpoint-chapter5-v7.json.

Memory at completion: JavaScript 939,756 bytes; assets 5,914,198 bytes and framebuffers 3,686,400 bytes. Overall run peak assets 7,305,456 bytes. Existing display rotation, controls, audio bridge and boot selector passed regression checks.

Release: dist/Hells-Vengeance-Miyoo-Chapter-05-v7.zip, 33,067,591 bytes, SHA-256 E27DF0A7C2C343399145A5EC1CAD9923DF63FD94DCF995C58672B5077432CF0E. Optional boot bundle: dist/Hells-Vengeance-Miyoo-Boot-v7.zip. Neither archive includes saves. Merge App/HellsVengeance and retain existing saves. Physical Miyoo confirmation remains necessary; QEMU uses dummy SDL drivers. No SD card writes, GitHub pushes, paid services or credit/reset purchases occurred.
