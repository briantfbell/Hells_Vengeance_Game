# Nicolo’s rescue, Chapter 46

The Gray Men stayed on their feet at a quarter of their usual opacity. On the recorded route the first figure remained in that state for about 41 seconds. Two of them could look ready to attack while only one still had HP.

![The second attacker gives ground in both editions, with all three poses enlarged below](GrayMen.png)

The Chronicle says the Gray Men are beaten back. Nicolo wounds their leader before the fight, so that man holds his chest and steadies himself on one knee. The others sit back or lean on one hand. All three leave the lane after the combat. The new sheet uses the game’s original Gray Man as its costume reference. Each slot keeps its own pose regardless of defeat order.

The top row shows the Windows SDL handheld preview. The middle row uses the desktop battlefield renderer at the same stage. The bottom row enlarges the three recovery poses twofold and shows the unchanged lane after the fight.

## Verification in an isolated build

- All 74 encounters completed. All 659 recorded battle states matched the original game logic. The drawing commands for 51 field states with grounded figures also matched. Only the defeated Gray Men changed among the sampled combat actors. The attack poses of the remaining men and Nicolo’s two support frames stayed unchanged.
- Across 3,638 samples, 10,267 enemy-label checks found no overlap or incorrect association. Another 144 combinations of attack phase, acting opponent, support frame and defeated positions checked 216 pairings. The seated and kneeling figures touched the same baseline and cleared Nicolo throughout.
- Chapter 46 completed with normal and reduced motion. The checkpoint and backup matched the original bytes. Seven of the 27 comparison frames changed, each during the retreat.
- The existing support atlas fits all five figures in 96-pixel cells. It loaded once, increasing peak atlas and scene assets by 39 KiB from 8,016,134 to 8,056,070 bytes. The desktop image adds 1,199,559 bytes to the chapter's art group.
- 352 desktop and 580 native tests passed. The full audit checked all 774 registered frames.
