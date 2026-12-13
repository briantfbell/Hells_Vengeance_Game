# The Silver Star alarm

On a failed Intimidation check, the text describes a bell sounding below the floor. The scene used to play only the dialogue confirmation. Now a short pull on the rope leads to a single bronze strike. The clapper follows the cue by 163 ms, leaving the confirmation audible. The ring has two close overtones that beat against each other as they fade.

| Playback | Original | Revised |
| --- | --- | --- |
| Windows SDL mixer, listen at 3.6 s | [Before](native-before.wav) | [After](native-after.wav) |
| Edge with the shop OGG, listen at 4.75 s | [Before](browser-before.wav) | [After](browser-after.wav) |

The samples keep the game’s default levels. Cutting the rope, passing the check, returning to the conversation and loading after the alarm stay quiet. The roll, enemy count and story flags are unchanged.

## Verification

* Twelve opening replays covered the two outcomes, both motion settings and replaying the conversation. A separate run through Chapters 1–6 stayed silent on the quiet route.
* In 120 paired SDL mixer replays the highest peak was 25,867 out of 32,767. No clipping or interrupted story voices. A synthetic double press 33 ms apart with two dice sounds still playing filled the four available voices. In two mixes the engine dropped an identical unplayed confirmation. One confirmation and the complete bell still played. The success and effects-off tracks matched the original bytes.
* Web Audio played the alarm once at normal and rapid pace, with reduced motion and at full gain. Mute and zero effects volume stayed silent.
* The new WAV adds 29,636 bytes on disk and 29,592 PCM bytes after first use. All 33 earlier effects and 19 synthesized music tracks remained identical. Actual speaker balance and SD latency need a Miyoo.
