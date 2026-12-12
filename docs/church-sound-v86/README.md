# Longacre church sound

The chapter 4 text describes a crash across the square while the boards split. The returning party later shatters two stained-glass windows and the inner doors. Those four animations and Jason’s ignition of the vestibule originally played over music, dialogue clicks and the occasional die roll. The revision adds five brief sounds to those events. It leaves dialogue, idle scenes, battles, music and save data unchanged.

The first door waits for the Acid Splash to reach the latch, at the midpoint of the existing 850 ms animation. A hollow knock gives way to splinters and two quieter taps, so the boards are distinguishable from fire on a small speaker. The later doors break immediately with the first visible splinters. Off-pitch glass fragments and a bending iron frame mark the two windows. Jason’s fire reuses the existing effect. Nothing repeats during the animation. The first door checks for a canceled action before playing, honors pause, and waits only the remaining animation time. Reduced motion skips the wind-up and retains one brief sound.

## Listening

| Files | What to listen for |
| --- | --- |
| [SDL before](sdl-before.wav) and [after](sdl-after.wav) | Five excerpts from the complete native campaign callback replay at 50% music and 100% effects. The order is front door, stained glass, ignition, inner doors, then the side window. The automated reader advances dialogue very quickly. |
| [Edge before](web-before.wav) and [after](web-after.wav) | Three slower excerpts from Edge using replay entries 17A, 25 and 26 and keyboard input. The order is front door, glass and fire. |
| [Reduced motion before](web-before-reduced.wav) and [after](web-after-reduced.wav) | The same browser route with reduced motion. |

These excerpts preserve playback gain. Cuts have short edge fades and 150 ms of silence between them. The browser worklet ran in a private, offline session at 44.1 kHz. Captures with gaps were repeated, and the retained 12 excerpts have consecutive 128-sample blocks. The paired WAVs are 22,050 Hz mono. The SDL captures preserve music position from the start of the campaign.

## Checks

- 223 focused tests and the SDL continuity and recovery guards passed. New coverage includes paused and canceled impacts, a delayed frame, reduced motion, unchanged door duration, story order, exact WAV data, volume, effects mute and score independence.
- The native 30 Hz campaign trace matched the return85 baseline exactly after removing the five new effect events. Timings, inputs, all prior cues, primary checkpoint and backup matched. The first door sounded at 433 ms in the Windows SDL/QuickJS preview and 431 ms in Edge. The desktop narration arrived at 851 ms in both versions.
- Both chapters completed in the isolated Windows host preview with all 24 effects tested and each of the five cues accepted once. Full and reduced motion produced byte-identical final chapter checkpoints. The regular routes ran the usual checks. Reduced-motion passes omitted screenshot coverage for animations they deliberately skip. Both the main and audio objects cross-compiled for Cortex-A7. This trial did not link or run ARM, package a release or test physical hardware.
- The real SDL callback replay used 10,779 effects before and 10,784 after. Each build ran at 50% and 100% music with 100% effects at four offsets into a 1,024-sample buffer. Neither clipped or interrupted active non-chime voices. The maximum absolute sample remained 23,173 of 32,768. Eight extra chapter 4 and 7 passes with Quick dice, reduced motion and both buses at 100% peaked at 21,727 with no clips or lost active non-chime voices.
- The generated score remains 10,454,344 bytes across 20 loops. All 27 packaged tracks and all 22 prior effects remain byte-identical. The two additional WAVs use 48,864 bytes on disk, 48,776 bytes of cached native PCM and 97,552 bytes of browser float samples. The 24-effect bank is 416,982 bytes. Median uncached host Node synthesis was 1.00 ms for wood and 2.31 ms for glass over 101 renders. The browser caches each once. Native playback uses pre-rendered WAVs.
