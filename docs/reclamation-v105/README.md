# Reclamation orders

The paladins of the Glorious Reclamation appear in eight encounters, from Valor’s Fastness through Dinyar. Previously both combat orders used the same idle motion. New forearm, gauntlet and shield poses distinguish the orders while keeping the original helmet, armor, boots and gold insignia. Only the acting paladin changes stance.

![Barrowood at actual size in Windows SDL and desktop Canvas, with the movement at double size below](Reclamation.png)

The original 600 ms action carries the entire gesture. On Sword cut the paladin raises an arm at 60 ms and follows through at 240 ms. On Shield-led strike the shield comes forward at 168 ms. Both poses span the existing impact at 372 ms and return to the original stance at 486 ms. Reduced motion holds the contact pose. Enemy orders, outcomes, fallen poses and label placement are unchanged.

The native sheet stores two scales of the same three pixel patterns in 100 × 136 pixels, or 40,800 bytes loaded. It loads once per fight when needed. The Windows SDL preview completed Chapters 15, 29, 31, 57 and 64, including both motion settings at the Barrowood. The measured Chapter 15 peak rose to 10,186,510 bytes. Chapter 57 stayed at 10,342,318 bytes.

A sweep of 5,704 samples per renderer covered both orders, all targets, both motion settings and the changing prison escort formation. The gestures cleared the native labels and the desktop badges. The campaign run also passed 10,267 native label associations. Dinyar’s smaller model was checked with staged attacks since the automated party can win before the paladin acts.

Local median frame times across the three gestures ranged from 0.88 to 1.00 ms in Windows SDL and 0.53 to 0.63 ms on desktop Canvas. The largest increase over the original frame was 0.02 ms in twelve alternating batches of 48 frames per pose. Physical handheld performance remains untested.
