# Chapter Two audit - passed, build 5

Scope: the complete original next-chapter.js module, from the Western Star through Razelago's morning sermon order. Later chapters are not claimed complete.

Source fidelity: the compiled module matches the browser source except for a read-only presentation-state export. The source combat, inventory, initiative, enemy tactics and progression routines remain shared. build/provenance.json records source SHA-256 values. Existing source artwork was resized locally, including Mildred, pirates, tannery cast, the pursuing ship and the corpse pose. The source GameAudio tick scheduler supplies the synthesized voyage and combat score notes; existing recordings and effect() cues remain in use.

Button-driven audit: the full opening and chapter complete through the physical-key bridge on both Node and the ARM executable. Verified Pezzack instrument sale/blade disguise/dawn, Guapo and J'Mal only, Guapo forced unarmed with weapon skill hidden, three brigands, returning full roster, pursuit animation, captain defeat causing living boarders to surrender, Corentyn blade disposal/prize/refit, masterwork daggers, Guapo departure, solo tannery scouting, all five timed tannery beats, payroll, hidden employer/reward, rest, solo bath entry, rescue, spirit control, and the sermon order. Boarding target selection uses D-pad and A.

Branches: additional native tests cover Guapo as the initial viewpoint and selection of Freya on departure, Cimri negotiating with the owner, Draymus loosening the spirit's grip, working from a distance, fixed story dice, duplicate roster rejection and impossible chapter flags.

Persistence: version-1 native ARM checkpoint migrates to version 2; progression and fixed party rosters round-trip. A fresh ARM process loads the completed Chapter Two checkpoint, recovers a corrupted primary from its backup, and rejects two corrupt files. Active combat/cutscenes remain outside save capture.

Validation: 26 Node scenarios passed, ARM compilation with warnings as errors passed, Onion audio/startup shell tests passed, and the complete ARM input/render/audio/save audit passed. Evidence: build/chapter2-tests.log, build/package-v5.log and build/checks/*.bmp. Examined Western Star, Corentyn, tannery cutscene and bathroom captures at 640 x 480. Source scores and the independent effects mixer ran through SDL dummy audio.

Memory: final chapter JavaScript 683,772 bytes. Peak loaded assets 6,863,088 bytes, plus 3,686,400 bytes for framebuffers, comfortably within the 128 MB device. JavaScript retains its 16 MiB allocation cap and watchdog. Scene atlases and tracks are released when no longer needed.

Limitations: physical Miyoo testing is still required for frame timing, readability, audible output and power-cycle persistence. QEMU confirms ARM behavior with dummy SDL drivers. The first firmware logo is unchanged. No SD card was written and nothing was pushed to GitHub.

Release: dist/Hells-Vengeance-Miyoo-Chapter-02-v5.zip and optional dist/Hells-Vengeance-Miyoo-Boot-v5.zip. Archives contain no saves. Merge App/HellsVengeance and retain existing saves. Included usage remains available; no paid credits, reset credits, or generation services were used.
