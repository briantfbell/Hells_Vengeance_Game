# PC v105 · Offline play and save transfer

[Download PC v105](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/desktop-v105/Hells-Vengeance-PC-v105.zip) · [Checksum](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/desktop-v105/Hells-Vengeance-PC-v105.zip.sha256) · [Release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/desktop-v105) · [Playing guide](../../PLAY-ON-PC.txt)

Before updating, open the original game and export each party during exploration. Keep those files outside the game folder. Extract the ZIP to a fresh folder and open **Hells-Vengeance-PC/index.html**. Use **Load game → Import save**, check the party and location, then confirm. Import replaces the active checkpoint. Keep your old copy until Continue works after reopening.

## Highlights

* [Walk back into the game after using the toolbar](../focus-v105/README.md). Enter responds to the field after you start walking. Pause also scrolls its controls back into view.
* [Title firelight](../title-v104/README.md), [hearth animation](../hearth-v103/README.md) and [the Silver Star bell](../silver-star-v103/README.md) carry through the opening. Watch the [jail duel](../jail-v102/README.md) and [Rhona carrying Cimri](../carry-v103/README.md).
* The [paladins](../reclamation-v105/README.md) and [patrol](../patrol-v103/README.md) have distinct combat poses. The [Sneak Attack display](../sneak-v102/README.md) shows which targets are eligible this round.
* Later scenes include [Corrine at the south gate](../guide-v105/README.md), [the Inferno Gate ambush](../gate-v105/README.md), [the Great Mysterio’s show](../pale-show-v105/README.md) and [three Molthune sound cues](../molthune-v105/README.md).

## Release checks

The public download matched [the tested commit](https://github.com/briantfbell/Hells_Vengeance_Game/tree/desktop-v105) for all 517 entries. The archive is 835,778,978 bytes. SHA-256 `db1fe079fb9e630bd5059547b8284714eae5b459b9a7b176cfb6ce166daaf887`.

A clean Edge profile loaded all 104 scripts, the pixel font and all five optional studios without external requests. The title music played on four starts. The 690 [map and menu checks](../planning-pc-v100/README.md) passed. The extracted game also passed the keyboard and emulated gamepad tests for returning to the field and opening Pause. Standalone Chrome and a physical gamepad remain untested. On a short landscape touch display, tap the field to walk if the arrows are offscreen.

### New game

![Entering Kintargo at night](first-field.png)

### After importing a Chapter 66 export from v101 and reopening

![The party on El Guapo’s boat](restored-field.png)
