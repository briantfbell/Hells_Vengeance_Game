# Fex at the Inferno Gate

![Before at left, after at right. Two rows of Stinking Cloud, two rows of Chain Lightning and the same instant after contact.](comparison.png)

Stinking Cloud rolls in from Freya’s end of the company. The sulphur crests rise at different speeds. They leave the faces and health bars clear.

Chain Lightning begins at Fex’s clasp. It reaches Jason at 48% of the cast, then Draymus at 61%. As they fall at 62%, the connection follows them to the ground. Neither spell triggers the stray physical hit sparks that used to appear over Freya and above the fallen pair. The two actions keep the original 600 ms duration, or a still pose for each 120 ms action with reduced motion.

[Drawing tests](../../native/miyoo/tests/arego-spells.test.cjs) sample 61 phases in both formations, including bounds and reduced motion. The effects consume no campaign randomness and add no textures.

A paired Chapter 33 replay on a Windows SDL host changed 36 of 134 sampled frames, all during the two spells. Both checkpoint copies matched. In the isolated drawing comparison, peak tracked assets stayed at 6,681,754 bytes and JavaScript use rose by 18,048 bytes. At 19 points per action the highest average draw time over 80 calls was 0.78 ms for the cloud and 0.27 ms for lightning. This excludes presentation. Physical display timing remains unmeasured.

## Sound at the gate

The cloud has a low rush and a thinning vapor trail. Lightning breaks twice, first as it leaves Fex and then as it jumps to Draymus. It ends by 364 ms, before the existing group hit. Reduced motion retains the cloud and the original lightning contact. The two generated WAV files occupy 41,854 bytes. The other 31 effects are unchanged.

A fixed-seed SDL replay with the prior cue names and a second run with the new sounds matched on all 194 images and both test saves. In the campaign trace, only the two cue names changed among 21,654 events. Eight passes through the SDL mixer with a 1,024-sample buffer, two music levels and four buffer alignments peaked at 22,065 of 32,767. Neither voice clipping nor interrupted non-confirm effects were observed. Separate desktop checks covered rapid and unhurried input, full and reduced motion and the journey handoff. Handheld speaker balance still needs a device.

## Six seconds in the ambush

[Watch with sound](inferno.mp4). The Windows SDL clip uses a Chapter 32 v34 checkpoint and rapid controller inputs. The same sequence runs through the SDL mixer at 735 samples per frame to keep the two recordings aligned at 30 Hz. The cloud starts on frame 48. The lightning gathers on frame 105, jumps to Draymus by frame 114, and fells both targets on frame 117. Reese crosses on frame 144. Frame numbers start at zero.

| Before | After |
| --- | --- |
| ![The condition touches Reese’s health](status-before.png) | ![The condition has its own space](status-after.png) |

Wide conditions now center on their party member. This separates DOMINATED from Reese’s HP without abbreviating either readout. In a second comparison, 101 of 194 images changed only at y 307–320. Both saves still matched.
