# Kintargo on the night of the fires

The opening street offered a conversation with a laborer and a local resident on Miyoo. Neither appeared on the map. The two prompts, portraits and lines were present, but the opening renderer drew only the Dottari and the party.

| Before the change | After the change |
| --- | --- |
| ![Speak to townsfolk on an empty street](before.png) | ![Laborer, resident and guard on the right](after.png) |

The Windows SDL preview used the same simulated directions and A button before and after restoring both residents. The controls reached the two residents and the guard in turn. All eight people attending the sermon in Longacre and all four people after it were able to speak. A test initially failed when a resident moved during the approach. They now wait through a short pause between directional taps.

The ordinary residents in Kintargo, Remesiana, Longacre Square, the Last Stand and the jail can turn toward a nearby, stationary player. When distant, they sometimes take one short step and later return home. Movement pauses for conversations and menus. Reduced motion keeps them still. Scripted crowds and quest actors retain their own choreography. These poses and timers are local to a session and do not add save fields.

![Laborer portrait and dialogue in Edge at 640×480](v80-conversation.png)

The Edge test used an isolated checkpoint in the opening scene. The laborer faced left, the prompt and conversation agreed on the speaker, and the quest state was unchanged. The automated [native tests](../../native/miyoo/tests/townsfolk.test.cjs) exercise drawing, speaker identity, short steps and reload. Physical Miyoo controls have not been tested.
