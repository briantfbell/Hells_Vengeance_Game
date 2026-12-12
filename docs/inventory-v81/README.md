# A bag you can read at 640×480

| Before | After |
| --- | --- |
| ![The final bag used eight pages on desktop](old-bag.png) | ![Eight full-width rows in the new bag](bag.png) |
| ![Reese's original comparison](../equipment-journal/gear-after-bow.png) | ![Reese’s bow compared with Silent Sentry](bow.png) |
| ![Native list with plain labels](old-native.png) | ![The new native inventory in Kintargo](new-native.png) |

Both editions use eight rows per page. The D-pad or arrows move one item vertically and one page horizontally. On the first and last pages, moving a page beyond the boundary selects the first or last item. Up from the first row wraps to the final item. Inspecting an item and returning keeps it selected. The desktop retains separate touch buttons for Previous, Next and Back.

| Desktop | Windows SDL preview |
| --- | --- |
| ![Desktop gifts and recovered objects](gifts.png) | ![Matching native equipment and quest labels](native-gifts.png) |

Sixteen small icons share the same [original tile sheet](../../art-test/inventory-icons.png). Its 12-pixel drawings are enlarged at an integer scale. The native copy needs 36 KiB of decoded pixel memory. A 32-item controller run opened the sheet once across the entire list, including seven detail views. The labels distinguish equipped and spare weapons, worn gear, historical records, story items and shared stock.

The desktop review took 19 inventory lengths from the 496 replay entries. It covered 137 distinct item variations and 55 list pages per display setup. All 2,304 checks across six viewport sizes in two modes passed in Edge. The navigation tests also check backward wrap, returning from inspection and a partial final page. Native tests check the actual icon tile, tag clearance and save state at three checkpoints. These are software tests. Physical button response remains unverified.

To regenerate the icon art with Node 22 or newer, run `node scripts/draw-inventory.cjs`. The selection hall and the icons share the same indexed PNG writer. The hall file reproduces its original bytes.
