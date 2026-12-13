# Support in the Church of Iomedae

A shot or a healing spell used to play under the previous move. In the sanctuary, the Kuribu’s arrow even landed in empty space. The heading and combat panel now follow the acting character. Cimri takes the pinning shot between J’Mal and Jason on handheld. The hall still calls the shooter a winged archer until Draymus identifies it.

| Windows SDL before | Revised |
| --- | --- |
| ![A previous turn under the Kuribu shot](arrow-base.png) | ![Cimri visible at contact, under the paralysis label](arrow-final.png) |
| ![Allamar heals under another character’s turn](heal-base.png) | ![Allamar’s spell and actual healing](heal-final.png) |
| ![The previous party action during Cimri’s flank](strike-base.png) | ![Cimri’s strike and damage](strike-final.png) |

Allamar still channels up to five HP. At 63 of 65 she now reports two, and at maximum health she shows Full HP. Cimri still leaves the final hit to the party. A defender left with one HP no longer produces a zero-damage number. Each move adds one result to history.

## The desktop forecast

The portrait now sits above the turn list. The list shows the performer for the current action, then the first eligible character of the next round. An intermediate layout still left Cimri’s head under the fourth enemy row. The final position uses the opening on its right.

| Intermediate layout | Final layout |
| --- | --- |
| ![Only Cimri’s feet show below four enemy rows](hidden-0.png) | ![The same four enemies with Cimri in the clear](dense-0.png) |

The controlled Edge layout test exercised a crowded hall with four opponents. Across four viewport and display combinations, all twelve windup and result states fitted. The six-character cases included normal and reduced motion. Cimri’s center stayed at least 18.8 game pixels beyond the forecast.

A separate Windows SDL run used the original Chapter 6 checkpoint and seed 48278. Through the end of Chapter 7, 36 of 71 paired captures changed. Both save generations were byte-identical and tracked assets peaked at 9,557,150 bytes in both runs. The [controller test](../../native/miyoo/tests/combat-interface.test.cjs) checks the headings and the visible target. [Support rules](../../tests/church-arc.test.cjs) and [turn order](../../tests/story-continuity.test.cjs) have separate regressions. Physical panel and button tests remain open.

## Sound at contact

[Listen to the pin before and after](pin-ab.wav) or [hear the narrow-band comparison](pin-ab-small.wav). The four pairs start at 0, 3, 6 and 9 seconds. The first two use the Windows SDL mixer at normal and reduced motion. The last two use Edge in the same order. In each pair listen at 0.72 and 2.22 seconds.

The original normal shot sounded only on release. In reduced motion it was silent. A new 140 ms wooden tap with a brief vibrating string marks the existing contact frame. Cimri takes no HP damage. The hall shot and Allamar’s spell retain their original sounds.

Across 108 mixer passes the highest magnitude was 17,784 of 32,768. No clipping or dropped story effects. The 3,088 new samples take 6,176 bytes when loaded. A second Chapter 7 run with the sound enabled peaked at 9,563,326 bytes of assets and matched all 71 frames and both saves from the staging revision. The filtered recording approximates a small speaker. It is not a physical device recording.
