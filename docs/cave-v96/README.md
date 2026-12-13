# Chapter 60 · Nidal cave entrance

![Before and after on handheld and desktop](CaveArrival.png)

The three giants used to start on the same pixel. At 733 ms the silhouettes merged, hiding almost half of one face. With reduced motion the Chronicle announced the arrival while the thrall still stood outside alone.

The flanks now lead out of the cave in succession. The last giant comes through the middle once there is room. Each figure takes about 87 ms to emerge from the dark and lifts up to two pixels between footfalls. The original 75-pixel figures, 576 ms lead-in, 1,200 ms run, final positions and duel order stay intact. Reduced motion shows the settled group immediately on the Chronicle page. Freya still takes over only after dismissal.

## The final prompt

During the approach the player has already sent the thrall in. A second pass hides the destination diamond and the unavailable action, using the Chronicle’s own words in the footer. Both settings completed Chapter 60 again with the Silver Star bell included, at 6,773,090 bytes of peak assets.

| Approaching the cave | Reduced motion |
| --- | --- |
| ![The flanks moving with the interaction cleared](entrance.png) | ![All three giants on the Chronicle page](settled.png) |

## Checks on the original staging change

* The desktop canvas harness and Windows SDL preview agreed on actor staging in 38 ordinary and two reduced-motion samples. Across 19 entrance frames at 30 Hz, the number in which one giant overlapped another's face dropped from eight to zero. This measures intersections with a 157-pixel head sample for figures at least half opaque.
* In 100 paired SDL captures, 19 entrance images and one reduced-motion Chronicle image changed. The orders, early run, settled duel positions, fights and aftermath matched. The primary checkpoint and backup were byte-identical on each route. Both previews recorded a peak asset footprint of 6,743,498 bytes.
* The desktop test follows the entrance at 10 ms intervals and checks opacity and draw-state restoration. The native test checks the reduced-motion order, Chronicle, visible giants and solo handoff. The isolated run passed 362 desktop tests, 591 native tests and 774 frame checks. This pass used local software rendering and did not include a physical device.
