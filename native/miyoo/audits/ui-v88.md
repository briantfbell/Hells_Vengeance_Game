# Build 88 • Verified Miyoo Mini Plus prerelease

[Onion game ZIP](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v88/Hells-Vengeance-Miyoo-UI-v88.zip) · [Installation and release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v88) · [Tested commit](https://github.com/briantfbell/Hells_Vengeance_Game/commit/94654ddb456fd95232561be83a017a40cf08dd22) · [Workflow](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49030712284)

Published on 12 December 2026. The tag points at the tested source. The public download and GitHub asset metadata agree with the tested archive. A fresh anonymous download of the checksum matched the original byte for byte.

| Package | Verified value |
| --- | --- |
| ZIP | 159,164,395 bytes |
| SHA-256 | `060ea6bce5e84f9b27ace492591251a03c4e546cb5374d686127ab04960f8510` |
| Extracted size | 267,319,944 bytes |
| ARM executable | 732,060 bytes, ELF32 Cortex-A7, hard float, flags 0x5000400 |
| Executable SHA-256 | `cb3e153a1e2dec18c261a4f9bf2fbb4cdfc7e1a2ebb125d808a98ef8b4f82f5d` |
| Assets | 430 BMP, 52 WAV, 104 masks |
| Entries | 606 installed files and two documents |

All paths and CRCs passed. All 99 input hashes matched the tagged Git objects. An independent checkout reproduced 19 runtime files, metadata and documents, including the generated campaign. Test upgrades from v76, v77, v79, v80, v81, v82, v83, v84, v85, v86 and v87 preserved all 20 protected files. A fresh upgrade from v77 with the public download also passed. No saves, startup selector, themes or Onion settings ship in the ZIP. Main remained at `bc708ad` with Pages serving its root.

## Play and release checks

The workflow passed 338 desktop and 551 native Node tests. The continuous controller simulation passed 3,789 checks. A Windows SDL preview reached the banquet and returned through Continue. QEMU ran the compiled ARM game in Linux using the Miyoo sysroot, SDL dummy video and audio, a simulated battery and disposable saves. Ten independent chapter ranges supplied 735 frames. The focused checks added 461, for 1,196 in total.

The ARM pixel check found 50,015 matching background pixels on the Western Star, 50,697 in Whisperwood, 53,857 at Dinyar and 49,996 on the unchanged South Road. The paired St. Ilnius frames show Bruce between Reese and Draymus, then clear of the impact. The Phase input probe, focus recovery and music continuity also passed.

Chapters 28–36 had the highest logged total across the ten ranges. Tracked assets and the three framebuffers reached 13,994,414 bytes. The 16 MiB QuickJS cap is separate. Neither measure includes OS or process overhead.

| ARM captures at 640×480 | Related scene |
| --- | --- |
| ![On board the Western Star](../../../docs/miyoo-v88/sea.png) | ![In Whisperwood](../../../docs/miyoo-v88/woods.png) |
| ![At Dinyar](../../../docs/miyoo-v88/abbey.png) | ![On the South Road](../../../docs/miyoo-v88/road.png) |
| ![Bruce before Blink](../../../docs/miyoo-v88/bruce.png) | ![The strike on empty stone](../../../docs/miyoo-v88/blink.png) |

The images are lossless conversions of the emulated ARM output. Physical display, amplifier, D-pad, SD latency, suspend, shutdown and power loss still need hardware tests. The checkpoint speed measurements are from Windows. Some effects can briefly cover a sprite. In large battles, press the D-pad during the reveal to check for a tenth initiative roll. Keep a separate manual save after the cave rest before the supply raids. Reaching the Fastness summit with one survivor and no healing can leave very little chance of recovery on Retry.

[Build history](../BUILD-HISTORY.md) · [Upgrade guide](../README.md) · [The empty stone](../../../docs/blink-v88/README.md) · [Hit and miss](../../../docs/results-v88/README.md) · [Battle colors](../../../docs/battle-color-v88/README.md) · [Checkpoints](../../../docs/CHECKPOINT_COST_V88.md) · [Party selection](../../../docs/leader-v88/README.md)
