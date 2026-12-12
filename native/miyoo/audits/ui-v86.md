# Build 86 • Verified Miyoo Mini Plus prerelease

[Onion game ZIP](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v86/Hells-Vengeance-Miyoo-UI-v86.zip) · [Installation and release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v86) · [Tested commit](https://github.com/briantfbell/Hells_Vengeance_Game/commit/8356dfb27712ec0ef26a21a26c02e9318ca03d54) · [Workflow](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49026686353)

Published on 12 December 2026. The tag points at the tested source. The public download and GitHub asset metadata agree with the tested archive. A fresh anonymous download of the checksum matched the original byte for byte.

| Package | Verified value |
| --- | --- |
| ZIP | 159,195,738 bytes |
| SHA-256 | `9f440ef8d1370aec9c1628bc67fb3b35a11d3e61a88e93833b8bc650b8cd8baf` |
| Extracted size | 267,279,953 bytes |
| ARM executable | 732,060 bytes, ELF32 Cortex-A7, hard float, flags 0x5000400 |
| Executable SHA-256 | `eb95210f8a1533f70ff12377e04c248906636e647e074cbdd039eea88837bcd6` |
| Assets | 428 BMP, 51 WAV, 104 masks |
| Entries | 603 installed files and two documents |

All paths and CRCs passed. All 99 input hashes matched the tagged Git objects. An independent checkout reproduced 19 runtime files, metadata and documents, including the generated campaign. Test upgrades from v76, v77, v79, v80, v81, v82, v83, v84 and v85 preserved all 20 protected files. A fresh upgrade from v77 with the public download also passed. No saves, startup selector, themes or Onion settings ship in the ZIP. Main remained at `bc708ad` with Pages serving its root.

## Play and release checks

The workflow passed 326 desktop and 534 native Node tests. The continuous controller simulation passed 3,789 checks. A Windows SDL preview reached the banquet and returned through Continue. QEMU ran the compiled ARM game in Linux using the Miyoo sysroot, SDL dummy video and audio, a simulated battery and disposable saves. Ten independent chapter ranges supplied 735 frames. The focused checks added 459, for 1,194 in total.

Checked the closing gate at Fort Arego, the South Road cavalry, the prisoners’ escape at Pezzack, the barn, the frost giant settlement and the last card on the banquet. The ARM event tests also passed focus loss, abandoned battle recovery, guide navigation, two potion doses and music resumption after combat.

Chapters 28–36 had the highest logged total across the ten ranges. Tracked assets and the three framebuffers reached 14,260,406 bytes. The 16 MiB QuickJS cap is separate. Neither measure includes OS or process overhead.

| ARM captures at 640×480 | Related scene |
| --- | --- |
| ![Arego gate closing](../../../docs/miyoo-v86/gate.png) | ![Flames on the South Road](../../../docs/miyoo-v86/cavalry.png) |
| ![The prisoners at Pezzack](../../../docs/miyoo-v86/escape.png) | ![The barn](../../../docs/miyoo-v86/barn.png) |
| ![Diversion in the frost giant yard](../../../docs/miyoo-v86/yard.png) | ![Original banquet and end card](../../../docs/miyoo-v86/outro.png) |

The images are lossless conversions of the emulated ARM output. Physical display, amplifier, D-pad, SD latency, suspend, shutdown and power loss still need hardware tests. Footprints clear when you reload. Some defeated opponents still fade in their standing pose. In battle, give the selection time to move before pressing A for an immediate command such as Phase.

[Build history](../BUILD-HISTORY.md) · [Upgrade guide](../README.md) · [The gate](../../../docs/arego-v86/README.md) · [Fire](../../../docs/road-v86/README.md) · [Snow](../../../docs/snow-v86/README.md) · [Casting](../../../docs/casting-v86/README.md) · [Survivors](../../../docs/survivors-v86/README.md) · [Church audio](../../../docs/church-sound-v86/README.md) · [Scenery](../../../docs/scenery-v86/README.md) · [Conversations](../../../docs/cast-v86/README.md)
