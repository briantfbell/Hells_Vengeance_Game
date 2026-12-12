# Downed defenders in the campaign

![Before and after at 640 pixels per combat row](ranks95.png)

At zero HP, 11 fights still showed a faint copy of the standing idle. The new poses stay on the same combat line. They do not change damage, dialogue, actor positions, saves or the scenes that follow.

- **Chapter 7** uses the matching Kantaria costume for acolytes at the church entrance and sanctuary. The hallway defenders give ground and retain their withdrawal.
- **Chapter 8** shows Dent Gramel, Bo Gramel and three distinct rangers. The Chronicle in `armory-jail-chapter.js` describes Bo falling unconscious. The aftermath still shows Bo and a ranger standing for questioning.
- **Chapter 10** reuses the armory ranger costumes at the Court. Rhona falls at the bridge. Lencia escapes on foot and keeps the later gallery pose.
- **Chapter 14** separates the two sentries and the hooded adept. Their earth-toned clothing and the ranger cloaks retain 80% opacity over the dark floor. The other new figures use two-thirds opacity.
- **Chapters 22, 41 and 55** reuse the field art for the two participating bodyguards, the matching guard pairs and Efisio in the street duel. The third bodyguard, the window escape and Sethic's capture stay as scripted.

The two new transparent source sheets are `fallen-armory-v1.png` and `fallen-shrine-v1.png`. They use the game's `armory-cast-packed-v1.png` and `lamashtu-defenders-v1.png` as costume references. Existing patrol, crossing and defender poses supply the other figures. Native loads one additional 288 × 384 sheet on demand. Its twelve 96-pixel cells use 324 KiB at three bytes per pixel. Each has a clear border and the same last opaque row.

## Verification

The 640-pixel strips above are matched captures from the Windows SDL preview and the desktop canvas renderer. The latter uses recorded combat states with command controls omitted. Native hardware was not measured.

| Matched SDL chapter | Peak artwork before | Peak artwork after | Increase |
| --- | ---: | ---: | ---: |
| 7 | 9,268,782 B | 9,268,782 B | 0 |
| 8 | 7,953,966 B | 8,285,742 B | 324 KiB |
| 10 | 7,953,966 B | 8,285,742 B | 324 KiB |
| 14 | 8,940,078 B | 8,940,078 B | 0 |
| 22 | 6,628,910 B | 6,628,910 B | 0 |
| 41 | 6,663,726 B | 6,995,502 B | 324 KiB |
| 55 | 7,020,078 B | 7,142,958 B | 120 KiB |

All seven chapter checks passed. JavaScript memory increased 4,493 to 4,509 bytes. All fourteen primary and backup save files matched byte for byte in the isolated fixture runs. No user save was used. Across 175 paired SDL screenshots, all changed pixels were confined to the enemy line, rows 49 through 158 in 44 captures.

A separate replay captured 659 battle states over 74 encounters. Only 141 character draws across 72 samples changed. Every changed draw had been a faded idle at zero HP. Previously authored fallen poses, the 51 sampled aftermath groups and recorded game states matched. The geometry census passed all 10,267 label associations. The asset audit checked 753 frames and the test suites passed 319 desktop and 510 native tests.
