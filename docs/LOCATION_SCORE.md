# Music at the harbor and in Egorian

Each clip plays the previous arrangement for 6.84 seconds, pauses for 0.4 seconds and plays the revision for 6.84 seconds.

| Scene | What to listen for |
| --- | --- |
| [The Western Star](location-score/quay-pair.wav) | Where the high reed used to repeat, a lower pipe takes over the melody. |
| [Egorian at night](location-score/egorian-pair.wav) | The spinet recedes as the party moves from city business into the search for a missing guard. The lantern and guard lanes share one continuous phrase. |
| [The keep gates](location-score/judgment-pair.wav) | The low bells from Covenant accompany Freya’s public discharge. The city theme returns at the hotel. |
| [Ash House stairs](location-score/upstairs-pair.wav) | The upstairs room borrows the cavern cue. There is no splash on entering. |
| [The ambush](location-score/ash-pair.wav) | At 1.4 seconds into each excerpt, J’Mal’s sentence breaks off. The usual confirmation gives way to a short wash against the rim and two drops as the spirit appears. |

These are offline mixes from the 22,050 Hz mono game WAVs at 50% music and 100% effects. The scene cuts use the native 4,096-sample fade. The ambush models the SDL case in which the effect replaces a confirmation that has yet to reach the speaker. A chime that has already started plays through. The browser plays both sounds, with the wash beginning 55 ms into the effect. The separate clips have 10 ms fades at the cut points and no loudness normalization.

## Timing and scope

On the 66-chapter button route, adding reading time at 180 words per minute gives roughly 764 seconds aboard ships and along the quays. The Western Star loop doubles from 6.24 to 12.48 seconds. Its opening melody carries on across the deck and port transitions. The longest uninterrupted stretch of city music drops from an estimated 376 to 138 seconds. The 9.36-second lantern phrase returns for the later ambush and the stranger’s threat at the fountain. The opening recordings, battle rotation and El Guapo’s banquet stay the same.

Full-loop measurements using FFmpeg EBU R128 before volume adjustment gave −21.5 LUFS for the harbor and −21.8 LUFS for the lantern theme. The corresponding peaks were −8.3 and −8.8 dBFS. A second listening pass used a 270 Hz to 6.3 kHz filter as an approximation of small speakers.

The 22 synthesized WAVs occupy 10,454,432 bytes, leaving 31,328 bytes under the 10 MiB limit. The largest generated cue needs 1,100,736 bytes of PCM. The two largest together still need 2,074,464 bytes while switching. The splash adds 26,814 bytes on disk. The complete 14-effect bank takes 204,018 PCM bytes and SDL retains its 8 KiB fade buffer.

## Verification

The before and after native campaign replays matched on all 21,579 existing input, scene, sound and log events, allowing six scene assignments to change. The only additional event was the splash. Final checkpoint and backup bytes matched. Reloading either rescue checkpoint skips the ambush.

A headless Edge replay observed the splash once, while the spirit was visible and J’Mal was alone. After 48 rapid location requests, only the current music source remained active once the fade completed. In the Windows SDL 1.2 test driver, 390 changes started on the expected mixed sample and 19,500 repeated requests retained their playback position. The pending and already-playing chime cases, audio restart and chapter 2, 19, 21, 36, 37 and 66 fixtures passed. Physical Miyoo audio and SD-card latency remain unverified.

After native asset generation, run the focused checks from the repository root.

```sh
node --test tests/game-audio.test.cjs tests/story-continuity.test.cjs native/miyoo/tests/audio.test.cjs native/miyoo/tests/combat-sound.test.cjs native/miyoo/tests/score-design.test.cjs native/miyoo/tests/location-score.test.cjs
```
