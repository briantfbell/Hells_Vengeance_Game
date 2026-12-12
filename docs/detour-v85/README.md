# A way around the wall

From the sixth stone, the trail leads north, but the first tile north is blocked. Press SELECT in the field for a starting direction. Move one tile right, then one up, and the prompt to enter the grove appears. In Longacre the first step is up, even though the destination lies to the left. The gold diamond stays on the destination.

| Previous bearing | First steps |
| --- | --- |
| ![Barrowood before](before.png) | ![Barrowood now](after.png) |
| ![Jail before](jail-old.png) | ![Jail now](jail-new.png) |

The desktop guide opens with F1. Quick directions appear only for a single active local marker where the compass would point into an obstruction. A route ends at a position that offers the correct interaction, so a nearer door or person cannot take its place. Long routes show only their opening move or turn. The guide does not move the party.

![Desktop guide with the same opening moves](browser.png)

## Checks

- Across 496 replay sections, each runtime offered 130,219 walkable positions. Of these, 127,224 had one visible target, 13,517 were already in reach and 113,707 could approach it. An independent distance map from every valid interaction tile checked all 3,890 detour hints on each platform. Each suggested step reduced the distance by one.
- In the native test, SELECT, B, Right, Up, SELECT reached the grove action and switched to “In reach”. The initial map in Kintargo remained byte-identical. The native images here use the 640×480 Windows SDL preview.
- Edge followed the keys at both Barrowood entrances, turned the corner in Egorian and checked the unobstructed street at 640×480, 1366×768 and 375×667. The handheld uses the same route function. Its result is cached while the map is open.
