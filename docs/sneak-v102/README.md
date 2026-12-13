# Reading J’Mal’s Sneak Attack

**+1D6** means the selected foe took a hit this round. J’Mal rolls the extra die if he lands his attack. **BASE** means he’ll deal the skill’s ordinary damage on a hit. Either choice of target spends one charge when you commit, even if he misses. You can switch targets or back out for free.

The command follows the selected enemy. The Details view explains the condition, and the target preview still shows HP, AC, the attack roll, damage and the enemy’s plan. A miss by a teammate, an injury from the previous round or a hit on another enemy cannot unlock the bonus.

## Fort Arego

Freya hit Viona for 7. When J’Mal’s turn came up, his skill qualified against Viona. Moving to the untouched paladin removed the extra die. Switching back to Viona and confirming dealt 9 plus 5 from the bonus die. Both editions gave the same results.

| Moment | Before | After |
|---|---|---|
| PC, Viona selected | ![The card shows only base dice](pc-ready-before.png) | ![The card shows the extra D6 above the base dice](pc-ready-after.png) |
| PC, switched to Paladin 1 | ![Only the arithmetic changed](pc-target-before.png) | ![No bonus appears alongside the damage and the sword cut remains visible](pc-target-after.png) |
| Miyoo, switched to Paladin 1 | ![Damage preview lacks a bonus explanation](miyoo-target-before.png) | ![No bonus appears above the same enemy plan](miyoo-target-after.png) |

## Saving the last charge

In a second replay J’Mal had one charge left. After a teammate missed in round seven, he used Attack. In round eight a teammate hit the same foe. The command showed when the last charge could add damage.

| St. Ilnius | Before | After |
|---|---|---|
| Round seven | ![One charge after a miss](miyoo-miss-before.png) | ![Base damage while the target has taken no hit this round](miyoo-miss-after.png) |
| Round eight | ![One charge after a hit](miyoo-hit-before.png) | ![An extra D6 against the same foe after a hit](miyoo-hit-after.png) |

## What the checks covered

In 4,680 simulated encounters from Chapter 30 onward, a tactic that spent available skills used 1,828 of 3,442 Sneak Attack charges when Attack had the same hit roll and damage dice. In 650 cases it was the last charge.

Two longer routes carried health and resources between encounters. Each tactic used the same 250 starting seeds per route, focused on the first living foe and prioritized healing under 45% HP. The second tactic saved the charge when the bonus was unavailable and Attack offered the same dice.

| Route | Bonus rolls using skills first | Bonus rolls saving charges | Routes won with each tactic |
|---|---:|---:|---:|
| Barrow through the Covenant | 278 | 517 | 250/250 |
| Dinyar through St. Ilnius | 451 | 748 | 249/250 |

These figures compare two play styles. Repeating either one with the new display produced the same results as before. A controller replay of the losing route restored health, supplies and J’Mal’s last charge on Retry, then cleared the fight. The checks used Microsoft Edge and the Miyoo game code running in the Windows SDL preview with simulated button events.
