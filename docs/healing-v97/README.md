# Healing at Valor’s Fastness

In the hall, J’Mal is down at 0/35 and Reese is at full health. On Jason’s turn, choose Mending. Move left from Freya to Reese and open Select or F1. Move right twice to J’Mal. The details now say when healing would revive the target and when a character is already at full HP. Ordinary injuries still show missing HP.

| Action | Before | After |
| --- | --- | --- |
| Select on Reese | ![Mending promises to heal a full target](sdl-before/reese-inspect.png) | ![Reese is at full HP](sdl-after/reese-inspect.png) |
| Mending on J’Mal | ![The target preview only shows missing HP](before-hall-jamal-focus.png) | ![The preview confirms he can be revived](after-hall-jamal-focus.png) |
| Potion on J’Mal | ![Potion previously described ordinary healing](sdl-before-potion/jamal-inspect.png) | ![Potion revives J’Mal](sdl-after-potion/jamal-inspect.png) |

A confirmed Potion restored 6 HP. Mending restored 11 HP. Both used exactly one charge, matching the original seeded rolls. Confirming Reese spent nothing and kept the same turn. The party’s healing rules, dice and stock are unchanged.

<details>
<summary>Late-story exception at the covenant</summary>

A potion cannot reverse the event at the fourteenth stone. The original details contradicted the target panel. Both now explain the same restriction.

| Before | After |
| --- | --- |
| ![Inspection incorrectly promises a heal](before-ritual-jason-details.png) | ![The existing restriction appears in inspection](after-ritual-jason-details.png) |

</details>

## Checks

The hall turn came from the Chapter 14 fixture played forward with seed 4965. Standard gamepad inputs in Edge at 640 × 480 and 320 × 240 verified both the hall turn and the Covenant replay. The native samples used a Windows SDL preview with a simulated D-pad.

A second controller session checked 1,044 turns across 68 battle types. All 2,783 enemy and 3,467 ally selections matched the target named in Details. This included 1,902 full-health previews, 11 story refusals and five chances to revive an ally. Opening and closing Details left the target, HP, charges and turn intact. Physical button timing remains unverified.
