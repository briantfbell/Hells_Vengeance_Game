# Keeping both campaigns when a tab wakes up

Continue in Egorian in the first tab. In another tab in the same browser, load Chapter 13 from Slot 2 and earn Chapter 14. Return to the first tab, walk south to the reception and enter Chapter 43. Export the game, save it in a free slot and go to the title. Open a third page and choose Continue.

| Previously the reception replaced the other tab’s game | Continue now opens the newly earned chapter in the caves |
| --- | --- |
| ![The old checkpoint was lost](before-walk-fresh.png) | ![Chapter 14 still belongs to the other tab](live-walk-fresh.png) |

The first tab retains its own checkpoint in memory. It says so at the title and still allows an export and an independent slot save. In the replay, the exported file and Slot 3 both held Chapter 43. From the caves, choosing Load game and confirming Slot 3 opened the reception again.

| First tab’s warning | Restored from Slot 3 |
| --- | --- |
| ![Continue and export before closing](live-walk-title.png) | ![The Chapter 43 reception is still playable](live-walk-loaded-manual.png) |

## Replacing a save deliberately

The native game reviews New Game after choosing a lead. The desktop reviews first, so a second tab can make progress while the roster is visible. The browser now checks for that change again at the final choice. In a separate Edge run, the player selected Freya after the other tab reached Chapter 14. The new game was cancelled and both the checkpoint and prior recovery file were intact. A fresh review still allows a new game.

| Character selection | Loading a manual save |
| --- | --- |
| ![The main menu offers the updated Continue chapter](live-moved-refused.png) | ![A changed destination requires another review](after-stale-load-decision.png) |

A [manual save](live-walk-saved.png) checks the slot before and after capturing the current state. An [import](after-import-preview.png) cannot consume the other tab’s current checkpoint while this tab has a conflicting temporary copy. A stale Return cannot remove a newer replay bookmark.

## Checks and limits

The comparison used disposable Edge profiles, keyboard and pointer events, and the Chapter 13, 42 and 65 fixtures. The first round covered twelve browser routes, including temporary storage, slot conflicts and a version 1 import. The integrated build repeated the walk, a normal new game and the changed checkpoint during character selection. The [storage checks](../../tests/checkpoint-storage.test.cjs) and [navigation checks](../../tests/replay-navigation.test.cjs) cover interrupted reads and writes.

These checks detect changes visible before a write. Browser storage provides no transaction across independent tabs. Keep one active campaign tab when possible. Export or save a temporary game to its own slot before closing that tab. Save formats and storage keys are unchanged.
