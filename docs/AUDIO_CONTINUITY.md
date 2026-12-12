# Music changes and rapid dialogue

| Passage | Previous audio | Revised audio |
| --- | --- | --- |
| Scene changes in Uskwood, Egorian, the gate watch and Whisperwood | [Before, 4.5 s](audio-continuity/before-scenes.wav) | [After, 4.5 s](audio-continuity/after-scenes.wav) |
| Four text advances after the Ash House splash, from fastest to slowest | [Before, 6.6 s](audio-continuity/fast-before.wav) | [After, 6.6 s](audio-continuity/fast-after.wav) |

Listen about half a second into each scene excerpt for a short tick. In the second splash example, listen for the final high drop following the chimes. The last example plays at the same level and has identical samples in both versions.

## Browser transitions

An incoming track normally takes 4,096 samples at 22,050 Hz to reach full level. If the next scene arrived during those 186 ms, the browser could disconnect the first track while it was still audible. The old synthesized voice now decays with a 2 ms time constant. The browser stops it 16 ms later on its own audio clock and releases its nodes on completion. The next track starts immediately.

A headless Edge test replayed 16 short sequences of three synthesized cues from the accelerated 66-chapter controller trace. The two transitions were at most 200 ms apart. The test used the browser mixer with a 44,100 Hz mono OfflineAudioContext, 60 Hz frame updates and 50% music. For each sequence, the test measured the largest adjacent-sample change within one sample of the first outgoing voice’s removal request, expressed in signed 16-bit PCM counts.

| Measurement | Before | After |
| --- | ---: | ---: |
| Median sample change | 976 | 30 |
| Largest sample change | 2,481 | 84 |
| Largest change in the Uskwood sequence | 2,481 | 29 |

The largest adjacent change at any actual scheduled stop in the revised sequences was 59 counts. Separate browser tests exercised 10, 30 and 60 Hz updates. Twelve simulated visibility changes paused and resumed a real AudioContext. After the last fade there was one looping source. After a return to recorded music there were none. The recorded tracks still use ordinary looping audio elements, including when opening the game from a local file.

## Miyoo effects

The native mixer has four simultaneous effects. The old rotation could overwrite a long sound even when other channels were available. The mixer now uses an idle channel first. If all four are busy, a fresh confirmation can replace an older confirmation before cutting a different sound short. A story event that replaces a confirmation before it reaches the speaker keeps its original priority.

The SDL clips use 1,024-frame callbacks at 22,050 Hz, the upstairs music at 50% and effects at 100%. Each excerpt plays four confirmations, spaced one, two, three or four callbacks apart. At two callbacks, about 93 ms, the splash used to end after 372 ms while two channels were free. All four revised excerpts retain the full 607 ms effect.

The mixer replay covered 283 score changes and 10,761 effects, with the first audio block offset by 0, 256, 512 or 768 frames. At both 50% and 100% music there were no clipped samples across those eight runs. The largest output sample remained 22,896. The largest absolute sample immediately before an interrupted effect fell from 1,432 to 479 counts. Across the 29 native music loops the largest last-to-first change at full volume was 298 counts. The original music and effects are unchanged. The 22 generated score WAVs still total 10,454,432 bytes.

Both clip pairs are offline renders with brief fades at the outer cuts and no loudness normalization. The native tests used SDL 1.2’s dummy device on Windows. The mixer also cross-compiled for Cortex-A7. These checks do not measure the physical speaker or a system power transition.

## Regression checks

Run `node --test tests/game-audio.test.cjs` to exercise interrupted fades, hidden documents and playback recovery. The native audio self-test compares the second splash drop against the generated waveform with spaced and simultaneous chimes. Both new regressions fail on the previous implementation.
