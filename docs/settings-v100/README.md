# Which settings survived?

A setting marked **(session)** still works until you quit. Make space on the SD card or allow storage in your browser, then change that setting again to retry. You can cycle back to the value you want. Music and effects save together, with Sound on desktop or Reduced motion on Miyoo. Quick dice saves separately.

## Miyoo

| Earlier warning | Current warning |
| --- | --- |
| ![The last words were missing](old.png) | ![The volume carries a marker even after the warning expires](new.png) |
| ![Only Quick dice has been saved](dice.png) | ![A checkpoint error takes priority on Pause](pause.png) |

Windows SDL tests simulated five failed writes in an isolated copy. The settings took effect in memory. A successful Quick dice retry left the other markers intact. Retrying the grouped settings cleared those markers and retained the previous files as backups. The primary and backup checkpoints were byte-identical. No real SD card or physical handheld was used.

## Desktop

| Settings at the title | Audio & dice on Pause |
| --- | --- |
| ![Full site storage](title.png) | ![Blocked site storage](desktop.png) |

Settings now opens on Music. The cursor stays on a changed row and comes back to Controls when you leave help. Back from Settings returns to the Settings option on the main menu. A partial update with an older menu offers a refresh hint.

Edge checks covered a full storage quota, denied storage and successful saves at 1100 × 830, 720 × 480 and 375 × 770. All four settings remained usable and the labels fit. The test checked each selected row, independent retries and the saved values. The desktop checks used temporary profiles. Standalone Chrome was unavailable.
