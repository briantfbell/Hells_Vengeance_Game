# Council aftermath audit - passed, build 18 (native section 16)

Scope: unchanged original KantariaAftermath and Linton's source model, through kantariaDepartureReady. The browser source uses this flag rather than chapter16Complete; native registration now supports explicit start/previous/completion flags.

Button-driven ARM progression: council return, Linton's appointment and temple deconsecration, Loredana's Uskwood deed, Fex's back pay and four equipment gifts, Zara's commission and five-day prisoner transport order. Silent Sentry is equipped, the Wizardry ring adds four uses without clearing spent uses, and the Tunic/Helm keep original allowances. Completed checkpoint round-trips exactly.

Equipment audit: an isolated original gate encounter exercises Phase and Maximize through the real button controls and initiative lifecycle. Phase spends the fifth Tunic charge and renders J'Mal translucent. Maximize spends the third Helm charge and one spell use. The source campaign checkpoint is restored exactly after this isolated check. Native saves now accept the ring's expanded spell allowance and bounded mosswaterSpent/dragonHelmSpent integers, rejecting excess values. The council entry floor uses its original background surface layer.

Visual review: kantaria-council.bmp, mosswater-command.bmp, mosswater-phase.bmp and dragon-helm-command.bmp. Commands and counts fit the compact panel. All earlier combat, dialogue and save behavior remain covered.

Validation: 65 Node checks passed, including full previous input progression and equipment/save boundaries. ARM warnings-as-errors compilation, audio/boot shell checks, native foundations and music cues, council input/render progression, equipment actions, fresh-process restore, backup recovery and corrupt-save rejection passed. Evidence: build/chapter16-tests.log, build/package-v18.log and build/checks/*.bmp.

Memory: final JavaScript 2,364,200 bytes; peak assets 6,613,500 plus framebuffers 3,686,400 bytes. JS cap remains 16 MiB. ARM fixture: tests/fixtures/checkpoint-chapter16-v18.json.

Release: dist/Hells-Vengeance-Miyoo-Chapter-16-v18.zip, 71,393,990 bytes, SHA-256 9420343DF9EBE7A684BDD7C70B9FD0ADF648A5422E887CBC8D4FC061DDEFD452. Optional Boot-v18.zip. Archives exclude saves. Physical Miyoo frame timing, audible output and power-cycle behavior need confirmation. No SD writes, pushes, paid services or credit/reset use. Latest included usage: 4% consumed / 96% remaining.
