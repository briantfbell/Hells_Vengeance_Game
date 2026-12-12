# Who moves first?

| Before | After |
| --- | --- |
| ![SDL preview highlighting J’Mal](old.png) | ![Draymus goes first while J’Mal is paralyzed](native.png) |
| ![Desktop showing rank without paralysis](desktop-old.png) | ![The same rolls with the first turn marked](desktop.png) |

J’Mal can roll a natural 20 in the sanctuary and still miss his first turn. Here Draymus goes first. The original order stands for round two. At the temple, a downed companion retains their rank and a surprise attack uses Viggo’s first turn. The reveal and the next-turn display both take this into account. The covenant and the archons have scripted openings, so the reveal avoids promising the first turn before those events.

| Desktop | Windows SDL preview |
| --- | --- |
| ![Viggo has already struck in round one](viggo.png) | ![The same surprise attack state with Viggo marked ACTED](viggo-native.png) |
| ![Keyboard reminder in the field](keyboard.png) | ![D-pad reminder in the field](fastness.png) |

[Repeated runs through Valor’s Fastness](../COMBAT_SURVEY.md) exposed a danger between fights. With one or two companions still standing in a party of at least four, spare potions can save an ally before the next attack. A five-second reminder appears once in open exploration when a downed ally can take a potion. It yields to interactions. Taking a potion remains the player’s decision, and the reminder consumes no input or supplies.

Edge and Win64 SDL captures use fixed rolls and staged combat states for comparison. Both clients gave Draymus the first playable turn after the injury and paralysis. The controlled desktop check also covered the covenant and St. Ilnius. The tests do not establish physical hardware performance.
