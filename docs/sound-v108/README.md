# The call at Ilnius

The four notes from Longacre Square return in nine pivotal fights. The new **Judgment** theme puts them a fourth lower, gives them to a horn over a 3+3+2 march, then lets a pipe and bowed strings take over. Listen for the drum roll leading back into the call. In the Ilnius recording the music changes at 1.4 seconds and wraps around at 20.6 seconds.

| Listen | Before | After | Small-speaker estimate |
|---|---|---|---|
| Ilnius shrine into the archon fight, Windows SDL | [Original march](judgment-before.wav) | [Judgment](judgment-after.wav) | [Filtered](judgment-after-small.wav) |
| Ten casts and their landings, Windows SDL | [Original effects](spells-before.wav) | [New effects](spells-after.wav) | [Filtered](spells-after-small.wav) |
| The Inferno Gate ambush, Edge Web Audio | [Original scene](arego-pc-before.wav) | [New scene](arego-pc-after.wav) | |
| Approaching the church at night, then El Guapo’s reception, Windows SDL | [Original transitions](scenes-before.wav) | [New transitions](scenes-after.wav) | |

The spell samples start one second apart. In order, they are Burning Hands, Maximized Burning Hands, Chill Touch, Shocking Grasp, a potion, Infernal Mending, Glitterdust, Black Tentacles, Dismissal and Radiant Flame. The second burst on Maximized Burning Hands carries the force of the Dragon Helm. At six and seven seconds, listen for Draymus’s bright spray of dust and the iron rattle as the guild drops its weapons.

In the ambush, the two charms bend in opposite directions at roughly 4.1 and 4.7 seconds. Chain Lightning lands once for the group. The rising fifth at the end follows Reese through the gate. In the two-location comparison, the reception excerpt starts at 7.4 seconds. The tune El Guapo introduces there returns on his party boat.

## Across the campaign

- **Nine confrontations** use Judgment. They include Allamar, Lencia, the west tower angel, the Fastness summit, the Senara graveyard angel, the rematch with Fex, Malix, Parnoneryx and the Ilnius archons. The ordinary marches keep rotating. In the reading simulation, Lencia's fight covered 6.5 passes through the new phrase, down from 12.3 through the old one.
- **Thirteen locations** gained a more specific theme. The church approach hints at the Covenant. The entry and hall lead into the sanctuary bells. Wind and bird calls connect four Fort Estazano scenes to the Whisperwood. The Senara hideout and Arego cells take the cavern echo. Surf follows the party ashore at Rachikan. The lookout’s call carries from Dinyar Ridge up through the lower works and bridge ward. The reception uses El Guapo’s music.
- **Combat and menus** share 64 effect files. The bank grew by 19 sounds. A double swish follows J’Mal's paired blades and El Guapo’s flourish. A planted step precedes heavy attacks. Guard closes with two catches. Blades, claws, frost and lightning have distinct contacts. The repeated dice taps are softer, with a slightly clearer upper note for a deliberate confirmation.

## Checks and limits

The comparisons use [the preceding main revision](https://github.com/briantfbell/Hells_Vengeance_Game/commit/1d2b751) and [the casting and music milestone](https://github.com/briantfbell/Hells_Vengeance_Game/commit/5ca14f9). The Windows recordings replay native campaign events through the production SDL mixer at 22,050 Hz. The spell montage isolates action sounds, retaining each cast’s actual contact delay. Other excerpts use 50% music and 100% effects. The Edge recordings are independent runs of the Arego sequence from a test checkpoint, captured at 44,100 Hz through a silent Web Audio worklet. A parallel reference ramp verified uninterrupted samples, including a repeated worklet timestamp in the earlier capture. The recordings have short edge fades and retain the original levels.

I listened to the full-band mono mixes and compared them with a 300 Hz high-pass and 6.1 kHz low-pass approximation. The lighter low end leaves the second flame burst, ice crack and marching call audible. These are host checks. Physical Miyoo speaker and headphone playback remain unverified.

Three automated runs of chapters 1–66 reached the ending and returned to the boot selector. The normal run included simulated reading pauses at 15 characters per second. Two fast runs used Quick Dice, one with reduced motion. The normal route visited 175 scene IDs and 71 distinct battle types. The earlier and revised normal runs matched in all 1,439 action records and 2,299 dice-roll records, including timestamps.

| Native timeline | Effect requests | Highest absolute sample at full volume | Clipped samples |
|---|---:|---:|---:|
| Reading pace | 10,823 | 23,701 | 0 |
| Quick Dice | 10,823 | 22,082 | 0 |
| Quick Dice and reduced motion | 9,428 | 24,324 | 0 |

Each timeline ran through the 1,024-sample callback at offsets of 0, 256, 512 and 768 samples with both levels at 100%. Rapid input could replace a page chime. No combat or story effect was interrupted. [Action tests](../../tests/combat-sound.test.cjs) and [native checks](../../native/miyoo/tests/combat-sound.test.cjs) cover misses, guard, reduced motion, cancellation and the single contact at 62% of an action.

The 19 existing generated tracks still occupy 10,454,300 bytes. Judgment adds 846,764 bytes on disk. The two largest decoded loops total 2,074,464 bytes, within the existing 2 MiB limit. The 64 effects total 1,046,012 bytes including headers. [Score tests](../../native/miyoo/tests/score-design.test.cjs) compare generated WAVs against the browser synthesizer and check levels, loop boundaries, cue selection and these memory limits.
