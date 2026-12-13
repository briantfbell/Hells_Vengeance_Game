# The Tathlum journal on PC

Open **Pause → Current quest** after El Guapo’s scouting report and the plan review. Choose **Tathlum journal** for the three notes or **Planning maps** for the ten reference layouts. The plans describe what the company intended. The story still closes on the party boat.

The old pause menu put a full-width selection grid beside a text column that had no remaining width. The updated menu stacks the paragraphs above the controls. Back returns to the note or map you were reading. Following a passage changes the current map, so Back selects the room you just visited.

| Earlier | PC v100 |
| --- | --- |
| ![The missing Egorian note](before-note.png) | ![Both original paragraphs](after-note.png) |
| ![Clipped map instructions](before-list.png) | ![Ten maps and visible directions](after-list.png) |
| ![Show paths is highlighted at a doorway](before-passage.png) | ![Use passage is highlighted at the doorway](after-passage.png) |

When a stop is nearby the highlighted action now agrees with Enter or gamepad A. Where no stop is in reach, movement stays on the map. Toggle paths with I or gamepad X on interactive maps. Mouse and touch controls still work.

Edge passed 690 layout and focus checks at ten combinations of viewport size and browser mode, including [a 320 × 240 controller view](narrow.png). Keyboard, simulated gamepad and touch events exercised moving, toggling paths, crossing the library passage and returning to the map list. [Regression tests](../../tests/replay-navigation.test.cjs) also cover Back after a failed map load.
