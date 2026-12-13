# A safe return to the Fastness summit

Freya has one HP left and her five friends are down. Losing to the summit guards should leave the player with the same attempt, the optional Rally, or a way back to the menu. The saved health, supplies and enemy strength still govern that choice.

## A different campaign in another tab

In Edge, with the defeat prompt open in Chapter 15, load a Chapter 13 slot in a second tab in the same profile. Press Enter in the first. Previously the first tab suddenly jumped to Fungus Shelter. Both Retry and Rally now leave that other save alone and ask the player to review it. Opening a preview never adopts another tab's checkpoint. With reads denied, going back to the title previously let the defeated party replace the checkpoint after reads recovered.

| Old Retry | Same input after the fix |
|---|---|
| ![Fungus Shelter opens after a defeat at the summit](before-second-retry.png) | ![Checkpoint changed or unavailable](after-second-retry.png) |

## A failed read during Retry on the handheld

The Windows SDL preview used a disposable copy of the [original summit checkpoint](../../native/miyoo/tests/scenarios/fastness-summit-v88.json). We interrupted checkpoint reads at the native JavaScript boundary and kept writes enabled. The old game put the defeated party back on the field and overwrote the last good save. It now restores the last validated in-memory snapshot. Retry leaves Freya at 1 HP. Choosing Rally brings her to 11 HP. The game protects the main file while its contents cannot be confirmed, including when a matching backup is available and the primary cannot be read.

| Before | After Retry |
|---|---|
| ![The field reopens on No valid checkpoint](before.png) | ![Retry with an explicit autosave warning](recovered.png) |

Press START, then Y, choose Manual save slots and press X on a free slot. Check the result above the warning. A failed write and an unavailable load each have their own message there. A slot cannot replace the main checkpoint while the original remains unavailable.

| Independent slot with the recovered party | Rally rematch |
|---|---|
| ![Slot 1 shows Freya on one HP with a separate save receipt](slot.png) | ![The battle still leads to the rescue](rematch.png) |

The [summit replay](../../native/miyoo/tests/fastness-retry.js) restores normal reads, checks the original file and resumes saving before the Rally rematch. A separate test kept reads blocked through victory. The manual slot retained the win, the primary received zero writes while blocked and one write after the original returned. A fresh session offered the parapet rescue. The portable format, encounter rewards and ending are unchanged.

The [retry tests](../../native/miyoo/tests/fastness-retry.test.cjs) also cover a different readable primary, a matching backup, focus loss, system quit, a failed slot write and loading the slot after the original returns. The [desktop tests](../../tests/replay-navigation.test.cjs) cover changed and temporary saves. The desktop comparison used a local Edge profile. These fault simulations do not reproduce a failing physical SD card. Keep an independent backup before an upgrade.
