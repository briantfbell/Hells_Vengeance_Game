# Turning and talking at the same time

On a crowded tile, the D-pad can change what A does. If both buttons land together, the party now finishes the step and shows the new action. Press A again to choose it. When the action stays the same or the party walks into reach from empty ground, a single press still works.

## Longacre church

From the entrance, walk five steps up and one right. When **Talk to Riley** appears, press Up and A together. Previously, this started the locked-door scene. Now the party stops one tile closer and offers **Try the church doors**.

| Starting prompt | Before | After |
| --- | --- | --- |
| ![Talk to Riley](sdl-before/field.png) | ![The door scene starts](sdl-before/action.png) | ![Try the church doors](sdl-after/arrival.png) |

## Angel Knight’s Hill

From the entrance, take ten steps up. At **Ask Riley to point out the spot**, press Right and A together. Previously, Riley launched into a side conversation. Now the party shows **Talk to Riley** and waits for A.

| Starting prompt | Before | After |
| --- | --- | --- |
| ![Ask Riley to point out the spot](sdl-before-hill/field.png) | ![Riley opens an unrelated conversation](sdl-before-hill/action.png) | ![Talk to Riley](sdl-after-hill/arrival.png) |

Both routes used checkpoints earned by playing forward from a Chapter 3 save. Screenshots come from the Windows SDL preview with simulated handheld controls.

## Desktop and controller checks

| Outside the church in Edge | Angel Knight’s Hill in Edge |
| --- | --- |
| ![Try the church doors](church.png) | ![Talk to Riley](hill.png) |

A simulated standard gamepad reached each prompt in Edge. A second press opened the correct scene. On desktop an explicit click still chooses the named destination. The [navigation regression](../../tests/replay-navigation.test.cjs) also covers the bell rope and cellar stairs.

The [native regression](../../native/miyoo/tests/walk-input.test.cjs) walks forward from Chapter 3. It checks the reverse turn too. A tick alone cannot change which action the player has seen. A works on the first frame showing the new prompt.

A separate route probe covered 496 replay states across 165 maps. All 570 interactions were reachable, counting repeat appearances across states. Across 7,264 steps it checked 507 marked approaches, 507 same-action turns, 379 entries from outside reach and 102 switches between competing actions. The tests simulated controller events. Physical button timing remains unverified.
