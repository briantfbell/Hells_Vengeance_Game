# Kerchiefs at Pezzack and Rachikan

The three Pezzack brigands and the two Western Star boarders share an actor ID. All five use the same source art as the four pirates at Rachikan. The new costume table selects by encounter, actor and original position. The shipboard pair keep their red kerchiefs and the captain keeps his own silhouette.

The Pezzack trio wear red, slate blue and wine. Rachikan keeps the first red wrap, gives the middle pair sea green and ochre, and adds a worn linen stripe to the last red wrap. These folds follow the head and knot through idle, attack, recovery and each fall. Pirate 4 keeps the stripe when he shares Pirate 1’s combat pose and has a separate pose in the courtyard.

The browser draws the pixel runs at the current scale. The handheld build places them in a dedicated strip below each affected atlas. Each dressed figure costs one extra blit. The two combat strips each add 24,192 bytes, the courtyard adds 7,488 bytes, and no additional atlas is loaded. Windows SDL peak asset use rose by 24,192 bytes on each route. The existing Armory strip remains byte-identical.

All 29 stamps match the 3,383 authored pixels and stay within the original silhouettes on SDL. Windows SDL Chapter 2 and 51 runs reached byte-identical checkpoints before and after in both normal and reduced motion. The reduced-motion boarding frame also matched exactly. After integrating the steadier enemy names, 50 targeted tests and all 10,267 label checks across 74 encounters passed. Captures use the Windows SDL preview and desktop canvas. Physical handheld performance remains unmeasured.

## Following the same fighter

The costume comparisons hold the old labels constant. The last pair includes the [updated side labels](../labels-v100/README.md).

![Earlier and revised brigands and pirates](Pirates.png)

![Field and battle comparisons including the unchanged Western Star boarding party](More.png)

| Pezzack, mid-strike | Rachikan after the raid |
| --- | --- |
| ![Slate wrap and fixed name](pezzack.png) | ![The four fallen pirates](coast.png) |
