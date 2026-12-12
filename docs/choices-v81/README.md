# Keeping your answer at Skadi’s feast

| Input | Before | After |
| --- | --- | --- |
| Leave the pointer over answer one and press Right | ![Two gold outlines](old-choice.png) | ![Only the second answer has a gold outline](new-choice.png) |
| Tap the question | ![The choice loses focus](old-after-tap.png) | ![The intended answer stays selected](new-after-tap.png) |
| Press A | ![The first response was silently submitted](old-reply.png) | ![The party asks permission](new-reply.png) |

The dialogue now remembers the selection independently of browser focus. Directly tapping another answer still chooses it. The same controller and touch sequence at Skadi’s table earned the first point. The next two questions led to the original terms conversation. No dialogue or story conditions changed.

Tests replayed 82 questions, including optional paths. All 124 responses worked with the controller after focus loss, by direct activation, and with the native D-pad after B to reread. The [native reader](native.png) already kept the selected answer. The tests used Edge with simulated touch and a standard gamepad, Node controller sessions and a Windows SDL preview.
