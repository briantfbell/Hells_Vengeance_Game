# Build 91 • Verified Miyoo Mini Plus prerelease

[Onion game ZIP](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v91/Hells-Vengeance-Miyoo-UI-v91.zip) · [Installation and release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v91) · [Tested commit](https://github.com/briantfbell/Hells_Vengeance_Game/commit/77c624c54c16298cd01f60d27073d52d7939e6dd) · [Workflow](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49037659225)

Published on 12 December 2026. The tag points at the tested source. The public download and GitHub asset metadata agree with the tested archive. A fresh anonymous download of the checksum matched the original byte for byte.

| Package | Verified value |
| --- | --- |
| ZIP | 159,347,750 bytes |
| SHA-256 | `d16ab079c7c4971158b3dee69f1ff365165a3bb336e71f25139a42eb2b05de9b` |
| Extracted size | 267,650,705 bytes |
| ARM executable | 732,060 bytes, ELF32 Cortex-A7, hard float, flags 0x5000400 |
| Executable SHA-256 | `85dc162fad4ed5ee15f11cbe1d53d2e00f09e37bb47be4e876e3833620128c1e` |
| Assets | 433 BMP, 57 WAV, 104 masks |
| Entries | 614 installed files and two documents |

All paths and CRCs passed. All 99 input hashes matched the tagged Git objects. An independent checkout reproduced 19 runtime files, metadata and documents, including the generated campaign. Test upgrades from v76, v77, v79, v80, v81, v82, v83, v84, v85, v86, v87, v88, v89 and v90 preserved all 20 protected files. A fresh upgrade from v77 with the public download also passed. No saves, startup selector, themes or Onion settings ship in the ZIP. Main remained at `bc708ad` with Pages serving its root.

## Play and release checks

The workflow passed 350 desktop and 573 native Node tests. The continuous controller simulation passed 3,789 checks. A Windows SDL preview reached the party boat and returned through Continue. QEMU ran the compiled ARM game in Linux using the Miyoo sysroot, SDL dummy video and audio, a simulated battery and disposable saves. Ten independent chapter ranges supplied 735 frames. The focused checks added 470, for 1,205 in total.

I checked the church formations, the electric hand on Ranger 1 and the approach to the Council Hall. Bo and Dent remain on the floor while the hand reaches its target. The council runner continues beneath the arch. At the inn and cave the objective diamond clears the speaker. The separate [church comparison](../../../docs/twins-v91/README.md) shows what happens to the twins at zero HP.

Chapters 28–36 had the highest logged total across the ten ranges. Tracked assets and the three framebuffers reached 14,244,320 bytes. The 16 MiB QuickJS cap is separate. Neither measure includes OS or process overhead.

| ARM captures at 640×480 | Related scene |
| --- | --- |
| ![Loran targeted in the hall](../../../docs/miyoo-v91/hall.png) | ![Lacall targeted in the sanctuary](../../../docs/miyoo-v91/sanctuary.png) |
| ![Shocking Grasp in the Armory](../../../docs/miyoo-v91/shock.png) | ![Council Hall entrance](../../../docs/miyoo-v91/council.png) |
| ![Loredana at the Uskwood Inn](../../../docs/miyoo-v91/inn.png) | ![Meeting the rescued prisoner in the cave](../../../docs/miyoo-v91/refuge.png) |

The images are lossless conversions of the emulated ARM output. Physical display, amplifier, D-pad, SD latency, suspend, shutdown and power loss still need hardware tests. On a confirmation prompt, release the D-pad, check the selected option and then press A. Pressing Right and A together can accept a replacement before its selection appears. This affects saving over a slot, loading and starting over.

Some opponents still fade in place. Desktop and native saves remain separate.

[Build history](../BUILD-HISTORY.md) · [Upgrade guide](../README.md) · [Allamar twins](../../../docs/twins-v91/README.md) · [The helm theme](../../../docs/longacre-v91/README.md) · [Shocking Grasp video](../../../docs/grasp-v91/README.md) · [Council hall](../../../docs/council-v91/README.md)
