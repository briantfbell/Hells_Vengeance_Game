# Chapter 7 · The Allamar twins

In the hall, the defenders give ground. Loran later tries to reach an acolyte, and Lacall returns to fight in the sanctuary. The Chronicle records Lacall’s fall only after that second encounter. The sequence comes from `afterBattle`, `sanctuaryRoad` and `sanctuaryFight` in [church-assault.js](../../art-test/church-assault.js).

![At actual size, the faint standing figures at left give way to Loran reaching, Lacall bracing himself and finally Lacall lying still. Handheld and desktop pairs appear for each encounter.](twins.png)

At zero HP in the hall, Loran reaches from one knee and Lacall props himself up to watch him. Both keep their eyes up and their blue cloaks visible at 80% opacity. In the sanctuary Lacall starts upright again. Only there does he settle onto his folded arm at two-thirds opacity. The acolytes, living attacks, field actors, combat outcomes and dialogue keep their existing behavior.

The three new poses in `fallen-allamar-twins-v1.png` were made with ImageGen from the campaign’s `lore-authority-v2.png` costume references and `fallen-wardens-v1.png` as a style reference. Desktop loads the source with Longacre. The native bake adds one 288 × 96 combat atlas with three 96-pixel cells and no rotations.

## Checks

- A paired Win64 SDL Chapter 7 replay changed 22 of 78 comparison frames, all within x 53–291 and y 49–158. Its synthetic checkpoint and backup were byte-identical. Peak native asset memory rose by 81 KiB to 9,465,814 bytes. These are host preview measurements.
- The native campaign census checked 10,267 label associations across 74 battles. All 1,390 floating feedback events were preserved. Only 15 sampled value positions moved, all during the twins’ final hits. The outlined digits cleared the figures in all 15.
- Direct desktop loading matched all 16 church combat captures from the full art load. The frame audit covered 771 frames. The dedicated pose tests cover attack recovery, reduced motion, hall and sanctuary selection, opacity and foot alignment.
