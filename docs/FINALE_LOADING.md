# Returning to the boat

The desktop game used to wait for the opening maps, enemies and combat effects before loading any checkpoint. A validated Barleybridge or party boat checkpoint with a completed prologue now warms the party sheets, opposite steps and dice art during the title. Continue fetches the final maps, costumes, banquet illustration and Reese’s portrait. No image was resized or replaced.

The inventory can still roll healing dice. The party menu still uses all six portraits. Resuming directly now uses the same dialogue portrait for Reese as arriving from St. Ilnius.

| Cold browser entry | Previous | Revised |
| --- | ---: | ---: |
| Continue to the boat, distinct images | 44 | 21 |
| Image file sizes | 76.99 MiB | 37.20 MiB |
| Full RGBA surface estimate | 264.52 MiB | 124.86 MiB |
| Continue to rendered boat at 6 MiB/s | 12.32 s | 5.55 s |
| New game to briefing at 6 MiB/s | 10.07 s | 10.07 s |

These measurements use fresh headless Edge contexts on Windows, a local server and an isolated page with a 6 MiB/s download limit and 25 ms latency. The clock starts on the menu choice and stops two animation frames after the destination map or briefing first draws. The controlled network comparison uses one run per path. The unthrottled local server took a median 162 ms before and 147 ms after over three Continue runs each. Local file launches were both under 150 ms from Continue. A fresh opening still requests the same 38 images, 64.02 MiB. The totals cover images tracked by the loader. The surface estimate multiplies each unique image’s full pixel count by four. Actual browser decoding and memory residency vary.

## Coverage

- Both HTTP and local-file runs walked the crossing, observed the gate, reported back, reviewed all three cards, boarded and reached the illustrated ending and main menu. The tests opened the journal, all ten planning maps and their path overlays. They saved and loaded a manual slot and used a potion while injured.
- On HTTP the four walking phases in four directions for all six members matched the prior release. All six portraits and ten planning maps matched a normal arrival from St. Ilnius. The browser prevents direct pixel reads of local-file images, so those checks used successful draws and chapter outcomes.
- New game, earlier saves and replay jumps still wait for the complete prologue. A late save that could still enter the briefing or temple escape also waits for the opening, including after a previous boat visit. A rejected or cancelled load keeps the previous save. Failure and retry were exercised for the finale and an earlier import.
- Assets still load once per session when requested. This change prevents unnecessary requests on a direct return. It leaves already-loaded art available for replay and restore, and makes no changes to the native asset loader.

Run `node --test tests/title-loading.test.cjs tests/actor-continuity.test.cjs` for the loading and costume regressions.
