# Back to the Silver Star

On PC, Show paths is below the field on a smaller laptop. Previously the party could walk while most of the map was out of sight. E could do nothing at the door. Worse, Enter could still activate Load checkpoint or Restart chapter if the player had tabbed to either button before walking.

| At 1366 × 768 in Edge | Before | After |
| --- | --- | --- |
| After walking toward the door | ![Restart chapter has focus](before-near.png) | ![Freya at the Silver Star](after-near.png) |
| Pressing Enter | ![Back at character selection](before-enter.png) | ![Entering the shop](after-enter.png) |
| Using Pause after Show paths | ![Controls out of view](before-pause.png) | ![Pause and Resume visible](after-pause.png) |

## Try the route

1. Choose Freya. On the first street, click Show paths and press Tab twice. Restart chapter should be highlighted.
2. Walk four steps left, three up, four left and two up. The first direction should bring the field back. Press Enter at the prompt to go inside. Repeat with E or the standard gamepad confirm button.
3. In a fresh run use Show paths, open Pause, move right and choose Party & equipment. Back out twice. Focus should return to the game.

Movement and E hand the keyboard back to the game. Enter or Space still activates a deliberately focused button before moving. The replay search and selectors keep their normal editing and navigation keys.

[Automated checks](../../tests/replay-navigation.test.cjs) cover the focus change. Six additional Edge runs used a keyboard and an emulated standard gamepad. All six brought the entire 1024 × 768 play area into view from a scroll offset of 564 pixels. The native Miyoo edition has its own controls.
