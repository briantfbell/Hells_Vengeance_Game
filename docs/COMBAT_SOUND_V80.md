# Hearing the outcome of an attack

| Fight | Listen for | v79 | v80 |
| --- | --- | --- | --- |
| Temple, desktop | Two missed swings, then a hit. The falling note on each miss lands when the target would have taken damage. | [Before, 6.83 s](combat-sound-v80/temple-before.wav) | [After, 6.83 s](combat-sound-v80/temple-after.wav) |
| Bolgart, native | Reese looses an arrow and misses. Freya follows with a successful attack. The string and impact now sound different from choosing a target. | [Before, 6.59 s](combat-sound-v80/bolgart-before.wav) | [After, 6.59 s](combat-sound-v80/bolgart-after.wav) |

The temple clips replay effect timestamps from two seeded Edge sessions over the same Silver Star battle music. The mixes use the shared mono samples at 25% music and 100% effects. The Bolgart clips replay the native campaign checks through each version's SDL mixer at 50% music and 100% effects. Both use the same 1,024-frame callback boundaries, score position and 22,050 Hz output. Each excerpt has a 12 ms fade at its cut points. Neither pair was loudness-normalized. The clips are offline comparisons, so actual device latency and speaker response will vary.

## Timing and sound design

In the previous campaign replay 778 attacks and specials used the menu chime. On 51 missed shots from Reese, the miss sound ended before the arrow left the bow. The new physical attack cues distinguish the movement from its outcome.

- A melee swing starts with a soft wooden knock and a short sweep. The miss finishes with a descending reed tone. Canceling a menu still uses its original sound.
- Reese's 760 ms shot has its main pluck at 276 ms. Kuribu and Sylvestra Hanel have a shorter version with the pluck at 222 ms. These are within one 60 Hz frame of the 38% visual release. Both sounds finish before the 62% contact point.
- A miss waits for the same validated contact step as damage. Changing campaigns during the windup cancels it. Reduced motion skips the physical windup and retains the outcome within the existing 120 ms animation.
- On Miyoo, choosing a target mode still chimes. Committing the target goes straight to its action. If a story interaction triggers dice, a spell, fire or a hit before SDL has played the previous chime, that effect takes the chime's place. Once a chime starts it plays through.

A listening check used a 270 Hz high-pass and 6.3 kHz low-pass as a rough small-speaker approximation. The loudest 50 ms of the swing measured −33.3 dBFS RMS, about 3 dB quieter than the first prototype. The miss reached −32.5 dBFS, the bow releases −24.1 and −25.3 dBFS, and the existing hit −20.9 dBFS. This leaves contact as the strongest accent. The four added cues occupy 57,066 bytes including WAV headers, with 56,890 bytes of PCM if all four are resident. SDL still mixes four voices. The music, including the answering melody on the party boat, is unchanged.

## Verification

The 66-chapter native replay retained the time and order of all 901 impact callbacks, 867 hit sounds, 2,370 dice starts, 2,299 result sounds and 360 scene or music markers. The 998 same-tick target confirmations that previously doubled a roll fell to zero. The two desktop temple sessions produced identical rolls, HP, target health and battle logs.

With native assets generated, run `node --test tests/combat-sound.test.cjs native/miyoo/tests/combat-sound.test.cjs`. The desktop tests cover both bow lengths, melee, magic, cancellation and reduced motion. The native tests compare the staged samples with the desktop synth and exercise the mine encounter through controller inputs.

The SDL self-test compares exact PCM for a single chime, a roll arriving before playback and a roll arriving one buffer later. All 13 effects, looping score transitions and audio restart passed in a Windows SDL 1.2.15 preview using the dummy audio driver. A QuickJS preview replay also handled the mine fight, reloaded the checkpoint during dialogue and accepted the next turn. The mixer cross-compiled for Cortex-A7. Physical Miyoo speaker and SD-card timing remain unverified here.
