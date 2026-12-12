# Water at the Longacre pier

[Windows SDL comparison](river-ab.wav) · [Edge before](web-before-river.wav) · [Edge after](web-after-river.wav)

At the pier the music used to carry on through a second of silent movement. Listen for the low wash, a softer second lap and a few rising bubbles just as the first ring spreads across the river. They fade before the Chronicle opens. The existing Ash House splash has a brighter porcelain sound.

The same quiet music continues all the way from the accuser’s home. The river sound plays once. Pause freezes its timing on the handheld. Reloading after the scene keeps it silent. Reduced motion plays the sound immediately and adds no wait.

## Checks

* At 30 Hz the native call occurred at 467 ms. In offline Edge the cue arrived 7 ms before the first visible ellipse. The animation finished at 1,007 ms, compared with 1,008 ms before. Both browser checkpoints were identical.
* Regular and Quick dice each added just this one call. All 24,061 prior events matched, as did both checkpoint files. A separate test covers canceling the scene before contact.
* Sixteen Windows SDL campaign mixes at two music levels, full effects and four buffer offsets had no clipping. Isolated playback at each of the five effects settings also matched the expected samples, including with the confirm sound on the same buffer.
* The new effect adds 20,772 bytes on disk and 20,728 decoded bytes in SDL. All 51 previous WAV files retained their hashes. These listening checks used software output. The physical speaker remains untested.
