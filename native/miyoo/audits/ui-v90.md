# Build 90 • Verified Miyoo Mini Plus prerelease

[Onion game ZIP](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v90/Hells-Vengeance-Miyoo-UI-v90.zip) · [Installation and release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v90) · [Tested commit](https://github.com/briantfbell/Hells_Vengeance_Game/commit/135d970b81603edfbea532cad36a04c4f72f4e2c) · [Workflow](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49035006830)

Published on 12 December 2026. The tag points at the tested source. The public download and GitHub asset metadata agree with the tested archive. A fresh anonymous download of the checksum matched the original byte for byte.

| Package | Verified value |
| --- | --- |
| ZIP | 159,278,106 bytes |
| SHA-256 | `188f1769620162af06463d39e5e5174ff3b3eb2c556a0a9543cd8a1ca2ca4600` |
| Extracted size | 267,543,184 bytes |
| ARM executable | 732,060 bytes, ELF32 Cortex-A7, hard float, flags 0x5000400 |
| Executable SHA-256 | `62ceb907cc0864ddbf8d6c989b8fdd40d779c05fb6f1de8f73d9d28f702e7ee4` |
| Assets | 432 BMP, 57 WAV, 104 masks |
| Entries | 613 installed files and two documents |

All paths and CRCs passed. All 99 input hashes matched the tagged Git objects. An independent checkout reproduced 19 runtime files, metadata and documents, including the generated campaign. Test upgrades from v76, v77, v79, v80, v81, v82, v83, v84, v85, v86, v87, v88 and v89 preserved all 20 protected files. A fresh upgrade from v77 with the public download also passed. No saves, startup selector, themes or Onion settings ship in the ZIP. Main remained at `bc708ad` with Pages serving its root.

## Play and release checks

The workflow passed 345 desktop and 567 native Node tests. The continuous controller simulation passed 3,789 checks. A Windows SDL preview reached the banquet and returned through Continue. QEMU ran the compiled ARM game in Linux using the Miyoo sysroot, SDL dummy video and audio, a simulated battery and disposable saves. Ten independent chapter ranges supplied 735 frames. The focused checks added 470, for 1,205 in total.

An extra ARM replay held the Senara Chronicle through the gust, lift and settling feathers. The score stayed at rest, the save remained intact and field music resumed before the heart was taken. The jail diamond cleared both duelists. Jason and Draymus faced their targets.

Chapters 28–36 had the highest logged total across the ten ranges. Tracked assets and the three framebuffers reached 14,224,342 bytes. The 16 MiB QuickJS cap is separate. Neither measure includes OS or process overhead.

| ARM captures at 640×480 | Related scene |
| --- | --- |
| ![Gust](../../../docs/miyoo-v90/gust.png) | ![Feathers in flight](../../../docs/miyoo-v90/lift.png) |
| ![Resting feathers](../../../docs/miyoo-v90/still.png) | ![Duelists on the porch](../../../docs/miyoo-v90/jail.png) |
| ![Jason facing Viggo](../../../docs/miyoo-v90/jason.png) | ![Draymus in the Armory](../../../docs/miyoo-v90/draymus.png) |

The images are lossless conversions of the emulated ARM output. Physical display, amplifier, D-pad, SD latency, suspend, shutdown and power loss still need hardware tests. Some defeated opponents still fade in place. Timing measurements for desktop downloads depend on the connection. Desktop and native saves are separate.

[Build history](../BUILD-HISTORY.md) · [Upgrade guide](../README.md) · [Senara video and stills](../../../docs/senara-v90/README.md) · [Spell poses](../../../docs/casts-v90/README.md) · [Jail comparison](../../../docs/porch-v90/jail.png) · [Desktop measurements](../../../docs/desktop-resume-v90.md)
