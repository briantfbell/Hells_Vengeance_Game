# Choosing a companion for a potion

On the Chapter 8 checkpoint, Freya has 26 of 44 HP. One press of Down skips J’Mal at full health and selects Jason at 36 of 37 HP. If A came in the same batch, the roll used to start immediately. The game saved the loss of half the party’s supply to heal one point before the player saw Jason’s row.

| Down and A before the next frame | With the recipient check |
| --- | --- |
| ![Healing starts immediately](poll-before.png) | ![Jason highlighted with both potions remaining](poll-after.png) |

The first A after seeing the row works as usual. If only one companion can drink, tapping a direction leaves that visible choice active. Back and Close are always available.

Captured in the Windows SDL preview with queued button events. [Native tests](../../native/miyoo/tests/player-interface.test.cjs) check the sounds, the stock and the HP saved after a deliberate dose. Physical button timing on the Mini Plus still needs a check.
