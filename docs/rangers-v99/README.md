# Chapter 8 · Longacre Armory

The three Rangers shared a costume and their belt pouches switched sides during a glance. Ranger 1 keeps the plain cloak. Ranger 2 has a teal hood with a brass clasp. Ranger 3 wears a rust scarf and headband. Each detail follows the head through the three original poses and matches its own fallen figure. Reflecting the third profile keeps the pouch in place and gives the group both left and right glances.

The details use the existing order of the fallen poses. The unnamed prisoner, Fort patrol and Court defenders retain their original art. No campaign identity, outcome or dialogue changed.

The desktop renderer draws the pixel patterns at the current battle scale. The native build bakes eight 32 × 32 details into a dedicated strip below the Chapter 8 combat atlas. The two dressed figures each use one extra blit. In the Windows SDL preview, peak assets rose from 8,484,390 to 8,521,254 bytes (+36 KiB). The strip needs no extra atlas load.

![Armory Rangers standing and down](Rangers.png)

The comparison uses live Windows SDL battles and a desktop canvas crop with all three actors facing forward. The native bake matched all 2,112 detail pixels. The turning pose matched its reflection exactly, including all 4,525 opaque pixels, and the other eleven original cells were unchanged. Standard and reduced-motion runs finished with the same checkpoint hash before and after. All 643 native tests and 388 desktop tests passed, as did the desktop audit and native label census.

With the guard row intact, the integrated build passed 1,044 tests. The Chapter 8 SDL replay changed 38 of 69 frames across both motion settings. Both checkpoint files matched each time. The difference in peak tracked assets was 36 KiB. The Edge target check also reached all five opponents in order.
