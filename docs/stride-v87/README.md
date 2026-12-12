# J’Mal’s stride

His walk left a visible side-to-side jump at the end of St. Ilnius. The old anchors followed the centers of the cells in `jamal-lore-v3.png`. His body sits a little farther left in each successive cell. Both front steps planted the same boot, and both back steps raised the same heel.

![J’Mal walking through the Inner Temple. Cyan ticks mark his path. The last row shows the chosen correction.](motion-mirror.png)

The new anchors keep J’Mal over the shadow while preserving the original drawing, crop, height and timing of every pose. Only the second contact facing north or south is reflected. His chest straps stay crossed, both arms remain lowered and the loose cloth follows the leading knee. A few shoulder highlights trade sides. Both profile steps keep their original direction. The same corrected standing anchor centers his figure over the native lead selection shadow.

![First step, neutral pose, second step, and the reflected second step at seven times game size](detail100.png)

## Checks

The comparison uses the desktop canvas renderer and Win64 SDL preview at the end of Chapter 65. Four consecutive poses are shown relative to the actor’s position. Cyan ticks mark the centerline used to compare head movement. The comparison does not include a physical handheld test.

| Direction | Original head drift | Centered | Centered with alternating feet |
| --- | ---: | ---: | ---: |
| South | 6.1 px | 0.4 px | 0.5 px |
| North | 4.2 px | 0.8 px | 0.6 px |
| Profile | 2.4 px | 0.4 px | 0.4 px |

Values are the horizontal range of the top eight opaque rows of the head in native 55-pixel walking frames. The desktop regression checks the matching source landmarks. Both editions kept the same party positions, facings and animation times at 20 stops and midpoints across four directions.

The native replays covered the Chapter 2 tannery, Chapter 62 diversion and feast, and Chapter 65 St. Ilnius expedition. All six test checkpoint and backup files matched byte for byte. Peak asset memory stayed unchanged. The preview reported 673 additional bytes of JavaScript memory. No new images, runtime pixel processing, movement rules or combat poses were introduced.
