# The sound of an answer

A fast reading of the Scarlet Manor audience used to play the same rising chime 15 times in 4.2 seconds. Now a muted string sounds for 98 ms when you turn the page. It keeps the original pitches with 7.2 dB less energy over the length of the chime. Listen for the familiar two notes when you choose an answer.

| Playback | Earlier | Updated |
| --- | --- | --- |
| Native SDL mixer with campaign inputs | [Before](native-before.wav) | [After](native-after.wav) |
| Edge Web Audio, offline | [Before](desktop-before.wav) | [After](desktop-after.wav) |

The first answer at the manor lands at 1.59 seconds on the handheld interface and 0.71 on PC. At 4.70 seconds the reel cuts to Fort Estazano. Listen for the growl at 5.93. A later negotiation starts at 8.40 with a decision at 9.03 and two ordinary page turns. Both pairs use 50% music and full effects. The [speaker approximation](native-after-small.wav) filters the recording to 300–6,100 Hz.

The Miyoo also uses the pluck for travel cards, showing possible responses and turning the page of a long answer. PC travel cards remain silent. The new effect uses 4,366 bytes on disk and 4,322 bytes of native PCM.

## Checks

* Four full campaign simulations matched in story, time, settings and saves. Each replaced 1,522 routine confirmations and kept all 79 actual answer requests. Six segments with longer reading delays replaced 1,521.
* Six Windows SDL previews and six paired Edge runs covered ordinary and alternate responses. Additional runs included reduced motion, mute, disabled audio and full music.
* None of 44 native mixes clipped. The highest absolute sample was 25,021 out of 32,767. At 250 and 800 ms per page, each pluck and story cue played through. Every-frame input could still shorten older interface sounds.
* The SDL mixer can give an immediate roll or effect priority over an unplayed chime. It preserves a cue that has already started. Listening on a physical Miyoo remains open.
