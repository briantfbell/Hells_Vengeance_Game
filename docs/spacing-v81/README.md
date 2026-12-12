# Making room in the formation

| Before | After |
| --- | --- |
| ![Crowded church aisle](before-at-hallfight.png) | ![Companions spread to both sides](hallfight.png) |
| ![Bunched up by the market stalls](before-at-marketsurvey.png) | ![Each market companion reads separately](marketsurvey.png) |
| ![Heading to the quay](before-at-senaraconfirmlockdown.png) | ![A narrow lane still brings shoulders together](senaraconfirmlockdown.png) |
| ![Belde departure](before-at-hinjitaverndepart.png) | ![The party leaving Belde](hinjitaverndepart.png) |

These are Windows SDL captures of the actual approaches in chapters 7, 13, 30 and 49. Followers within five tiles now give one another more space. Past four tiles of horizontal and vertical travel combined, closing the distance matters more. The party still follows the leader’s trail around obstacles.

A first draft reduced the number of heavily obscured figures from 95 to 20 but left a follower 176 pixels behind at the temple. Reducing the spacing distance alone failed a reversal at the locked quay. The final tuning gave the following results.

* 517 approaches with at least four members, from the Western Star to the boat. Of 2,793 companion drawings, 34 had at least 30% of their opaque pixels covered by another companion, down from 95. Eleven were at least half covered, down from 26. This counts overlap within the party, excluding scenery.
* 161 maps and two stops per map at both 30 and 60 updates per second. Everyone ended within eight tiles. The widest temporary gaps were 231 and 233 pixels respectively.
* 13,408 directional inputs per edition at a whole tile per update. No blocked destinations, duplicate destinations, skipped steps or followers outside the eight-tile limit after settling. Mid-step figures can still overlap in narrow lanes or during a reversal.

The [controller checks](../../native/miyoo/tests/walk-input.test.cjs) keep the church, market, Belde, quay, rapid reversals and repeated idle frames under test. The [previous performance comparison](../FORMATION_PERFORMANCE.md) describes the route selection. Hardware performance still needs a real device.
