# PC v101 · Offline play and save transfer

[Download PC v101](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/desktop-v101/Hells-Vengeance-PC-v101.zip) · [Checksum](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/desktop-v101/Hells-Vengeance-PC-v101.zip.sha256) · [Release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/desktop-v101) · [Playing guide](../../PLAY-ON-PC.txt)

Before updating, open the original game and export each party during exploration. Keep those files outside the game folder. Extract the ZIP to a fresh folder and open **Hells-Vengeance-PC/index.html**. Use **Load game → Import save**, check the party and location, then confirm. Import replaces the active checkpoint. Keep your old copy until Continue works after reopening.

## Release checks

The public ZIP was downloaded from GitHub. All 517 files matched [the desktop tag](https://github.com/briantfbell/Hells_Vengeance_Game/tree/desktop-v101) byte for byte. The ZIP contained 835,589,494 bytes with SHA-256 `7cdb85e33ba19d706bd953d48fb503e49b137fc8223cfb3cb2456aada0d8f366`.

In a clean Edge profile the extracted game made no external requests. It loaded the pixel font, 104 scripts and five optional art studios. Title music played on four starts. All 690 [map and menu checks](../planning-pc-v100/README.md) passed. The [offline lighting](../offline-v101/README.md) check covered ten scenes at three settings. Eight of 9,216,000 pixels differed by one color level between the extracted game and the hosted renderer. Both displayed the original title, all three regional battle colors and the lamp highlights. Removing the optional sheet left the static paintings intact. Standalone Chrome and a physical gamepad still need testing.

### New game

![The party entering Kintargo at night](first-field.png)

### Continue after importing a Chapter 66 export from PC v100 and reloading

![El Guapo’s party boat and the banquet objective](restored-field.png)
