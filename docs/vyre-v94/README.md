# The Wish in Vyre

El Guapo’s visit to Manticce, the spell, Bob’s reply and a five-day jump to the road used to share 89 seconds of field music in a reading-paced replay. The first sparks now bring in the sanctuary bells. They stay with Bob for the rest of the conversation. The field returns as the company sets out again.

| Moment | Original | Revised |
| --- | --- | --- |
| The Wish at 4.47 s | [Field](native-before-wish.wav) | [Bells](native-after-wish.wav) |
| Back to the road at 5.90 s | [Field continues](native-before-road.wav) | [Field returns](native-after-road.wav) |

The excerpts use the Windows SDL mixer with the game’s cue log, 50% music and 100% effects. Only the ends have a short taper. The spell excerpts measured −28.0 and −27.6 LUFS. The first bell follows the start of the incoming track by 312 ms.

## Verification

* With immediate input and with 0.3 seconds per word, Chapters 33–66 matched the original input timings, both saves and every audio event apart from the new cue. The longer run had 6,544 events before the change.
* A reload before the spell restores the field. A reload after the spell restores the bells. The visit uses the existing flag for Bob’s recovery. These checks covered both motion settings.
* The two existing tracks occupy 1,651,104 PCM bytes together. The handheld reads 550,412 extra bytes at the spell and 1,100,780 on leaving. Windows SDL completed Chapters 56 and 57 with 9,687,302 bytes of peak assets. The mixer passed 48 replays with no clipping. Physical SD latency and speaker balance still need a handheld.
* In Edge, normal, rapid, reduced motion, full-volume and muted runs each requested field, sanctuary and field once. Six captures covered 2,121,600 samples. A worklet timestamp repeated and skipped once, with no missing or repeated samples in the independent count.
