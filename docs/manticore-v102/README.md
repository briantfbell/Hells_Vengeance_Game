# The silent whistle at Fort Estazano

The Chronicle gives us two sounds to play against one another. The whistle makes no sound. A growl rises when the manticore comes into view. Its low horn and reed bend under a breath that outlasts the pitched part. The whistle stays silent.

The volley also gets its own sound. Three quills rattle at 140, 184 and 229 ms as they appear. The last one fades 49 ms before contact. A claw swipe keeps the earlier swing. The existing impact and miss sounds finish either move.

| The tower | The assault |
| --- | --- |
| ![The manticore atop the wall](reveal.png) | ![J’Mal faces the manticore](combat.png) |

## Listening comparison

Each excerpt puts the reveal, a volley hit, a claw miss and a volley miss in sequence. Compare at equal volume within a row. Music is at 50 percent and effects at 100 percent.

| Mixer | Earlier | Updated | Starts in seconds |
| --- | --- | --- | --- |
| Native C mixer | [Before](fort-before.wav) | [After](fort-after.wav) | 0.65, 3.90, 5.90, 7.90 |
| Edge Web Audio | [Before](web-before.wav) | [After](web-after.wav) | 0.65, 3.47, 5.47, 7.47 |

The [small speaker approximation](fort-after-small.wav) filters the native excerpt to 300–6,100 Hz. The hardware speaker still needs a listening test. Reduced motion keeps the reveal and contact sounds and skips the windup.

## Checks

Five paired chapter runs matched for dialogue, rolls, timings and saved files after allowing for the two cue changes. In 80 mixer checks there was no clipping or interruption of an active effect other than a menu confirmation. The browser retains the confirmation click. SDL can combine a pending confirmation with the reveal before it plays.

The integrated Windows SDL preview finished Chapter 9. All 62 targeted tests and strict ARM compile checks passed. The two WAVs add 44,190 bytes on disk. Playing both retains 44,102 bytes of native samples or 88,204 bytes of desktop samples, apart from engine overhead. The music files are unchanged.
