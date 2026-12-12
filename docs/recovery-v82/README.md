# Returning from a section replay

A second replay could lose progress made after a manual load. Start at the temple, replay the banquet and load a slot at Skadi’s feast. Win the first argument, replay St. Ilnius, then choose Return to prior progress. Previously the game returned to Viggo. It now returns to Skadi’s second question with one point earned. The original manual slot still has zero points.

| Previous browser | Revised browser |
| --- | --- |
| ![Wrong return to the temple](before-restored.png) | ![Skadi asks the next question](after-restored.png) |
| ![The old second option promised a chapter restart](before-defeat.png) | ![Return to main menu](after-defeat.png) |
| ![Unexpected trip to character selection](before-restart.png) | ![Continue is available](after-restart.png) |

These headless Edge captures used isolated storage and simulated controller input. The defeat comparison uses a St. Ilnius checkpoint with Draymus alone standing at 1 HP. Both Retry and Continue after Main menu returned to the same checkpoint. The comparisons were captured before the separate [battle display update](../combat-v82/README.md).

## What is retained

- Continuing a replay chain, retrying or refreshing retains the original return point. Existing browser checkpoints without the new marker keep their previous bookmark.
- Loading a manual slot, importing a file or beginning a new game starts an independent run. The previous bookmark remains available until a new replay succeeds. A failed checkpoint write in the test restored every stored byte.
- The marker is local to the active browser checkpoint. It is absent from slot files and exported saves. Native saves and campaign flags are unchanged.

Two linked jumps preserved all 495 field checkpoints after decoding and serializing them again. The opening briefing was tested separately. A cold boat reload, import of an older version-one J’Mal save missing Reese, two further replay jumps, and two import recovery swaps retained both campaigns.
