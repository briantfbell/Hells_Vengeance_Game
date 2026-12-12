# Who cast Chain Lightning?

In the Inferno Gate ambush, the previous command and its result could stay on screen through the next attack. The old panel below identifies Draymus and Stinking Cloud while Fex is striking Jason and Draymus. The new one names Fex and the spell. Neither character is marked down until the bolt lands.

| Previous build | During the cast |
| --- | --- |
| ![Stale turn and spell text](before.png) | ![Fex casts Chain Lightning](windup.png) |
| Stinking Cloud | The next frame after the windup above |
| ![Fex casting the cloud](cloud.png) | ![Jason and Draymus down at impact](impact.png) |

[Watch the six-second sequence](inferno.mp4). The 180 frames come from Windows SDL at 640×480. The synchronized sound uses the same mixer replay as [the spell comparison](../ambush-v92/README.md).

The eight actions show the performer, hide the previous party highlight during enemy casts and keep temporary captions separate from the log. The devil’s strike reports the actual HP lost, respecting the one-HP floor.

## Checks

* Across 194 paired Chapter 33 frames, 171 changed. Every changed pixel stayed in the turn heading, highlight or two caption rows. The checkpoint, backup and cue trace matched.
* The native tests check every sampled line and heading at normal speed and with reduced motion. Frame 116 shows both targets standing. On frame 117 both fall and the result appears.
* In Edge the 15 distinct caption states fit at 640×480, 960×540, 360×640 and in the browser’s 640×480 handheld layout. These tests started at Fex’s arrival using a copy of the pre-ambush checkpoint. The Windows and browser checks do not measure a physical handheld.
