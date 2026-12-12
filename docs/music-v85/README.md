# Continuing the field music

At Valor Fastness, four quick fights kept sending the player back to the opening notes of a 25-second theme. Now the piece picks up after its outgoing fade. The battle themes still start from the top. Going somewhere new or returning to the title starts a new piece. The recorded opening, Silver Star and El Guapo’s party boat keep their existing musical timing.

Compare four short stretches of exploration from the study to the summit approach. These are music-only excerpts from the Windows SDL mixer with the same automated controller timing.

[Previous arrangement](fastness-before-music.wav) · [Continuing through the Fastness](fastness-after-music.wav)

## Checks

- A 30 Hz campaign run produced the same 21,596 events, primary and backup saves and completion markers. The mixer resumed the field at the expected sample after all 73 ordinary fights. The other 210 changes started at zero.
- Replaying 10,779 effects at four callback offsets with music at 50% and 100% found no clipped samples. The highest mixed sample was 23,173 of 32,768. The native change retains the cue index and position across a fight. It loads no extra WAV.
- Across five additional routes, 48,601 repeated requests per pass left the position and fade undisturbed. Checks covered defeat, retry, main menu, mute, disabled audio, manual slots and the last chapter. A missing or damaged destination clears the old position even when the replacement cannot play. The SDL regression deliberately requests a nonexistent test cue.
- The browser retained its two-entry cache. A clocked replay reduced generated audio buffers from 199 to 168. Edge also exercised Quick dice, a muted retry, a title return and missing audio in isolated sessions.

These are software checks. A physical speaker and SD card are still needed to judge the final balance and any load gap.
