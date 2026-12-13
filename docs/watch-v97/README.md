# The Longacre watches

The two watches used the same pulse and instrumentation. At a simulated reading speed of 200 words per minute, one trip through the opening chapters heard about 21 loops by the church and 13 at the gate. Each watch keeps its original eight bass notes. A pipe answers the church bell. At the gate, shorter plucked steps support a lower reed and horn.

| Location | Windows SDL mix | Small-speaker estimate |
| --- | --- | --- |
| Church | [Listen](church-ab.wav) | [Listen](church-ab-small.wav) |
| Gate | [Listen](gate-ab.wav) | [Listen](gate-ab-small.wav) |

Each recording plays the old arrangement first. The new one starts at 7.11 seconds. Both use 50% music and 100% effects with no level matching. The narrow versions filter out frequencies below 300 Hz and above 6.1 kHz. They approximate a small speaker. We have yet to test a physical Miyoo.

| Measure | Church, before → after | Gate, before → after |
|---|---:|---:|
| Approximate repetitions, 160–255 words per minute | 17–25 | 11–16 |
| Integrated loudness, LUFS | −21.7 → −21.9 | −22.2 → −21.9 |
| RMS, dBFS | −20.3 → −20.5 | −20.2 → −20.2 |
| Peak, dBFS | −9.8 → −9.7 | −10.3 → −9.7 |
| Last-to-first sample change, dBFS | −52.1 → −66.2 | −64.7 → −61.1 |
| WAV bytes, both versions | 275,228 | 275,228 |
| Uncached call in Edge, single trial | 2.0 → 4.3 ms | 1.8 → 2.7 ms |

The original and revised WAVs each loop every 6.24 seconds. The two generated files matched the auditioned takes byte for byte. The other score files and all seven OGG recordings are unchanged. The Edge timing is one offline Windows measurement. Returning to the cached church theme took about 0.1 ms.

All 48 SDL replays of the opening ten chapters finished without clipping. The loudest sample reached 25,113 of 32,768 at maximum gain. The comparison covered three reading speeds, two music levels, four audio buffer offsets and both scores. The 200 wpm runs matched all 6,478 timed events and save data.
