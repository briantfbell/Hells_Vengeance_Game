# Give the dice result room

The same sound played for every throw. With reduced motion, the last two taps came after the result and sometimes carried into the next throw. Ordinary reduced rolls now have two taps in 72 ms. At normal speed and with Quick dice the D20 keeps its original sound. Damage and healing get lower knocks and a soft last bounce.

Listen to [reduced motion](reduced.wav), [Quick dice](quick.wav), [normal speed](normal.wav) and [the prison wagon in Edge](wagon.wav). The new take starts at 7.1 seconds. The first two clips use a limited frequency range to approximate a small speaker. The first three are Windows SDL recordings. The prescribed wagon roll still has its original sound. Initiative, scripted and fixed throws can still ring past the reduced result.

| Chapter 27–34 native route | Dice panels | Total panel time | Route time | Tosses overlapping the next roll before → after |
| --- | ---: | ---: | ---: | ---: |
| Normal | 355 | 378.67 s | 708.0 s | 0 → 0 |
| Quick | 355 | 232.63 s | 552.6 s | 0 → 0 |
| Reduced motion | 355 | 82.83 s | 297.7 s | 142–147 → 0 |

* Sparse Senara encounter, 40 rolls in 67.07 s normal and 49.93 s Quick. Fex rematch, 72 rolls in 122.27 s normal and 88.93 s Quick. Dice take 76.80 s and 46.60 s respectively in that rematch. The patch does not change any of these times.
* The native JavaScript ran the campaign's own checks from fixtures at normal, Quick and reduced settings. Nine before/after pairs cover Chapters 27–34, an alternate guard route in 27–29 and Chapter 53 Bellflower. Event times, action and log sequences, rolled values, scene music, command choices, checkpoints and final save bytes matched exactly after mapping just the two new launch names to dice.
* The Windows SDL 1.2 mixer ran each recorded timeline at 22,050 Hz through its production callback and real generated effects, with score at 50 or 100 and effects at 100. The probes shifted the initial 1,024-frame block by 0, 256, 512 or 768 frames. Across all 144 passes including baseline and candidate there were zero full-scale samples and zero interrupted non-confirm effects detected by the active voice probe. Peak magnitudes for both versions were 16,851 at default and 21,264 at full gain. The old throw overlapped all 350 ordinary reduced results. The new one cleared them by at least 20.9 ms. Callback granularity accounts for the 142–147 range above. This is Windows host PCM replay, without physical hardware or speaker measurements.
* The SDL self-test now verifies all three throws both when replacing an unplayed confirmation and when mixing with a confirmation that already started. The production self-test passed in the Windows harness.
* Offline Edge Web Audio captures at 44.1 kHz matched the commands, results, HP, action and sound order of five encounters, including a giant, the webs, Bellflower and the wagon. All 12 ordinary reduced results at the webs and 11 at the wagon were clear after the change. The fixed wagon throw remained as authored. Reference input showed no dropped or duplicated PCM blocks, even where browser-reported worklet timestamps skipped. Peak was below 0.46 on the revised clips. With effects at zero, all 32 effect requests at the webs stayed silent and music still played.
* All 37 effects matched the tested files when regenerated. The new WAVs add 14,730 bytes to the game and 14,642 decoded bytes when both sounds are in memory. Four voices remain available.
* The Windows SDL self-test mixed each new throw with a confirmation and checked all 37 sounds. The combined timing and audio suites passed 79 tests.
