# Tathlum and El Guapo’s invitation

Reading the three plans and visiting their maps took the scouting music through four loops on one playthrough. The low reed and wind of the Covenant theme now come in on the first plan. They last through Guapo’s invitation, so the brighter tune on deck gets its own entrance.

The original field theme still plays during scouting. Returning to an unfinished scouting checkpoint restores it. Returning after reading the plans restores Covenant. The invitation, boat, toast, closing cards and Continue retain their original dialogue and timing.

## Listening comparison

| Scene | Before | After | Listen for |
| --- | --- | --- | --- |
| First card, native mixer | [Field](native-open-before.wav) | [Covenant](native-open-after.wav) | Turn the page at 1.30 s |
| Invitation, native mixer | [Field](native-boarding-before.wav) | [Covenant](native-boarding-after.wav) | Invitation at 0.78 s and boarding at 8.45 s |
| Invitation, Web Audio | [Field](web-boarding-before.wav) | [Covenant](web-boarding-after.wav) | Invitation at 0.58 s and boarding at 4.56 s |

The native excerpts use SDL mixer callbacks driven by the chapter events with reading pauses. The browser excerpts use Edge with shorter pauses. Both sets preserve the game levels and fade at the cuts.

## Verification

* All 914 earlier events and their timing matched on a Chapter 64–66 run after allowing for the music selection. Native output was sample-identical before the first card and again from 250 ms after boarding through the toast, title and Continue.
* At maximum music and effects volume, the largest sample across four callback offsets was 16,258 of 32,767. Both muted buses produced silence. Edge peaked at −14.19 dBFS and completed with audio disabled too.
* The integrated Windows SDL replay visited all ten planning maps, displayed both closing cards and resumed at the banquet. The 52 targeted chapter, cue and audio tests passed.
* The package reuses all 19 music files. Opening the first card adds a 663,308-byte read, with no return to the field loop before boarding. SD-card latency and the sound of the actual Mini Plus speaker remain unmeasured.
