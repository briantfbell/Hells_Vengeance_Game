# The Wish, the gallery theft and the burning inn

**Story spoilers for Chapters 13 and 56.** Each comparison shows v107 on the left and the revised scene on the right.

## Vyre

[Watch the Wish at game speed and half speed](wish.mp4). Three stars leave Manticce’s windows as the sanctuary bells begin. They meet over the cot at Bob’s first breath, 759 ms into the 1.38 s cast. A fourth arch opens behind him. With reduced motion, one still arch frames the cot for the existing 650 ms pause.

![Three stars crossing the room, then the fourth arch rising behind Bob](wish.png)

A direct approach could leave El Guapo standing on Bob’s landing spot. He now steps to the side during the cast. All seven approach tiles still work and the conversation stays in reach.

![Edge after the spell, with El Guapo and Bob now standing side by side](cot.png)

## Narikopolus Manor

Once the patrol moves, the diamond sits above the cabinet. A glint passes over the three pieces, or stays still with reduced motion. Taking the artifacts leaves three empty stands. The quest item, empty case and return to the Uskwood all follow the same saved flag.

![The cabinet with the objective active, then after the theft](manor.png)

## The burning Uskwood

The flames now curl above a bed of coals, with sparks rising faster than the smoke. The native renderer puts the fire behind the ambushers, just as the PC does. The docks, west tower and Remesiana market share these flames. During the market transition the fire fades in with the building.

![The revised fire leaves the ambusher visible in the Uskwood](fire.png)

## Verification

The silent video and the Wish, manor and inn stills use the Windows SDL preview of the 640 × 480 native game with scripted controls and test checkpoints. The PC comparison uses Edge. The stills are crops of the game frames. These captures do not measure performance on a physical Miyoo.

- The desktop tests exercise the raised marker, approach path and all seven positions at the cot. The Edge checks use keyboard input in Vyre and a click on the new diamond at the manor.
- The native tests check drawing order, the two motion settings, the pose transition, cancellation and save restoration. At 30 samples per second the spell peaked at 267 drawing calls, including 22 radial lights. It loads no additional images.
- Run `node --test tests/replay-navigation.test.cjs tests/church-arc.test.cjs tests/presentation-polish.test.cjs` at the repository root. With the native assets built, run `node --test tests/chapter12.test.cjs tests/chapter13.test.cjs tests/chapter38.test.cjs tests/chapter56.test.cjs` in `native/miyoo`.
