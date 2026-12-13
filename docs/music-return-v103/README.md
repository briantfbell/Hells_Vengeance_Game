# Returning to exploration after battle

The native game already saves the field track’s playback position after its 4,096-sample fade. It used to free the track, then open and decode the same WAV when the battle ended. All 73 ordinary fights in the campaign replay returned to the field track they had interrupted. A PC replay of the manticore fight already reused the same 550,368-sample Web Audio buffer and resumed at a nonzero offset.

The native mixer now lets a generated field track stay in memory through one battle. It transfers ownership of the loaded PCM without copying it. The SDL callback, score selection, fades, gain controls, effects, original recordings, save data and desktop code remain unchanged.

## What changed in the replay

The Windows SDL 1.2 and QuickJS replay used isolated fixtures and dummy audio and video drivers. Both passes completed all 66 chapters with the same scene and cue on each of 125,402 rendered frames, the same 2,015 bitmap loads, identical final checkpoint and backup files, and four byte-identical captured images.

| Measurement | Original | Updated mixer |
|---|---:|---:|
| Field WAV reads on 73 battle returns | 73 | 8 |
| Bytes read on those returns | 60,332,012 | 8,806,240 |
| Peak tracked assets plus three framebuffers | 14,458,702 B | 14,458,702 B |
| Median warm-host field music call | 0.300 ms | 0.045 ms |
| Median warm-host whole return frame | 9.26 ms | 9.21 ms |
| Chapter 9 return with an added 30 ms per return WAV read | 37.12 ms | 5.93 ms |
| Chapter 9 return with an added 120 ms per return WAV read, median of three runs | 127.59 ms | 5.92 ms |

The gain is 51,525,772 bytes of avoided reads, or 85.4% of that repeated traffic. The delay cases inject fixed costs only on a real WAV read. They demonstrate sensitivity to storage stalls. They do not measure an SD card, ARM processor or physical Miyoo. With a warm host cache, whole-frame timings varied and the median barely changed.

A separate live SDL dummy-driver test started audio after preferences, played a field, changed to battle music, requested the field again immediately after a callback, then exercised the Chronicle hush and shutdown. With a 120 ms read penalty, the original played two more battle blocks before the first fade callback at 138–140 ms. The updated mixer began fading on the next callback at 46–47 ms. Both versions kept producing PCM during the return and resumed at field sample 15,360. Without added delay both began fading at 46 ms.

## Memory and recovery

- Only a generated field track under 1,100 KiB and a field-plus-battle pair under 2 MiB qualify. The longest retained field costs 1,100,736 bytes during that fight. The full set of 19 generated music files remains 10,454,300 bytes.
- A different destination, a second battle theme or shutdown releases the inactive WAV. The mixer never holds three score buffers. A second battle theme and memory pressure both preserve the field cursor so reloading continues at the same sample.
- Before a transparent atlas load, the main thread releases the field WAV if tracked assets and framebuffers exceed 13 MiB. The 3 MiB reserve covers the largest staged atlas at 2,611,200 bytes. The largest combat sheet is 1,622,016 bytes. The separate 16 MiB QuickJS limit is unchanged. The tracked asset budget excludes general process overhead.
- Keeping every interrupted track raised the ordinary peak to 15,559,438 bytes. Limiting fields to 720,000 bytes would miss every ambient return and skip only 24,006,272 bytes. The pressure check keeps 65 returns fast while matching the original peak.
- A second full replay deliberately requested additional party, equipment, left-facing, prone, dialogue, dice, inventory and effect sheets in fights. This conservative workload combines some mutually exclusive poses. Peak tracked assets plus framebuffers reached 14,738,254 bytes with pressure release and 15,834,286 bytes when the mixer kept the field track without checking sprite memory.

## Checks

The two SDL mixer versions received the same 10,794 effect requests and score timeline. Eight evictions reproduced the ordinary replay’s fallback fights. The 130,204,672 mono samples matched byte for byte at normal gains and again with all five gain levels and a different callback alignment. The loader probe checked for duplicate frees, live WAVs on shutdown, malformed and missing cues, loss of a previously loaded file, suppression of repeated retries, direct battle changes, loop wraps, rapid returns and close/reopen.

The [SDL continuity test](../../native/miyoo/tests/audio-continuity.c) and [recovery test](../../native/miyoo/tests/audio-recovery.c) also passed in the integrated Windows build. The [sprite sheet check](../../native/miyoo/tests/atlas-scopes.test.cjs) reads the packaged artwork dimensions and accounts for row padding. The ARM release workflow runs both C tests again.
