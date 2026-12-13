# A fresh decision in the slot list

Saving to Slot 4 and immediately reviewing Slot 1 left a success message from the earlier write under the new decision. The receipt now belongs to the active list selection. It lasts up to four seconds while the player stays there. A different selection, an exit or another review removes it.

| After saving Slot 4 | After the change |
| --- | --- |
| ![Slot 4 confirmation under Load Slot 1](before.png) | ![The same review with the old message removed](after.png) |

The [regression](../../native/miyoo/tests/storage-interface.test.cjs) checks all four directions, A, B, X, Y, Start and Menu. An attempted write failure remains visible on movement. A persistent checkpoint error still has priority.

Windows SDL reproduced 55 of 57 player interface captures exactly. Only the Load and Replace previews lost the old receipt. Successful saves still showed the result on the slot list.
