# Reading the enemy’s plan

A combat forecast now follows the wounded, the fallen and the allies still standing. You can inspect a foe before confirming a command. On the handheld, press **Select** for the full plan.

## Chapter 7 at the church

Allamar can channel energy to restore up to 5 of her own HP and still strike with the spiritual sword. **Heal + sword** shows both parts of her plan on even rounds while her target is standing. The full plan names her target and explains the healing limit.

| Targeting Allamar | Before | After |
| --- | --- | --- |
| PC | ![The plan shows the spiritual sword.](pc-channel-before.png) | ![The plan shows healing and the sword, with J’Mal as the target.](pc-channel-after.png) |
| Miyoo | ![The target view mentions only the sword.](miyoo-channel-before.png) | ![The target view shows both actions.](miyoo-channel-after.png) |

[Inspect Allamar’s plan on the handheld](miyoo-channel-details.png)

<details>
<summary>Chapter 58 spoilers and example forecasts</summary>

A foe whose target has fallen keeps that target. The attack is skipped if the target is still down when the foe acts. An available support move can still resolve first. The forecast updates after a revival and shows **Done this round** after the turn is spent.

A rogue cleric can mend another wounded ally. Once it stands alone, its plan shows only the attack. It cannot use Mend on itself.

| At the covenant | Before | After |
| --- | --- | --- |
| After the opening spell on PC | ![A rogue cleric plans to hit Jason.](pc-down-before.png) | ![The plan shows the attack will be skipped while Jason is down.](pc-down-after.png) |
| Last cleric on Miyoo | ![An isolated cleric offers Mend as a possibility.](miyoo-solo-before.png) | ![The last cleric has a mace strike planned.](miyoo-solo-after.png) |

</details>

## How it was checked

The combat survey used 180 seeds for each of 70 rolled encounters. Across the 180 Allamar fights, she channeled 191 times. At the covenant, 326 player decisions came with a lone cleric considering its next move on an even round. The updated plans reflected these cases without changing combat stats, rolls, resources or turn order.

Edge and the Windows SDL preview used the same seed for each before-and-after pair. The PC replays and handheld checkpoints have different starting supplies. The checks compare outcomes within each edition.
