# The harbor at startup

| v79, waiting for the title | v80, same request still pending |
| --- | --- |
| ![Empty stage with the original waiting line](v79-start.png) | ![A small ship passing the lamps on the quay](v80-start.png) |

The little ship rises one pixel on the swell. The reflections and pennant loop in 16 poses, with the first pose held for reduced motion. The browser draws six frames per second and counts completed image requests since this panel opened. A shared sheet counts once. Later chapters discover more sheets as they load, so the count has no predicted total. No extra request for a painting or timed pause is required.

| Missing title | Opening a saved chapter |
| --- | --- |
| ![Retry in focus during a simulated outage](v80-error.png) | ![Cancel loading a checkpoint](v80-cancel.png) |

In an isolated Edge session, blocking the title card left the original controller unable to retry. A simulated standard gamepad now initiates a second request and a held confirm stops at the title prompt. Enter behaves the same. B or Escape cancels a pending slot without activating its chapter. A local file failure names the missing directory instead of assuming network access.

The four browser captures show handheld display mode at 640×480. The layout pass checked loading, error and cancellation across eight viewports from 320×240 to 1536×864, in both desktop and handheld display modes, with motion enabled and reduced. All 96 combinations fit.

## Native startup

![Windows SDL rehearsal of the native startup frame](startup-harbor.png)

The native executable draws the same 272×88 scene at 2× directly into its existing 640×480 software surface. It displays immediately before the campaign runtime starts. This frame uses 23,936 bytes of pixel indices and a 128-byte palette. It adds no decoded atlas or music cue. There is no artificial minimum duration.

This screenshot came from SDL 1.2 on Windows with dummy output. It cannot establish time to title on a physical device. The UI self-test saves a separate startup capture on ARM for comparison.

Run `node --test tests/title-loading.test.cjs native/miyoo/tests/loading-harbor.test.cjs` after generating the native campaign. These tests cover the first-frame match, palette bounds, animation wrap, stationary display, progress, timeout, failure and retry.

## Campaign memory

Two isolated runs used the same Windows SDL 1.2.15 host, QuickJS 2025-09-13, scripted controls, dummy drivers and 30 Hz self-test step. The reference used the source at \`a5fd25d\`. The second changed only the script loading strategy. Both played all 66 chapters and returned to the original party boat and boot menu.

| Metric | Original | Revised |
| --- | ---: | ---: |
| Median QuickJS bytes at 65 chapter boundaries | 6,929,547 | 5,053,709 |
| Largest QuickJS sample at those boundaries | 8,288,347 | 6,326,690 |
| Peak tracked assets including three framebuffers | 13,772,896 | 13,772,896 |
| Generated campaign file, bytes | 997,685 | 1,011,271 |

All 649 scene captures, checkpoint and backup matched byte for byte. At each boundary, all recorded metrics except the script heap size also matched. These are sampled VM readings, separate from process RSS. Collection timing can change heap values.

The runtime keeps bytecode and line tables without a second copy of every function's source. Function.toString() no longer reproduces the original source on Miyoo. No shipped code relies on that feature. An embedded test checks that a thrown error still identifies its file and line. Parsing the large native art table as JSON adds quoting to the generated file but avoids compiling each cell. Its decoded contents matched the previous version. The 16 MiB heap limit, interrupt guards and save format stay unchanged.

The ARM workflow runs \`node tests/check-harbor.cjs build/ui-checks-v80/startup-harbor.bmp\` from the native directory after the presentation checks. It compares the captured 640×480 surface with the indexed art, including the frame, the background and the caption bounds.
