# Chapter 49 · Hinji tavern escort

![Before and after in the native preview and the desktop field renderer](HinjiExit.png)

Titus crossed Freya on the usual approach. The watchman then walked through Titus at the doorway and the gold diamond crossed his face. The original figures now pass through open gaps in the party, with Titus leaving on the left and the watchman on the right. Their lanes are picked once as they set out. The vertical movement, 1,250 ms duration, party positions, arrest and onward route stay intact.

The diamond disappears once the escort starts. In the native footer the guard's original “On your feet.” takes the place of a button prompt that could no longer be used. The desktop already hides its field controls during this scene. Reduced motion skips both the escort and the temporary caption.

## Verification

* The approach sweep covered the 28 toast tiles and 36 watch tiles, including 1,008 direct pairs and 3,920 approaches with a chosen final direction. Tests sampled repeated formations once per sweep. Across 2,789 formation samples the closest feet were 13.4 pixels from a party member and 38 pixels apart between the two actors. Passing shoulders can still briefly overlap.
* The desktop canvas harness and Windows SDL preview agreed over 37 escort frames. With both toast responses and both motion settings, 76 of 128 paired SDL frames changed, all within the animated escort. The separate caption pass changed only the first footer line. The reduced-motion frames, primary checkpoints and backups were byte-identical. All 72 watch-position reloads reached the Corentyn objective.
* No new artwork or atlases. Peak SDL assets stayed at 6,743,498 bytes in that isolated comparison. With the later Silver Star sound installed, both integrated motion settings peaked at 6,773,090 bytes. All 363 desktop tests, 592 native tests and 774 frame checks passed in the isolated copy. Physical hardware was not tested.
