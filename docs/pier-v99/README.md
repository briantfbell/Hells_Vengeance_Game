# Chapters 2 and 37 · Remesiana’s pier

The old walking area extended over the water on both sides of the diagonal boards. At each landing, Draymus’s feet hung over the sea and El Guapo stood on the cargo. Reese also stood on a post during the second visit. The party can now step ashore between the lamp, the crate and the mooring posts. Both chapters keep the leader at (520, 280), along with the original scenery, departure scene and story objectives.

The pier uses eight rows of walkable planks and paving. The saved floor mask stays intact. At any of the 35 affected positions, a returning leader keeps the original tile and can walk back across the row to the nearest usable surface. The other characters start on clear ground.

The tighter approach exposed a companion getting stuck behind another at Florio’s corner. In these two harbors a companion can retry a blocked step and has up to six extra attempts while still more than eight tiles away. This keeps the existing follow distance. Other maps retain their previous limits.

![Remesiana before and after landing, and as the party approaches Florio](Pier.png)

## Verification

- The desktop field renderer and Win64 SDL preview show the same landing and approach. The desktop and native movement tests produced identical position traces across 1,683 steps each, including 385 legacy positions with different leaders, 44 reversals and 20 lead switches. Chapter 37 keeps its original leader lock.
- The native movement checks covered 51 starts, westbound walks and round trips at both speeds with full-tile, 30 Hz and 60 Hz updates. All 612 trials settled within eight tiles. The existing idle test still recorded zero collision calls after the party settled.
- The two chapters completed in standard and reduced-motion mode. Final checkpoint hashes matched before and after for each chapter. Peak SDL asset use remained 6,856,176 bytes for Chapter 2 and 6,793,908 for Chapter 37 on the earlier sound bank.
- All 634 native tests and 384 desktop tests passed. The desktop audit and native geometry census reported no issues.
- Repeated the comparison with the current 40 sound effects. All 1,035 integrated tests passed. Only 24 of the 91 paired captures changed, all at Remesiana. Both checkpoint files matched in all four runs. Peak assets remained 6,929,958 and 6,867,690 bytes respectively.
