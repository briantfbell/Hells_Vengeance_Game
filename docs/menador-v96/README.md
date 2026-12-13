# Two openings and a memory

The Covenant theme stayed in the clearing for another eighty seconds at a reading pace of 0.30 seconds per word. Both arrivals had only a confirmation chime. The first passage now takes the descending sound of the Inferno Gate. The queen’s arrival gets a shorter rising sound. Restoration and promotion stay quiet.

At Menador the wind carries the party up the pass. When Freya and Boudicca’s illustration appears, the reed from Remesiana takes over. It continues through the dated card. The next orders still begin with the city music.

| Windows SDL mixer | Before | After |
| --- | --- | --- |
| The first gate at 2.70 s | [Listen](native-gate-before.wav) | [Listen](native-gate-after.wav) |
| The royal arrival at 2.60 s | [Listen](native-royal-before.wav) | [Listen](native-royal-after.wav) |
| Freya and Boudicca at 2.75 s | [Listen](native-memory-before.wav) | [Listen](native-memory-after.wav) |

In this [rapid Edge recording](web-after-twins_rapid.wav) the illustration and date are only 50 ms apart. The phrase starts once, fades into the orders and adds no delay. Before the meeting is committed, reloading returns to the wind. Afterward the new phrase resumes. No new save fields or audio files are needed.

## Checks

* Generated replays of Chapters 58–66 matched all 2,286 existing timed events, 28 boat entries and both saves. Only the two openings and the new music change were added. A second, rapid run matched 612 existing events and both saves.
* The Windows SDL preview played Chapters 58–60 in both motion modes. The mixer replayed two speeds at four callback offsets. The maximum magnitude was 19,941 of 32,768 with no clipping or interrupted story effects. The music change adds one 825,552-byte read. Peak combined music at the transition was 1,545,264 bytes.
* Fifteen Edge captures included rapid, muted, reduced-motion, interrupted and restarted scenes. Three fast captures had a repeated worklet timestamp followed by a double step. The reference signal and recorded samples stayed continuous. These are computer recordings. Physical SD latency and speaker balance need a device.

[Portal checks](../../native/miyoo/tests/portal-audio.test.cjs) · [Handheld score checks](../../native/miyoo/tests/quiet-scenes.test.cjs) · [Desktop audio checks](../../tests/game-audio.test.cjs)
