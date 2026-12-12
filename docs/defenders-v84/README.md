# The defenders of Kantaria

Six defeated opponents now use the paintings that already show them on the ground in the story. The guard, paladin and cleric face alternating directions when the same rank appears more than once in a line. Their feet and shoulders meet the existing combat shadows. The mage and warpriest keep their robes and Lencia keeps her feathered armor.

Lencia stays on her feet when she escapes the Court of Spears. She falls in the gallery at Valor’s Fastness. Oppian staggers away at the summit and the archon withdraws. Their summit poses remain unchanged.

![Matched captures of the defenders before and after the change](defenders94.png)

## Verification

- Ran the recorded campaign on the frozen v83 source through 74 battle starts and 659 sampled battle states. All recorded states agreed across the two runs. Only the six defeated enemy types changed their combat sprites, across 25 kinds of encounter.
- Inspected 101 downed field figures in 51 distinct aftermaths. All 38 actor IDs resolved to authored artwork, including Jason’s disguise and the civilian thrower. None used the sideways fallback. The existing field drawings matched across the two runs.
- Ran the seven Fastness battles in the Windows SDL preview with the same checkpoint and random seed. Of 44 paired images, 16 show the revised fallen figures and one adjusts the mage’s label layout. The other 27 images and both final checkpoint files matched byte for byte.
- The desktop comparison uses the game’s combat canvas renderer with recorded campaign states. Direct entry into the Barrowood now requests the existing defender sheet, as Dinyar already did.
- The handheld uses nine 96-pixel cells on one 288 × 288 sheet. The measured Fastness asset peak rose from 9,053,766 to 9,302,598 bytes, an increase of 243 KiB. No physical device timing was measured.
- With the revised top row and contact sounds, the integrated v84 preview passed 318 desktop and 509 native tests, 747 frame checks, 3,789 route checks and 10,267 combat label associations. The 44 Fastness captures include the [gate](gate.png) and [study](study.png). Combined peak assets in this sequence reached 9,333,294 bytes.

The audit still found 45 enemy types with a faded standing appearance in at least one zero-HP state. Some have explicit retreats or other story outcomes. This pass covers the recurring Reclamation defenders and Lencia’s last stand.
