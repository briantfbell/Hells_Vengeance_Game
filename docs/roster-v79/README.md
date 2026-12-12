# Choosing the party lead

The roster now shows the full-size character in a candlelit alcove with the rest of the company below. Freya, J’Mal, Jason, Draymus and El Guapo still begin the mission together. Desktop players can inspect Reese and Bruce without starting as either of them. The Sneak Attack description now says exactly when J’Mal gets his extra die.

| Platform | Earlier roster | Updated roster |
| --- | --- | --- |
| Desktop | ![Desktop v78](v78-freya.png) | ![Desktop roster with face crops and controls](v79-freya.png) |
| Native | ![v77 ARM emulation](ui-boot-play-lead-selection.png) | ![v79 Windows SDL preview](lead-freya.png) |

The [original hall](../../art-test/lead-hall.png) is a 192×256 indexed image drawn from [the pixel art source](../../scripts/draw-lead-hall.cjs) with Node 22 or later. It adds 17,734 bytes on the web. On Miyoo the hall and five face crops occupy a 192×384 atlas loaded only for selection. The original full-size sprites still come from the existing sheet.

| Jason on the native preview | Desktop with a checkpoint |
| --- | --- |
| ![Native role over two rows](lead-jason.png) | ![Desktop showing Continue](v79-resume.png) |

The desktop test covered seven characters, eight viewports, both display layouts and both states of the Continue button. The live checkpoint test used disposable browser storage and verified that Cancel, Back and Continue preserve the original leader and position. Native tests traverse all five positions in both directions, check text bounds and atlas crops, and confirm Back does not write a save.
