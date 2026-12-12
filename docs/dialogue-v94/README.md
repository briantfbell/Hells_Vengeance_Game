# A pause in the conversation

Westcrown’s berth message can catch El Guapo mid-stride and leave him balancing on one foot until the player presses A. The same thing happens to Reese during Yunero’s first question and at the noble reception. In the recorded conversations the moving companions left the speaker visible.

![El Guapo at the canal, Reese and Draymus at the door, and Reese at Belde and the reception](PausedSteps.png)

During dialogue, a paused companion now shows the standing frame for the current direction. The game keeps the exact map position, fractional step progress and heading, and the stride continues on dismissal. The leader, staged actors, speaker turns and scripted movement retain their existing behavior.

## Verification

The desktop field renderer and Windows SDL preview showed the same poses in eleven distinct dialogue captures from Chapters 2, 11, 40, 43 and 48. Only seven of the 91 handheld comparison frames changed. The checkpoint and backup matched the original bytes in each chapter.

A second pass through the recorded controller route compared 9,132 field samples outside the public discharge square. Each sample matched for speaker, scene, clock and full party movement state. A focused Westcrown test held the panel for 800 ms, checked the actual standing sprites, dismissed it and verified movement resumed. All 353 desktop and 582 native tests passed in an isolated build.
