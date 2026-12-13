# Remesiana • The market steps

The sea already flowed under the quay. A small wave now travels along the stonework and wraps round the wooden piles. Three broken bands pick up the light under the last step. The same five-second cycle plays when the company returns for Florio. Reduced motion retains the original water.

The upper strip is the old quay. The lower strip shows the new tide. [Open in a browser](Steps.png) for motion at 3× scale.

![The market steps with the current alone above, and with light and contact shadows below](Steps.png)

## Checks

* Compared all 40 phases in each of the two visits in the desktop field renderer and Windows SDL build. A single pixel touched the last post on the first pass. After a one-row correction, all 160 frame pairs changed only over water, between 719 and 754 pixels per frame. The character, marker and interface layers were unchanged.
* Eight reduced-motion frames matched the original SDL view. Both chapter runs kept their primary and backup saves byte for byte. The timing probe averaged 0.011 ms per draw over eight batches of 4,000 calls on Windows. Mini Plus timing remains unmeasured.
* The chapter and ambient checks compare the colors, positions, draw order and opacity used by both renderers. The effect follows the existing scene clock without consuming a random roll or loading a new image.
