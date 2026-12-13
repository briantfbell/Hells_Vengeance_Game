# Over the manse and under the barn

Pezzack had only the previous music and the passing dialogue cue. Listen for air gathering as Bruce approaches the manse. The jet follows the intake, then a crackle as the windows catch. At Bellflower, two low impacts roll through the ground and a scatter of stones follows. A timber break plays at 79% of the close door sound. Reduced motion cuts straight to the ruins, so only the earth moves in the mix.

## Listening pairs

Each comparison plays the original first. The native examples use Windows SDL mixer output from the timed events. The desktop examples use Web Audio.

| Recording | Revised mix starts |
| --- | ---: |
| [Pezzack followed by Bellflower](native-normal-both.wav) | 6.20 s |
| [Reduced motion with a small-speaker filter](native-short-both-small.wav) | 3.52 s |
| [Pezzack in Edge](desktop-pezzackWatchDragon.wav) | 2.74 s |
| [Bellflower in Edge](desktop-bellflowerBarnSummon.wav) | 3.46 s |

The speaker filter passes 300–6,100 Hz. The actual handheld amplifier and speakers remain untested.

## Playback checks

The scene and sound timers start together. Returning to a different checkpoint cancels the old sequence. Pausing freezes the native clock. The effects start after 380 ms at the manse, and after 220 and 1,100 ms at the barn, subject to the next frame. The underlying scene timers are unchanged. [Regression checks](../../native/miyoo/tests/field-impact-audio.test.cjs) cover mixer headroom, pause and reload.

* Windows SDL Chapters 52–54 kept all 40 normal and 33 reduced frames, the primary and backup files, music and the existing sound times. Both normal runs took 54.472 simulated seconds and both reduced runs took 37.989. The native effect bank grew by 73,782 decoded bytes and 73,914 bytes on disk.
* The 120 mixer combinations covered both motion modes, three music levels, five effect settings and four buffer offsets. The highest sample magnitude was 17,399 of 32,768. There were no clipped samples or interrupted effects other than repeated confirmations.
* Twelve final Edge runs covered full and reduced motion, effects at 0%, 50% and 100%, mute and missing Web Audio. All reached the same saved state per scene. No effect started when muted or at zero effects gain. The reference audio stream showed no missing samples. The highest peak was 0.308 of full scale.
* All 152 related checks passed. SDL loop, level, exit fade and missing-cue recovery also passed. Physical SD access and latency remain open.
