# When the card can write but cannot read

An occupied slot could appear empty after a failed read. Pressing X then replaced a Chapter 65 game with the current Chapter 42 party, without a review or backup. The new slot row invites a fresh read with A. Pressing X leaves the old file alone until the game can show what would be replaced.

| Original Windows SDL preview | Revised preview |
| --- | --- |
| ![An occupied slot says Empty and claims the save worked](before-slot-denied-request.png) | ![Read failed, with instructions to read the slot again](after-slot-denied-request.png) |
| ![Boot silently opened Chapter 13 from an older backup](before-boot-older-start.png) | ![Boot waits for another attempt at Chapter 42](after-boot-older-start.png) |
| ![A load confirmation on the wrong Chapter 42 field](before-load-after-write-confirm.png) | ![The reviewed Chapter 65 campaign opens in St. Ilnius](after-load-after-write-confirm.png) |

## What changed

* The native reader distinguishes a missing or malformed file from a failed attempt to read it. With a known damaged primary, the game can still recover a valid backup. With an unreadable primary, the launcher offers another attempt and New Game leaves the current story intact.
* The writer checks again before rotating the backup. If it cannot read the current file, it drops the pending write. A recovered manual slot returns to the list with its correct chapter after cancelling the review.
* A successful load uses the reviewed, committed save. This avoids a second read that could switch to a different chapter. A slot write also checks the saved bytes before displaying a receipt. Compare the [unverified slot](after-slot-verify-confirm.png) with a [successful save to an empty slot](after-slot-empty-request.png).
* Install the whole game update. Both the executable and the JavaScript understand the new read result. The save format and four slot names stay the same.

## How we tested

In 26 paired Windows SDL runs, a test shim denied only selected read opens with EACCES. The directory remained writable. The game still used its real file writer. Of the 15 scenarios that required no file changes, 14 changed files before the fix. All 15 left them alone afterward. Tests also covered normal saves, corrupt slots, backing up the previous campaign, failed verification after a successful write and a Chapter 65 load with a stale Chapter 42 backup.

The [controller tests](../../native/miyoo/tests/storage-interface.test.cjs) check failure, retry, backing out after recovery and the saved chapter. The [native I/O harness](../../native/miyoo/tests/checkpoint-io.cjs) checks embedded zero bytes, the 64 KiB boundary and legacy saves. On Linux, two private symbolic links force a failed read even when the process can rename files in the directory. The test checks the original links, both backups and the absence of temporary files after the failed writes.

The [defeat checks](../retry-v95/README.md) cover a different path, where the game can restore the current run from memory. No physical SD card was used. These tests do not establish power-loss durability. Back up the game’s save directory before installing an update.
