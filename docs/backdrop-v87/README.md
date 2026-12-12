# The original rings at their intended proportions

The 1,653 × 951 combat painting has the proportions of the desktop’s 640 × 368 battlefield. The handheld baked a 640 × 480 copy, stretching the rings vertically and hiding the bottom behind the controls. It now uses a 640 × 368 RGB bitmap with the original resampling method. The existing full-frame clear fills the small margins around the controls.

| Before | Corrected |
| --- | --- |
| ![Tall arcs behind the riders](road-before.png) | ![Circular sigils frame the Sword Knights](road-corrected.png) |
| ![Webs fight before](webs-before.png) | ![The party stands over the original lower haze](webs-corrected.png) |

## Windows SDL replay

Paired chapter 17, 27 and 65 runs used seed 48278 and fresh checkpoint copies. Across 54 pairs of images the 20 field captures matched. In the other 34, the area common to the command, dice and initiative panels (x 10 through 629, y 354 through 469) matched byte for byte. Only the artwork and the small margin around these panels changed. All six save and backup files matched.

| Chapter | Previous peak assets | Revised peak |
| --- | ---: | ---: |
| South Road | 8,988,854 B | 8,702,134 B |
| Whisperwood | 9,292,982 B | 9,006,262 B |
| St. Ilnius | 7,351,478 B | 7,064,758 B |

The raw BMP shrank from 921,654 to 706,614 bytes. The converted 32-bit surface uses 286,720 fewer bytes. Each of the three chapter peaks fell by that amount. The highest point across the campaign can occur elsewhere. The package check reads the actual bitmap dimensions before release.
