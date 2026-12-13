# The Longacre hearths

[Four seconds of Windows SDL footage](flames.mp4) show the old fire on the left and the new fire on the right. The Last Stand is above the accuser’s home. The clip enlarges the original pixels eight times.

At the tavern, three flames follow the diagonal line of the coals. An occasional spark rises toward the flue and three edges of stone catch the light. The smaller fire at home stays behind the grate. It keeps the same rhythm on the return from Fort Estazano. Reduced motion preserves both painted fires.

![The two original grates at left, then four samples from each animation](Hearths.png)

The new flames use shared pixel drawing commands on PC and Miyoo. The tavern updates eight times a second and the house six. No new texture is loaded. The tests cover 2,288 combinations of flame heights at each of three stops and compare the PC and native drawing commands.

The preview recorded 136 matched pairs at 640 × 480. Changes stayed within the hearth details above, the two visits to the house matched across 32 sampled frames, all six reduced-motion views were unchanged, and all 34 comparison frames of Uskwood Inn were byte-identical. That inn still yields to the scripted fire.
