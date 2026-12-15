# Hell’s Vengeance · A Campaign Reborn

## Playtest build 107

[Download for Miyoo Mini Plus](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v107/Hells-Vengeance-Miyoo-UI-v107.zip) · [Download for PC](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/desktop-v107/Hells-Vengeance-PC-v107.zip) · [Source](https://github.com/briantfbell/Hells_Vengeance_Game/tree/4da533682155023e4a06889495a3cbacb7e0023f) · [Commit history](https://github.com/briantfbell/Hells_Vengeance_Game/commits/main/) · [Development log and backlog](POLISH-LOG.md)

Start with **v107**. It includes the full campaign through El Guapo’s party boat and both closing cards. The ending remains open. No published continuation was established. The full development history is on `main`, which also publishes the [browser game](https://briantfbell.github.io/Hells_Vengeance_Game/).

### Install or upgrade

- **Miyoo Mini Plus with Onion OS**. Shut down and copy the entire `App/HellsVengeance/saves` folder somewhere safe. Extract the ZIP on a computer. Merge the supplied `App/HellsVengeance` into the SD card’s `App` folder. Replace the supplied game files and keep your saves. Safely eject and start **Apps → Hell’s Vengeance**. Your existing startup selector and theme can stay in place. [Release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v107) · [Checksum](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v107/Hells-Vengeance-Miyoo-UI-v107.zip.sha256)
- **PC**. In the old copy, use **Export save** during exploration for every party you want to keep. Extract the new ZIP into a fresh folder and open `Hells-Vengeance-PC/index.html` in Edge or Chrome. Use **Load game → Import save**, check the location and confirm. Import replaces the current checkpoint. Retain your original copy and exports until Continue works after reopening. [Release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/desktop-v107) · [Checksum](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/desktop-v107/Hells-Vengeance-PC-v107.zip.sha256)

The two editions store saves separately. On PC, play in one tab and export before closing if the game reports temporary storage. On Miyoo, wait for a successful save before powering off. If a load reports a storage error, [here is how to keep the current party](retry-v107/README.md).

## What changed from v76

### The party and the world

Each of the six heroes now falls in a different pose. Compare the same face and hands in the two middle rows. The new poses keep each character recognizable at game size.

![The six heroes standing, the former rotated sprites, the new downed poses and their story versions](fallen-comparison.png)

[Thirteen recurring figures](FIELD_POSES.md) also received original field poses. Among the [adversaries](FALLEN_ADVERSARIES.md), the manticore rests its face on a forepaw with its wings folded. Fex lies beside his book. Watch [Rhona carry Cimri](carry-v103/README.md) or [J’Mal prop himself up at the altar](altar-v106/README.md).

| Before | After |
| --- | --- |
| ![The company queues on the street](exploration-v79/prior-street.png) | ![The party spreads out in Kintargo](exploration-v79/after-street.png) |
| ![The church looked sunlit before dawn](lighting-v80/v79-church-breach.png) | ![Window light falls on the paving before dawn](lighting-v80/v80-church-breach.png) |
| ![Riley offers ordinary conversation](hill-v107/pc-land-before.png) | ![His clue takes priority at the same spot](hill-v107/pc-land-after.png) |

These are paired desktop captures from the pass that introduced each change. [Formation and interaction](EXPLORATION_V79.md) keep Viggo visible and bring the party to the bell rope. [Longacre’s lighting](lighting-v80/README.md) follows the time of day. [Riley](hill-v107/README.md) still has his other stories after he points out the clearing. In the [Tailor’s Quarter](guide-v89/README.md), the map now guides you out of a pocket instead of sending you back and forth.

### Reading a turn and keeping progress

| Before | After |
| --- | --- |
| ![A turn with no persistent Guard marker](defense-v106/Earlier.png) | ![Freya’s shield remains visible while J’Mal chooses his move](defense-v106/Guard.png) |
| ![Long names overlap in Load game](playability-v77/before-title-slots.png) | ![Each save fits its own row](playability-v77/after-title-slots.png) |

The first pair comes from Windows SDL and the second from Edge. The [bag and equipment screens](inventory-v81/README.md) show items in wider rows and compare equipment before a change. [Guard and Phase](defense-v106/README.md), [Smoke Bomb](smoke-v106/README.md) and [Sneak Attack](sneak-v102/README.md) show whose protection or penalty is active. [Enemy plans](plans-v106/README.md) account for fallen targets, healing and skipped turns. A [scripted rescue](boarding-v106/README.md) no longer promises an extra turn.

* A held direction could [choose the wrong potion recipient](input-v84/README.md). Targeting now waits for a visible selection. [Pause](pause-v107/README.md) also shows a newly selected Load, Main menu or Exit row before a fresh A press can leave the fight.
* A retry after a late storage failure could overwrite both checkpoint files with the same party. In the [reproduction](retry-v107/README.md), retrying a Chapter 3 load kept the old Chapter 66 party recoverable. Damaging the test primary and reopening confirmed the backup worked.
* Browser checks cover [Continue and export across tabs](CONTINUE_AND_EXPORT.md), [a blocked map or unavailable storage](PLAYABILITY_V77.md) and [saving after the final banquet](BANQUET_RECOVERY.md). Keep independent backups. Physical card failure can still damage saves.

### Music, motion and the handheld

Hear the scene transitions [before](audio-continuity/before-scenes.wav) and [after](audio-continuity/after-scenes.wav). Listen about half a second into each excerpt for the old tick. [Rapid dialogue](AUDIO_CONTINUITY.md) lets the final note ring. Listen for the [Cavern pipe and reed](cavern-v106/README.md) and [Molthune cues](molthune-v105/README.md). Small movements like the [title fire](title-v104/README.md) and [the shopkeeper’s glance](shop-v106/README.md) give the existing art a sense of time and place.

When SDL reports the game hidden, the [mixer fades and holds its place](hidden-v107/README.md) and drawing stops until return. [Trimming unused space around 181 walking frames](crops-v106/README.md) removed 66,063,816 bytes of bitmap requests over a Windows SDL run. All 649 captures stayed identical in that comparison. Actual SD reads and frame timing depend on the device.

## Evidence and limits

| Check | Result |
| --- | --- |
| [PC v107](pc-v107/README.md) | One continuous Edge run went from New Game through 66 chapters and returned to the title. The save held the completion flag. In a separate test a v105 export reopened in the extracted v107 game. |
| [Windows SDL and automated controls](POLISH-LOG.md) | A native Windows preview reached the boat, continued and exited. The controller simulation passed 3,789 checks. The test suites passed 442 desktop and 721 native JavaScript tests. |
| [ARM on QEMU](../native/miyoo/audits/ui-v107.md) | The packaged Cortex-A7 executable covered all 66 chapters across ten independent starts. The workflow produced 1,209 captures including the focused checks. |
| [Upgrading](../native/miyoo/tests/upgrade.py) | Each of 30 installations from v76, v77 and v79 through v106 retained all 20 protected files. These were isolated test folders with sample saves, settings, theme, startup hook and unrelated app data. [v78 was withheld](../native/miyoo/audits/ui-v78.md) after a mine reload failed. |
| Public downloads | Both ZIPs and both checksum files matched the tested copies. All 517 PC and 634 Miyoo entries passed their respective package checks. [v106](../native/miyoo/audits/ui-v106.md) is also available for comparison. |

The Edge test used 8,168 keyboard presses chosen from live game state with reduced motion and a 32× browser clock. It covered one route. ARM testing used dummy SDL video and sound and a simulated battery. There was no physical device available. Actual display, button timing, speaker balance, SD latency, sleep and power loss remain unverified.

| v107 ZIP | SHA-256 |
| --- | --- |
| Miyoo | `168b9f2bdd9a630ef08652c6c7bdb212d01af16fcb6922de9a801ef13b96833c` |
| PC | `a82fc30ef30361d3287c791e4148903c1339fdae8464ca11e5304ba73f381bf5` |

## What to play next

1. On a real Mini Plus, launch from a cold boot, walk through the Silver Star with the D-pad and check small text, music and effects at a comfortable volume. Save in a spare slot, restart, then try sleep and resume. Keep the backup off the card.
2. During ordinary play, note any moment when the intended action and the prompt disagree. A chapter, location, party leader and the last few inputs make stalls and accidental choices much easier to reproduce.
3. Pay attention to turn length and potion pressure between Supply and Fastness. In 500 runs per strategy, basic attacks finished that stretch 363 times and specials with healing finished 492 times. Those simulations support keeping the encounter values until we have a player’s experience. They cannot judge pacing.

Prioritize any lost progress, blocked routes or confusing controls found in play. The display case at Narikopolus Manor can still show the artifacts after the theft even though the party has them and can leave. That visual detail and optional scene embellishments can wait.
