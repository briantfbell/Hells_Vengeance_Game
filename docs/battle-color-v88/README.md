# Smoke over the battlefield

The 16 selected encounters use the same infernal painting, with a change in the red smoke that follows the setting. Gold lines and dark recesses keep their original contrast. The familiar crimson remains in the rest of the campaign.

| v87 | Regional color |
| --- | --- |
| ![Western Star before](sea-source.png) | ![Blue on the Western Star](sea-actual.png) |
| ![Whisperwood before](wood-source.png) | ![Moss behind the webs](wood-actual.png) |
| ![Parnoneryx before](violet-source.png) | ![Violet behind the gold dragon](violet-actual.png) |

## What the game draws

* The quays, ship and barge take a dark blue. Whisperwood and the Barrowood share moss green. The Pale Queen’s graveyard and Dinyar use violet.
* SDL changes the RGB24 pixels once when the painting loads, before conversion to screen format. There are no additional bitmaps, surfaces or per-frame passes. A different color uses a fresh copy of the original.
* The desktop keeps one 640 × 368 canvas per source image, about 920 KiB at four bytes per pixel. It redraws from the original when the color changes. If canvas access fails, the original painting remains in place. In four offline Edge sessions the first conversion took 9.3 to 11.1 ms on this Windows host. Later frames reused it. South Road skipped conversion altogether.

## Checks

The Windows SDL comparisons above use the same events, positions and dice seed with the color switch off and on. Six chapter pairs produced 121 captures. Only the 45 affected battle frames changed. All 12 checkpoint and backup files matched, as did the peak asset measurements. The frame counter used in the Edge test included 294 frames across five battles, with four color conversions.

The [output test](../../native/miyoo/tests/battle-color-output.cjs) compares the SDL captures with the desktop calculation at exposed smoke pixels. It checks the Western Star, Whisperwood, Dinyar and the unchanged South Road. The local runs each matched over 49,000 pixels. With the effect disabled, the first check found zero matches. The ARM workflow repeats this test after the chapter runs. Physical handheld color and frame pacing remain open.
