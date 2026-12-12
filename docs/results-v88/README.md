# A second result has room to breathe

Two actions can follow each other closely enough to put a damage or healing value directly over MISS. A second result now stays on its own line, even after the first disappears. Enemy results start lower to leave the face and point of contact visible. The small native font has a two-pixel outline, so there is also room for that outline when two results appear together.

| Before | v88 |
| --- | --- |
| ![Six damage drawn over MISS](before.png) | ![Nicolo follows up against Gray Man 3](after.png) |
| ![The heal covers the miss](before-heal.png) | ![Allamar recovers five](after-heal.png) |
| ![The dragon breath touches the value](before-guard.png) | ![J’Mal loses four after guarding](after-guard.png) |

These full frames come from seeded Windows SDL previews. The Dinyar comparison also shows the [regional palette](../battle-color-v88/README.md). The original spell and potion effects can still cover part of a character briefly.

## Desktop

The desktop game already has room above the party. It keeps those positions and changes the enemy results. These paired crops isolate the change on the same Canvas battlefield.

![Desktop hit, miss and recovery, old and revised](desktop.png)

## Verification

The layout trial sampled 7,140 readouts across the full battle route. All 1,390 result events kept their original timing. The integrated game was replayed in Chapters 7, 46, 57, 64 and 65, plus reduced motion in 46 and 57. Compared 303 frame pairs. All 14 primary and backup files matched. Results still last 850 ms on native and 900 ms on desktop. Damage, healing, attacks, sounds and dice outcomes are unchanged.
