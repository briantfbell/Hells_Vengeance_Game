# Equipment and injury checks

| Choice | Before | After |
| --- | --- | --- |
| Healing after Viggo | ![J’Mal can be selected at zero HP](before-temple.png) | ![Injury explained in the item panel](after-temple.png) |
| Freya before the duel | ![The menu offers to equip the naginata](before-pale-duel.png) | ![Freya's duel condition appears next to the comparison](after-pale-duel.png) |
| After the duel | ![The item can be equipped](before-pale-loot.png) | ![The weapon can still be equipped](after-pale-loot.png) |

The original temple scene has the party carry J’Mal out on a stretcher. Checking Inventory at that point used to spend a potion on him. Now the original injury prevents him from drinking at zero HP through the rest of that scene. Mending in combat, potion use for other party members and recovery at the safehouse still work. A legacy checkpoint that already restored J’Mal’s health keeps that health.

Freya draws her sword when she summons her plate. The [recorded duel](../pale-ball.md) specifies a katana. Previously she could switch back to the naginata at this point, save that choice and have it silently undone in combat. The new item panel explains when she can change gear. The test also restores an older checkpoint with the naginata equipped, completes the solo duel, equips the naginata afterward and checks Challenge’s D8 after reloading.

The screenshots are from 640×480 Edge in handheld display mode. The control checks use the actual desktop and native campaign code with isolated saves. In a separate comparison, both editions agreed on the party, inventory, combat stats and skill availability at 496 replay starts and 641 native save states. The comparison covers usable actions and equipment. The native checkpoint may retain a dormant Mending count after Jason loses access to it. Neither version offers the ability.

After generating the native campaign, run `node --test tests/replay-navigation.test.cjs native/miyoo/tests/player-interface.test.cjs`.

## Healing during combat

| A full-health target | Mending an injured ally |
| --- | --- |
| ![A blocked healing confirmation with both potions still available](heal-potion-full.png) | ![Mending can still restore J’Mal in the scripted fight](heal-mend-suggested.png) |

In the temple, Jason could spend a potion or a Mending charge on Freya at 38/38 HP. Her health stayed at 38 and Draymus took the next turn. The old warning still offered confirmation. Now the selector keeps an eligible, wounded ally or suggests the eligible companion with the lowest health percentage, breaking ties in party order. The D-pad can still inspect everyone. Confirming a full-health ally leaves the target screen open. The player can choose someone else or back out.

With the same seeded initiative in Edge and the native input harness, Jason kept his turn and the next random roll when targeting Freya at 38/38. In the potion test, the initial suggestion skipped J’Mal and selected Draymus at 13/26. One potion raised him to 19. In the Mending test, J’Mal could receive the spell. He recovered from zero to 10 HP and spent one of Jason’s two charges.

The tests exercise action selection, rejection and real healing. The older animation test now wounds its recipient first and checks HP recovery.

## Church entry on the native display

| Immediately after returning from Inventory | With the old refusal cleared |
| --- | --- |
| ![Old equipment refusal still covers the top edge](native-stale.png) | ![Location, actor and round remain visible](native-heal.png) |

In the Windows SDL preview, a refusal from the item menu once covered the chapter heading and J’Mal’s turn for four seconds. Closing the player menu in battle now clears its temporary feedback. Persistent checkpoint errors still take priority. The combat profile checks both cases of interest here. The message clears, and a confirmation on full-health Freya leaves the original turn, supplies and random seed unchanged.
