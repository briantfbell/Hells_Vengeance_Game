# Build 83 • Verified Miyoo Mini Plus prerelease

[Onion game ZIP](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v83/Hells-Vengeance-Miyoo-UI-v83.zip) · [Installation and release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v83) · [Tested commit](https://github.com/briantfbell/Hells_Vengeance_Game/commit/9ca2b06e4682d8cc79a1876695a9f9440dd6696a) · [Workflow](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49018803078)

Published on 12 December 2026. The tag points at the tested source. The public download and GitHub asset metadata agree with the tested archive. A fresh anonymous download of the checksum matched the original byte for byte.

| Package | Verified value |
| --- | --- |
| ZIP | 158,952,714 bytes |
| SHA-256 | `e108eac3e225dd7696e72c92dd7de591a0cb61bd9e5bdab2f4c3778c63d2d0d5` |
| Extracted size | 266,246,571 bytes |
| ARM executable | 727,960 bytes, ELF32 Cortex-A7, hard float, flags 0x5000400 |
| Executable SHA-256 | `3befa24ebaae604e53f19c3928051418b59c9b74f0492ed74eceaef5187647e4` |
| Assets | 424 BMP, 47 WAV, 104 masks |
| Entries | 595 installed files and two documents |

All paths and CRCs passed. All 99 input hashes matched the tagged Git objects. An independent checkout reproduced 19 runtime files, metadata and documents, including the generated campaign. Test upgrades from v76, v77, v79, v80, v81 and v82 preserved all 20 protected files. A fresh upgrade from v77 with the public download also passed. No saves, startup selector, themes or Onion settings ship in the ZIP. Main remained at `bc708ad` with Pages serving its root.

## Play and release checks

The workflow passed 313 desktop and 503 native Node tests. The continuous controller simulation passed 3,789 checks. A Windows SDL preview reached the banquet and returned through Continue. QEMU ran the compiled ARM game in Linux using the Miyoo sysroot, SDL dummy video and audio, a simulated battery and disposable saves. Ten independent chapter ranges supplied 735 frames. The focused checks added 452, for 1,187 in total.

The emulator reached the Controls card from Pause, guarded queued confirmations until a proposed recipient appeared and verified the disabled healing state with a healthy party. Both the 62,742-pixel map check and the focus recovery tests passed. The Pezzack sequence below shows the dragon fire and the five Strix. A separate Windows SDL comparison against v82 found 154 changes in 649 scenes and byte-identical primary and backup checkpoints.

Chapters 28–36 had the highest logged total across the ten ranges. Tracked assets and the three framebuffers reached 13,932,102 bytes. The 16 MiB QuickJS cap is separate. Neither measure includes OS or process overhead.

| ARM captures at 640×480 | Healing at full HP |
| --- | --- |
| ![Controls from Pause](../../../docs/miyoo-v83/controls.png) | ![Healing at full HP](../../../docs/miyoo-v83/healing.png) |
| ![Bruce over Pezzack](../../../docs/miyoo-v83/fire.png) | ![Strix in flight](../../../docs/miyoo-v83/strix.png) |
| ![Party overview](../../../docs/miyoo-v83/pause.png) | ![The unchanged closing card](../../../docs/miyoo-v83/boat.png) |

The images are lossless conversions of the emulated ARM output. Physical display, amplifier, D-pad, SD latency, suspend, shutdown and power loss still need hardware tests. Frame timings were measured on the Windows SDL host. Crowded fights can still place the enemy gauges over helmets. The following build moves that row above the artwork.

[Build history](../BUILD-HISTORY.md) · [Upgrade guide](../README.md) · [Controls card](../../../docs/controls-v83/README.md) · [Targeting](../../../docs/battle-focus-v83/README.md) · [Pezzack](../../../docs/pezzack-v83/README.md) · [Frame timing](../../../docs/FRAME_TIMING_V83.md)
