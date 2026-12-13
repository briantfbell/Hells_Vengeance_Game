# Field prompts during scripted scenes

In Chapter 54, inspect the barn and summon the elementals. After advancing the Chronicle, the handheld still asks for A to summon them as they emerge. It then asks for a search while the building falls. Pressing A cannot start either action yet. Both editions continue to draw a gold diamond during the collapse.

The revision clears the field directions and marker during the action. The Chronicle keeps its Continue cue. Once play resumes the marker points to the ruins, and approaching them offers Search. During dialogue only the existing speaker and special staging rules filter markers. Pressing A during the collapse remains harmless. Inventory, Party, Map and Pause still open and freeze the action, with the same objective and checkpoint on return.

| Scene | Before | After |
|---|---|---|
| Handheld collapse | ![Summon during collapse](sdl-before/bellflower-barn-collapse.png) | ![The collapse unobscured](sdl-after/bellflower-barn-collapse.png) |
| Handheld fade | ![Premature search](sdl-before/bellflower-barn-elementals-fade.png) | ![Agents fleeing](sdl-after/bellflower-barn-elementals-fade.png) |
| Handheld control restored | ![Search the ruins](sdl-before/search.png) | ![Search the ruins](sdl-after/search.png) |
| Browser collapse | ![Diamond on the doorway](edge-before-rise.png) | ![Clear doorway](edge-after-rise.png) |
| Hinji | ![Guard and run legend](sdl-before49/hinji-tavern-escort.png) | ![Guard caption](sdl-after49/hinji-tavern-escort.png) |
| Nidal | ![Narration and run legend](sdl-before60/tathlum-thrall-bait-run.png) | ![Narration](sdl-after60/tathlum-thrall-bait-run.png) |

## Campaign findings

The baseline includes the v97 jail, gate and mounted scenes. The native checks followed one continuous recorded route from boot through Chapter 66 and the party boat, in both normal and reduced motion. The probe grouped consecutive waits with the same interaction, nearest point, targets and dialogue state. It sampled actual draw commands when the state changed. Counts below exclude dialogue, journey cards, roll panels, briefing, combat and player menus.

| Result | Normal | Reduced motion |
|---|---:|---:|
| Scripted waits | 83 on 45 maps | 38 on 21 maps |
| Unavailable A before → after | 70 on 39 maps → 0 | 35 on 19 maps → 0 |
| Samples advertising A | 1,752 → 0 | 196 → 0 |
| Waits with a diamond | 78 → 0 | 37 → 0 |
| Authored captions retained | 2 of 2 | Both actions skip their timed wait |
| Checkpoint writes identical to baseline | 753 of 753 | 753 of 753 |

At the harness’s nominal 30 Hz, 20 invalid A prompts lasted at least one second. The longest included Molthune’s breach (65 samples), Pezzack’s prisoners (61), St. Ilnius’s rite (57) and the Pezzack dragon (55). Two especially misleading waits offered the next action early, Jason’s escape during Bellflower’s rescue (53) and the assassin’s offer at the altar (47). The Barn held Summon for 46 samples and Search for 31. Six one-sample A changes would have been easy to miss.

All ten non-A lines were checked. Two are authored captions emitted by the active scene’s goal function. The guard’s line at Hinji lasts 37 samples and the thrall narration at Nidal lasts 35. They stay at y443 with no controller row at y460. The remaining eight point to upcoming tasks at church watch, the fort twice, Egorian twice, the barn ruins, the Queen’s judgment and the Dinyar cells. They resume when the field becomes available.

## Checks and limits

* The browser already hid the field text. In a desktop replay of the 83 native wait positions and quest states, the targets matched again after control returned. Edge also played Pezzack, Molthune, St. Ilnius and the barn with simulated gamepad input. In each case the marker cleared during the action and returned for the next objective.
* The Windows SDL preview captures used disposable saves in Chapters 49, 54 and 60. Each checkpoint file matched the one from before the change. The 30 Hz measurements count script time. Physical handheld timing is still open.
* To repeat the checks, run the chapter49, chapter54 and chapter60 tests under native/miyoo/tests and the desktop story-continuity suite. During the collapse, check that A cannot restart the summon. Open Inventory, Party, Map or Pause. Closing the menu should return to the same point in the collapse.
