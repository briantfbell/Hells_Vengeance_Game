# The camp in the Whisperwood, Chapter 27

When the first spider fell, it kept its standing pose at low opacity. Both spiders looked this way for about 19 seconds while the party dealt with the ettercap. On the night backdrop it was hard to see what had happened.

| Edge at 640×480, original | Revised |
| --- | --- |
| ![The standing fades](webs-old-2.png) | ![The two grounded spiders](webs-new-2.png) |

[When the ettercap falls first](webs-new-0.png), its silhouette stays clear of the remaining spider. These are controlled pose checks in the browser with one opponent left standing. The comparison sheet below uses the original red painting in the desktop canvas harness. The live browser and handheld both apply the green forest tint.

![Before and after the second spider falls on handheld and desktop. The enlarged pairs show each creature ready and grounded.](WhisperwoodWebs.png)

The first spider folds its legs under its body, the second rolls onto its back and the ettercap drops to its knees. These poses appear at zero HP and keep their places in the line, even if the player targets the ettercap first. The creatures disappear when the trail is clear, as before. The new sprite sheet used the original Whisperwood creatures as its visual reference.

The handheld preview is the Windows SDL build. Desktop uses the battlefield canvas renderer with the same recorded encounter state. The lower pairs are enlarged twofold. The desktop damage number rises above the folded legs and holds there during reduced motion.

## Checks

- Across 74 fights, 659 recorded battle states matched. Of 5,238 sampled actor draws, only 15 changed, all defeated creatures in the web encounter. All 51 samples of grounded characters on the field matched.
- A campaign check found no issues in 10,267 enemy-label associations. A separate set of 144 combinations of active opponent, attack phase, motion setting and defeat order checked 216 grounded figures and damage numbers. All three poses touch the same floor and clear the labels.
- Normal and reduced-motion replays completed Chapter 27. In both modes the checkpoint and its backup matched the original bytes. Seventeen of 63 paired captures changed, all during the fight with the spiders.
- The 384 × 640 camp atlas uses its final row for these three frames. Bob’s identical standing combat row remains in Senara. His field poses stay in place. Peak native asset usage held at 9,220,358 bytes. Desktop loads one additional 955,577-byte sheet in this part of the campaign.
