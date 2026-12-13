# The Remorhaz Slope

![The travel coffin drops through the portal](Landing.png)

Reese's scripted Stealth roll of 2 has a consequence you can hear. The [remorhaz](Retreat.png) growls as it closes the distance. Later, the [portals](Breach.png) open and the travel coffin hits snow. The sound of a metal fitting follows the wood 138 ms later. The bear's successful diversion stays quiet.

## Listen

The first excerpt starts at the roll. A short gap separates it from the breach. The Pass score is at 50% and the effects at 100%. The narrow-band samples use a 300 Hz high-pass and 6.1 kHz low-pass filter to help judge the smaller sounds. These are host recordings. A physical Mini Plus speaker check is still needed.

| Playback | Earlier | With the new cues |
| --- | --- | --- |
| Windows SDL | [Before](native-before.wav) | [After](native-after.wav) |
| Windows SDL, narrow band | [Before](native-before-small.wav) | [After](native-after-small.wav) |
| Windows SDL, reduced motion and quick presses | [Before](native-before-reduce.wav) | [After](native-after-reduce.wav) |
| Edge Web Audio | [Before](browser-before.wav) | [After](browser-after.wav) |

The native mixer received the same input timelines. Listen at 1.53, 3.78 and 4.66 seconds. The browser samples come from separate keyboard runs. The new [landing sound](coffin.wav) takes 16,936 bytes, with 16,892 bytes of PCM data. The other two events use existing sounds.

## Timing

The growl starts 230 ms into a 1,050 ms retreat and crests near the closest approach. The coffin drops 41% of the way through the 2,200 ms breach. Requesting the sound at 40% left 22 ms for mixing. On the 30 Hz replay that request arrived at 900 ms. With reduced motion each still image gets one cue immediately, keeping the original 220 and 350 ms waits.

[Story checks](../../tests/church-arc.test.cjs) and [handheld checks](../../native/miyoo/tests/chapter63.test.cjs) exercise the original story outcomes, premature and repeated actions, interrupted waits, focus pause, checkpoint replacement, both motion settings and the successful diversion. An interrupted or late callback can't add a growl or landing to a different scene.

## Listening tests and costs

* The isolated comparison used the fire sounds and corrected patrol lifetime from v104. The 66 chapters took the same 125,402 frames. Timing and saves matched. Both motion settings kept the same Chapter 63 captures. With effects loaded on demand, both runs peaked at 14,203,660 bytes of tracked assets and framebuffers and reused 67 of 73 field tracks. Preloading all effects took the peak from 14,488,426 to 14,505,318 bytes. Other v105 artwork has a separate cost.
* At 375 combinations of music level, effects level, callback position and reading speed or motion, the loudest native sample reached −7.39 dBFS. No story cue clipped or lost its voice. At zero effects the music matched sample for sample.
* Across 25 Edge runs, a few recording timestamps repeated. Independent sample counts showed uninterrupted output. Comparing the mix against its separate channels over another 1,496,704 samples found no differences above 0.000001. Mute, no Web Audio and fast advances all reached the same outcome.
