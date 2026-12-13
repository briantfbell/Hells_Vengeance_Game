# Resuming in the middle of the campaign

A missing map could leave a neighboring image pending, so a second Continue inherited the same stalled request until the 30-second timeout. Retry now starts the unfinished images again. Completed files stay available. Cancel preserves shared warmup work, including portraits that the player may already be choosing from. If an unattended warmup fails while a foreground load uses it, cleanup waits for that load to finish.

The browser also starts independent maps together in small groups. Dependent maps still wait for their originals, including the Court, villa, quays and hideout. There are no new downloads or changes to native assets.

## Offline Edge measurements

Each attempt used a fresh page and a disposable checkpoint. Times below are medians in milliseconds from pressing Enter on Continue to the first complete field frame. Each local pair ran four times. The delayed pair ran twice with an additional 65 ms before each image completion. The second measurement illustrates the cost of sequential waits and does not predict network speed.

| Checkpoint | Images | Local before | Local after | Delayed before | Delayed after |
| --- | ---: | ---: | ---: | ---: | ---: |
| Fastness tower | 106 | 243 | 237 | 2,046 | 1,023 |
| Whisperwood camp | 117 | 260 | 252 | 1,876 | 856 |
| Hotel Barato | 113 | 274 | 269 | 2,036 | 774 |

All 18 pairs matched their image URLs, loaded stages, sprite sheets and art entries. The maximum number of active image requests measured by the probe remained 34. Actual memory use and connection scheduling depend on the browser.

## Recovery checks

1. At each checkpoint, hold two images early in the load. Fail one, then retry while both old callbacks are still held. Repeat using Escape instead of a failure. Repeat both cases with a second pair of chapter maps.
2. At both stages on all three routes, the checkpoint stayed untouched. All 12 retries completed before the stale callbacks were released. No pending request remained after the failure or cancellation. A second run recorded the exact keydown or error boundary and found no follow-up requests after it.
3. The title pair and automatic warmup also recovered. A gamepad, touch and keyboard each returned focus to Continue after cancel. Switching devices before retry changed the hints without extra activation.
4. The [title](../../tests/title-loading.test.cjs) and [navigation](../../tests/replay-navigation.test.cjs) suites reproduce the timing and dependency cases with controlled image callbacks. All 387 desktop tests passed.

A missing script can prevent the engine from starting in the first place. If the title never appears after an update, refresh the whole page or extract the complete game folder together.
