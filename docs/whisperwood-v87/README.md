# Which spider is threatening J’Mal?

| Before | After |
| --- | --- |
| ![Both enemies share a name](before.png) | ![Selected target and both enemy plans show field numbers](after.png) |

At Whisperwood camp the battlefield already called the spiders 1 and 2. Both full names were just “Giant Spider”. The names now use the same number from initiative to the result.

The Windows SDL replay used a temporary checkpoint and simulated buttons. In round one of this fight Spider 1 threatens Freya while Spider 2 threatens J’Mal. Select Attack, move right once, open SELECT and go back with B. The target stays on Spider 2. Confirm the attack. The same opponent takes six damage in both runs.

![The second spider takes six damage](result.png)

No creature IDs, moves, dice, damage or save fields change. The shared encounter feeds both the browser and native build. See the [handheld input test](../../native/miyoo/tests/chapter27.test.cjs).
