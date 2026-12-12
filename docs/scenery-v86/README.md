# Keep the cast in view

The handheld drew six pieces of scenery after the characters. An opaque arch covered the escaping prisoner, the ruined altar cut off heads and two large fades erased entire groups. These effects now use the desktop drawing order. The execution spells in Egorian still play in front.

| Earlier Windows SDL frame | After changing the drawing order |
| --- | --- |
| ![Sethic farm before](farm-last-before.png) | ![Sethic farm after](farm-last-after.png) |
| ![Bellflower barn before](barn-last-before.png) | ![Bellflower barn after](barn-last-after.png) |
| ![Pezzack prisoners before](gate-flee-before.png) | ![Pezzack prisoners after](gate-flee-after.png) |
| ![Illusory cabin before](pale-show-before.png) | ![Illusory cabin after](pale-show-after.png) |
| ![Ruined altar before](grotto-field-before.png) | ![Ruined altar after](grotto-field-after.png) |
| ![South Road before](cavalry-road-470-before.png) | ![South Road after](cavalry-road-470-after.png) |

The instrumented route sampled 1,584 frames over 34 combinations of effects and scenes. All six new tests failed on the earlier order and passed on the revision. The six seeded frames kept all 608 drawing commands and arguments. Each matched run saved the same data. Two complete runs also agreed on 1,396 dialogue and journey events, the final checkpoint and its backup.

These 640×480 frames isolate the drawing order change. The South Road image precedes the subsequent flame artwork. Hardware timing is untested.
