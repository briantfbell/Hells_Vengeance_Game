# The Kantaria patrol

The guards' waiting animation used the same broad stroke as their attacks. They now take individual positions and breathe with feet planted. A new hand-drawn sleeve and low stance distinguish the second guard. The others keep the original open and raised poses. The street patrol waits in the same stance in both editions. The church acolytes retain their original motion.

![Kantaria at combat scale and five moments during a single guard's attack](Patrol.png)

Only the acting guard sweeps forward. The 600 ms sequence lifts through 216 ms, cuts through the existing impact at 372 ms and returns to that guard's own stance at 450 ms. Reduced motion holds contact and omits breathing. The existing downed poses take precedence.

The campaign route included these guards in 18 of 74 fights. Windows SDL completed Chapter 11 in both motion modes and the campaign geometry check passed 10,267 label associations. In the isolated preview, the 40 × 44 sleeve increased peak Chapter 11 asset memory by 5,280 bytes to 9,192,430 bytes. Desktop caches only the poses drawn at each size.

For the three-guard patrol, median elapsed time to draw one frame was 0.92 ms before and 0.99 ms after in Windows SDL and about 0.69 ms in both desktop Canvas runs. These are alternating local samples of 12 batches of 48 frames per version after warmup. They measure software rendering on Windows, without display sync or physical device testing.

## On the street

The patrol used to stand so close together that one guard hid the next. After the change in stance, the three guards still shared 385 opaque pixels, counted in pairs. Spacing them around the eastern stall brought that down to eight. The field diamond sits 12 pixels farther left to clear the nearest guard. Taps at either diamond position still work, including the top and bottom of its bob.

| Windows SDL, earlier | Windows SDL, updated |
| --- | --- |
| ![Three overlapping guards](street-before.png) | ![The three guards are now distinct](street-after.png) |

The interaction stays at (424, 280). A sweep of the entire movement grid on PC and Miyoo found no newly blocked tiles. Four became available. Paired Chapter 11 replays finished in both ordinary and reduced motion with identical main and backup saves.

## Keeping the sleeve in memory

An early build marked the new sleeve as field art. The combat renderer released it at each frame boundary, then opened the same file again. In the full Windows SDL replay, the file loaded 24,738 times. Keeping the sheet with the other combat poses cut that to 17. All 649 captured frames and both checkpoint files were byte-identical. The peak for tracked assets stayed at 10,772,302 bytes.

The ARM route runner now checks the SDL log for a second read of a sprite sheet on an unchanged combat backdrop. It allows dialogue portrait pages to turn over. The check caught the original regression, passed all ten ARM logs from v102 and passed 75 combat backdrop loads in the corrected Windows run.
