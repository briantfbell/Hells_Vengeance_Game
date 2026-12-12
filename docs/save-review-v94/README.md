# Review a replacement before writing

A single gamepad sample could overwrite a save from Cancel. With Chapter 19 active and Chapter 21 in Slot 4, Right and A moved the cursor and replaced Slot 4 before the player ever saw Replace selected.

| Right and A in the same frame | Waiting for a fresh A |
| --- | --- |
| ![Original SDL preview showing Slot 4 overwritten](old.png) | ![SDL preview still reviewing the Chapter 21 slot](guarded.png) |
| [Original browser](before.png) | [Browser after the fix](after.png) |

[An intentional A on the next frame still saves](accepted.png). The original data moves to the backup. The game keeps its existing checks for changed slots and failed writes.

## Reproduction with disposable saves

1. Use a Chapter 19 checkpoint with four occupied slots from Chapters 18 through 21 at the Falco Residence.
2. On desktop, Continue, open Pause, choose Save game and select Slot 4. On native, Continue, press Start and Y, move Down three times to Slots, press A, Up and X.
3. With Cancel selected, send Right and A together. Replace should be highlighted and the files should be identical. Wait for the selection to appear and press A again to accept.
4. Repeat with Load and New Game. On desktop also check file import. After highlighting the affirmative button, send Down, Right and A in one sample. The selection briefly leaves the button and returns to it. That still requires a new confirmation.
5. Try Back and A together, or drop focus during the native input batch. Neither should write a file.

## Which slot will Enter open?

| Pointer over Slot 3, Slot 1 selected | One gold outline after the change |
| --- | --- |
| ![Both slots outlined](slots-before.png) | ![Only Slot 1 outlined](slots-after.png) |

Across 48 desktop handoffs between mouse, touch, keyboard and gamepad, ten double outlines and four missing selections fell to zero. Direct clicks and taps still work.

## Controls tested

Edge preserved progress in seven rapid return-to-focus cases, including double Tab and a diagonal direction with A. The next deliberate confirmation worked. The [desktop tests](../../tests/replay-navigation.test.cjs) also cover held input, hidden frames and lost focus.

The [native tests](../../native/miyoo/tests/storage-interface.test.cjs) distinguish an update tick from a drawn choice. A positive selection must appear, and the write waits until the end of that input batch so Back, Y, motion or loss of focus can cancel it. The [SDL event injector](../../native/miyoo/tests/sdl-focus.js) ran through the Windows host with disposable slots. Physical button timing remains unverified.
