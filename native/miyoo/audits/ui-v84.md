# Build 84 • Verified Miyoo Mini Plus prerelease

[Onion game ZIP](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v84/Hells-Vengeance-Miyoo-UI-v84.zip) · [Installation and release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v84) · [Tested commit](https://github.com/briantfbell/Hells_Vengeance_Game/commit/bf97de1036f4c6cac2304b209c0d91d1ca10aec0) · [Workflow](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49021433022)

Published on 12 December 2026. The tag points at the tested source. The public download and GitHub asset metadata agree with the tested archive. A fresh anonymous download of the checksum matched the original byte for byte.

| Package | Verified value |
| --- | --- |
| ZIP | 159,020,782 bytes |
| SHA-256 | `7a8df2482b090204c911de5cf0faee3a2f5fa3cc43d90bc20c41e38d25dd6936` |
| Extracted size | 266,531,715 bytes |
| ARM executable | 727,960 bytes, ELF32 Cortex-A7, hard float, flags 0x5000400 |
| Executable SHA-256 | `3ee7bf93a4b101ad1f4a2883b1bfe735b1fbfab4e7bdc795bdc8ec414a8d2ea1` |
| Assets | 425 BMP, 49 WAV, 104 masks |
| Entries | 598 installed files and two documents |

All paths and CRCs passed. All 99 input hashes matched the tagged Git objects. An independent checkout reproduced 19 runtime files, metadata and documents, including the generated campaign. Test upgrades from v76, v77, v79, v80, v81, v82 and v83 preserved all 20 protected files. A fresh upgrade from v77 with the public download also passed. No saves, startup selector, themes or Onion settings ship in the ZIP. Main remained at `bc708ad` with Pages serving its root.

## Play and release checks

The workflow passed 319 desktop and 511 native Node tests. The continuous controller simulation passed 3,789 checks. A Windows SDL preview reached the banquet and returned through Continue. QEMU ran the compiled ARM game in Linux using the Miyoo sysroot, SDL dummy video and audio, a simulated battery and disposable saves. Ten independent chapter ranges supplied 735 frames. The focused checks added 452, for 1,187 in total.

The ARM checks retained guard numbers and HP above helmets when the fourth guard fell. SDL focus and manual recovery passed. Across the campaign, the geometry test made 10,267 label associations in 74 battles. A separate Windows SDL comparison against v83 found 57 changed scenes among 649. The primary and backup checkpoints matched byte for byte.

Chapters 28–36 had the highest logged total across the ten ranges. Tracked assets and the three framebuffers reached 14,211,630 bytes. The 16 MiB QuickJS cap is separate. Neither measure includes OS or process overhead.

| ARM captures at 640×480 | Three guards and one down |
| --- | --- |
| ![Five Armory defenders](../../../docs/miyoo-v84/armory.png) | ![Three guards and one down](../../../docs/miyoo-v84/guards.png) |
| ![Draymus at the Armory](../../../docs/miyoo-v84/grasp.png) | ![The coffin in transit](../../../docs/miyoo-v84/carry.png) |
| ![Violetta follows the company](../../../docs/miyoo-v84/flight.png) | ![The last card](../../../docs/miyoo-v84/boat.png) |

The images are lossless conversions of the emulated ARM output. Physical display, amplifier, D-pad, SD latency, suspend, shutdown and power loss still need hardware tests. Violetta can briefly overlap the group as the party lifts off. Some opponents still fade while standing, including scripted retreats.

[Build history](../BUILD-HISTORY.md) · [Upgrade guide](../README.md) · [Battle row](../../../docs/enemy-row-v84/README.md) · [Fallen defenders](../../../docs/defenders-v84/README.md) · [Molthune](../../../docs/molthune-v84/README.md) · [Audio comparisons](../../../docs/impact-v84/README.md)
