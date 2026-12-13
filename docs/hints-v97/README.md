# Browser controller hints

The regular page recognized the controller and accepted D-pad movement while still asking for E at the church doors, Esc to pause and Enter to continue. Controls printed literal backslash-n fragments between instructions. Only the forced handheld layout selected controller hints.

A fresh controller action now switches the labels to A, B, X, Y, Select and Start. A keypress, click, tap or disconnection returns to desktop hints. Touch screens show Tap at the doors. An idle controller leaves the prompts alone. The explicit `?handheld=1` layout keeps A/B throughout. Switching devices leaves focus, current warnings, active commands and the page layout intact.

## Player check

1. On the standard browser page, press a controller button and release it so the browser can expose the pad. Use the D-pad to open Settings and Controls. Each control has its own line. Press an arrow key and then the D-pad. Back stays selected while the instructions change.
2. From the first church doors replay point, walk up to the marker with the D-pad. The field shows A and B. Tab switches back to E and Esc on a desktop display. Press Up again and A to inspect the door. Continue shows A, switches to Enter on a keyboard press and stays on the same line of dialogue.
3. Try Pause, Current quest, Inventory and the combat target selector. Labels should follow the input used. The forced handheld view retains the controller labels after a keyboard press or disconnection.

| View | Original | Revised |
|---|---|---|
| Church doors | ![Keyboard prompts after D-pad movement](before-main-door.png) | ![A at the doors and B for Menu](after-main-door.png) |
| Dialogue | ![Continue with Enter](before-main-dialog.png) | ![Continue with A](after-main-dialog.png) |
| Controls | ![Keyboard lines merged](before-main-controls.png) | ![Seven lines of controller instructions](after-main-controls.png) |
| Targeting | ![E and Esc](before-main-target.png) | ![A and B](after-main-target.png) |
| Pause | ![Keyboard footer](before-main-pause.png) | ![Controller footer](after-main-pause.png) |

## Evidence and scope

Edge supplied standard Gamepad API samples to the game’s poller. The main screen checks recorded 21 states per version, plus 14 touch and 14 forced-layout states. At 320 × 480, 360 × 740, 640 × 480, 1366 × 768 and 1920 × 1080 the Back button cleared the final line of the Controls panel. Changing inputs while the quest or combat help was open retained focus, roster warnings and temporary-storage notices.

The checks used isolated saves and emulated input. A physical controller may use different printed button symbols. Native controls are unchanged.
