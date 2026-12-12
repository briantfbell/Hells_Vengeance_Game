# Choosing a target at St. Ilnius

| Before | After |
| --- | --- |
| ![The gamepad spends Phase before its card appears](before-phase.png) | ![Phase remains selected with all five charges](after-phase.png) |
| ![Down leaves the enemy list and selects Guard](before-down.png) | ![Down keeps focus on the list and selects Statue 2](after-down.png) |
| ![A right-click attacks the fifth statue](before-right-commit.png) | ![The preview stays on Statue 3](after-right-commit.png) |

## Reproduction on the desktop branch

1. Use the chapter 64 checkpoint in a disposable profile. Seed 48278 gives J’Mal the first turn. Move down to Guard. Press Left and confirm in one controller sample. With Smoke and Potion depleted, the highlight reaches Phase. Wait through a held confirm, release it, then press once more. The charge count should go from five to four on the fresh press only.
2. Focus the enemy list and press Down. Statue 2 becomes the selected target. Enter, Space and arrows belong to the focused list. The E shortcut still selects an action.
3. In Attack, preview Statue 3. Right-click or middle-click Statue 5. The turn should remain open. A left click on Statue 5 should switch targets and attack.

These are offline Edge captures from the game with a simulated standard controller and automated mouse and keyboard. The mobile viewport accepted a primary tap and ignored a second pointer. Twenty additional input checks covered held directions, explicit shortcuts and spent resources. The [native SDL check](../commands-v87/README.md) covers the equivalent button sequence separately. Physical controllers and Chrome remain untested.
