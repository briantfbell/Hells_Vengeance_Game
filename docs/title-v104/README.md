# Fire on the title screen

[Watch six seconds of the opening](fire.mp4). The original is on the left. Watch the right side for a pulse running along the violet spell, then the glint in each palm on the opposite side and the changing height of the brazier flames. Windows SDL is on top and Edge is below. The crops are enlarged two times.

![Two spell details from the title artwork in the original and revised animation](Highlights.png)

The new strokes trace four paths in the original painting. The short trails move at 16 steps per second. The flames move at eight. A coal rises from each basket in turn. The PC keeps its original glow and flying embers. There is no new sheet to open or wait for. Reduced motion keeps the artwork still.

## Checks

* Compared 96 paired boot frames at 640 × 480 in Windows SDL. The changed area contained 130 to 272 pixels per frame. Every change was confined to the spell and torch areas. All four still comparisons remained byte-identical. Timing twelve alternating 96-frame batches with a warm cache gave medians of 12 ms still and 13 ms animated. This excludes display rotation and sync. The handheld needs a physical timing pass.
* Captured 96 paired hosted frames and 32 pairs from local files in a fresh Edge profile. The 32 corresponding local and hosted frames matched pixel for pixel. The four reduced-motion frames matched the earlier painting. The browser and SDL hosts use the same strokes over their own versions of the painting.
* The native test checks the 1,978 combinations of the two spell cycles for position, opacity and draw count. It also compares the commands on the boot, title and main menu screens with the desktop function. No game random numbers or save operations are needed.
