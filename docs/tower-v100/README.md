# Keeping the tower potion for battle

## What the player sees

After Freya gets J’Mal to cover at Fort Estazano, he has 17 of 35 HP. The other three companions are healthy. The manticore fight starts at the same location. The player can pause here, inspect the shared healing potions and press A to help the only injured ally.

Originally both editions highlighted J’Mal and committed the healing roll. A native example restored him to 24/35, with one potion left. At the next interaction the manticore opening capped him at 17/35, permanently spending a dose for no HP benefit. A second dose can be lost as well. This is a resource trap without a forced defeat in the sampled fights.

The check applies only while waiting for this specific fight, only outside combat, only for J’Mal, and only at or above his scripted starting cap. Existing controls explain “J’Mal starts at half HP. Heal him in battle.” Other injured allies stay eligible. Earlier saves below the cap can still use a dose. The fight, named story potion, enemy stats, healing rolls, quest sequence, and save format remain unchanged. Healing is allowed again during and after the fight. Previously spent potions are not restored retroactively.

## Reproduction

1. Start with the supplied chapter 8 v10 checkpoint. Follow the Fort Estazano objective through reconnaissance, retreat, planning, the return to the fort, invisibility and the ambush. Reach Get J’Mal to cover.
2. After Jason speaks, open Inventory with X. Find Healing potion and press A. On the original version J’Mal is preselected. Press A and note the healed amount and stock.
3. Close Inventory. Use A at Hold the tower against the manticore. Check J’Mal’s HP and the potion count at initiative.
4. After the change, confirm that the explanation is visible and no dose can be spent on J’Mal before the battle. Choose Potion in combat, select J’Mal and confirm the heal.

## Evidence

| Probe | Original | Updated |
| --- | ---: | ---: |
| Unproductive pre-fight doses across 16 seeds, including a two-dose attempt | 17 | 0 |
| Wins with the same starting HP and initiative across 32 paired trials | 32/32 | 32/32 |
| Wins ending with an empty potion supply | 31/32 | 13/32 |
| Total remaining potions across those wins | 1 | 20 |
| SDL example after field action | 24 HP, 1 dose | 17 HP, 2 doses |
| SDL example on entering combat | 17 HP, 1 dose | 17 HP, 2 doses |

The 16-seed supply test uses the native chapter 8 fixture and ten normal chapterInteract routes through directional presses and confirmations. The recorded field checkpoint is resumed separately for each seed. Seed 16 tried two uses and reached 31 HP with no potions before the opening dropped J’Mal to 17. The paired 32-seed experiment includes the attempted pre-fight use, then restarts the same random stream immediately before the encounter in both builds. It checks all initial HP values and the complete initiative order for equality. The native chapterFight control helper spends available specials and heals the lowest ally below half health. These counts describe one policy and encounter.

Edge used the same earned field state validated by the desktop loader in an isolated profile. Its injected standard gamepad states went through the ordinary browser polling and focus handlers. The native image checks used the Windows SDL preview host with current generated campaign, JS and assets in a private copy. No physical handheld measurements were made. The baseline and revised generated native campaign scripts differ only by the new guard after line-ending normalization.

## Matched controls

| Original | Updated |
| --- | --- |
| ![Old desktop target](edge-game-recipient.png) | ![Desktop explains the opening](edge-fixed-recipient.png) |
| ![Miyoo default recipient](sdl-game-recipient.png) | ![Miyoo reserves the dose](sdl-fixed-recipient.png) |
| ![Old dose before combat](sdl-game-dose.png) | ![New dose during combat](sdl-fixed-battle-dosed.png) |
