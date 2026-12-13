# A miss belongs to the right attack

Ranger 2 misses J’Mal. Ranger 3 immediately hits Jason. In reduced motion the old MISS was still over J’Mal when Jason took damage. It could also stay up during [the next damage roll](next.png), which now has a clear field.

| Earlier reduced motion | Revised reduced motion |
| --- | --- |
| ![The old miss is still on the field with the new damage](before.png) | ![Only Jason’s damage remains at contact](after.png) |

The figures ordinarily last 850 ms on Miyoo and 900 ms on desktop. A new ordinary roll can clear old figures as its dice settle. A recent hit still gets at least 400 ms during combat. The text keeps its original rise. Closely timed support strikes and healing can still use [two separate lines](../results-v88/README.md). Story rolls, dice speeds and action delays are unchanged.

## Controller replay

The table counts occasions when earlier floating text was still active at the **end** of a later throw, after the result hold. A figure may remain during the first moments of the next roll, particularly in reduced motion.

| Miyoo simulation | Earlier | Revised | Earlier MISS | Revised MISS |
| --- | ---: | ---: | ---: | ---: |
| Normal | 0 | 0 | 0 | 0 |
| Quick dice | 499 | 0 | 380 | 0 |
| Reduced motion | 1,514 | 16 | 708 | 0 |

Each pair matched all 5,988 recorded events and their timestamps, including 2,299 rolls and 1,390 impacts. Both saves, party HP and effect counts matched within each pair. The remaining 16 were numbers in very close succession or outside an ordinary roll.

The 640 × 480 Windows SDL captures show the first round of the Armory encounter. In each of three paired runs only prior text changed. The first Quick dice fixture tried to override a frozen method. The measured roll duration showed it had used normal speed. The corrected run set the option through native preferences and verified the faster timing.

Edge checked 19 rolls per mode in the Armory and at St. Ilnius. Earlier figures persisted through 14 throws in reduced motion and seven with Quick dice. Neither revised case had any. Both pairs matched every die, total, next actor and HP. A further 19 standard rolls had no stale figures.
