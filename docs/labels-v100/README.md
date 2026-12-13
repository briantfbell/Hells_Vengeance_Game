# Reading an attack on Miyoo

Watch the second brigand as he steps forward. His name and health used to move from one side of the screen to the other. The readouts now stay beside their owners for the entire encounter, including lunges, misses and knockdowns. A wider three-enemy formation and the existing close-set type from crowded fights leave room for the full unicorn names.

These 640 × 480 Windows SDL captures use the native renderer before the costume work in this version. Each pair replays the same inputs. No physical handheld was available.

## Pezzack

| Before | After |
| --- | --- |
| ![Before the step](old2-rest-0.png) | ![Steady readouts](new2-rest-0.png) |
| ![Old mid-strike placement](old2-strike-2.png) | ![New mid-strike placement](new2-strike-2.png) |

## Whisperwood glade

| Before | After |
| --- | --- |
| ![Before the step](old28-rest-0.png) | ![Steady readouts](new28-rest-0.png) |
| ![Old mid-strike placement](old28-strike-2.png) | ![New mid-strike placement](new28-strike-2.png) |

## Sethic farm

| Before | After |
| --- | --- |
| ![Before the step](old44-rest-0.png) | ![Steady readouts](new44-rest-0.png) |
| ![Old mid-strike placement](old44-strike-2.png) | ![New mid-strike placement](new44-strike-2.png) |

## What the replay checked

The formation reserves the space an actor can reach on a stride or recoil, including the two pixels above its head. Prone art stays at its own origin. The renderer caches positions and reads current HP and spell effects every frame. Nameplates may sit farther from their owners to give the animation room. Each center must remain strictly closer to its own character on the horizontal axis than to any other enemy.

| In 2,904 sampled frames across 60 fights with one to three enemies | Before | After |
| --- | ---: | ---: |
| Distinct name and position combinations, summed by fight | 798 | 60 |
| Individual labels changing sides between samples | 278 | 0 |
| Movements greater than 30 pixels | 592 | 0 |
| Abbreviated labels | 138 | 0 |

The [campaign check](../../native/miyoo/tests/geometry/census.cjs) now fails on a moving or abbreviated side label. All 10,267 associations across 74 fights passed, including checks against visible pixels and allied support. The three paired Windows runs produced matching primary and backup saves. The [focused tests](../../native/miyoo/tests/enemy-label-layout.test.cjs) also check the slash position from 10 to 9 HP and the layout after defeat.

## Second spacing pass

The first pass stopped the movement. In Pezzack the second brigand's name was directly under the first one's health bar. We moved the second readout toward the blue kerchief and gave the two bars more space. A three-enemy readout now sits at least eight pixels inside its own half of the gap between two neighbors. Only Nicolo's encounter needed the full allowance. The other 31 formations managed at least twelve.

| First pass | Revised spacing |
| --- | --- |
| ![The two left gauges almost align](first.png) | ![Brigand 2 has more separation](current.png) |
| ![Updated Sethic farm](herd.png) | ![Updated glade](glade.png) |

All three chapters still produced identical checkpoints and backups. The full campaign check now rejects a three-enemy layout that misses the eight-pixel minimum.
