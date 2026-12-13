# Smaller walking sheets on the Mini Plus

A complete 66-chapter Windows SDL replay asked for 2,054 bitmap loads. Four frequently used sheets had empty margins around every pose. Removing those margins cut 66,063,816 bytes from the total size of the bitmaps requested on this route. The game still sees the original 64 × 64 cells. Real SD card reads depend on the operating system cache.

| Sheet | Cell stored | Earlier bytes | New bytes | Loads | Fewer bytes requested |
| --- | --- | ---: | ---: | ---: | ---: |
| Walking party | 44 × 55 | 1,376,256 | 813,120 | 76 | 42,798,336 |
| Townsfolk | 24 × 43 | 491,520 | 123,840 | 51 | 18,751,680 |
| Freya in plate | 36 × 55 | 196,608 | 95,040 | 34 | 3,453,312 |
| Jason in his cloak | 52 × 55 | 159,744 | 111,540 | 22 | 1,060,488 |

## What changed

The [baker](../../native/miyoo/prepare-assets.ps1) checks the alpha threshold before discarding margins. The build stops and identifies the first pixel outside the rectangle. Moving a test pixel to each of the four margins confirmed that alpha 128 stops the bake and 127 stays transparent. Retain the full logical placement in the story code when updating a pose. Adjust the field crop in [the generator](../../native/miyoo/generate.cjs) if new artwork needs more room.

[SDL](../../native/miyoo/main.c) clips each requested rectangle to the visible area and restores its original offset. This includes partial sprites behind scenery, reflections and the ship underlay. The [host checks](../../native/miyoo/tests/atlas-scopes.test.cjs) reconstruct all 741,376 pixels and compare the four results to the earlier artwork. The [SDL test](../../native/miyoo/tests/sdl-focus.js) checks sprite bounds and draws all 181 cells twice, whole and in 36 pieces. It alternates solid and translucent sprites. Each pair of screens must match exactly.

| Whole poses | Assembled from clips |
| --- | --- |
| ![Windows SDL page two](whole.png) | ![The same page in pieces](pieces.png) |

## Replay comparison against v105

All 649 screenshots and both checkpoint files matched byte for byte. The order of bitmap loads and all 312 music log entries matched. Bitmap request sizes fell from 1,052,035,428 to 985,971,612 bytes. At each chapter boundary, tracked assets fell by 563,136 to 1,080,588 bytes. The largest boundary measurement fell from 7,204,326 to 6,491,418. The peak across all scenes remained 10,859,718 bytes, plus 3,686,400 in framebuffers. The measurements exclude the operating system, the separate JavaScript heap and process overhead.

The host run passed 710 native tests, 3,789 simulated controller checks and 10,267 label associations. Strict Cortex-A7 compilation passed. These are isolated measurements of the four sheets. Subsequent artwork can change the totals. Frame timing and SD latency still need a physical Mini Plus.
