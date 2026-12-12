# Fex at the Inferno Gate

![Before at left, after at right. Two rows of Stinking Cloud, two rows of Chain Lightning and the same instant after contact.](comparison.png)

Stinking Cloud rolls in from Freya’s end of the company. The sulphur crests rise at different speeds. They leave the faces and health bars clear.

Chain Lightning begins at Fex’s clasp. It reaches Jason at 48% of the cast, then Draymus at 61%. As they fall at 62%, the connection follows them to the ground. Neither spell triggers the stray physical hit sparks that used to appear over Freya and above the fallen pair. The two actions keep the original 600 ms duration, or a still pose for each 120 ms action with reduced motion.

[Drawing tests](../../native/miyoo/tests/arego-spells.test.cjs) sample 61 phases in both formations, including bounds and reduced motion. The effects consume no campaign randomness and add no textures.

A paired Chapter 33 replay on a Windows SDL host changed 36 of 134 sampled frames, all during the two spells. Both checkpoint copies matched. In the isolated drawing comparison, peak tracked assets stayed at 6,681,754 bytes and JavaScript use rose by 18,048 bytes. At 19 points per action the highest average draw time over 80 calls was 0.78 ms for the cloud and 0.27 ms for lightning. This excludes presentation. Physical display timing remains unmeasured.
