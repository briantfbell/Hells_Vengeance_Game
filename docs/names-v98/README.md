# Reading the line at a glance

Each of the Armory rangers and St. Ilnius statues now has the same number in the gold heading and the target panel. The names above four or five opponents use the original letter shapes with a tighter gap. Five opponents share a new set of hand-drawn, seven-pixel-wide figures and a matching slash. The numbers retain their 12-pixel height. The slash stays put as HP crosses ten or reaches zero.

| Selected target | Before | After |
| --- | --- | --- |
| Second ranger | ![Rgr2 at full health](rangers-full-3-base.png) | ![Ranger 2 at full health](rangers-full-3-final.png) |
| Third ranger | ![Rgr3 with one HP left](rangers-low-3-base.png) | ![Ranger 3 with one HP left](rangers-low-3-final.png) |
| Fifth statue | ![St.5](idols-full-4-base.png) | ![Statue 5](idols-full-4-final.png) |

## Verification

The [campaign census](../../native/miyoo/tests/geometry/census.cjs) observed 734 crowded frames in a route through 74 battles. Of the 3,070 names in these frames, 2,869 matched their authored short name or full name, up from 1,038. The remaining 201 used Dent, Bo, Giant, Swan, Hound or Fex. All 10,267 label associations passed, including actor clearance, the closest horizontal opponent, support actors and label boundaries. The single and paired opponents keep their established side captions.

In Windows SDL, controller input opened the target panel on a live turn. A second pass set the third enemy to zero and the fifth to one HP. Cycling targets across both fights gave 20 paired captures. Every changed pixel was inside rows 23–44. Both checkpoint pairs matched. The three mid-Blink samples also changed only in the header. The focus color, target frames, portraits, stats and formation remain in place.

A separate Windows SDL check alternated eight batches of 1,000 complete Armory header draws for each version. The original took 110–119 ms per batch and the revision 70–78 ms on this host. This isolates the header, excluding scene drawing and screen presentation. Handheld timing and physical readability still need a Mini Plus.

Run the chapter51, chapter53, chapter65 and enemy-label-layout tests from native/miyoo. The native self-test checks the figure spacing and actual ink pixels. The [shared test helper](../../native/miyoo/tests/geometry/combat-headers.cjs) measures the text independently of the runtime.
