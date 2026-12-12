# A new target needs a new press

In the Armory, press Right, hold Down on Potion and press Enter. Two keyboard repeats used to move J’Mal’s selection through the party. Pressing Enter spent the potion on Jason and left Freya hurt. The browser now keeps Freya selected. Releasing Down and pressing again still moves to the next person.

| Original | Revised |
| --- | --- |
| ![The held key moved the cursor to Jason](before-held.png) | ![Freya stays selected](live-held.png) |
| ![Holding Right skipped to Ranger 1](before-enemy.png) | ![The controller keeps Dent selected](live-enemy.png) |

* A held direction repeats within the list where it started. Changes of menu, combat turn or selection mode stop the repeat. Losing focus clears held input. Checks also cover Pause to Inventory, F1, initiative, and the planning maps.
* Two Enter presses reaching the browser before its next frame used to commit an unseen target. Confirm now waits for the active recipient to appear. Changing the recipient, reopening the command or returning from inspection requires a fresh view. Guard, Phase and Smoke still act directly.
* Edge used isolated storage, simulated standard controller buttons and keyboard input. The Armory test confirmed the injured Freya received one potion. A separate test queued a selection and confirmation between frames, then confirmed on the following frame. Exactly one potion was spent. Direct enemy taps and rapid, opposing direction taps also worked.
