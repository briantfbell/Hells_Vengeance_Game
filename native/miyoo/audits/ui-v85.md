# Build 85 • Verified Miyoo Mini Plus prerelease

[Onion game ZIP](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v85/Hells-Vengeance-Miyoo-UI-v85.zip) · [Installation and release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v85) · [Tested commit](https://github.com/briantfbell/Hells_Vengeance_Game/commit/d6fe259ace895a24a412f5d8326b540521be15bb) · [Workflow](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49024977937)

Published on 12 December 2026. The tag points at the tested source. The public download and GitHub asset metadata agree with the tested archive. A fresh anonymous download of the checksum matched the original byte for byte.

| Package | Verified value |
| --- | --- |
| ZIP | 159,073,247 bytes |
| SHA-256 | `f1910390ed27a030a57d2a54439f37d6e48aece61ed0b61e8709ee573fc98dd4` |
| Extracted size | 266,872,442 bytes |
| ARM executable | 732,060 bytes, ELF32 Cortex-A7, hard float, flags 0x5000400 |
| Executable SHA-256 | `c86d278e3457ea1aa96eda7cf60b659efaf5e49fd92560f944025b1036285bec` |
| Assets | 426 BMP, 49 WAV, 104 masks |
| Entries | 599 installed files and two documents |

All paths and CRCs passed. All 99 input hashes matched the tagged Git objects. An independent checkout reproduced 19 runtime files, metadata and documents, including the generated campaign. Test upgrades from v76, v77, v79, v80, v81, v82, v83 and v84 preserved all 20 protected files. A fresh upgrade from v77 with the public download also passed. No saves, startup selector, themes or Onion settings ship in the ZIP. Main remained at `bc708ad` with Pages serving its root.

## Play and release checks

The workflow passed 323 desktop and 515 native Node tests. The continuous controller simulation passed 3,789 checks. A Windows SDL preview reached the banquet and returned through Continue. QEMU ran the compiled ARM game in Linux using the Miyoo sysroot, SDL dummy video and audio, a simulated battery and disposable saves. Ten independent chapter ranges supplied 735 frames. The focused checks added 459, for 1,194 in total.

The first candidate stopped under the strict compiler check in the SDL mixer test. The replacement kept the warning flags and corrected the ambiguous indentation. It passed the callback test, including battle return, loop wrap, cache size, destination changes and restart. The test driver reached the Barrowood grove using the suggested turn, spent exactly two doses on the chosen companions and verified both results on disk. Menu, focus loss, held direction, recovery and slot overwrite checks passed.

Chapters 28–36 had the highest logged total across the ten ranges. Tracked assets and the three framebuffers reached 14,211,630 bytes. The 16 MiB QuickJS cap is separate. Neither measure includes OS or process overhead.

| ARM captures at 640×480 | Related scene |
| --- | --- |
| ![A detour at the sixth stone](../../../docs/miyoo-v85/turn.png) | ![The grove in reach](../../../docs/miyoo-v85/grove.png) |
| ![J’Mal has full health](../../../docs/miyoo-v85/dose.png) | ![Down selects Jason](../../../docs/miyoo-v85/jason.png) |
| ![Rhona at the lower platforms](../../../docs/miyoo-v85/rhona.png) | ![El Guapo’s party boat](../../../docs/miyoo-v85/boat.png) |

The images are lossless conversions of the emulated ARM output. Physical display, amplifier, D-pad, SD latency, suspend, shutdown and power loss still need hardware tests. Guidance gives the first turn to a single objective. In this build, a few large story effects can briefly cover the party. In battle, give the selection time to move before pressing A for an immediate command such as Phase.

[Build history](../BUILD-HISTORY.md) · [Upgrade guide](../README.md) · [Map turns](../../../docs/detour-v85/README.md) · [Healing](../../../docs/potion-v85/README.md) · [Listening](../../../docs/music-v85/README.md) · [Dialogue](../../../docs/dialogue-v85/README.md) · [Defenders](../../../docs/ranks-v85/README.md)
