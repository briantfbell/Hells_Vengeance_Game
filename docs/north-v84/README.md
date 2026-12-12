# Northern speaker approaches

## Reproduction

Approach each listed speaker from the north. The last legal tile is 21–24 px from the speaker’s feet. The next tile south is occupied. Each original prompt measured exactly 56 px from its action point, which does not satisfy the existing strict range check. Confirm did nothing there. The encounter could still be triggered from the other side.

| Replay ID | Desktop route from spawn | Stopped at | Expected interaction |
| --- | --- | --- | --- |
| darkrain-mother | Left 1, Up 13, Right 1, hold Down | 328, 152 | Parley with the Wight Mother |
| skadi-approach | Up 6, Left 8, hold Down | 328, 152 | Ask Skadi for a formal meeting |
| dinyar-nidal | Left 1, Up 11, Right 1, hold Down | 328, 168 | Ask Violetta to find a physician |
| ilnius-bruce | Up 9, Right 8, hold Down | 456, 216 | Rendezvous with Bruce |

| No action available | Within speaking distance |
| --- | --- |
| ![Only the forest name appears](before-ilnius-bruce.png) | ![Rendezvous with Bruce appears](after-ilnius-bruce.png) |

[The first line from Bruce](after-ilnius-bruce-dialog.png) now appears when the player confirms here. Each of the four interactions moves one pixel north. The speaking distance rule and the positions of the actors are unchanged.

## Checks

Across 496 replay starts in each edition, the same 130,219 tile instances were walkable. All 15,364 existing prompt positions remained available and the four missing ones were added. World markers, rounded map pins and the original desktop click routes remained the same.

The Edge keyboard test stopped at each occupied tile and completed the corresponding conversation. A separate test in the native Node controller host used the existing chapter 60, 61, 63 and 64 checkpoint fixtures. In the saved Skadi route, after cover the player starts at (408, 264), then goes Up 7 and Left 5 before holding Down. The prompt is still available after reloading.
