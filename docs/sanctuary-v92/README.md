# Riley’s touch

After the ritual, Riley lets go. J’Mal is still rigid. In round one his idle motion now stops and a blue handprint lingers where Riley touched him. The word PARALYZED explains why the turn order passes him by. His health and gauge remain visible. Reduced motion holds the glow steady. The effect clears for round two, on release or if he falls.

| Before | After |
| --- | --- |
| ![Miyoo preview with horizontal bars](before.png) | ![Miyoo preview with the imprint beside Freya’s blade](after.png) |
| ![Desktop rectangles hidden behind J’Mal](desktop-before.png) | ![Desktop condition and Cimri above the blade](desktop-after.png) |

The top pair comes from the same moment in a Windows SDL replay from a Chapter 6 v8 save. Only four of the 78 sampled frames changed, all during the sanctuary opener. Both save copies matched. Peak tracked assets stayed at 9,527,558 bytes.

The lower pair shows Edge captures from the church ritual replay point with the ritual marked complete. The active turn was held for inspection. The opponents’ idle phases vary between runs. Moving Cimri’s portrait above Freya also clears the naginata in the rest of the church.

The combat rules, HP loss at the altar, initiative and chapter dialogue are unchanged. The [native test](../../native/miyoo/tests/chapter7.test.cjs) checks the stance, health readout, label position, reduced glow and release.
