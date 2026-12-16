# PC v108 · Offline campaign and save transfer

[Download the ZIP](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/desktop-v108/Hells-Vengeance-PC-v108.zip) · [SHA-256](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/desktop-v108/Hells-Vengeance-PC-v108.zip.sha256) · [Source](https://github.com/briantfbell/Hells_Vengeance_Game/tree/481b3634f1a34899f29f21d21392edab80ab38fd) · [Installation and highlights](../PLAYTEST-v108.md)

* **517 files**, 835,848,675 bytes
* **SHA-256** `a29c2f5338b5c6acc1028b4dd030addd50977931484f47ef27499ab114b5f424`

The packager read the files directly from Git. A new public download matched those objects byte for byte, including the studios. All 20 rejection cases passed, including changed content and duplicate paths.

## Starting in Edge

The extracted game ran from disk without a server in fresh browser contexts. Standard mode and `?handheld=1` loaded the font and all 104 scripts. The five studios opened. No external requests or uncaught browser errors were recorded. The hosted [Pages version](https://briantfbell.github.io/Hells_Vengeance_Game/) also reached the first objective. All 107 HTML, JavaScript and CSS files checked against the deployment matched the source.

## Carrying a party forward

In a disposable v107 session the game started a new campaign as Freya, reached the street and saved. A staged endgame save was exported using the normal toolbar and imported into a clean v108 session through **Load game → Import save**. The import showed El Guapo’s Party Boat, Freya and a party of six. The checkpoint matched before and after a reload. **Continue · Ch. 66** was available. This used test data and left personal saves alone.

## The continuous run

The final [keyboard run](route.json) used standard motion and an accelerated browser clock at 32×. A scripted player started fresh, used 8,216 keyboard inputs and visited chapters 1–66 in order. Across 70 encounters the player retried Fastness Summit twice, for 72 battle starts. The run reached the party boat, displayed both closing cards and saved completion. The title menu returned to **Continue · Ch. 66** with no intervention, page errors or failed requests. The automated test took 459.8 seconds. Reading and playing at normal speed takes much longer.

An earlier integrated build at [0684154](https://github.com/briantfbell/Hells_Vengeance_Game/commit/068415464fd12808b45b4a47fa6f43960ede1c9f) completed the reduced-motion route with 8,081 inputs. The final build also passed the focused reduced-motion tests.

The source also passed 449 desktop tests and the scene audit. All 778 inspected frames passed across the audit of 175 scenes and 496 replay entries. No missing literal assets, invalid geometry, missing replay art or deferred combat art errors were reported.

[Spell reel](../spells-v108/README.md) · [Physical combat](../attacks-v108/README.md) · [Music and audio](../sound-v108/README.md) · [Campaign scenes](../world-v108/README.md)

<details>
<summary>Ending and save transfer screenshots · spoilers</summary>

![The restored Chapter 66 party in the unpacked game](restored-field.png)

![The title menu after playing to the end](end.png)

</details>
