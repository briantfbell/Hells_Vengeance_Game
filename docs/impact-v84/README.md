# Contact in the scripted fights

Viggo’s strike and the Church support actions used to go quiet at the point of contact. Now they share the normal hit sound. A protected last HP stays quiet. Fex’s Chain Lightning has one impact for both casualties, followed by a separate sound for Reese’s wound. Malix’s opening strike also lands audibly.

The bolt begins with a short charge and leaves space for the impact. Bo’s crossbow releases with the animation at 168 ms. Other archers retain their existing sounds. Reduced motion keeps the impacts and skips the windups.

| Windows SDL callback | Before | After |
| --- | --- | --- |
| Temple, Church, Fort Arego and Malix | [Original](mix-before.wav) | [Revised](mix-after.wav) |
| Armory hit and miss | [Original](armory-before.wav) | [Revised](armory-after.wav) |

[Fort Arego in Edge](web-after-arego.wav) · [Malix in Edge](web-after-malix.wav)

## Checks

* A 66-chapter controller trace went from 10,761 to 10,779 effects. The 18 new contacts comprise one in the temple, 14 in the Church, two at Arego and one at the covenant. Seventeen spell sounds and two swings changed in place. The logs, non-audio events, checkpoints and backup matched.
* The Windows SDL mixer ran with full effects and music at 50% and 100%, at four callback offsets. No clipping or interruption of active non-chime voices occurred. The peak stayed at 23,173 out of 32,768. The listening clips use 50% music without normalization.
* Edge captured normal and reduced-motion Web Audio offline. Contact was audible at 373 to 383 ms in the two recorded scripted fights and 74 to 80 ms with reduced motion.
* The two effects add 30,784 bytes on disk and 30,696 bytes of PCM when loaded. The generated score remains 10,454,344 bytes. These are software checks. The physical Miyoo speaker still needs a listening pass.
