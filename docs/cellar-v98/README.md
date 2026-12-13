# Chapter 55 · The cellar

[The comparison](Cellar.png) shows the landing and the rescue. The five characters originally arrived with two companions on the stair posts. At the bedside, Reese covered 145 of Bob’s 465 opaque sprite pixels through all three lines of dialogue on the scripted route.

The party now walks between the posts. A strip of floor in front of Bob keeps him visible until the rescue finishes. The interaction point sits one tile farther south so the existing 56 px reach works from either side and directly below the bed. Bob, his marker and the dialogue stay in place. The full bedside floor reopens as soon as Bob leaves.

The saved floor mask is unchanged. A leader saved in the strip stays there and can walk south to clear it. A leader saved on a post can step sideways. Existing saves may therefore reopen with the original leader briefly in front of Bob. The other four characters start on open floor.

## Verification

- Both movement engines passed 965 steps each. All five eligible incoming leaders approached from the west, south and east, turned back and returned to the landing. All three tested stair lanes allowed reversals. The story’s in-room lead lock stays intact.
- The same checks covered all 20 legacy positions with each leader, including 100 native in-memory checkpoint reloads. All five characters kept distinct positions. The native blits left Bob uncovered in all 15 approach samples.
- The paired image uses Win64 SDL captures and the desktop canvas field renderer at the same story moments. Normal and reduced-motion runs of Chapter 55 finished with identical checkpoint files before and after. With the new effects included, peak native assets stayed at 7,320,102 bytes.
- The integrated change passed 153 route, input, marker, chapter and continuity checks.
