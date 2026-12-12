# Browser session recovery

## Cancelling a load

These 640 × 480 Edge captures show the same stalled Western Star download in the pause menu. Previously the confirmation stayed visible. Clicking Cancel returned to the slot list, but the download still replaced the current checkpoint when it finished. The foreground Cancel button now stops the load. Escape and B on the keyboard or B on a standard controller also cancel it.

| Before | After |
| --- | --- |
| ![The previous confirmation stayed on screen while downloading](session-recovery/before-load.png) | ![The pending download now has its own Cancel action](session-recovery/after-load.png) |

The game checks the reviewed slot, the current checkpoint, the tab’s temporary save and any recovery copy again after loading the artwork. If a value has changed, it asks for review before making a replacement. This protects a load already in progress. It does not synchronize independent play sessions across tabs.

An image arriving resets the 30-second inactivity timer for the batch. A stalled batch releases its pending requests so another attempt can start. Cancelling a load leaves an already running opening preload alone. Input held during loading must be released and pressed again to move the new party or navigate the restored menu.

The Miyoo load menu uses local files and a synchronous commit. It already rechecks the reviewed save and scene generation before writing. Its storage behavior is unchanged.

## Reproducing the checks

Use a disposable browser profile and synthetic checkpoints. The measurements below came from headless Edge on Windows with reduced motion and the handheld layout.

- From a street checkpoint, place the Western Star in Slot 1 and keep a separate recovery copy. Hold the response for `ship-deck-foreground.png`. In each menu, confirm the slot, cancel during loading, release the delayed response and compare the three stored strings. All remained unchanged.
- Repeat ten times from each menu using Escape, B, pointer clicks, held confirm and simulated Gamepad B. The loader had zero pending requests, no active Cancel handler and a hidden panel after every attempt. After garbage collection the pause list retained 95 listeners and the title load list retained 112 across repeats.
- Hold Up through a successful load, then deliver keyboard repeat events. Previously this moved the leader two or three tiles. The leader now stays at (360, 248) until a fresh press moves to (360, 232). Releasing a pointer over the world after pressing down on the loading panel caused no extra click.
- In another tab on the same local origin, separately change the reviewed slot, the active checkpoint or the import backup during the hold. Each change was preserved. A fresh confirmation used the updated slot.
- Disconnect the browser before confirming an uncached slot. Reconnect and retry. Also hold a response until the inactivity timer expires and retry. Both cases preserved the checkpoint and loaded successfully on retry.

## Repeated stage changes

The stress run activated one checkpoint from each of the 12 art stages, revisited the set four times, returned through the title menu 20 times and loaded four already visited stages while offline. All 64 checkpoint activations and 20 title returns completed without script errors. Cached replays issued no image requests while offline. An uncached music file still needed a connection.

| Sample | Cached images | Renderer private memory | JavaScript heap after collection |
| --- | ---: | ---: | ---: |
| Opening street | 38 | 141 MiB | 4.79 MiB |
| All stages visited | 302 | 746 MiB | 5.48 MiB |
| Four further passes | 302 | 752 MiB | 5.62 MiB |
| Twenty title returns | 302 | 773 MiB | 6.76 MiB |

The browser retains visited art for replay. Image handlers are removed as each request settles. Across the full stage set, retained listeners fell from 674 on the earlier build to 73 on the revised run. These figures measure the desktop browser session only.

Run the automated checks from the repository root.

```sh
node --test tests/checkpoint-storage.test.cjs tests/title-loading.test.cjs tests/replay-navigation.test.cjs tests/game-input.test.cjs native/miyoo/tests/storage-interface.test.cjs
```
