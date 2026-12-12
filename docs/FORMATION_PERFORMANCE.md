# Overworld movement in the v79 native preview

The formation plan took more CPU time per leader step than v78. The largest increase was on arrival, when the game looks for enough connected floor to spread out the party. All warm walking frames in this test finished below the 33.33 ms target on the Windows host. A Miyoo still needs a physical check for frame pacing, SD card reads and input response.

## What the comparison covers

A private Win64 SDL 1.2 preview on a Ryzen 9 9900X ran QuickJS with dummy video and audio, the 16 MiB JS cap, the usual time guards, full rendering and rotation. The v79 candidate and control shared the same renderer, campaign and assets. The control substituted the v78 versions of `seedParty`, `followerStep` and `updateWalking`. This isolates the cost of the movement changes.

The driver restored synthetic native campaign checkpoints, waited 12 simulation frames, walked a shortest path to the farthest reachable tile, ran the same path back, alternated directions 14 times and rested for 45 frames. Each cycle covered 674 leader steps across 11 scenes with four to six party members. Routes included the street, tavern, Longacre, the execution square, two Egorian scenes, Senara's locked quay, Fastness gate, Dinyar's lower works, Ilnius shrine and the party boat. The busiest Egorian scene had 38 actors. The simulation used the host's fixed 0.0333 second test step.

The timer measured wall time from event polling through presentation, before any sleep. Full frame times include the diagnostic driver. Separate timers measured walking and entrance placement within each frame. The table excludes memory probes and the first run. Each column reports milliseconds at the indicated percentile.

| Work | v78 movement P95 | v79 movement P95 | v79 movement P99 |
| --- | ---: | ---: | ---: |
| Full walking frame | 3.120 | 3.070 | 4.416 |
| Walking update | 0.225 | 0.804 | 0.956 |
| Full arrival frame | 6.704 | 9.979 | 10.484 |
| Party placement | 0.827 | 4.904 | 4.964 |

The control had 6,338 moving frames and 22 arrivals. The v79 run had 12,676 moving frames and 44 arrivals. Its slowest warm walking frame took 6.158 ms. The planner ran 2,696 times, once per leader tile, with P95 of 0.741 ms. The locked quay had the highest planning P95 at 1.475 ms. The median walking update across all moving frames was 0.004 ms.

## First run and memory

On the first pass, six of 11 arrivals crossed 33.33 ms, peaking at 89.704 ms in Egorian. Two of 3,169 walking frames crossed the same threshold, both on Efisio Street. One took 48.299 ms with 48.013 ms in rendering and one bitmap load. The second took 33.561 ms with 25.981 ms inside the planner and no bitmap load. Neither exceeded the threshold on any of eight subsequent passes. The cause of the isolated planner delay is unknown. The test did not control the OS file cache.

Across four 3,818-frame cycles, a QuickJS collection at each scene boundary left exactly 4,881,722 allocated bytes and 9,307 objects at each cycle end. The asset cache peaked at 5,799,590 bytes. Framebuffers used 3,686,400 bytes. A separate four-cycle run with automatic collection alone ended successive cycles at 7.25, 6.39, 5.53 and 7.03 MB allocated, with no frame overruns during walking or entry. These are engine counters. They do not measure total process memory or bound a longer session.

## Long routes and obstacles

A separate native JavaScript sweep used one valid multi-member checkpoint per scene from a synthetic campaign. All 161 round trips returned to their starting tile with unchanged quest, inventory and health values. The test saw no diagonal or longer-than-one-tile steps. Reaching the right tile still left some followers behind a corner.

* At Senara's locked quay, walk up 10 tiles, right 4, up 4, right 8, up 2 and right 2. Run the reverse route and alternate up and down seven times. After 45 idle frames the leader stood at (360, 344) and the farthest follower at (488, 152), 231 pixels away.
* On the return to Remesiana, walk up 2, left 5, up 2 and left 19. Stop at (88, 152). One follower remained at (440, 152), 352 pixels away after 90 idle frames.

One of 161 return routes and 31 of 161 far-end stops still had a follower beyond the 128-pixel recovery threshold. Those distances measure feet to leader, independent of body width or sprite overlap. The highest priority for a follow-up is reliable recovery around walls without repeated searches on idle frames. Check both routes and arrival spacing again on the handheld.

## v80 movement follow-up

The planner now looks up actor positions once per search. The step itself checks for blockers again, including anyone who moved since planning. A follower can consider eight older trail positions when the recent ten miss a turn. The search radius remains four tiles. If anyone falls more than eight tiles behind, the group can take up to ten extra steps each toward unoccupied floor when the leader stops. A full-tile update now reads the same trail positions as shorter updates.

The same private Windows host and v79 renderer ran four more cycles with only the v80 movement changes. This isolates the solver from later lighting and art changes.

| Timed work | v79 P95 ms | v80 movement P95 ms |
| --- | ---: | ---: |
| Full walking frame | 3.070 | 3.043 |
| Walking update | 0.804 | 0.361 |
| Planning a leader step | 0.741 | 0.242 |
| Party placement | 4.904 | 2.251 |
| Full arrival frame | 9.979 | 7.981 |

There were no walking or arrival frames above 33.33 ms in this warm run. QuickJS reported 4,889,340 allocated bytes and 9,308 objects after collection at the end of each cycle. The full walking frame changed little. The main savings were in formation planning and party placement.

The 161-scene sweep repeated all 322 stops at both 30 and 60 updates per second. Every follower settled within 128 pixels of the leader. The longest temporary gap at 30 Hz fell from 352 to 235 pixels. A separate whole-tile test covered 13,408 directional inputs in each edition, including the same long walks, returns and reversals. No one landed on blocked terrain, skipped a tile or shared a destination in those tests. Moving sprites can still overlap between tiles, especially when reversing in a narrow passage.

Focused regression tests live in [desktop replay navigation](../tests/replay-navigation.test.cjs) and [native walk input](../native/miyoo/tests/walk-input.test.cjs). They cover the locked quay, the Remesiana wall, the chapel reversal, idle search termination and fresh collision checks after planning.

## Footfalls while running

![Walking and running frames sampled every four pixels, with a thin line at each tile boundary](stride-v80.png)

The rendered samples follow Freya over four tiles. Each group of four columns covers one tile, with samples at 2, 6, 10 and 14 pixels. The older sprint uses a time-based walk cycle. It extends a foot only three times over the four tiles. In v80 a foot passes forward through the center of every tile and the neutral pose crosses the seam. The opposite foot leads on the next tile. Movement remains five tiles per second while walking and eight while running.

The shared desktop and native step function passed the same turns and speed changes at 24, 30, 50, 60, 90 and 120 updates per second. All six native walking rows selected the intended frame in every direction. See [the cadence tests](../native/miyoo/tests/stride.test.cjs). The samples use the native atlas with the old and new movement functions. Scripted animation clocks are unchanged.
