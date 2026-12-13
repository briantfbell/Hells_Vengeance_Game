# Give Pause choices a visible frame

A quick nudge and A could abandon a fight before the player saw a different row. Load checkpoint, Main menu and Exit to Root Menu now require the highlighted choice to appear first. A fresh A accepts the visible choice. A later move, Back or focus loss in the same group of events cancels it. Resume, Save checkpoint, music controls and platform quit keep their existing behavior.

## Verification

- In a real-time Windows SDL replay, the party entered the Kantaria mine fight from a fixture created by playing Chapter 14. With Resume visible, Up and A in one poll exited immediately on the old build. Two Up taps and A returned to Main menu. Two Down taps and A reloaded the checkpoint. The revised build kept the fight and displayed the selected row in all three cases. A separate A performed the intended action.
- The SDL command check repeats the three inputs on J’Mal’s turn at St. Ilnius. Losing focus after A cancels each request. Returning to the fight preserves the turn and all five charges, and a deliberate Phase spends exactly one.
- The regression suite checks Back, focus loss, a second A before rendering, and canceling an Exit after a failed checkpoint. All 251 targeted Node tests and the Windows SDL focus, command and dialogue-reload checks passed.
- During a healing roll, an early A leaves the potion pending. A deliberate Load after the row appears restores the same checkpoint and frees the inventory for a fresh potion. All 719 native Node tests passed together.

The checks used isolated saves, SDL dummy drivers and the native event handler. Timing on a physical Miyoo remains unmeasured.
