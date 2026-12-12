# Build 87 • Verified Miyoo Mini Plus prerelease

[Onion game ZIP](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v87/Hells-Vengeance-Miyoo-UI-v87.zip) · [Installation and release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v87) · [Tested commit](https://github.com/briantfbell/Hells_Vengeance_Game/commit/410acef1af3095d7cb23fbe25a837afaaba9b3eb) · [Workflow](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49028515515)

Published on 12 December 2026. The tag points at the tested source. The public download and GitHub asset metadata agree with the tested archive. A fresh anonymous download of the checksum matched the original byte for byte.

| Package | Verified value |
| --- | --- |
| ZIP | 159,162,521 bytes |
| SHA-256 | `e247e48917102370d8afb232493b587870d31272cd6c5b3d4a399f260a2c19fd` |
| Extracted size | 267,316,313 bytes |
| ARM executable | 732,060 bytes, ELF32 Cortex-A7, hard float, flags 0x5000400 |
| Executable SHA-256 | `6d91dbd4097b3ce28b6a6171b5f21c8a72e2f6f5fa9a40ca52925b0eea65c914` |
| Assets | 430 BMP, 52 WAV, 104 masks |
| Entries | 606 installed files and two documents |

All paths and CRCs passed. All 99 input hashes matched the tagged Git objects. An independent checkout reproduced 19 runtime files, metadata and documents, including the generated campaign. Test upgrades from v76, v77, v79, v80, v81, v82, v83, v84, v85 and v86 preserved all 20 protected files. A fresh upgrade from v77 with the public download also passed. No saves, startup selector, themes or Onion settings ship in the ZIP. Main remained at `bc708ad` with Pages serving its root.

## Play and release checks

The workflow passed 332 desktop and 543 native Node tests. The continuous controller simulation passed 3,789 checks. A Windows SDL preview reached the banquet and returned through Continue. QEMU ran the compiled ARM game in Linux using the Miyoo sysroot, SDL dummy video and audio, a simulated battery and disposable saves. Ten independent chapter ranges supplied 735 frames. The focused checks added 461, for 1,196 in total.

At St. Ilnius, the ARM SDL harness confirmed that a queued direction and A preserve J’Mal’s turn and all five Phase charges. The next press spent exactly one. The focus, menu, recovery, two-dose potion and music continuity checks passed. The Whisperwood capture shows two distinct target labels. Freya’s duel also shows the remaining placement problem with MISS over the face.

Chapters 28–36 had the highest logged total across the ten ranges. Tracked assets and the three framebuffers reached 13,994,414 bytes. The 16 MiB QuickJS cap is separate. Neither measure includes OS or process overhead.

| ARM captures at 640×480 | Related scene |
| --- | --- |
| ![Attack is selected](../../../docs/miyoo-v87/phase-start.png) | ![Five charges after selecting Phase](../../../docs/miyoo-v87/phase-preview.png) |
| ![Two Whisperwood spiders](../../../docs/miyoo-v87/webs.png) | ![Four Sword Knights](../../../docs/miyoo-v87/knights.png) |
| ![The Tathlum duel](../../../docs/miyoo-v87/duel.png) | ![El Guapo’s banquet](../../../docs/miyoo-v87/banquet.png) |

The images are lossless conversions of the emulated ARM output. Physical display, amplifier, D-pad, SD latency, suspend, shutdown and power loss still need hardware tests. The second front and back steps mirror a few shoulder highlights. At St. Ilnius, Reese can partly hide Bruce during his scripted escape. The desktop and handheld builds have separate save systems. Keep a separate manual save after the cave rest before the supply raids. Reaching the Fastness summit with one survivor and no healing can leave very little chance of recovery on Retry.

[Build history](../BUILD-HISTORY.md) · [Upgrade guide](../README.md) · [Queued commands](../../../docs/commands-v87/README.md) · [Whisperwood](../../../docs/whisperwood-v87/README.md) · [Riders](../../../docs/riders-v87/README.md) · [J’Mal](../../../docs/stride-v87/README.md) · [Battlefield](../../../docs/backdrop-v87/README.md) · [Music](../../../docs/march-v87/README.md) · [River](../../../docs/river-v87/README.md) · [Browser controls](../../../docs/controls-v87/README.md)
