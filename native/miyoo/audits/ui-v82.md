# Build 82 • Verified Miyoo Mini Plus prerelease

[Onion game ZIP](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v82/Hells-Vengeance-Miyoo-UI-v82.zip) · [Installation and release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v82) · [Tested commit](https://github.com/briantfbell/Hells_Vengeance_Game/commit/e0a722a9fe98af42026945a8587bb99b421e4e34) · [Workflow](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49017424558)

Published on 12 December 2026. The tag points at the tested source. The public download and GitHub asset metadata agree with the tested archive. A fresh anonymous download of the checksum matched the original byte for byte.

| Package | Verified value |
| --- | --- |
| ZIP | 158,899,020 bytes |
| SHA-256 | `c79b452e03ba074adb123d1f79e56ad753b2197ccf68456192936c0fb03fdab2` |
| Extracted size | 266,204,268 bytes |
| ARM executable | 727,960 bytes, ELF32 Cortex-A7, hard float, flags 0x5000400 |
| Executable SHA-256 | `ca57d63396a199254067c902c323d6968ba99101354330607572ca3559c30f63` |
| Assets | 424 BMP, 45 WAV, 104 masks |
| Entries | 593 installed files and two documents |

All paths and CRCs passed. All 99 input hashes matched the tagged Git objects. An independent checkout reproduced 19 runtime files, metadata and documents, including the generated campaign. Test upgrades from v76, v77, v79, v80 and v81 preserved all 20 protected files. A fresh upgrade from v77 with the public download also passed. No saves, startup selector, themes or Onion settings ship in the ZIP. Main remained at `bc708ad` with Pages serving its root.

## Play and release checks

The workflow passed 297 desktop and 491 native Node tests. The continuous controller simulation passed 3,789 checks. A Windows SDL preview reached the banquet and returned through Continue. QEMU ran the compiled ARM game in Linux using the Miyoo sysroot, SDL dummy video and audio, a simulated battery and disposable saves. Ten independent chapter ranges supplied 735 frames. The focused checks added 450, for 1,185 in total.

The first candidate at `0bd4f1d` passed the original suite but an added focus-loss probe exposed an accidental overwrite risk. That candidate stayed unpublished. The replacement passed SDL slot confirmation, Menu and held-direction recovery, the splash and dialogue checks and 7,197 label associations. The Kintargo map contained 62,742 checked floor pixels plus 156 party and 156 goal pixels. The long J’Mal response below uses a deliberately long test line for paging. The story script is unchanged.

Chapters 28–36 had the highest logged total across the ten ranges. Tracked assets and the three framebuffers reached 13,900,834 bytes. The 16 MiB QuickJS cap is separate. Neither measure includes OS or process overhead.

| ARM captures at 640×480 | Long response fixture |
| --- | --- |
| ![Kintargo guide](../../../docs/miyoo-v82/street.png) | ![Long response fixture](../../../docs/miyoo-v82/decision.png) |
| ![Reese at Malebolge](../../../docs/miyoo-v82/reese.png) | ![Word of Recall](../../../docs/miyoo-v82/recall.png) |
| ![Skadi’s settlement](../../../docs/miyoo-v82/skadi.png) | ![El Guapo’s party boat](../../../docs/miyoo-v82/boat.png) |

The images are lossless conversions of the emulated ARM output. Physical display, amplifier, D-pad, SD latency, suspend, shutdown and power loss still need hardware tests. The guide indicates destinations and direction. It does not calculate a path around walls. On this build, check the recipient before pressing A a second time during combat. The following build also guards same-frame battle confirmations.

[Build history](../BUILD-HISTORY.md) · [Upgrade guide](../README.md) · [Current area map](../../../docs/field-guide-v82/README.md) · [Decision prompts](../../../docs/confirm-v82/README.md) · [Fort Arego](../../../docs/recall-v82/README.md)
