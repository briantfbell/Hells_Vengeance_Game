# Egorian night audit - passed, build 21 (native section 19)

Scope: original EgorianNight through egorianNightReturned. A read-only lead-animation getter is the only source edit. Source model and story hashes are recorded.

Button-driven ARM progression: J'Mal and El Guapo leave Falco Manor, their two-person checkpoint saves/resumes, Svetlana recounts the guard lead and walks the original route, the neighbor's house is investigated, Jaquen's two-day contract and public-kill bonus are preserved, and the pair returns before dawn. All six companions return to the manor roster. Completed checkpoint round-trips exactly.

Visual review: svetlana-lead-walk.bmp and egorian-lantern-lane.bmp. Both companions and Svetlana remain visible on the original night map. The source route movement is sampled mid-walk.

Validation: 71 Node checks passed, including source fidelity, paired save/resume, skipped-investigation rejection and full earlier input regressions. ARM warnings-as-errors compilation, audio/boot shell tests, native foundations and music cues, night input/render progression and fresh-process checkpoint/backup/corruption checks passed. Evidence: build/package-v21.log and build/checks/*.bmp.

Memory: final JavaScript 2,559,168 bytes; peak assets 4,320,776 plus framebuffers 3,686,400 bytes. JS cap remains 16 MiB. ARM fixture: tests/fixtures/checkpoint-chapter19-v21.json.

Release: dist/Hells-Vengeance-Miyoo-Chapter-19-v21.zip, 76,473,116 bytes, SHA-256 CD0914102D507FA649F9CA5A4CA8E7C79804EE31DC05ACFB641912E70403288F. Optional Boot-v21.zip. Archives exclude saves. Physical Miyoo frame timing, audible output and power-cycle behavior need confirmation. No SD writes, pushes, paid services or credit/reset use. Latest included usage: 4% consumed / 96% remaining.
