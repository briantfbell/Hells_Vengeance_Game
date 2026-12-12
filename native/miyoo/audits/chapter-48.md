# Belde liberation and trivia audit - passed, build 50 (native section 48)

Scope: Unchanged original Belde through beldeComplete. Dynamic trivia flags explicitly registered; source hashes recorded.

Button-driven progression and mechanics: Company reaches occupied square, defeats original three guards, sees liberated art and meets Yunero. All three source questions, correct answers and every wrong-answer retry are covered. Fresh-session partial trivia checkpoints preserve progress; source location/flag/type restrictions reject inconsistent states. Completed checkpoint round-trip and recovery pass.

Visual review: belde-liberated-square.bmp, belde-trivia-first-question.bmp and belde-trivia-retry.bmp. Original liberated town, Yunero, readable question/choices and retry text render with compact adaptive panels.

Validation: 134 Node checks passed, including full previous input regressions and source fidelity. ARM warnings-as-errors compilation, audio/boot shell tests, native foundations/music, targeted input/render progression and fresh-process checkpoint/backup/corruption recovery passed. Evidence: build/package-v50.log and build/checks/*.bmp.

Memory: final JavaScript 3,682,304 bytes; peak assets 7,707,132 plus framebuffers 3,686,400 bytes. JS cap remains 16 MiB. ARM fixture: tests/fixtures/checkpoint-chapter48-v50.json.

Release: dist/Hells-Vengeance-Miyoo-Chapter-48-v50.zip, 110,499,437 bytes, SHA-256 2A2AF3D18F68AA99DBB2B5D7A784B8FB32563336241455ED6A16E3AF5D636D74. Optional Boot-v50.zip. Archives exclude saves. Physical Miyoo frame timing, audible output and power-cycle behavior need confirmation. No SD writes, pushes, paid services or credit/reset use. Latest included usage: 6% consumed / 94% remaining.
