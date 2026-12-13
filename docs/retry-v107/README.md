# Retrying a save after a late card error

If a slot load fails, **Cancel** leaves the current session open. The new checkpoint may already be on the card. Once storage is working, retry if you want to finish the load. To keep the party currently in play, back out and save it to an empty manual slot. Verify the slot before leaving. Keep a separate copy of the saves folder before updating.

| Previous warning | Updated warning |
| --- | --- |
| ![The old confirmation gives no hint that the file may have changed](Before.png) | ![The warning explains the checkpoint may have changed](After.png) |

## What changed

A load can replace the checkpoint before the directory reports the final write is safely stored. If that last step failed, a second attempt used to copy the same new party over the previous backup. A retry with identical bytes now keeps a valid recovery file. A different save still rotates normally. A missing or corrupt backup still gets a copy of a valid primary. If the recovery file cannot be read during the check, the operation stops. The game still checks both file and directory sync results.

| Disposable profile | Before retry protection | After retry protection |
| --- | --- | --- |
| Starting checkpoint | Chapter 66 | Chapter 66 |
| Slot chosen | Chapter 3 | Chapter 3 |
| Primary after retry | Chapter 3 | Chapter 3 |
| Backup after retry | Chapter 3 | **Chapter 66** |

A Windows SDL replay reported failure after a real write. A fresh process reopened Scarlet Manor with five companions. A second fresh process recovered the party boat after the test primary was damaged. Both files had matched the expected input bytes before the damage test. A separate fault harness injected late sync errors and forced stops in the storage code. All 28 probes reopened a coherent old or new checkpoint.

The regression in [checkpoint-io.cjs](../../native/miyoo/tests/checkpoint-io.cjs) failed on the original code and passed with the fix. The checks use disposable saves. No test establishes what survives a physical SD failure or power cut.
