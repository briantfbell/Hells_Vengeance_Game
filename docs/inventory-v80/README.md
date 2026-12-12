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
