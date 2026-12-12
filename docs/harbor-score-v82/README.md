# Remesiana harbor

The original 6.24 second harbor phrase restarted four times in a 31.17 second arrival, then eight times over a 51.40 second return, inland investigation and departure. Those are game-clock timings from the 66-chapter button replay with fast dialogue. A player can spend much longer reading and looking around. The inland market shares the harbor music, so the original loop kept repeating through the evacuation and the return to Florio.

All eight opening beats remain. A pipe and lightly plucked strings answer them, then a lower reed and a soft bell lead back into the opening. Uneven waves, wind and a pair of quiet wood knocks are part of the arrangement. No periodic script or separate sound effect runs on the map. The longer loop repeats once on arrival and twice on the later route. No new track starts on the street into the market.

## Listening pairs

The 22,050 Hz mono WAVs in pairs use the SDL mixer at 50% music and the replay’s actual scene timings. Compare each before/after pair without volume normalization.

- **landfall** follows the transition from the Western Star to the first answer.
- **harbor** covers the complete arrangement and the next downbeat.
- **wrap** starts in the second phrase and crosses the loop boundary.
- **yard** includes live game effect timings at full strength while the company enters the rival market.
- **hinjibound** follows the last street transition through the shipyard music.

The other clips isolate the music. The small-speaker versions apply a 300 Hz high-pass and a 6.1 kHz low-pass filter. They provide a listening approximation. Physical Miyoo playback was unavailable.

## Verification

- The Gramel Gate and gate watch WAV files were byte-identical, as were Longacre Church and the church watch. The existing scene alias system now selects one file per pair. All four locations retain their exact prior PCM and the two old names still resolve through the score function. All other existing music except Remesiana is byte-identical, including the seven recorded tracks.
- Generated music fell from 10,454,432 to 10,454,344 bytes. The largest WAV is 1,100,780 bytes and the largest pair totals 2,074,552 bytes. Remesiana itself grows from 275,228 to 825,596 bytes including its 44 byte header. Its integrated loudness stays at −21.7 LUFS. The sample step across the loop seam fell from 193 to 23 PCM counts.
- The browser caches 1,651,104 bytes of float samples for the new cue. Median synthesis time on this Windows host rose from 1.6 to 10.0 ms over 25 uncached Node renders. In a local Edge file playback check, both builds ran a single continuous music buffer across movement to the rival market and the return to the harbor. Native playback uses a pre-rendered file.
- 46 targeted tests and Windows SDL/QuickJS chapter replays 2, 3, 4, 6, 37 and 38 passed. The SDL app used exactly 573 manifest assets, including 27 musical tracks and 18 effects. The native Cortex-A7 objects compiled with warnings treated as errors.
- All 21,580 input, music, effect and log events matched after resolving the two aliases, and final primary and backup saves were identical. The SDL mix of all 10,763 effects was replayed at four callback offsets and at 50% and 100% music volume. No samples clipped and no non-chime effects were interrupted. Maximum absolute samples were 17,826 and 25,397 out of 32,768 before and after.
