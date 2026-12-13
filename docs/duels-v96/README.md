# From one giant duel to the next

Freya can start the next fight without taking a step. In Edge, an immediate Enter sometimes put the cavern music back for just one frame. The game cut the previous march short and started fading from the nearly inaudible cave. The bass disappeared for a moment before the next downbeat.

[Listen to three pairs before and after the change](duel-ab.wav). Each excerpt lasts 1.10 seconds with a 150 ms gap. The first pair uses normal motion with the same 29 ms between fights. Listen around 0.48 and 1.73 seconds. Over the quietest 30 ms the original dipped to −49.5 dBFS. The revised version reached −32.4 dBFS. The remaining two pairs use reduced motion at slightly different input timings.

When the previous battle is still louder than the returning field, the browser now fades from the march. It still stores the cavern’s play position and retains two sustained voices. Normal input timing and chapter progression are unchanged.

## Checks

* Fourteen Edge runs reached the second initiative with a legal first victory. A later Enter after the fade had finished matched the previous behavior. [The regression](../../tests/game-audio.test.cjs) also checks the restored field position.
* The Whisperwood retreat, Bellflower rescue and recall resumed their previous phrases. Arrival in the city started at the beginning. These checks covered both motion settings.
* Native playback already retains a mixed tail. In the Windows SDL mixer, eight passes at four callback offsets and two gain settings restored all 73 field positions in each pass with no clipping. Device speakers and physical controls remain unverified.
