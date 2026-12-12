# Pezzack, Chapter 2

After the quay ambush, take one step up toward the ship and stop. El Guapo and J’Mal used to land on the same tile at (520, 216). Only J’Mal remained visible until the next step.

![Before and after turning back on the quay](PezzackPair.png)

Chapter 2 fixes the party order for this sequence. Both editions now retain that order and apply the existing walking formation to the pair. El Guapo still goes into the ambush unarmed. J’Mal can now move beside him on the quay. The selected leader resumes command on returning to the ship.

## Verification in an isolated build

- Across 555 combinations of approach and return tiles and 384 direction changes, the desktop and handheld traces matched on all 41,955 samples at 30 Hz and 77,409 at 60 Hz. The number of sampled stops with both party members sharing a tile fell from 653 to zero in each run.
- The full route audit recorded 5,800 field samples outside the public discharge square. Only J’Mal’s position or facing changed, in 14 samples of this sequence. The other 5,786 samples were identical.
- Thirteen moments from the sequence were checked in both editions. The handheld comparisons ran in the Windows SDL preview and the desktop comparisons ran in a canvas harness. Both test saves stayed byte-identical. Peak native scene assets stayed at 6,361,830 bytes.
- No additional art or atlas is required.
