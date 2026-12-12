# Build 80 • Verified Miyoo Mini Plus prerelease

[Download the Onion game ZIP](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v80/Hells-Vengeance-Miyoo-UI-v80.zip) · [Installation and release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v80) · [Tested commit](https://github.com/briantfbell/Hells_Vengeance_Game/commit/1e92355b6b3fef9833db1df02d46fda5d928fc07) · [Workflow](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49005749120)

Published on 12 December 2026. The tag points at the tested source. The public ZIP and GitHub’s asset metadata match the tested archive. A fresh anonymous download of the checksum also matched the original byte for byte.

| Package | Verified value |
| --- | --- |
| ZIP | 158,117,136 bytes |
| SHA-256 | `6f44ba7fada9bcec1be35a65162a2a29bac7752ccfd03f40ef4bd1f917680624` |
| Extracted size | 265,281,974 bytes |
| ARM executable | 727,960 bytes, ELF32 Cortex-A7, hard-float flags 0x5000400 |
| Executable SHA-256 | `45dbcdd905f50f1c7cd5c8c9ee59a60ac37992cccd987da7fd8d1abdea64a920` |
| Assets | 423 BMP, 41 WAV, 104 masks |
| Entries | 588 installed files and two documents |

All paths and CRCs passed. All 99 input hashes matched the tagged Git objects. Nineteen runtime files, metadata and documents including the generated campaign matched an independent checkout. Simulated merges from v76, v77 and v79 kept all 20 protected files, as did a repeat upgrade from v77 using the public download. The package has no saves, startup selector, theme or Onion settings. Main remained at `bc708ad` with Pages serving the root of that branch.

## Play and release checks

The clean workflow passed 270 desktop and 461 native Node tests. The continuous controller simulation passed 3,789 checks. QEMU ran the actual ARM executable with the Miyoo sysroot, SDL dummy video and audio, test battery data and isolated profiles. Ten independent chapter ranges completed Chapters 1–66 with 735 captures. Focused checks added 449 frames, including startup, combat, menus, story, effects and recovery. Confirming a full-health potion target preserved the turn, inventory and next roll.

The largest logged peak in the ten chapter ranges was 13,772,896 bytes in Chapters 28–36, including the three framebuffers. This counts tracked assets and buffers. The script heap has its own 16 MiB limit. The numbers exclude process and system overhead. Real SD speed, controls, screen, speaker, battery, suspend and power loss still require a physical Miyoo.

| Gathering the party | Confirming a full-health target |
| --- | --- |
| ![Harbor at startup](../../../docs/miyoo-v80/harbor.png) | ![Full health message](../../../docs/miyoo-v80/potion.png) |
| ![Manticore above the ramparts](../../../docs/miyoo-v80/manticore.png) | ![Two figures in the ice](../../../docs/miyoo-v80/ice.png) |
| ![Party reaches the banquet](../../../docs/miyoo-v80/boat.png) | ![Original final card](../../../docs/miyoo-v80/ending.png) |

Each frame comes from the emulated ARM build, converted losslessly to PNG at 640×480. See the [build history](../BUILD-HISTORY.md), [upgrade directions](../README.md) and [sprite memory comparison](../../../docs/MIYOO_ATLAS_LIFETIME_V80.md).

In v80, leaving a conversation or fight through Main menu can still block Save slots or Restore previous. Choose Continue, then press START and Y in free exploration to open Settings & Saves. Build 81 corrects the abandoned scene state.
