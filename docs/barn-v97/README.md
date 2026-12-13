# Bellflower Barn

In Chapter 54, the tilted earth elementals crossed a handheld atlas row. A piece of one figure’s foot appeared on the roof and the other figure lost part of its footing. [The comparison](Barn.png) shows 77 stray roof pixels and a later 108-pixel gap at ground level.

A nine-pixel inset inside the existing cells keeps all 34 poses separate. The draw offset restores the original pivot, preserving the emergence, timing and ground clip. Desktop uses the source directly and served as the reference.

The Win64 SDL preview showed a seam or clipped feet in 46 of 160 original samples at 16 ms intervals. All corrected poses fit in their cells. The Chapter 54 tests passed and peak asset memory stayed at 7,599,494 bytes. Physical hardware was not tested.
