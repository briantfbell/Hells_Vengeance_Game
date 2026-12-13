# A quieter exit to Onion

On a sustained title note the last audio sample could jump straight to silence when pressing B. A player-requested exit now releases the score and any playing effects over one 1,024-sample block, about 46 ms. A queued button sound that has yet to start stays silent. System quit, muted playback, unavailable audio and exits before playback starts take the original direct path.

[Listen to five before and after pairs](exit-final.wav). Each pair lasts 2.5 seconds. The original excerpt ends at 0.92 seconds. The revised excerpt begins at 1.25 seconds. The clips cover the title, the party boat, a louder title passage, early boot and a quieter bar on the boat.

## Windows SDL results

| End-to-end disk output | Original | Revised |
| --- | --- | --- |
| Largest final sample magnitude, 16-bit | 6,524 | 0 |
| Ends with a step larger than any of the previous 128 | 9 of 16 | 0 of 16 |
| Median release and close time | 19.79 ms | 62.93 ms |
| Longest release and close time | 44.81 ms | 92.95 ms |

The measurements covered eight boot exits, eight Pause exits and eight system exits. All 43 paired checkpoint files from the broader run matched. The game adds no PCM allocation or extra thread. Polling for the final buffer stops after a 50 ms budget. A deliberately slow 210 ms callback interval produced a 52 ms wait before the driver close. The operating system can still take longer to close a driver.

The [SDL test](../../native/miyoo/tests/audio-continuity.c) checks each sample during a chime, silence on the next callback and restarting playback. The [recovery test](../../native/miyoo/tests/audio-recovery.c) also passed with the combined revision. The recordings are software captures. The physical Onion audio bridge, SD card and suspend timing remain unverified.
