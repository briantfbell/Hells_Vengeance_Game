# From the Silver Star door to the bell rope

Climbing the stairs and cutting the rope lead to different scenes. Clicking halfway up the hanging cord previously routed to the stairs. The rope and ring now share a hit area. At the door, the quest diamond floats above a blocked tile. Clicking it routes to the door's own approach tile. The same rule covers every current quest marker. Clicking a character's face also works for the Dottari and shopkeeper.

| Old result from the cord | New result on touch |
| --- | --- |
| ![Prompt incorrectly offered the stairs](desk-bell-mid.png) | ![Examine bell rope](touch-final-rope.png) |
| **Passing the stairs** | **Releasing the button** |
| ![Location only during the walk](touch-final-passing-stairs.png) | ![First line remains on screen](touch-final-bell.png) |

The lower strip is a button whenever the party can interact. It shows the location during a pointer route, so a passing interaction cannot replace the chosen action. The button checks the action, scene, session, distance and blocking menus again on release.

## Checks

* A fresh browser run chose Freya, visited both speakers, cut the rope, defeated Viggo in four rounds, planted evidence, set the fire and reached Pezzack on the Western Star. The run used ordinary controls and isolated browser storage.
* A separate sweep clicked all 507 marker centers in 496 replay starts. The old code matched 176, the new build matched all 507. Of the 507 markers, 264 sat over blocked terrain.
* In a 390×844 touch simulation, four short Up taps used to leave the leader at y=280. Each now advances 16 pixels. A 515 ms hold moved 48 pixels in both runs, with no motion after release.
* A simulated standard controller reached every enabled command in 51 combat grids. That sweep covered 579 configurations, 1,838 starting choices and 7,352 button presses.
