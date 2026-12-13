# Chapter 2 · El Guapo at Pezzack

The brigands find El Guapo unarmed. His attack used one walking frame for the whole exchange. Desktop showed his back and the handheld showed his front. Both editions now use his raised glove for the windup, a forward reach through the 62% impact cue, and a return to guard. Reduced motion holds the contact pose for the existing 120 ms. The separate Guard command raises the glove.

Five crops from the original `attack-party-v1.png` preserve his face, shirt, vest, sash and boots. Hand-drawn leather gloves complete the cuffs. The poses apply only during the Pezzack ambush. Field sprites, portraits, falls, the following boarding battle and all combat rules are unchanged.

The handheld build replaces the dedicated unarmed atlas with three 104 × 100 cells. One actor blit still draws each pose. The atlas adds 44,448 bytes while loaded. The Windows SDL preview reported the same 6,954,150-byte chapter peak and 496 additional JS bytes. Physical hardware was not tested.

Both regular and reduced-motion Chapter 2 routes ended at byte-identical checkpoints before and after. The next boarding frame matched in each mode. The integrated run passed 56 targeted tests and checked 10,267 label associations in 74 encounters.

The comparison uses live Windows SDL and desktop canvas playbacks. The comparison holds the first label layout constant. The two smaller frames show the final spacing.

![El Guapo’s two earlier walking poses and his new performance on each platform](Pezzack.png)

| Impact | Return to guard |
| --- | --- |
| ![Impact](impact.png) | ![Recovery](guard.png) |
