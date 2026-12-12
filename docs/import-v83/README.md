# Reviewing a browser save

| Before | After |
| --- | --- |
| ![The old import dialog defaults to importing](original-import.png) | ![Cancel is selected and the backup change is explicit](patched-import.png) |
| ![A held direction can move off Cancel](original-held.png) | ![The held direction leaves Cancel selected](patched-held.png) |
| ![Title does not show the focused slot](original-title-slot.png) | ![The title marks the selected slot](patched-title-slot.png) |

* The file preview stays above Pause. Its summary gives the location, lead, party size and potion count. The title and buttons use the same type and highlight as the game. On a malformed file the [error stays on screen](patched-invalid.png).
* A press after tapping the dialog text restores focus to Cancel. Importing requires selecting the import button. Cancel and Back return to the previously reviewed slot. Holding a direction through a confirmation no longer changes the selected answer.
* At review time, the game records the current checkpoint and the recovery copy. It checks them again before loading. If another tab changed either, the player must review the file again. The existing second check still guards the chapter download.
* A malformed primary checkpoint cannot displace a playable recovery copy. The regression starts with a truncated checkpoint and a healthy backup, imports a separate save, then restores and swaps the two playable files.

The Edge replay used temporary storage, keyboard, touch simulation and a simulated standard controller. It included two tabs sharing one test origin, explicit import, cancellation, quota and validation errors, a held direction, returning to the title and a deliberate replacement of slot 4. The preview fit all six sizes from 320×568 to 1366×768. No player save was used.
