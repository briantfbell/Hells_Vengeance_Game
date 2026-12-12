# Chapter Four audit - passed, build 7

Scope: the full LastStand module, including the early hospice/church visit implemented by DebtsRumors. Source modules are embedded unchanged except for read-only native presentation-state exports. Original parchment decree pages and the intercepted letter are adapted to paginated native dialogue without rewriting their text.

Button progression: the ARM executable completes the opening and previous chapters, then reposts the Last Stand decree, stages the frying-pan strike, keeps J'Mal at the rear door while the others subdue Bolgart, captures Riley, escorts both prisoners, enters the jail cells, questions Riley, reads the intercepted letter, secures Gerya's alliance, breaches and searches the deserted church, arranges repairs, searches both hill areas, returns to the pillory, subdues the wereboar, stages Freya's mounted finish and reports to Razelago.

Audit checks: J'Mal is absent from tavern combat and returns afterward; both hill locations are required; early visits return to the jail in the original chronology; Riley's alternate questioning order and reverse hill-search order work; complete Chapter Four saves round-trip exactly. The source stats, inventory, initiative, combat and resource rules remain shared. Source actors, stocks, mounted frames and cell bars are presented using native assets. All five timed beats were captured: pan, Riley capture, church breach, pillory breakout and mounted finish.

Validation: 32 native Node scenarios passed, including existing opening/Chapter Two/Three regressions. ARM compilation with warnings as errors, Onion audio/startup shell tests and the full ARM input/render/audio/save-recovery audit passed. Evidence: build/chapter4-5-tests.log, build/package-v7.log and build/checks/*.bmp. Examined tavern-pan.bmp, church-breach.bmp and mounted-finish.bmp at 640 x 480.

Memory at completion: JavaScript 939,628 bytes. Overall run peak assets 7,305,456 bytes plus 3,686,400 bytes of framebuffers. The JS allocation cap remains 16 MiB with the existing watchdog. Self-test timeout was raised for the longer campaign; normal game timing was not changed.

Release: dist/Hells-Vengeance-Miyoo-Chapter-05-v7.zip includes audited Chapters Four and Five. Chapter Four's audit assertions and checkpoint run before proceeding to Five. Physical Miyoo frame rate, readability, audio and power-cycle behavior still need confirmation. No SD card writes, GitHub pushes or paid services/credits/reset purchases occurred.
