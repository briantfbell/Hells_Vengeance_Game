# Build 98 • Verified Miyoo Mini Plus prerelease

[Onion game ZIP](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v98/Hells-Vengeance-Miyoo-UI-v98.zip) · [Installation and release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v98) · [Tested commit](https://github.com/briantfbell/Hells_Vengeance_Game/commit/43f07d82a2e18aad8ce265b1e2bae809d2d36169) · [Workflow](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49053713672)

Published on 12 December 2026. The tag points at the tested source. The public download and GitHub asset metadata agree with the tested archive. A fresh anonymous download of the checksum matched the original byte for byte.

| Package | Verified value |
| --- | --- |
| ZIP | 159,556,942 bytes |
| SHA-256 | `6388f9dff01f3881621527ee3ce9c4a34bfe926f076b42532ac76cb080dd144b` |
| Extracted size | 267,762,851 bytes |
| ARM executable | 732,068 bytes, ELF32 Cortex-A7, hard float, flags 0x5000400 |
| Executable SHA-256 | `a6107a197478891013c28cc7089203a864844eeb56d998c21d44ee2731fe4376` |
| Assets | 433 BMP, 66 WAV, 104 masks |
| Entries | 623 installed files and two documents |

All paths and CRCs passed. All 99 input hashes matched the tagged Git objects. An independent checkout reproduced 19 runtime files, metadata and documents, including the generated campaign. Test upgrades from v76, v77, v79, v80, v81, v82, v83, v84, v85, v86, v87, v88, v89, v90, v91, v92, v93, v94, v95, v96 and v97 preserved all 20 protected files. A fresh upgrade from v77 with the public download also passed. No saves, startup selector, themes or Onion settings ship in the ZIP. Main remained at `bc708ad` with Pages serving its root.

## Play and release checks

The workflow passed 387 desktop and 642 native Node tests. The continuous controller simulation passed 3,789 checks. A Windows SDL preview reached the party boat and returned through Continue. QEMU ran the compiled ARM game in Linux using the Miyoo sysroot, SDL dummy video and audio, a simulated battery and disposable saves. Ten independent chapter ranges supplied 735 frames. The focused checks added 474, for 1,209 in total.

Inspected the Kintargo completion card, five-opponent labels in the Armory and St. Ilnius, the inn, the cellar and the closing card. The ARM run covered 40 non-silent effects, focus, a held direction, manual recovery after a failed read and both boot choices.

Chapters 28–36 had the highest logged total across the ten ranges. Tracked assets and the three framebuffers reached 14,410,278 bytes. The 16 MiB QuickJS cap is separate. Neither measure includes OS or process overhead.

| ARM captures at 640×480 | Related scene |
| --- | --- |
| ![Kintargo’s checkpoint](../../../docs/miyoo-v98/docks.png) | ![The Armory at five opponents](../../../docs/miyoo-v98/armory.png) |
| ![Uskwood Inn](../../../docs/miyoo-v98/hearth.png) | ![Bob’s cellar](../../../docs/miyoo-v98/cellar.png) |
| ![Five statues in St. Ilnius](../../../docs/miyoo-v98/statues.png) | ![The original epilogue](../../../docs/miyoo-v98/ending.png) |

The images are lossless conversions of the emulated ARM output. Physical display, amplifier, D-pad, SD latency, suspend, shutdown and power loss still need hardware tests. Keep an independent save backup. A character saved directly in front of Bob may still be there on loading. Walk down to clear the bed. The short names Dent, Bo, Hound, Swan, Giant and Fex are retained when space is tight. Some enemy poses are shared. With four simultaneous effects a repeated menu chime may drop. For desktop, replace the entire folder together and refresh after updates. A mixture of old and new scripts can freeze play. Use one tab per campaign. If another tab has newer progress, a failed Load checkpoint in an older tab can cause that tab to overwrite the newer checkpoint on exit. Keep a separate export before switching tabs. Export during ordinary exploration. During a conversation, Export can instead pick up a different tab’s checkpoint.

[Build history](../BUILD-HISTORY.md) · [Upgrade guide](../README.md) · [Kintargo saves](../../../docs/docks-v98/README.md) · [Enemy names](../../../docs/names-v98/README.md) · [Quick dice](../../../docs/quick-v98/README.md) · [Harbor lamps](../../../docs/quay-v98/README.md) · [The hearth](../../../docs/hearth-v98/README.md) · [Sound comparisons](../../../docs/fire-v98/README.md) · [The cellar](../../../docs/cellar-v98/README.md) · [Desktop loading](../../../docs/loading-v98/README.md)
