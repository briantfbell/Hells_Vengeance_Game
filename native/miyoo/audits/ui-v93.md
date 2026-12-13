# Build 93 • Verified Miyoo Mini Plus prerelease

[Onion game ZIP](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v93/Hells-Vengeance-Miyoo-UI-v93.zip) · [Installation and release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v93) · [Tested commit](https://github.com/briantfbell/Hells_Vengeance_Game/commit/07685ea012c848161903ffe363949e70bc849cec) · [Workflow](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49041199322)

Published on 12 December 2026. The tag points at the tested source. The public download and GitHub asset metadata agree with the tested archive. A fresh anonymous download of the checksum matched the original byte for byte.

| Package | Verified value |
| --- | --- |
| ZIP | 159,403,420 bytes |
| SHA-256 | `3c7645ac2264ec27f0baac5e6a735d4ee1fc9278d10bca8d54e6e706c716cb29` |
| Extracted size | 267,568,820 bytes |
| ARM executable | 732,064 bytes, ELF32 Cortex-A7, hard float, flags 0x5000400 |
| Executable SHA-256 | `134d2a17a4a4e0931fce618ddda644b875353cb56dc34f11b69905d1de9c38cb` |
| Assets | 433 BMP, 59 WAV, 104 masks |
| Entries | 616 installed files and two documents |

All paths and CRCs passed. All 99 input hashes matched the tagged Git objects. An independent checkout reproduced 19 runtime files, metadata and documents, including the generated campaign. Test upgrades from v76, v77, v79, v80, v81, v82, v83, v84, v85, v86, v87, v88, v89, v90, v91 and v92 preserved all 20 protected files. A fresh upgrade from v77 with the public download also passed. No saves, startup selector, themes or Onion settings ship in the ZIP. Main remained at `bc708ad` with Pages serving its root.

## Play and release checks

The workflow passed 357 desktop and 583 native Node tests. The continuous controller simulation passed 3,789 checks. A Windows SDL preview reached the party boat and returned through Continue. QEMU ran the compiled ARM game in Linux using the Miyoo sysroot, SDL dummy video and audio, a simulated battery and disposable saves. Ten independent chapter ranges supplied 735 frames. The focused checks added 472, for 1,207 in total.

The optional launcher identified the Chapter 42 backup without claiming it had already loaded. After A the debrief opened, the recovery banner appeared and both checkpoint files were unchanged. The fresh profile went to lead selection. The ARM audio test checked the music ramp, loop wrap and exact return to the selected level. The Egorian square kept the central lane clear before and after Zara arrived.

Chapters 28–36 had the highest logged total across the ten ranges. Tracked assets and the three framebuffers reached 14,286,086 bytes. The 16 MiB QuickJS cap is separate. Neither measure includes OS or process overhead.

| ARM captures at 640×480 | Related scene |
| --- | --- |
| ![Chapter 42 backup offered](../../../docs/miyoo-v93/launcher.png) | ![Recovery after Play](../../../docs/miyoo-v93/resume.png) |
| ![Freya before the crowd](../../../docs/miyoo-v93/dress.png) | ![Zara interrupts the walk](../../../docs/miyoo-v93/zara.png) |
| ![No checkpoint on the card](../../../docs/miyoo-v93/start.png) | ![Music and effects settings](../../../docs/miyoo-v93/music.png) |

The images are lossless conversions of the emulated ARM output. Physical display, amplifier, D-pad, SD latency, suspend, shutdown and power loss still need hardware tests. Keep a verified backup before playing. Avoid Retry or Rally if the SD card has read errors. If both checkpoint reads fail, these builds can write a defeated party over a valid save. On desktop use one tab for the campaign.

On a confirmation prompt, release the D-pad, check the selected option and then press A. Pressing Right and A together can accept a replacement before its selection appears. This affects saving over a slot, loading and starting over. The Inferno Gate can display the previous action while the next spell starts. Both issues are addressed in the [v94 source](https://github.com/briantfbell/Hells_Vengeance_Game/commit/76f5977d7a0b417b576034b4fe098c115608f0bd).

The launcher hint is part of the optional startup path. A and B work as before. A detour to the left at the keep can still put Freya under a marker. Saves within the same chapter can share a description. Desktop and native saves are separate.

[Build history](../BUILD-HISTORY.md) · [Upgrade guide](../README.md) · [Freya’s walk comparison](../../../docs/egorian-v93/README.md) · [Onion launcher](../../../docs/launcher-v93/README.md) · [Volume listening test](../../../docs/music-v93/README.md) · [Desktop Continue and Load](../../../docs/return-v93/README.md) · [Speaker selection](../../../docs/speakers-v93/README.md)
