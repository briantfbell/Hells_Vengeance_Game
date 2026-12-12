# When a fight ends in capture or retreat

![Subdued characters in paired native and desktop captures](survivors97.png)

In six encounters the last hit left an opponent standing at a quarter of normal opacity. A deputy could stay that way for almost 20 seconds and Jonas for 40 seconds during a recorded campaign run. The new poses show which opponents are out of the fight while preserving their survival.

| Chapter | What the scene establishes | What changes on screen |
| --- | --- | --- |
| 3 | All four deputies walk back into the jail in `next-arc.js`. | Each deputy sits or kneels in the original uniform, disarmed. |
| 4 | Bolgart goes down in the tavern in `last-stand-chapter.js`. | He rests on one elbow. The later wereboar charge stays as scripted. |
| 6 | The ovinnik is still breathing in `political-movement.js`. | It curls up in its gate scene pose. Its dark fur stays at 80% opacity against the floor. |
| 11 | Jalila falls back in `kantaria-opening.js`. | She braces herself on one knee and looks back. |
| 12 | Jonas breaks away wounded in `kantaria-disruption.js`. | He catches himself on one hand and holds his side. |
| 55 | Sethic falls alive, unable to continue, in `sethic-mansion.js`. | His last combat frame now matches the mansion scene as his resolve runs out. |

![Sethic in combat and the following mansion scene](sethic97.png)

The new transparent sheet `subdued-v1.png` contains the deputies, Jonas and Jalila. Its six poses use the two deputy idle sheets and both Kantaria cast sheets as costume references. Bolgart, the ovinnik and Sethic reuse their existing field artwork. A 288 × 288 native atlas holds the nine poses in three rows. Each 96-pixel cell has clear margins and the same last opaque row. No living field sprite, command, combat rule, dialogue or save format changes.

## Verification

The baseline was release source `5f71406`. Matched Windows SDL preview runs used the same seed and isolated chapter fixtures. Of 139 paired screenshots, 18 changed, entirely within rows 49–158 of the enemy line. All twelve primary and backup save files matched byte for byte. The desktop panels use the canvas combat renderer with recorded battle states and the command controls omitted.

Across the six paired runs, the largest increase in peak art memory was 243 KiB. JavaScript usage grew by 1,536–1,552 bytes. These are preview measurements. Native hardware performance was not measured.

Both test suites passed, with 323 desktop and 515 native tests. The asset audit verified 759 frames. All 10,267 label checks passed in 74 encounters. A campaign replay compared 659 captured battle states and 51 aftermath groups. All matched. The only actor drawing changes were 44 former standing fades in 29 combat samples.
