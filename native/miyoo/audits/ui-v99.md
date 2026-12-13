# Build 99 • Verified Miyoo Mini Plus prerelease

[Onion game ZIP](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v99/Hells-Vengeance-Miyoo-UI-v99.zip) · [Installation and release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v99) · [Tested commit](https://github.com/briantfbell/Hells_Vengeance_Game/commit/0bb5311d53cbb9a3490f044b7a30b2740b31e02f) · [Workflow](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49055642576)

Published on 12 December 2026. The tag points at the tested source. The public download and GitHub asset metadata agree with the tested archive. A fresh anonymous download of the checksum matched the original byte for byte.

| Package | Verified value |
| --- | --- |
| ZIP | 159,560,995 bytes |
| SHA-256 | `affdd3b4cfd454e6990807f3bd73b72c8a8b49f18aba545c3a55a325d161862b` |
| Extracted size | 267,805,326 bytes |
| ARM executable | 732,068 bytes, ELF32 Cortex-A7, hard float, flags 0x5000400 |
| Executable SHA-256 | `56fb862ed4cee69f70de8af4b5e60a0ef4ea7297dc92246ee0c3bd3bef37eb9a` |
| Assets | 433 BMP, 66 WAV, 104 masks |
| Entries | 623 installed files and two documents |

All paths and CRCs passed. All 99 input hashes matched the tagged Git objects. An independent checkout reproduced 19 runtime files, metadata and documents, including the generated campaign. Test upgrades from v76, v77, v79, v80, v81, v82, v83, v84, v85, v86, v87, v88, v89, v90, v91, v92, v93, v94, v95, v96, v97 and v98 preserved all 20 protected files. A fresh upgrade from v77 with the public download also passed. No saves, startup selector, themes or Onion settings ship in the ZIP. Main remained at `bc708ad` with Pages serving its root.

## Play and release checks

The workflow passed 395 desktop and 649 native Node tests. The continuous controller simulation passed 3,789 checks. A Windows SDL preview reached the party boat and returned through Continue. QEMU ran the compiled ARM game in Linux using the Miyoo sysroot, SDL dummy video and audio, a simulated battery and disposable saves. Ten independent chapter ranges supplied 735 frames. The focused checks added 474, for 1,209 in total.

Inspected both Remesiana landings, all three Armory rangers, Draymus’s Shocking Grasp, Westcrown’s quay and the original last scene. The ARM run covered 40 non-silent effects, held input, focus recovery, a failed read, manual recovery and the exit fade.

Chapters 28–36 had the highest logged total across the ten ranges. Tracked assets and the three framebuffers reached 14,410,278 bytes. The 16 MiB QuickJS cap is separate. Neither measure includes OS or process overhead.

| ARM captures at 640×480 | Related scene |
| --- | --- |
| ![Remesiana’s first landing](../../../docs/miyoo-v99/harbor.png) | ![Three Armory rangers](../../../docs/miyoo-v99/rangers.png) |
| ![Shocking Grasp](../../../docs/miyoo-v99/spell.png) | ![Return to the Harbor](../../../docs/miyoo-v99/pier.png) |
| ![Westcrown](../../../docs/miyoo-v99/quay.png) | ![The original party boat](../../../docs/miyoo-v99/ending.png) |

The images are lossless conversions of the emulated ARM output. Physical display, amplifier, D-pad, SD latency, suspend, shutdown and power loss still need hardware tests. Keep an independent backup. A leader saved off the Remesiana pier in an earlier version can still appear there on loading. Walk horizontally toward the planks. Several enemy groups still share poses. A quickly repeated menu sound may drop if all four effects are busy. On desktop, replace the whole game folder together, refresh and use one tab per campaign. Export before changing folder, address or browser. Browser saves have checks for competing progress, but two tabs writing simultaneously can still conflict.

[Build history](../BUILD-HISTORY.md) · [Upgrade guide](../README.md) · [Armory](../../../docs/rangers-v99/README.md) · [Remesiana](../../../docs/pier-v99/README.md) · [Tide](../../../docs/tide-v99/README.md) · [City and harbor music](../../../docs/city-v99/README.md) · [Final checkpoint](../../../docs/BANQUET_RECOVERY.md) · [Continue and Export](../../../docs/CONTINUE_AND_EXPORT.md) · [Desktop startup](../../../docs/DESKTOP_SCRIPT_LOADING.md) · [Target markers](../../../docs/targets-v99/README.md)
