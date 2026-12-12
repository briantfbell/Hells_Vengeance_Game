# Music and recovery in v79

## Listening changes

The same eight-beat figure used to restart every 6.24 seconds in 118 of the campaign's 175 scenes. It now opens a 24.96-second arrangement. The answering line drops in register and the second half leaves more room under dialogue.

A six-beat procession now connects 38 streets, courts and civic interiors. The spinet has a short, brighter attack and the wooden taps are spaced out. Eight scenes including the ruined church and the covenant use low bells, a shifting pedal and a faint wind. After Malix, the covenant music returns for the Queen's entrance. El Guapo's toast on the boat keeps its original melody, with a lower woodwind reply beginning at 11.04 seconds. The recorded opening and battle rotation remain in place.

| Cue | Loop length | Integrated loudness | Peak | New steady-tone synthesis | Direct sine comparison |
| --- | ---: | ---: | ---: | ---: | ---: |
| Exploration | 24.96 s | −21.8 LUFS | −9.2 dBFS | 7.5 ms | 71.8 ms |
| City | 16.32 s | −21.5 LUFS | −7.9 dBFS | 7.0 ms | 71.2 ms |
| Covenant | 15.04 s | −22.3 LUFS | −8.2 dBFS | 5.8 ms | 45.9 ms |
| Banquet | 22.08 s | −21.6 LUFS | −9.5 dBFS | 7.7 ms | 58.7 ms |

The listening pass used rendered mono WAVs and a 270 Hz to 6.3 kHz filtered city excerpt as a small-speaker check. FFmpeg's EBU R128 filter measured the full loops before game volume. Playback on a physical Miyoo remains unverified.

## Timing and memory

A 66-chapter native button replay supplied scene changes, elapsed game time and dialogue and journey text. Adding 180 words per minute of reading time puts the old exploration loop at about 1,541 seconds in the first hour. With the new routes that estimate drops to 960 seconds across 72 possible exploration scenes. This model omits time spent deciding what to do and inspecting optional menus.

The browser timings above are medians of nine headless Edge runs on the Windows development host. Each includes planning, rendering samples and filling a mono audio buffer. The comparison uses the same new arrangements in both cases. Steady pitched notes advance using sine and cosine angle addition. Slides and effects retain their original calculation. Compared with direct trigonometry, the maximum sample difference across all 4,882,752 synthesized music samples was 0.00000003. Ten samples changed by one 16-bit count after rounding. All nine effects matched the previous samples exactly.

Native playback uses 22,050 Hz, mono, signed 16-bit PCM. The 21 generated WAVs take 9,766,428 bytes on disk. The largest generated cue uses 1,100,736 PCM bytes. Loading the next file before releasing the previous one can briefly hold 2,074,464 bytes for the two largest generated cues together. The existing opening temple and briefing tracks still set the overall maximum pair at 5,755,354 PCM bytes. These numbers exclude the 8 KiB crossfade buffer, sound effects and SDL overhead.

## Recovery checks

A damaged or absent WAV leaves the previous music playing. The mixer records the failure once per visit, retries after a different cue is requested and clears the suppression on audio restart. The native self-test now verifies every selected cue. In the Windows SDL 1.2 preview, removing the exploration WAV caused the self-test to exit 1 and identify the missing cue. Restoring it returned the test to a pass.

After native asset generation, run the following from the repository root.

```sh
node --test tests/game-audio.test.cjs native/miyoo/tests/audio.test.cjs native/miyoo/tests/score-design.test.cjs
```

For a separate SDL 1.2 test on a host with its development headers installed, compile and run in a fresh directory. The test checks 300 repeated frame requests, a return to a healthy cue, replacement of a malformed WAV and an actual audio close and reopen. It refuses to use an existing assets directory.

```sh
scratch=$(mktemp -d)
cc -std=c99 $(sdl-config --cflags) native/miyoo/audio.c native/miyoo/tests/audio-recovery.c \
  -o "$scratch/audio-recovery" $(sdl-config --libs)
(cd "$scratch" && SDL_AUDIODRIVER=dummy ./audio-recovery)
```
