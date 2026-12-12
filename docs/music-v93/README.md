# A quieter stop in Pause and Settings

[Listen to three pairs from the SDL mixer](volume.wav). The original cuts begin at 0, 4 and 8 seconds. The eased versions follow at 2, 6 and 10 seconds. The first two pairs are the same city music at different points in the audio buffer. The last is the field theme. No level normalization was applied.

Wrapping Music from 100% to Off could cut the waveform at its peak. The mixer now takes 128 samples, about 5.8 ms, to reach the new level. The setting changes on button press. Off still reaches digital silence, and playback keeps its place. The change takes one integer of state and no new sound files. Effect levels and the longer crossfade between tracks are unchanged.

## Measured on a Windows SDL host

We replayed six controller sequences at four alignments of a 1,024-sample callback. Across 200 changes, all 3,330,048 output samples matched the old mixer outside the ramps or followed the expected change within them. Across 72 Off and 100% switches the median one-sample jump fell from 2,910 to 48 signed 16-bit units. The largest fell from 8,287 to 291.

The [continuity check](../../native/miyoo/tests/audio-continuity.c) crosses the loop boundary, checks all five levels and verifies exact output after the ramp. Recovery and restart also passed. These samples come directly from the mixer. Speaker output and device latency remain unverified.
