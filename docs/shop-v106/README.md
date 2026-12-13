# The Silver Star shopkeeper

![The original field sprite, then the four responses on Windows SDL and desktop Canvas](Shopkeeper.png)

The shopkeeper clutches his robe when he tries to close the shop. When the Chronicle draws attention to his eyes, he turns toward the stairs. A successful threat draws his arm toward the bell rope. On failure he reaches and then cups a hand by his mouth as he screams. A short 110 ms hold separates the gestures. Reduced motion uses the final pose of each line immediately. The original portrait, idle figure, zealots, dialogue, dice and alarm outcomes remain in place.

![The two crowded counter approaches before and during the exchange](Counter.png)

The party makes room for the gesture only during his exchange. The closest arrivals spread sideways by up to 36 pixels. An actor directly below the shopkeeper can step back seven pixels to clear his boots. These are display positions. The interaction point, walkability, party coordinates, exits and saves stay fixed.

- Checked 25 approach tiles with every leader, all four headings and four shopkeeper poses. Across those 2,000 configurations the opaque field sprites cleared each other. Tested both threat results, asking about the cellar, leaving and returning to ask again.
- The four 36 × 56 cels use the same original pixel runs on both editions. The native sheet costs 24,192 bytes and replaces the usual single shopkeeper blit for these lines. The Windows SDL shop route peaked at 5,782,208 asset bytes both before and after. Physical hardware remains unmeasured.
- In the isolated build, 437 desktop and 713 native tests passed. They include an exact comparison of the four cels and checks for the original branch outcomes. The frame audit checked 778 frames and the geometry census reported no issues.

| The warning | The alarm |
| --- | --- |
| ![He points toward the rope](Rope.png) | ![His hand flies to his mouth](Alarm.png) |
