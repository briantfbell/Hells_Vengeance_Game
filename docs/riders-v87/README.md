# When a rider falls

![Paired desktop and Win64 SDL combat rows for Pezzack, the Western Star, the South Road and Fort Arego](road99.png)

Sword Knights could sit in the saddle for another 36.7 seconds after reaching zero HP in the recorded South Road fight. A bearded devil at Fort Arego could stay upright for 36.4 seconds. Each pair above shows the same instant in a replay. The rows are cropped to the opponents at native pixel size. The desktop examples use the game’s canvas renderer with saved combat snapshots. The handheld layout comes from a Win64 SDL preview, without a physical device test.

## Story and artwork

- In Chapter 2 the Pezzack brigands and boarding pirates already use the Rachikan pirate model in `next-chapter.js`. They now share three grounded poses from `fallen-wilds-v1.png`. The captain uses his existing deck pose from `fallen-crossings-v1.png`. The crew who surrender at positive HP stay upright.
- In Chapter 17 Freya rides down the Sword Knights. The four riders keep their white plumes and blue and gold capes on the ground. Their mounts leave the frame. Freya stays mounted.
- In Chapters 32 and 34 the cellblock guards and the two guards in Fex’s rematch have two distinct low poses. The stairway envoy, the scripted first ambush and the allied bone devils retain their original staging.

The new six-pose transparent sheet `fallen-road-v1.png` was generated with OpenAI image generation using this game’s `south-road-cavalry-v1.png` and `arego-bearded-devil-v1.png` for the costume and species references. The source image is unmodified. The game uses individual crops, grounded one pixel above each actor’s existing baseline.

## Cost and checks

The native version packs four 72-pixel knight cells in a single row. Its label planner checks the fourth plume as well as the first three. Two 96-pixel rows hold the pirates and devils. The two bitmaps together use 222.75 KiB of RGB data. Only one is needed per fight. Peak asset use in the five preview runs rose by at most 162 KiB. Desktop loads the existing pirate sheet earlier and adds one roughly 6 MiB decoded sheet at the South Road stage.

A campaign replay compared all 74 fights at 659 sampled states. Only 57 zero-HP opponent draws in five fights changed. The same gameplay states and 51 field groups matched. All 10,267 label associations passed. The native checks replayed Chapters 2, 17, 32, 33 and 34 with 94 pairs of frames and ten byte-identical checkpoint and backup files. All 15 Chapter 33 frames matched pixel for pixel. A few native labels in the other fights shift to clear the new silhouettes.
