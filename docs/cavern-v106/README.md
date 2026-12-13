# A Cold Refuge

[Original loop](slope-before.wav) · [Revised loop](slope-after.wav)

The company needs a moment to breathe when it reaches shelter after Uskwood. The old bass line carried that feeling well on headphones. On a small speaker, four high, sliding chirps kept cutting through like repeated alerts. The stretch from the refuge into the mines lasted 93 seconds in a reading simulation, long enough to hear about 30 of them.

The new arrangement keeps the 16 bass notes and the 12.48-second phrase. A pipe calls over the bass, leaves a little space, then a reed answers. The scattered, pitched drops have softer echoes about 320 ms later. The final echo carries over the first beat of the next loop. The final arrangement came from eleven trials. A simpler rewrite left the melody hard to hear, while [a brighter plucked version](cold-alternate.wav) competed with the page sound.

## Listen in play

All pairs use the regular 50% music and 100% effects. Only the edges of each excerpt have short fades. Playback levels are unchanged. The Windows SDL clips replay the same campaign events through the production callback. The PC clips come from separate runs in headless Edge with the same inputs. Web Audio played through a silent capture node. The small-speaker approximation cuts below 300 Hz and above 6.1 kHz.

| Scene | Before | After |
|---|---|---|
| SDL, last exchange into Cold Refuge | [Original](native-before.wav) | [Pipe and reed](native-after.wav) |
| SDL, Ash House splash on the small-speaker approximation | [Original](native-small-before.wav) | [Pipe and reed](native-small-after.wav) |
| SDL, returning from the mine fight | [Original](mines-before.wav) | [Pipe and reed](mines-after.wav) |
| Edge, supply briefing and mine survey | [Original](pc-brief-before.wav) | [Pipe and reed](pc-brief-after.wav) |
| Edge, winning the mine fight with Quick Dice and reduced motion | [Original](pc-victory-before.wav) | [Pipe and reed](pc-victory-after.wav) |

In the PC victory pair, the field returns 1.14 seconds in and the next loop begins at 10.80 and 10.89 seconds respectively. The same 107 effect calls occurred in the same order. A [separate normal-speed win](pc-victory-near-after.wav) deliberately starts combat near the end of the field loop. The fade crosses the join and the field returns just 144 samples into its next pass. Listen for the following join at 13.61 seconds.

## Scope and checks

- Both a rapid campaign and a 23-character-per-second reading simulation covered all 66 chapters and 175 distinct scenes. The reading route ran in three checkpoint segments within the normal audit frame limit. The desktop selector agreed with the native choices on 364 rapid and 367 reading-paced state changes, including the intentional hush in Senara. These are routing checks. The PC listening captures cover the mine route.
- Across nine locations, Cavern played for about 83 seconds on the rapid route and 303 seconds with reading time. The jail alarm and Egorian lantern cues repeated more often in individual scenes, but their distinct phrases supported the story. I left those cues, the opening recordings, the finale, all effects and all event timing alone.
- In Edge the field used a single source through the shelter, supply briefing and mine survey. Two ordinary wraps and the first wraps after both victories matched all 16,384 source-rate samples around each join exactly at the selected gain. The independent capture reference showed no missing or repeated samples. Some combat effects coincided with repeated and skipped worklet timestamps in both builds. The sample counter stayed continuous.
- The focused SDL test checked 2,457,600 output samples on 240 returns across all five music levels, three marches, retained and evicted fields, and rapid battle changes. All 150 tested wraps and three audio restarts passed. The new source regression compares a loop with two continuous performances.
- The SDL mix ran 132 replay cases per arrangement across the six underground stretches, their entries and exits, five gain levels and varied callback alignment. No clipping occurred. The largest peak with both gains at 100% was 18,907 of 32,768 in both versions. Synthetic rapid taps shortened some page sounds identically in both. The reading pass had no interruptions. At zero music gain the Ash House effects were byte-identical. Edge also passed mute, either gain at zero, reduced effects, a checkpoint reload during combat and unavailable Web Audio.
- The two isolated Windows SDL runs used the frozen v105 assets, source and campaign, with test-only timing probes and isolated saves. All 125,401 frames matched on scene, cue, music reads, loaded asset totals and audio memory. Both runs produced the same four images, primary save, backup and 3,818 passing checks. Six loads and five cached returns accounted for 3,302,472 bytes read for Cavern. Peak assets plus three framebuffers stayed at 14,546,118 bytes. These are host results. Physical Miyoo playback, ARM and SD latency remain unmeasured.

## Audio cost

| Measurement | Original | Revised |
|---|---:|---:|
| Mono WAV, 22,050 Hz and 275,184 samples | 550,412 B | 550,412 B |
| Browser sample buffer | 1,100,736 B | 1,100,736 B |
| Full-range RMS | −20.51 dBFS | −20.27 dBFS |
| Filtered RMS | −33.44 dBFS | −30.67 dBFS |
| Raw peak | −10.15 dBFS | −9.77 dBFS |
| Last-to-first sample step | 70 | 29 |
| Median first buffer fill in Edge | 9.05 ms | 8.10 ms |
| 90th percentile first fill | 9.6 ms | 8.6 ms |

The Edge timings cover buffer allocation and synthesis in 24 fresh pages per version, alternating order. The unchanged battle control varied by 0.5 ms at the median. The new sustained pitches can use the existing steady oscillator. No extra voice runs at playback. Every native PCM sample matched the quantized browser score.

The 19 synthesized tracks still total 10,454,300 bytes, leaving 31,460 bytes under 10 MiB. The largest PCM track is 1,100,736 bytes and the largest pair is 2,074,464 bytes. All 45 effects are unchanged.

[Score](../../art-test/game-audio.js) · [Music and loop checks](../../native/miyoo/tests/score-design.test.cjs)
