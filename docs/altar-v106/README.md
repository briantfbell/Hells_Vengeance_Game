# J’Mal at the Silver Star altar

![Earlier and revised altar scenes on Windows SDL and desktop Canvas, with the four reply poses](Temple.png)

J’Mal collapses in the opening fight and stays at zero HP through the escape. The company formerly stood on top of Viggo after victory, with J’Mal upright. At the altar he now rests on an elbow, lifts his head when the braziers tip, then raises his free hand for his warning. His heels and supporting arm remain planted. The reach starts at 100 ms and the open gesture lasts from 220 to 840 ms. He lowers the arm by 970 ms. Reduced motion holds the open gesture for his line.

The three altar prompts share a formation. The active leader keeps the actual interaction tile, including when J’Mal leads. Viggo lies to the open side. The high altar diamond and its pointer hit test move together on the two tight upper rows. Moving away releases the formation to ordinary exploration. Travel, dialogue timing, interaction range, equipment, recovery and save data are unchanged.

- Checked Windows SDL and desktop Canvas at 640 × 480. The four 64 × 32 cels are drawn from the same pixel runs, cached on desktop and baked into a 24 KiB native sheet with one blit per frame. The isolated Windows SDL Chapter 1 route before the walking-sheet trim peaked at 8,195,418 bytes of assets. Physical hardware remains unmeasured.
- Compared 720 placements across five leaders, 36 altar approaches and four cels against opaque sprite pixels. No overlapping actors or marker collisions were detected.
- Replayed both fire choices for every leader with an in-memory reload before each prompt. J’Mal stayed at zero HP until the scripted rest and recovered with the company. The reduced-motion route passed as well.
- The isolated staging change passed 433 desktop and 710 native tests. The frame audit checked 778 frames and the combat geometry census reported no issues.
