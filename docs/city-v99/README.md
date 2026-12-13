# Egorian’s interrupted theme

During the Egorian investigation in Chapters 45–47, both the strongroom and Nicolo’s lane play the city spinet and low reed. The salon between them used to start the ambient theme. On leaving the salon, the city voice would start over. The second visit began the same ambient opening again just before the graveyard. The original desktop began and abandoned those two ambient loops after 192 ms and 188 ms with rapid confirmation. With time to read, they lasted 4.89 s and 6.48 s.

Both salon visits now preserve the city voice from the moment the loan attempt ends until the Night of the Pale is complete. The first noble reception still uses ambient, as do the farm return and the return after the Pale. In the lane, battle takes priority and the original field cursor resumes. The graveyard still brings in covenant as soon as the company arrives.

At Hinji in Chapter 39, Barksdale declines the admiralty and the company sends his refusal from a naval shipyard. Two days later in Westcrown, Brado hires them to run three errands on the canal quay. Originally the same 12.48-second western_star phrase played throughout. At a modeled 18 characters per second it completed 12.41 cycles, almost twice the next longest unbroken field run of 6.43 cycles. The new arrangement keeps the naval theme in Hinji and reprises the existing Remesiana harbor piece for Brado. Its longer pipe and reed answers suit the errands, and the water remains audible at both ports. City begins at Efisio’s apartment as before.

| Reading model | Original loop repetitions | Hinji | Westcrown |
|---|---:|---:|---:|
| Rapid audit buttons | 5.53 | 2.22 | 2.20 |
| 26 characters/s | 10.53 | 4.61 | 3.94 |
| 18 characters/s | 12.41 | 5.52 | 4.59 |
| 13 characters/s | 14.77 | 6.66 | 5.40 |

## Listen

The comparisons use default gains and play the original first. The table gives the start of the new version. For the first pair, listen for the spinet repeating its first two notes on the way out of the salon.

| Capture | New version begins |
|---|---:|
| [Edge, rapid loan return](desktop-ledgersWithdraw_short.wav) | 6.14 s |
| [Edge, Hinji to Westcrown](desktop-westcrownDepart.wav) | 8.97 s |
| [SDL, strongroom and lane](ledger.wav) | 10.33 s |
| [SDL, rapid loan return through speaker filter](sdl-ledgersWithdraw-fast-small.wav) | 4.04 s |

The SDL examples replay the campaign’s recorded event times into the Windows build of the native mixer. The small-speaker example limits the bandwidth to roughly 300 Hz–6.1 kHz.

## What we checked

* All 158 audio, chapter and related checks passed in the combined build. Eight native checkpoint cases include the two harbors, five salon visits, the return to menu and saved gains and mute.
* Two Windows SDL runs through Chapters 39–47 used full and reduced motion. All 125 frames and both checkpoint files matched their original counterparts. The peak asset allocation stayed at 8,275,494 bytes. After the audio self-test and title, music loads fell from 20 to 18, a reduction of 2,095,632 decoded bytes or 2,095,720 including the two WAV headers. Actual SD traffic depends on the hardware cache.
* The music comparison covered Chapters 27–66 with rapid input and two reading models. All other scheduled audio events and their timing matched. Each modeled page added half a second and used a minimum of 1.2 s and maximum of 12 s. A royal portal prompt kept its usual timing to preserve a screenshot. The 13 characters/s run missed a Chapter 36 capture, so the slowest comparison uses Chapters 37–47 only.
* Edge ran five paired listening tests, twelve checkpoint launches with music at 75% and effects at 25%, and four muted visits. Each launch reloaded the checkpoint twice. The four muted captures were silent. Physical output still needs testing.
