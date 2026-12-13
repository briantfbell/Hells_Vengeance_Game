# Quick dice in the Armory and St. Ilnius

Only the opted-in ordinary combat tumble changes. Default, reduced motion, fixed rolls, scripted scenes and initiative keep their existing timings. The D20 now takes 160 ms and plays the existing 72 ms double tap. The full 276 ms cue still has a distinct knock at 216 ms. Damage and healing dice keep their original deeper cue and take 260 ms. Every Quick result still has its 330 ms hold. There are no new settings, sounds or save fields.

[Listen to the first three Armory rolls](armory-quick-comparison.wav). The prior Quick setting plays first. The revision starts at 2.548 s. This 4.112 s comparison uses the original WAVs aligned at the observed SDL dispatch times. It isolates the dice and chimes and excludes music. It does not measure speaker or hardware latency.

## Observed waits until the next command

| Encounter | Preview | Normal | Earlier Quick | Revised Quick |
| --- | --- | ---: | ---: | ---: |
| Armory, five enemies | Edge | 14.457 s | 11.900 s | 10.754 s |
| Armory, five enemies | Windows SDL | 18.248 s | 12.288 s | 10.889 s |
| St. Ilnius after Blink | Edge | 8.736 s | 6.949 s | 6.284 s |
| St. Ilnius after Blink | Windows SDL | 10.956 s | 7.226 s | 6.360 s |

These traces used disposable saves. Edge times include browser rendering. Windows SDL used a 30 Hz test clock. A second Edge check on the integrated build loaded both chapters through Continue with mute active, opened and closed Pause, and verified all 19 attacks and rolls. The shortest observed result hold was 330.1 ms. Both speeds produced the same faces, totals, HP and next actor.

## Whole campaign

Six controller replays reached El Guapo’s party boat. The same 2,299 rolls included 1,304 ordinary D20s, 956 ordinary pool rolls and 39 protected throws. All faces, modifiers, totals, final HP, primary checkpoint and backup matched. In simulated time, Quick dice went from 4,896.07 to 4,629.33 seconds. Reduced motion took 3,163.63 seconds with Quick dice on or off. The default route took 5,892.77 seconds. The replays skip player thinking time.

The [Quick dice guide](../QUICK_DICE.md) describes how to enable it and repeat the Chapter 14–15 comparison. No physical button or speaker measurements are available.
