# A second dose for the intended companion

After healing Jason from 32 to 36 of 37 HP, another press of A used to give Freya the last potion. The browser now keeps Jason selected while he can still drink. When a full heal or empty stock makes a second dose impossible, it focuses [Back](full.png).

On the handheld, J’Mal stays highlighted after being healed to full. Pressing Down now goes to Jason below him. Up goes to Freya above him. Previously both directions went to Freya, and the footer offered a potion on a row that could not take one.

| Before | After |
| --- | --- |
| ![Freya selected after healing Jason](jason-before.png) | ![Jason remains selected](jason-after.png) |
| ![Down moved up to Freya](down-before.png) | ![Down selects Jason](down-after.png) |

These captures used a temporary Scarlet Manor checkpoint, a simulated standard controller in Edge and the Windows SDL preview. Regression tests cover both directions, a second dose, full health, empty stock and reloaded HP. Healing rolls, health caps, automatic saving and the shared supply remain unchanged. See [inventory controls](../INVENTORY_AND_EQUIPMENT.md).
