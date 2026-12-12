# The Inferno Gate

[Play the side-by-side capture](gate.mp4) with v85 on the left and the revised scene on the right. Both 640×480 views use the same Windows SDL renderer and controller route, sampled at 30 frames per second. The clip is silent.

| v85 at 900 ms | Revised at 900 ms |
| --- | --- |
| ![Characters fade into the closing floor](before.png) | ![The gate closes behind the company](after.png) |

On the handheld the closing floor covered the actors. For a moment even Visperthul disappeared. Drawing the floor and ash before the cast keeps them visible throughout the same 1.05-second seal. Five sparks leave the hot cuts and meet at the tear. The original sound and the Chronicle still follow the actual seal.

| The last sparks | Browser canvas |
| --- | --- |
| ![Five points drawn into the tear](gather.png) | ![The closing seam in Edge](browser.png) |

The [open tear](rift.png) sheds cooling ash. On the [basalt ledge](malebolge.png), flecks drift in front of the far rocks while hot fragments rise from the chasm. They use the scene clock without consuming game randomness. With reduced motion the game skips these effects and uses the original [sealed gate](still.png).

## Playback checks

* In the 92-frame comparison, the first 74 frames changed. All 18 after the seal matched. An independent 108-frame field check changed only the 28 moving gate and ledge samples. All 24 reduced-motion frames matched.
* The renderer test checks the floor, sparks and actors at 150, 500, 900 and 1,020 ms, then reloads before the seal. The timed sound checks also cover interruption and reduced motion. Edge played through the scene and preserved the sealed flag in both settings.
* No new assets load in the game. The isolated Windows SDL sequence used 5,011,726 bytes of peak artwork in both runs. Drawing 120 open-gate frames took 112 ms before and 154 ms after on this host. Real handheld frame time and playback need a physical check.
