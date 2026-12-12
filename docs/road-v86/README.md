# Jason’s wall of fire

At 640×480 the four falling fireballs disappeared behind the front rank. Jason’s wall looked like a row of short bars. Four arcing trails now cross the open road beside the infantry, then converge on the original targets. The flame tips drift at 15 Hz, with separate embers, coal beds and a glow on the road. The party stays in front of both effects.

| Windows SDL before | Same moment after |
| --- | --- |
| ![The front guards conceal the falling fire](infantry-125-before.png) | ![Four incoming fireballs, 133 ms into the opening](infantry-125-after.png) |
| ![Even bars across the road](cavalry-360-before.png) | ![Jason’s fire burns between the party and the cavalry at 366 ms](cavalry-360-after.png) |

## Checking the sequence

* Start from the chapter 16 checkpoint. Run chapter 17 with the same seed (48288) and capture seven moments in each opening. In the before run, use the drawing function from `9068bfc`. At 30 frames per second the first captures at or after 125 and 360 ms land at 133 and 366 ms.
* All 14 changed captures show the fire. Initiative, rolls, charge, attacks and the camp stayed identical, as did both checkpoint files. Peak asset memory measured 8,988,854 bytes in both runs. The added drawing uses no new bitmap.
* In Edge, use the Fire on the road and The Sword Knights charge replay points. Both openings still last 850 ms. The reduced motion setting skips both effects and reaches the same lines. The initial impact positions, existing damage, battle rules and story are unchanged.
* The [automated check](../../native/miyoo/tests/chapter17.test.cjs) samples both openings at 17 ms intervals, checks four visible trails, four or six ground fires and bounds the work at 300 rectangles per frame. Actual frame pacing on the physical Miyoo remains to be checked.
