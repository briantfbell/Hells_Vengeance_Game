# The Angel Knight at Dusk Square

The first opponent in Chapter 6 can remain on screen for nearly sixteen seconds after dropping to zero HP. Her old standing pose faded into the background, making it hard to read who could still fight. The new pose keeps the visor closed, one knee down and the sun shield upright. The two rioters use the matching kneeling and seated figures from the existing subdued sheet. All three remain visible at 80% opacity. The rioters can flee, and the scripted charge and unmasking still play as written.

[Battle comparison](AngelKnight.png) shows native reduced motion above the desktop battle view. The 80 × 66 knight silhouette leaves space for the damage value in both modes. The three poses use duplicate idle cells in the existing Chapter 6 combat atlas. Native peak assets stayed at 7,429,382 bytes in the Chapter 6 SDL route. Desktop adds one 1.58 MiB PNG, loaded alongside the relevant chapter art.

## The shared source sheet

[Crop comparison](Sunburst.png) shows where the upper row of the creature sheet included the bottom row’s gold rays. Adjusting the bounds of all three idle frames restores the crest above the visor and removes the slivers under the Ash House guardian. Dialogue portraits and the underlying sheet stay intact.

[Guardian comparison](AshFacing.png) isolates the facing adjustment after the crop repair. The guardian now watches the entrance as in the desktop edition. Both renderers draw it ten pixels to the left, clear of the arriving companion. Its footprint and interaction remain centered at x = 240. The eight campaign visits and all six replay entrances put the leader on the right. Three approaches on foot reach the guardian at x = 280. As before, walking behind it into the small western alcove can put a companion in front of it. Its gaze stays on the entrance.

## Checks

- 367 desktop and 605 native tests passed with all three changes. The asset audit checked 778 frames. The combat census checked 10,267 label associations across all 74 battles.
- 144 attack and defeat variations across motion settings placed all three figures at the same baseline. The sampled numbers and labels cleared the downed figures.
- 79 paired SDL captures covered ordinary and reduced motion in Chapter 6. All 36 changed pictures belonged to the masked appearance or the encounter. The reveal, checkpoint and backup matched the original in both runs.
- The native guardian retained every pixel of each mirrored frame. In the first on-screen conversation the final placement preserved all 879 actor pixels, compared with 750 after the crop repair alone. The stock Chapter 2 route passed.
- Desktop views came from the game’s rendering code using a canvas harness. Handheld views came from a private Win64 SDL preview at 640 × 480. No physical handheld was used.

## Artwork

The native build bakes [the new pose](../../art-test/angel-knight-braced-v1.png) and the corrected crops into three existing sheets, `chapter-2-world`, `chapter-6-world` and `chapter-6-combat`.

The new knight pose was generated with OpenAI’s built-in image generator using the project’s own `lore-creatures-v2.png` as its costume and style reference. The complete prompt is included in [AngelKnight-prompt.txt](AngelKnight-prompt.txt).
