# Build 96 • Verified Miyoo Mini Plus prerelease

[Onion game ZIP](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v96/Hells-Vengeance-Miyoo-UI-v96.zip) · [Installation and release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v96) · [Tested commit](https://github.com/briantfbell/Hells_Vengeance_Game/commit/4c5a353d4ed91dd95f561e931f645b1321db0edd) · [Workflow](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49048006619)

Published on 12 December 2026. The tag points at the tested source. The public download and GitHub asset metadata agree with the tested archive. A fresh anonymous download of the checksum matched the original byte for byte.

| Package | Verified value |
| --- | --- |
| ZIP | 159,472,942 bytes |
| SHA-256 | `12a7fa6939ae2b409803bde3c00bc768409a27fe800ebae53cee96cf53cfab77` |
| Extracted size | 267,661,510 bytes |
| ARM executable | 732,068 bytes, ELF32 Cortex-A7, hard float, flags 0x5000400 |
| Executable SHA-256 | `5f0c24ad90629ddc0c05655437fb3d5b113e88e1f33f23c5675a0909ebc6c995` |
| Assets | 433 BMP, 61 WAV, 104 masks |
| Entries | 618 installed files and two documents |

All paths and CRCs passed. All 99 input hashes matched the tagged Git objects. An independent checkout reproduced 19 runtime files, metadata and documents, including the generated campaign. Test upgrades from v76, v77, v79, v80, v81, v82, v83, v84, v85, v86, v87, v88, v89, v90, v91, v92, v93, v94 and v95 preserved all 20 protected files. A fresh upgrade from v77 with the public download also passed. No saves, startup selector, themes or Onion settings ship in the ZIP. Main remained at `bc708ad` with Pages serving its root.

## Play and release checks

The workflow passed 378 desktop and 615 native Node tests. The continuous controller simulation passed 3,789 checks. A Windows SDL preview reached the party boat and returned through Continue. QEMU ran the compiled ARM game in Linux using the Miyoo sysroot, SDL dummy video and audio, a simulated battery and disposable saves. Ten independent chapter ranges supplied 735 frames. The focused checks added 474, for 1,209 in total.

The emulated SDL tests exercised focus recovery, held directions, protected slot replacement and the fade on player exit. The mixer played 35 effects and honored music mute. An unreadable primary or slot kept both backups. Recovery from the title preserved an abandoned battle backup, and saving the recovered party manually left autosave paused. Reviewed the Ash House arrival, the mounted arrival at Dusk Square, both live field captions, the first giants and the closing card.

Chapters 28–36 had the highest logged total across the ten ranges. Tracked assets and the three framebuffers reached 14,321,854 bytes. The 16 MiB QuickJS cap is separate. Neither measure includes OS or process overhead.

| ARM captures at 640×480 | Related scene |
| --- | --- |
| ![The Ash House guardian faces the party](../../../docs/miyoo-v96/ash.png) | ![Dusk Square and the mounted arrival](../../../docs/miyoo-v96/charge.png) |
| ![The guard’s order at Hinji](../../../docs/miyoo-v96/escort.png) | ![The thrall runs toward the cave](../../../docs/miyoo-v96/bait.png) |
| ![The first pair of giants emerges](../../../docs/miyoo-v96/emerge.png) | ![El Guapo’s party boat](../../../docs/miyoo-v96/toast.png) |

The images are lossless conversions of the emulated ARM output. Physical display, amplifier, D-pad, SD latency, suspend, shutdown and power loss still need hardware tests. Keep an independent backup. Play in one browser tab at a time. The desktop save warning checks for changes that are already visible to the other tab. Truly simultaneous writes can still race. Export temporary sessions before closing the page. Desktop and native saves are separate.

Select an action and press A separately, especially when changing field prompts. Some enemy poses are still shared. The short exit fade depends on the handheld audio driver. At very rapid input rates a redundant UI sound can drop while four effects are playing.

[Build history](../BUILD-HISTORY.md) · [Upgrade guide](../README.md) · [Dusk Square and the Ash House](../../../docs/angel-v96/README.md) · [Church](../../../docs/church-v96/README.md) · [The twins](../../../docs/menador-v96/README.md) · [Hinji](../../../docs/hinji-v96/README.md) · [Nidal](../../../docs/cave-v96/README.md) · [Exit audio](../../../docs/exit-v96/README.md) · [Browser saves](../../../docs/tabs-v96/README.md) · [Pointer travel](../../../docs/routes-v96/README.md) · [Duels](../../../docs/duels-v96/README.md)
