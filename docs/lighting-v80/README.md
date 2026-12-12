# Before dawn in Longacre

The report at the jail comes after the dusk execution. The old return to full daylight on the way to the church made the time jump difficult to follow. The guards, coffins and five prints are in the same places. Moonlight runs across the trail and the torches mark the exit. The same pre-dawn floor continues through the flank sequence.

The north tower keeps its warm torchlight. In the west tower the light through the narrow windows rakes across the floor behind the defenders. The gate towers now cover passing feet along the wall while leaving the doorway clear. On the Pass of Dark Rain, a low bank of fog separates the Wight Mother from the gray rock.

| 640×480 field | v79 | v80 |
| --- | --- | --- |
| Jail after the report | ![Original jail](v79-tracks.png) | ![Footprints leading northwest](v80-tracks.png) |
| Church approach | ![Old church floor](v79-church-breach.png) | ![Torchlight and light through the stained glass](v80-church-breach.png) |
| North tower | ![Old north gate](v79-north-assault.png) | ![Party behind the north parapet](v80-north-assault.png) |
| West tower | ![Old west gate](v79-angel-defender.png) | ![Cold light through the west windows](v80-angel-defender.png) |
| Wight Mother | ![Detail lost in the gray path](v79-darkrain-mother.png) | ![The solitary figure in fog](v80-darkrain-mother.png) |

## Verification

The pairs show the desktop game in a fresh Edge profile at 640×480 with reduced motion. The jail uses the church replay returned to the preceding scene and quest flag for a consistent view. The other four use the regular section replays. A separate Windows SDL preview completed chapters 7, 12 and 61 from their preceding checkpoints with simulated controls. The [native jail scene](sdl-tracks.png) follows the actual conversation.

The shared lighting code generates a multiply layer and an additive layer. The desktop keeps one lit field in memory. Miyoo bakes them into the existing six map slots, so there are no extra image files on the SD card or light layers to load during play. The foreground walls reuse the active map. Animation, weather and quest markers remain independent. Run `node --test native/miyoo/tests/field-light.test.cjs` after preparing the campaign. This covers the six field masks, the bitmap orientation and channels, the tower opening and the browser cache. Physical panel brightness and viewing angles still need a device check.
