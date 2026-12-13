# Who acted, and what happened

The top line now follows the character performing a scripted action. The lower panel shows the target before contact and the result when the effect lands. The combat log still receives one entry at the original time. A story roll can remain visible for the first few frames of the windup.

| Before | After |
| --- | --- |
| ![Viggo connects while J’Mal still stands](viggo-base.png) | ![J’Mal falls on the hit, losing his remaining HP](viggo-final.png) |
| ![Draymus’s previous miss beneath a healing Warpriest](fifteen-base.png) | ![Battle prayer returns eight HP](fifteen-final.png) |
| ![Glitterdust still in the panel during Black Tentacles](daggers-base.png) | ![Black Tentacles binds all three guild members](daggers-final.png) |
| ![The same opening caption persists after the giant’s attack](glade-base.png) | ![Freya holds the line as a unicorn falls](glade-final.png) |
| ![The prison wagon introduction during the spell](prison-base.png) | ![Dismissal names the hound archon and leaves the destination to the die](prison-final.png) |
| ![J’Mal highlighted during the fatal spell](barrow-base.png) | ![Malix takes the opening and Jason falls](barrow-final.png) |

The Warpriest’s prayer can catch the previous floating MISS as it rises. The two values stay on separate lines. Clerics identify the ally they heal and report the actual increase, including a single missing HP. In Senara the guild goes from ON WATCH to BLINDED to BOUND. The native layout keeps room for the longest status so the Scout’s readout stays on the same side of his sprite.

The desktop turn forecast waits for Malix’s opening spell to finish before announcing who is next. The attack can remove the first eligible actor.

## Checks

* Six paired Windows SDL runs captured 135 frames in each build. The 33 differences came from the scripted turns, including the newly blinded guild during the initiative roll. Each primary save and backup matched byte for byte.
* Edge displayed 16 distinct captions in each of four layouts, at 640 × 480, 360 × 640, 960 × 540 and 640 × 480 with handheld mode. The test loaded campaign artwork, staged the scenes in memory and skipped dialogue. The headings, text and forecasts fit without overflow.
* The native geometry test checked 10,267 label associations in 74 battles. [Impact tests](../../native/miyoo/tests/story-actions.test.cjs) cover the temple and Covenant in both motion settings and a near-full heal. Physical handheld readability still needs a device.
