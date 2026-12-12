# Sound follows the result

**[Listen to the native controls before](native-before.wav) · [After](native-after.wav)**

Listen for four starts at a run and two attempts to speak out of range. The old controls played a combat noise on each B press and confirmed both empty actions. The revised controls wait for the actual interaction. Back has a short falling interval. A missed attack keeps its combat sound.

Saving from Pause at about 3.9 seconds brings in a wooden stamp, two open strings and a bell. The same cue follows the first manual slot write near 6.2 seconds and its replacement near 8.4 seconds. Autosaves stay quiet. Only a completed manual write earns the chime. The effect follows the existing volume setting.

**[Failed write before](failed-before.wav) · [After](failed-after.wav) · [Browser save and replacement](desktop-after.wav)**

The forced checkpoint error near 2.5 seconds used to sound just like a successful checkpoint. The second attempt succeeds. The browser clip includes two completed writes, a cancellation and a simulated quota failure.

## Listening conditions

These are isolated Windows SDL and Edge runs. The clips use a 300 Hz high-pass and 6.1 kHz low-pass to approximate a small speaker. No physical speaker was available. The original and revised native replays matched on four save files and the timing of every gameplay and music change. The C mixer peaked at −2.81 dBFS with both levels at maximum. The save cue measured 12.05 dB quieter at 25% effects. Muting both levels produced silence. The failed checkpoint and empty actions produced silence with music off.

The two new effects add 31,356 bytes to disk and 31,268 bytes of decoded samples. In the SDL UI profile, peak assets rose from 6,597,794 to 6,629,062 bytes. The score files are unchanged.
