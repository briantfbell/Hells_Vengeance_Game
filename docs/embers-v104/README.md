# Approaching the fire

A few coals settle when the leader walks into the light at the Whisperwood camp. The jail windows give a more urgent double crackle. Both sounds last under a second. Waiting, reading and crossing back and forth do not start another fire sound.

## Listen

Camp comes first and Longacre Jail second in each pair. The native clips use the production SDL callback with the campaign event timings and the default music and effects levels. The small-speaker examples pass the same result through a 300 Hz high-pass and a 6.1 kHz low-pass filter. The browser examples use a Web Audio capture of each live run, so keyboard and frame timing vary slightly between takes. No loudness normalization was applied.

| Example | Before | After | What to listen for |
|---|---|---|---|
| Native walk | [Original](native-field-before.wav) | [With fire](native-field-after.wav) | The campfire enters at 1.93 s. The jail windows flare at 5.50 s. |
| Native walk through the speaker filter | [Original](native-field-before-small.wav) | [With fire](native-field-after-small.wav) | Quiet wood taps over the sustained notes |
| Native run and immediate interaction | [Original](native-run-before.wav) | [With fire](native-run-after.wav) | Approaches at 1.49 and 4.63 s. The command chime follows about 0.4 s later. |
| Native run through the speaker filter | [Original](native-run-before-small.wav) | [With fire](native-run-after-small.wav) | The tail leaves the command chime clear. |
| Desktop run and immediate interaction | [Original](browser-run-before.wav) | [With fire](browser-run-after.wav) | The new sound enters at 1.57 and 3.87 s in the second take. |

The fire uses the existing noise, wood and drum voices. The jail gets a double crackle. The camp gets just the quieter 494 ms tail. The 674 ms full sound and the tail share one asset.

## Reproduce in play

1. Enter the burning jail in chapter 8. Walk El Guapo toward the men on the porch. The first approach should sound once, well before the confrontation. The subsequent rescue and the doused jail stay quiet.
2. In chapter 27, make camp in Whisperwood. Walk toward the fire to set the watch. Only the smaller cluster of coals should sound. Try turning back, circling the fire, standing still and setting the watch.
3. Repeat at a run, with reduced motion and with an intervening pause. Try a silent effects level and a muted score separately. The fire follows the effects level. The approach should never interrupt a command.

Both paths use the completion of a real step by the leader into a 140-pixel radius. The jail center is (448, 154) and the campfire is (150, 216). A weak set remembers the current formation until it is replaced. Restoring a save does not fire an event, while a fresh approach on a new visit can. No new save fields, timers, random numbers, score changes, menu sounds or idle loops are involved.

## Mixer and campaign checks

- Both editions reuse a 22,050 Hz mono buffer. Camp starts at sample 3,969, exactly 180 ms into the sound, at zero. Desktop tests verify the same AudioBuffer and both offsets. The SDL test compares every 16-bit sample of each entrance, including the final partial callback and its silence. The native camp view borrows the tail without allocating or freeing another WAV. Leaving the voice cursor at zero until a callback starts also allows an immediate Quit to discard a queued sound.
- Of 26 headless Edge fixture runs, four were references and 22 exercised the candidate. They covered walking, running directly into an interaction, repeated keyboard approaches, reduced motion, pause, restored later objectives, mute, 0% and 25% effects, 0% and 100% music, and unavailable Web Audio. The captures with audio had no missing 128-frame blocks or reference discontinuities. Across 14 audible first requests, effect setup took a median 1.4 ms and at most 1.8 ms on this host.
- The SDL run inputs reached the command 400 ms after the approach, and walking reached it in 700 ms. Five effect levels and five callback alignments at 100% music produced no clipped samples or displaced voices. Worst peaks were −10.1 dBFS at camp and −9.9 dBFS at the jail. Zero effects gave the same samples as music alone.
- All 66 chapters added exactly two sound requests. The other 19,598 events, elapsed simulation time and save data were identical. The paired Windows SDL and QuickJS runs rendered the same scene and cue on each of 125,402 frames. Checkpoint and backup files matched byte for byte.

## Size and field music reuse

The new mono WAV is 29,768 bytes including its header, under the 30,000-byte per-effect check. It adds 29,724 resident PCM bytes once heard. All 43 prior effects were byte-identical. The 44 WAVs total 785,146 bytes on disk. The 19 generated music tracks remain unchanged at 10,454,300 bytes under the 10 MiB music limit. The largest two together occupy 2,074,552 bytes including headers.

The 73 field returns in this route would read **60,332,012 bytes** if each one reopened its destination WAV. The totals include 44-byte RIFF headers. The table reports reads from the game’s loader. Filesystem caching and physical card traffic can differ.

| Startup and effects | Sleeve scope | Fire cue | Reuses / 73 | Field WAV bytes read | Peak assets and framebuffers |
|---|---|---|---:|---:|---:|
| On demand | Field | Original | 65 | 8,806,240 | 14,173,936 |
| On demand | Combat | Original | 67 | 6,604,680 | 14,173,936 |
| On demand | Field | With coals | 65 | 8,806,240 | 14,203,660 |
| On demand | Combat | With coals | 67 | 6,604,680 | 14,203,660 |
| All effects preloaded | Field | Original | 62 | 12,108,580 | 14,458,702 |
| All effects preloaded | Combat | Original | 64 | 9,907,020 | 14,458,702 |
| All effects preloaded | Field | With coals | 61 | 12,658,992 | 14,488,426 |
| All effects preloaded | Combat | With coals | 63 | 10,457,432 | 14,488,426 |

The [sleeve fix](../patrol-v103/README.md) keeps the patrol artwork in memory for the encounter. The first field-music trial predated the new pose. The rows above compare the two scope settings using the same artwork. With effects loaded on demand, both builds with the fix reused 67 field tracks, saving 53,727,332 bytes of reads. A stress run with the entire effects bank preloaded needed one more 550,412-byte read at camp after adding the coals. Woodland resumed at the saved position.

[Measurements for each return](returns.csv) include the WAV size and actual bytes read. The stock columns use the previous effects. The coals columns include the fire. Combat keeps the new sleeve in memory during the encounter. Lazy loads effects when first heard.

The [SDL test](../../native/miyoo/tests/audio-continuity.c) checks both entries, including a quit before the scheduled voice reaches the speaker. [Field tests](../../native/miyoo/tests/fire-ambience.test.cjs) cover the approaches. These listening tests used Windows SDL and Edge. The filter approximates a small speaker. Physical sound, frame timing and SD latency still need a device.
