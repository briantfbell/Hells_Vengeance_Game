# Native exploration and combat frame audit

Based on 693e891. The private replay used the release JS and campaign data, SDL 1.2 with dummy video and audio, native software drawing and QuickJS on Windows x64. Checkpoint files were disposable fixture copies. The test clock advances by one 30 Hz step per frame. Timings used the performance counter before the tick, after the pending JS jobs, after rendering, and after presentation. No frame cap or animation rate was changed. Output digests were computed outside those intervals.

## Where the pauses came from

The canvas methods that called other methods through a captured canvas variable formed a reference cycle. QuickJS kept each such canvas alive until its cycle collector ran. The methods now call one another through their receiver so the last external reference can release the object immediately. An independent instrumented QuickJS replay counted frames that entered JS_RunGC. The original and modified JS used identical C code for this check.

| Steady frames with a collection | Original | Skip unused support canvases and simplify solid rectangles | Also remove canvas cycle |
| --- | ---: | ---: | ---: |
| Street, 459 frames | 13 | 13 | 0 |
| Silver Star, 452 | 11 | 11 | 0 |
| Western Star, 449 | 41 | 42 | 0 |
| Kantaria docks, 472 | 54 | 55 | 0 |
| Combat, 449 | 107 | 18 | 0 |
| Other, 23 | 1 | 1 | 0 |
| Total, 2,304 | 227 | 140 | 0 |

In that sample the original combat collection cost a median 1.56 ms per affected frame. The cycle fix alone eliminated all the observed steady-frame collections. This result covers the replay only. The collector remains enabled with its original thresholds.

The combat painter allocated 54 canvases every frame for story support, although just three stories expose the hook. It now follows the same guard as the label planner. For solid rectangles without rotation or clipping, the canvas rounds the two transformed corners separately and reuses the last parsed color on that same canvas. The general gradient, rotated polygon and clip paths remain available.

## Full drawing check

| Scene | Steady frames per build | Median render ms before → after | 95th percentile ms before → after |
| --- | ---: | ---: | ---: |
| Street | 482 | 0.843 → 0.582 | 0.960 → 0.634 |
| Silver Star | 489 | 0.515 → 0.524 | 0.577 → 0.580 |
| Western Star | 547 | 1.175 → 1.024 | 2.416 → 1.350 |
| Kantaria docks | 523 | 1.344 → 1.173 | 2.628 → 1.437 |
| Tannery | 234 | 0.749 → 0.681 | 2.963 → 0.794 |
| Combat | 20,580 | 1.287 → 0.827 | 4.189 → 1.238 |

Full route checks covered chapters 1–2, 12, 34, 46 and 65 including the three story support encounters. Timed exploration probes held and released directional inputs during street, tavern, ship, docks, hotel and battle command states. All 24,231 framebuffer digests matched their baseline, as did SHA-256 hashes of 121 saved BMPs and 17 save files. The largest reported asset allocation remained 8,924,194 bytes. The frame buffers remained 3,686,400 bytes.

The timing sample excludes launch, explicit snapshot captures, asset reads, writes and frames with extra render calls. Across the remaining 23,901 frames the combined tick, render and presentation median was 1.348 → 0.893 ms and the 95th percentile was 4.158 → 1.489 ms. Host scheduling affects extremes. Some small groups had slightly higher medians. Synchronous saves were a separate source of delay. In the 31 frames with both a write and asset reads the original median total was 9.761 ms. The Windows filesystem shim cannot estimate SD-card sync cost. Save ordering and durability are unchanged.

## Ocean loading and composition

The alpha masks contain 8,099–39,629 three-byte runs. Reading 512 complete runs per call lowers the read calls for these records from thousands to 16–78 with 1,536 bytes of temporary stack. No permanent buffers were added. For a partly masked pixel whose source water color is unchanged across phases, the signed RGB delta is zero. The fast return masks the upper byte to preserve the old three-channel result.

Three paired sweeps visited all 17 ocean maps six times each, sampling 28 phases per visit. All 8,568 frame digests matched. The ocean function median fell from 1.204 to 0.634 ms over 306 entries and 0.549 to 0.316 ms over 8,262 subsequent calls. A separate C probe confirmed seven valid run counts including the batch boundaries and the maximum, rejected 51 malformed files, and matched the previous composite for one million color and alpha samples.

## Scope and verification

The changes cover the scene renderer, ocean compositing and two regression tests. All 186 selected Node tests passed. The native C translation unit compiled for Cortex-A7 hard-float ARM with warnings treated as errors. Timings and visual comparisons were made on the local SDL host only. This audit cannot establish the physical handheld frame rate, real display synchronization or storage latency.

A separate end-to-end run applied these changes on top of v82, including the field guide. SHA-256 matched for all 649 Windows SDL captures and both checkpoint files, primary and backup. The full native Node suite passed 493 tests. The maximum tracked assets were 10,214,434 bytes in both Windows runs.
