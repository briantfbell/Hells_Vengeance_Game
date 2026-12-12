# Conditional enemy plans in Valor’s Fastness

At revision 693e891, the chapel cleric and tower warpriest announce conditional support on even rounds. If the condition is false when they act, the fallback is an ordinary attack against their chosen party member. The original forecast omitted the victim. The updated forecasts keep that victim visible and explain the condition in the hover title and native Details. The attack and healing code is unchanged.

The Armory's Draymus details now describe Shocking Grasp through Spectral Hand. Elsewhere his ordinary Chill Touch description still identifies necromantic damage without healing.

## What the controller saw

- Chapel, seed 7. Jason acts first in round two. The cleric attacks him when no ally needs healing. Jason drops from 24 to 17 HP.
- Landing, seed 34. J’Mal acts first in round two. The warpriest remains above half health and hits J’Mal for 9 HP, dropping him from 25 to 16.
- The complete 74-phase controller route ends aboard the party boat. Excluding scripted turns, 1,036 campaign actions included 979 targeted attacks and skills, 19 healing selections, 37 Guards and one Smoke. Target identity, rolled attack bonuses, defense and the damage dice actually rolled matched their previews. Misses have no damage roll to compare. Healing dice matched all 19 selections.
- Two separate gift checks at the council used the existing isolated QA exercise. Phase consumed one charge and Maximize dealt 8 damage as shown, using one spell and one charge. The gift check restores the campaign checkpoint.
- The desktop test measured the intent and target line for both enemies against all six targets at 640 × 480. None overflowed. Native Details wraps the conditional sentence onto two lines.

## Isolated Fastness sample

The survey simulator replayed all seven Fastness battles with seeds 1–80. These results are specific to its policy and opening states.

| Enemy | Conditional turns | Fell back to attack | Dealt damage | Earlier turn for intended victim |
|---|---:|---:|---:|---:|
| Cleric | 64 | 55 | 26 | 24 |
| Warpriest | 45 | 5 | 4 | 2 |

No fallback attack knocked out a party member in this sample. The earlier-turn count is an opportunity to consider Guard. It does not assume Guard would always be the best action.

The 74 recorded battle starts were identical before and after. The 11,135 player decisions and 109 conditional enemy actions produced identical recorded rolls, intents, turns, combat state and observed HP changes in both runs. Only the preview strings changed. The targeted Node suite passed 113 tests.

## Controller captures

| Before | After |
| --- | --- |
| ![Browser Cleric](before-chapel-target.png) | ![The Cleric could hit Jason](after-chapel-target.png) |
| ![Browser Warpriest](before-landing-target.png) | ![The Warpriest could hit J’Mal](after-landing-target.png) |
| ![Former native inspection](sdl-before-landing-inspect.png) | ![Both branches in native inspection](sdl-after-landing-inspect.png) |
| ![Former native spell](sdl-before-armory-inspect.png) | ![The Armory spell](sdl-after-armory-inspect.png) |

The browser used simulated standard controller buttons. The native captures applied the recorded controller states in an isolated Windows SDL preview. The tests compare forecast content and outcomes. They cannot establish physical handheld timing.
