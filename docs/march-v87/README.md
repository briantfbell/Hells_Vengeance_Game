# The second battle march

| Source | Previous | Revised |
| --- | --- | --- |
| Complete 10.24 s loop | [Listen](before.wav) | [Listen](after.wav) |
| Fastness chapel, Windows SDL, 50% music and full effects | [Listen](fastness_chapel-before.wav) | [Listen](fastness_chapel-after.wav) |
| Barrow Guardians, Edge | | [Enter battle, loop and return](web-after.wav) |

The second battle cue played 25 times in one campaign replay. With regular dice it completed 110 loops. Quick dice brought that down to 77. The opening bass figure used to repeat every 2.56 seconds. The new arrangement keeps those first eight notes, moves from G minor to C minor and lets the low brass answer the reed. Listen for the high plucked line over the last two bars and the F sharp that leads back into the first note.

The Windows SDL recordings follow the campaign event sequence through the mixer. The browser clip captures the game's Web Audio output while deciding the first move in the grove. Speaker balance still needs a physical Miyoo check.

## Verification

* Of 51 packaged WAV files, only `combat-2.wav` changed. Its 225,792 mono frames occupy 451,628 bytes with the header, as before. The combat rotation and tempo remain unchanged.
* On a seeded campaign replay, 32 mix trials varied the arrangement, dice speed, volume and callback offset. Each included 10,784 effects. No samples clipped. The highest absolute sample was 23,173 out of 32,768.
* The more detailed arrangement took extra synthesis time on the browser’s first play. [Load measurements](loading.md) cover the follow-up optimization. The native player reads the finished PCM samples.
