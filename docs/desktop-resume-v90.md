# Resuming a desktop campaign

The desktop game used to load every earlier stage of maps and cast sheets on the way into Kantaria, Senara and Remesiana. On a fresh Continue, load the prologue, the requested stage and its specific shared art. Longacre still needs the voyage's Ash House. When adding an older character, map or fallen pose to a later scene, include that asset in the later loader. Egorian Sting takes its reference from the earlier court image on load, so the court needs to arrive first.

| Entry | Images before | Images now | MiB before | MiB now |
| --- | ---: | ---: | ---: | ---: |
| New game to briefing | 40 | 40 | 64.04 | 64.04 |
| v16 Supply report | 147 | 107 | 295.50 | 216.85 |
| v27 Senara villa | 212 | 117 | 429.71 | 224.37 |
| v39 Remesiana return | 262 | 112 | 545.27 | 223.08 |
| v68 Party boat | 22 | 22 | 37.20 | 37.20 |

Fresh Microsoft Edge profiles used the local server and checkpoint fixtures with the native format marker removed. Totals cover successful PNG and WebP files, excluding headers, scripts, audio and CSS. A controlled trial at 64 MiB/s with 10 ms latency reached Remesiana in 4.159 seconds, down from 10.428. Timing starts on accepting Continue and ends two animation frames after entry. These are local measurements. A browser may decode or discard images lazily. No resident memory saving is assumed, and previously visited stages remain cached.

The before and after render trace matched backgrounds, sprite sources, crops and staged portraits for 496 replays and 73 checkpoint files. Four Edge sessions crossed stage boundaries by confirming the next objective, then restored their original saves. An interrupted court replay from the party boat retained its bookmark through cancellation and a separate simulated failure. Retrying loaded the court, then restoring returned to the boat. The regression in `tests/replay-navigation.test.cjs` covers all 349 replay entries in the three affected stages, shared art and earlier-stage re-entry.
