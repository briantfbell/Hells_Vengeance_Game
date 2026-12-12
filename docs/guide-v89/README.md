# A way out of the Tailor’s Quarter

Start the **Leave for Remesiana** replay. Walk Up, then Right. The tailor’s street looks open to the east, but taking another step that way puts the party in a pocket. Previously SELECT sent the party Right, then Left, then Right again. F1 on desktop gave no detour at the middle tile.

Now both maps say to go Left, then Down. From the lane below, continue Right toward the original exit. No collision, marker or quest state has changed.

| Before | After |
| --- | --- |
| ![A misleading eastward compass](miyoo-before.png) | ![The compass points out of the pocket](miyoo-after.png) |
| ![Desktop with no hint](desktop-before.png) | ![The two opening directions](desktop-after.png) |

## How it was checked

* The map now checks a route to the interaction even when the first tile looks open. It favors a direct bearing among equally short paths and retains the original detour rules at a blocked tile.
* An independent distance check covered 128,441 reachable positions in each edition across 486 single-goal replays and five further campaign states. It found 36 positions where every suggested direction increased the distance to the objective. All 36 now progress. All 3,961 prior detours were unchanged. Repeated locations with different states count separately.
* Edge and Windows SDL previews both reproduced the loop and the corrected route. After integration, 65 navigation checks and 1,775 native map cases passed. A pair of full controller replays matched across 1,396 recorded events and both final checkpoints.
* On Windows QuickJS, five expensive examples took 1.30–1.64 ms per map opening. The native map caches the hint while open. These are host measurements. Physical handheld timings are still needed.
