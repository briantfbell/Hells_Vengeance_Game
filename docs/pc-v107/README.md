# PC v107 · Offline play and save transfer

[Download PC v107](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/desktop-v107/Hells-Vengeance-PC-v107.zip) · [Checksum](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/desktop-v107/Hells-Vengeance-PC-v107.zip.sha256) · [Release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/desktop-v107) · [Playing guide](../../PLAY-ON-PC.txt)

Before updating, open the original game and export each party during exploration. Keep those files outside the game folder. Extract the ZIP to a fresh folder and open **Hells-Vengeance-PC/index.html**. Use **Load game → Import save**, check the party and location, then confirm. Import replaces the active checkpoint. Keep your old copy until Continue works after reopening.

## Highlights since v105

* Ask [Riley](../hill-v107/README.md) where he saw the knight. His clue now comes before his optional conversation from every approach.
* [Touch controls](../touch-v106/README.md) keep the Silver Star bell in reach. Follow the [shopkeeper’s glance](../shop-v106/README.md) toward the cellar. At the altar, [J’Mal](../altar-v106/README.md) props himself up to speak.
* Check [Guard and Phase](../defense-v106/README.md), [Smoke Bomb](../smoke-v106/README.md) and the [enemy forecast](../plans-v106/README.md) before choosing a target. The [Bellflower rescue](../boarding-v106/README.md) no longer shows an extra turn.
* Listen for pipe and reed over the [Cavern bass line](../cavern-v106/README.md).

## A continuous keyboard run

One fresh Edge profile went from New Game through [all 66 chapters in order](route.json). The party reached El Guapo’s banquet, saw both closing cards and returned to the title. The saved checkpoint held the completion flag. Across 8,168 key presses, including 634 interactions and 70 initiative screens, there were no retry prompts, manual interventions or browser errors.

The test read the live objective, paths and combat state to choose keys. Edge used reduced motion and accelerated browser time at 32×. The game handled movement, damage, healing, random rolls and saves. This checks one route. It cannot tell us whether a first-time player will understand a clue, how the pacing feels or how other choices play out. All 511 game files matched the public ZIP after normalizing text line endings. The guide and five art studio pages were separate from this test.

| Chapter 23 in Egorian | After the closing cards |
| --- | --- |
| ![The panel of judges](chapter-23.png) | ![Continue in Chapter 66](end.png) |

## The download and save transfer

All 517 files in the public ZIP matched [the source commit](https://github.com/briantfbell/Hells_Vengeance_Game/commit/4da533682155023e4a06889495a3cbacb7e0023f). The game passed 442 desktop tests, 496 replay entries, 778 sprite frame checks and 690 map and menu layout checks. Edge loaded all 104 scripts, the pixel font and five art studios offline. The title music played on four starts. Standalone Chrome and physical gamepad behavior still need a check. On small touchscreens you can tap the field to move.

In a separate upgrade test, a party exported from PC v105 reopened in Chapter 66 after import and Continue in the extracted v107 build.

![The restored party aboard El Guapo’s boat](restored-field.png)

ZIP size 835,797,264 bytes. SHA-256 `a82fc30ef30361d3287c791e4148903c1339fdae8464ca11e5304ba73f381bf5`
