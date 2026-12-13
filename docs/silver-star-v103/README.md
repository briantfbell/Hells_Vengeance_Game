# The Silver Star and its bell rope

This page shows the Kintargo mission and its aftermath.

## Finding the stairs

Examine the rope in the far corner of the shop and choose **Leave the rope intact**. The party knows where the stairs are. The gold diamond now marks them. From the spot shown here, tap Left once to reach **Descend to the temple**.

The nearby action still says **Examine bell rope** while you stand at the rope. You can change your mind before the fight, even after walking downstairs and coming back up. Asking the shopkeeper about the cellar also points the way down.

| View | Before | After |
| --- | --- | --- |
| PC, after leaving the rope intact | ![The objective asks the player to decide again.](pc-field-before.png) | ![The diamond moves left to the stairs while the rope stays in reach.](pc-field-after.png) |
| Handheld, same position | ![The map directs the player to close it and examine the rope again.](handheld-map-before.png) | ![The map points left toward the temple stairs.](handheld-map-after.png) |

## Returning after the fight

Take Viggo’s scimitar at the altar. Equipping it leaves the false-trail rapier in the bag until you plant it. If you go upstairs, the map leads back to the unfinished task. Examining the rope or threatening the shopkeeper after victory can no longer change how the bell was handled.

| View | Before | After |
| --- | --- | --- |
| Handheld, scimitar equipped | ![The map still asks for the scimitar after Freya equips it.](handheld-loot-before.png) | ![The remaining task is to plant the false-trail rapier.](handheld-loot-after.png) |
| PC, upstairs again | ![The map points back to the rope after victory.](pc-return-before.png) | ![The marker points to the stairs back to the altar.](pc-return-after.png) |
| PC, examining the intact rope | ![The pre-fight choice reappears.](pc-revisit-before.png) | ![The rope is still. No new bell decision appears.](pc-revisit-after.png) |

## Play checks

- Edge ran the opening from a clean start using keyboard and simulated standard gamepad input. Continuing after a reload preserved the decision to leave the rope intact. The party could still cut it before the fight. The gamepad run continued aboard the Western Star.
- The Windows SDL preview used scripted button presses through the handheld input handler. Cutting the rope, leaving it intact and failing the intimidation check still brought one, two and three zealots respectively. Revisiting the rope before combat preserved both intimidation outcomes. The party could also return upstairs before combat and change its mind about an untouched rope.
- An older checkpoint from upstairs after the fight had no record of discovering the stairs. It loaded with Freya’s scimitar equipped and the stairs marked. Opening the map left the checkpoint bytes unchanged.
- The longer SDL route continued through Chapter 3, including the scimitar’s disposal, J’Mal’s new daggers and the payroll handoff.

In an older pre-fight save, the game may have no way to tell that you left the rope intact. Examine the rope again, ask about the cellar or take the stairs to update the marker.

The handheld captures come from the 640 × 480 Windows SDL preview. They do not measure physical Miyoo hardware.
