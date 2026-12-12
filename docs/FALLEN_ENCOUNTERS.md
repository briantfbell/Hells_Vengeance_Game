# Fallen encounters

The field scenes give each of the 17 figures a specific pose. Three additional Whisperwood crops show the same animals after the party takes the horns. The fourth horn changes during the scripted retreat when the player finishes RECOVER. The story still owns those milestones and the usual saves.

![Before and after at game scale](fallen-encounters.png)

These 640×480 comparisons use unscaled crops from the desktop scene and NPC drawing functions, with reduced motion and the party and interface hidden. The rows compare Whisperwood, Rachikan, the Tathlum cave and, at the bottom, the Dark Rain bear and Sylvestra. Read the old poses on the left and the new poses on the right.

![St. Ilnius archons and horn collection](fallen-archons.png)

The first three rows show the St. Ilnius guardians standing, rotated and grounded. The final row compares the glade immediately before and after collecting the first three horns.

## Shared art

- The chapter NPCs carry a visual slot so sorting by depth cannot exchange two figures. The giants fall slightly outward to keep their silhouettes separate. The outer archons face opposite directions.
- The desktop renderer and Miyoo generator share the crop definitions and widths in `art-test/chapter-engine.js`. Sources and prompts are in [FALLEN_POSES.json](FALLEN_POSES.json).
- Combat keeps three cells per row. Groups of four or five reuse a pose in combat and receive their individual poses in the field. The retreat uses its own narrower cells and stronger opacity to keep the fourth horn visible.
- Miyoo packs the large static field figures in single columns sized for their art. The new poses use the existing atlas names and require no runtime rotation.

## Verification

Run `node --test tests/fallen-poses.test.cjs` from the project root. After generating and baking the Miyoo assets, run the same command from `native/miyoo` for the native checks. The chapter 28, 51, 60, 61 and 65 suites cover the encounters and checkpoints. The native geometry census checks enemy labels against actual packed sprite pixels.
