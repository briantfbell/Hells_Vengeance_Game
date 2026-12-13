# Kintargo at the docks

After El Guapo’s last line, the card used to confirm a save even if the device refused the write. The real checkpoint stayed in the temple. The footer repeated Continue and offered running while the player was still on the card.

| Windows SDL | Before | After |
|---|---|---|
| Injected failure | ![A failure banner contradicts the message](before.png) | ![The card points to the retry option](failed.png) |
| Successful retry | ![Two Continue cues](old-save.png) | ![One Continue and the saved status](recovered.png) |

The card now confirms a save only after a completed Kintargo checkpoint was written or restored and no checkpoint error is active. A failed write points to Save checkpoint in Pause. A blocked read directs players to START and then Y for the storage menu. Manual slots remain independent. The two older chapter fallback messages no longer promise an unverified save.

## Checks

* The Windows SDL preview played Chapter One with a test hook rejecting the completed checkpoint. The temple checkpoint remained readable. Re-enabling writes and retrying saved the dock arrival. Both final checkpoint files matched the earlier run.
* [The regression](../../native/miyoo/tests/kintargo-card.test.cjs) starts with a disposable temple checkpoint recorded just before the escape. It checks the failed write, a retry using the actual Pause menu, the backup, a fresh Continue, the four menu shortcuts and entry to Chapter Two.
* With the primary deliberately unreadable during recovery, the player could save the completed chapter to Slot 1. The checkpoint remained marked unsaved and no primary write was attempted. All 93 related tests and the continuous 3,789 controller checks passed.

This was a simulated failure. Keep a backup of the entire saves folder before upgrading.
