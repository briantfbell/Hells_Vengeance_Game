# Gameplay and save checks for v77

## Browser comparisons

These 640 × 480 captures come from a clean Edge profile with reduced motion enabled. Both runs used the same synthetic checkpoints. The earlier build includes the local load-screen wrapping change preserved in `4fb960d`.

| Action | Before | After |
| --- | --- | --- |
| Click the on-screen Menu button | [![Controls open with clipped help](playability-v77/before-pause.png)](playability-v77/before-pause.png) | [![Pause opens with all twelve actions](playability-v77/after-pause.png)](playability-v77/after-pause.png) |
| Choose Load game with four long location names | [![Slot names run across the next row](playability-v77/before-title-slots.png)](playability-v77/before-title-slots.png) | [![Every full name fits its own row](playability-v77/after-title-slots.png)](playability-v77/after-title-slots.png) |

The mouse handler had passed the pointer event as a menu name. The resulting unrecognized view displayed the Controls text in a narrow strip. The new handler opens Pause. In the load menu, the longest sample previously required 34 pixels in a 20-pixel row. The revised panel fits each tested scene name within its 22-pixel button interior.

## Save recovery

- Load and overwrite previews show the chapter, location, preferred leader, HP and potion stock. Cancel starts selected. If another tab changes the slot before confirmation, reopen the slot and review it again.
- A denied or full browser store keeps the latest checkpoint available in the current tab for Retry and Export. **Export before closing or reloading the tab.** A manual save stops if the new checkpoint cannot be written.
- Loading a slot, importing, restoring and replaying prepare the destination artwork before replacing the active checkpoint. Failed replacement rolls back the recovery copy when browser storage permits it.
- The Miyoo pause menu cannot force a save during a scripted delay or write an abandoned campaign from the main menu. Existing file formats and native recovery paths are unchanged.

## Exploration

A short D-pad turn during a step now carries into the next tile. The most recent direction takes precedence, and movement continues along the free axis at a blocked corner. A confirmed interaction wins over a turn. Pausing clears buffered input. A follower waiting for an occupied destination avoids a full path search each frame.

The desktop renderer keeps world positions when combat begins. A fight no longer moves the party to the arena's map coordinates during the aftermath. Both builds measure the opening conversation from Viggo's feet. In Pezzack, El Guapo leads the staged ambush even if J’Mal is the preferred leader. The browser party panel opens on the active actor and locks equipment for absent companions.

## Verification

- The browser regression suite exports and decodes all 496 replay starts. From each start it verifies passable, distinct party tiles and checks that each visible prompt and quest marker can be selected from a connected tile. Four replay starts were moved clear of the captain in Corentyn, J’Mal in Egorian and Bob in Vyre. This check samples the actors at scene entry.
- Isolated Edge runs confirmed Cancel defaults, slot replacement and loading, a downloaded export with storage denied, and recovery after deliberately failing the Western Star art request and then retrying. A Pezzack checkpoint with J’Mal preferred opened on El Guapo and blocked Freya's equipment.
- Run `npm test` from the project root for the desktop suite. After preparing the native assets and campaign bundle, run `node --test native/miyoo/tests/walk-input.test.cjs` for the controller and save boundary regressions.
- These browser and Node checks use temporary progress. See the release audit for native executable and device coverage. Physical D-pad rollover, battery interruption and real SD-card timing still warrant direct testing.
