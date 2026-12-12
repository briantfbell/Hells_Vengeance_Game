# Browser music on a cache miss

The browser now writes newly synthesized scores directly to the playback channel. The game still caches the two most recent loops.

## Why this helps

The second battle march mixes 1,700,065 overlapping note samples into a 225,792-frame mono loop. Of these, 1,487,396 are steady pitched samples. The browser used to run all notes through one loop handling noise, slides, effects and pitched sounds. It also allocated and copied a complete temporary channel before playing. A separate inner loop now handles steady pitches with the same arithmetic. A new score goes straight into the zeroed Web Audio channel. This avoids a temporary 903,168 bytes for the march, 1,947,456 for the boat, and up to 2,201,472 for ambient. The two largest cached loops still sum to 4,148,928 bytes. The handheld plays baked WAVs.

## Measurements

Headless Edge, Windows, local files, offline. Builds alternated in fresh browser contexts. These are measurements on this host. A music update is one part of a frame.

| Uncached march in Web Audio | Before | After |
| --- | ---: | ---: |
| First after the grove, 21 trials per build, median | 16.0 ms | 10.6 ms |
| First after the grove, p95 | 22.4 ms | 11.2 ms |
| Calls over 16.67 ms | 9/21 | 0/21 |
| Subsequent uncached marches after combat rotation, 105 per build, median | 8.9 ms | 8.4 ms |
| Subsequent uncached marches, p95 | 9.6 ms | 8.9 ms |
| Return to cached field, median | 0.1 ms | 0.1 ms |

A separate full-game Barrow Guardians replay used real input, the opening dialogue, a full battle loop, and checkpoint restore. On this single run each, starting the march took 21.0 and 13.2 ms. Initial field music took 18.1 and 20.6 ms. Steady combat updates stayed at 0.1 ms p95. Neither recording had missing 128-frame AudioWorklet blocks.

The following medians use five fresh game sessions per destination and build. The entry clock starts at the final selection and stops at the end of the first in-game render call. New Game measures the briefing. The startup title rendered in 132.4 and 132.5 ms.

| First destination | Images | First music update before → after | Entry before → after |
| --- | ---: | ---: | ---: |
| New Game | 38 | 0.1 → 0.1 ms | 21.8 → 21.7 ms |
| Scarlet Manor | 94 | 19.2 → 7.9 ms | 194.9 → 181.2 ms |
| Fastness tower | 140 | 13.0 → 8.8 ms | 299.1 → 297.8 ms |
| Egorian hotel | 256 | 20.3 → 7.9 ms | 498.5 → 497.1 ms |
| Barrow Grove | 61 | 13.6 → 13.3 ms | 159.6 → 156.7 ms |
| Party boat | 21 | 28.2 → 12.1 ms | 141.9 → 126.1 ms |

Most first scene renders still exceed a 60 Hz frame. The grove spent about 54 ms in non-audio render work. Egorian spent 367 to 378 ms loading images. Image loading remains a separate opportunity for improvement.

## Verification

- The new test fails against the prior build on the extra temporary woodland channel. It checks playback samples, allocation and field cache reuse. 225 focused tests and both SDL dummy-driver regression guards passed.
- The actual Edge AudioBuffer SHA-256 hashes matched before playback for all 20 generated music loops and 24 effects. A separate Node check compared 8,874,495 Float32 samples exactly, including fallback arrangements for all seven recorded opening cues.
- All 51 packaged WAVs match byte for byte. The 20 generated loops still occupy 10,454,344 bytes. Regular and Quick dice campaign traces, including timing, saves and backups, matched their respective baselines exactly. No playback changes were needed on Miyoo.

To repeat, start new private browser contexts, alternate revisions, enter the grove and record the first music update for combat. The test in [game-audio.test.cjs](../../tests/game-audio.test.cjs) covers the extra channel allocation, playback samples and reuse when the field returns. Physical display and speaker checks remain open.
