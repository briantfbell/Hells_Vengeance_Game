# Walk to the chosen diamond

At the Silver Star, click or tap the diamond on the bell rope. Press Confirm four seconds into the five-second walk, while the party is passing the stairs. The footer is still showing only the location. That button used to send Jason to the cellar.

In Longacre Square the same problem appeared on the first step toward Allamar. E opened a conversation with a resident before the party reached the sermon.

| Before | After |
| --- | --- |
| ![The party finds the stairs on the way to the rope](before-Enter-arrival.png) | ![The party reaches Examine bell rope](after-Enter-arrival.png) |
| ![The walk stops for a resident](before-Longacre-arrival.png) | ![The party reaches Listen to the sermon](after-Longacre-arrival.png) |

Confirm now follows the visible prompt. On the final step the player can still queue the interaction. Steering with the D-pad or arrow keys cancels a planned walk and gives control back immediately.

The [regression](../../tests/replay-navigation.test.cjs) failed on the stairs before the change. Edge runs covered a mouse with Enter, a touch with simulated gamepad A, and the Longacre approach with E. Across 40 early routes all 380 tiles passed collision and continuity checks. Seven routes passed another interaction in reach, spanning 49 intermediate steps. The native Miyoo controls have no tap-to-walk path and are unchanged.
