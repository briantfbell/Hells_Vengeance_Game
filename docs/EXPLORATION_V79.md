# Exploration and party movement in v79

## The first walk through Kintargo

These 640 × 480 screenshots show the same desktop inputs, Freya leading, in the handheld layout with reduced motion. They compare a saved copy of the previous desktop engine with the revised one.

| Scene | Before | After |
| --- | --- | --- |
| Kintargo street | ![The five heroes stand in a single column](exploration-v79/prior-street.png) | ![The company spreads across the street](exploration-v79/after-street.png) |
| Click the Silver Star bell rope | ![The stairs prompt appears after clicking the rope](exploration-v79/prior-rope.png) | ![Examine bell rope appears at the destination](exploration-v79/after-rope.png) |
| Hold Up toward Viggo | ![The leader covers Viggo and the company forms a column](exploration-v79/prior-viggo-manual.png) | ![Viggo remains visible and the altar prompt is active](exploration-v79/after-viggo-manual.png) |

Clicking the rope at screen position (582, 156) previously stopped at (536, 136), where the stairs won the interaction prompt. The revised route ends at (568, 136). Two quick Left taps reach the stairs. When click areas overlap, the closest point wins. This also makes Riley’s optional hill conversation selectable by clicking him directly.

The tile at (312, 152) is reserved while Viggo stands at the altar. Holding Up stops at (312, 168). His feet stay at (312, 136) and his conversation radius stays at 56 pixels. A checkpoint already on the reserved tile can start the fight or walk away. Victory releases the tile. The map geometry, save format and encounter branches are unchanged.

## Shared movement rules

The browser and Miyoo use the same placement and movement functions. They keep the selected leader and story roster. Solo scenes and the fixed Pezzack pairing keep their original entrance rules. Scripted poses can still move actors after placement. Only the leader’s position belongs to the save.

On arrival the game checks connected floor cells within eight steps of the leader. It favors a staggered group with room for each 55-pixel body, giving doors, walls and people extra clearance. It keeps the original trail when there is too little connected floor.

Each leader step gives a follower four neighboring tiles and the option to wait. The party can close up in a narrow aisle, then spread out as space opens. A distant follower can search four steps for a way back to the recent trail and take up to three extra steps after a long walk. Short overlaps can still occur while characters pass each other. The planner does no repeated route search at rest.

## Verification

- Compared all 496 replay starts across 165 maps. Both editions agreed on party positions, visible interaction IDs and the initial nearest prompt. All 507 objective diamonds fit within the map, including Jaquen’s marker at the top of Guard’s Lane.
- Checked 570 visible desktop interaction points at their centers. Previously 25 approaches led to another prompt and one click selected a neighboring point. All now select the intended point immediately or at the route destination.
- Estimated party overlap using the alpha masks of the common desktop walking frames at the recorded world positions. The number of starts with no overlapping party pixels rose from 68 to 432. No hero lost more than a quarter of their visible pixels at any start, down from 161 affected starts. This estimate excludes special story poses and scenery.
- Sampled 684 leader steps over 14 outward and return routes at 30 updates per second. Estimated moving overlap fell from 7.11% to 3.11% on desktop. Frames with coincident feet fell from 110 to 17.
- Walked 7,022 leader steps on 148 maps with companions in each edition. At step boundaries there were no blocked destinations, skipped tiles or duplicate party positions. Simulated native controls also completed the full 66-chapter route. These checks used the browser and the native JavaScript harness.
- Confirmed holding Up while pressing the interaction button starts the original Viggo fight. Repeated the fight from a checkpoint on the old approach tile in both editions.

Run the focused regression tests from the repository root with the native campaign data regenerated from the current source.

```sh
node --test tests/exploration-controls.test.cjs tests/replay-navigation.test.cjs tests/story-continuity.test.cjs native/miyoo/tests/interaction-spacing.test.cjs native/miyoo/tests/quest-marker.test.cjs native/miyoo/tests/followers-postcombat.test.cjs native/miyoo/tests/walk-input.test.cjs
```
