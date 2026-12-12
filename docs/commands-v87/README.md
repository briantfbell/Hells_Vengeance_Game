# Showing Phase before a charge is spent

| Before | After |
| --- | --- |
| ![An unseen Phase fires immediately](before.png) | ![Phase is highlighted with five uses left and a description](after.png) |

At St. Ilnius, J’Mal can reach a first turn with only Attack, Guard and Phase available. One tap left from Attack can skip three exhausted commands and land on Phase. When SDL delivered Left and A together, the last visible prompt was **A Target** but the game used Phase. The resulting turn took a charge and handed control to Reese.

The handheld now waits for a visible selection before accepting a newly selected Guard, Smoke or Phase. The next A acts immediately. Movement and A in one poll can still open a target preview. Paused time does not satisfy the display check. Scripted actions retain their original behavior.

## Reproduce

Start with a private copy of the chapter 64 checkpoint and seed 48278. Advance through Bruce’s scripted scene to the statues. Supply Left and two A taps in one SDL poll. The Windows SDL captures above use the same event shim as the [ARM test](../../native/miyoo/check-focus.sh) and its [input sequence](../../native/miyoo/tests/sdl-command.js). The prior runtime failed the check. The new runtime kept all five charges and the turn. One fresh A started Phase and spent one charge. The event shim is test-only.

A separate Windows SDL replay held A with three repeated keydown events before release. It also left the command unspent. The input survey covered 1,053 command turns across 71 encounter types. A physical D-pad check on Onion OS remains open.
