# Build 89 • Verified Miyoo Mini Plus prerelease

[Onion game ZIP](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v89/Hells-Vengeance-Miyoo-UI-v89.zip) · [Installation and release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v89) · [Tested commit](https://github.com/briantfbell/Hells_Vengeance_Game/commit/4f4d15b18fc8e6f1690fe63ed74beecb82c7e142) · [Workflow](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49032832040)

Published on 12 December 2026. The tag points at the tested source. The public download and GitHub asset metadata agree with the tested archive. A fresh anonymous download of the checksum matched the original byte for byte.

| Package | Verified value |
| --- | --- |
| ZIP | 159,215,193 bytes |
| SHA-256 | `5e7cc99e9bfd92625d9568b916d19264ab4deac5b399b73d871cfc700c2e7deb` |
| Extracted size | 267,432,607 bytes |
| ARM executable | 732,060 bytes, ELF32 Cortex-A7, hard float, flags 0x5000400 |
| Executable SHA-256 | `8aa528d5ff76f24ee809c5a8ff0d2c465ee18cb45f4417aea0901935dd8aeab5` |
| Assets | 431 BMP, 55 WAV, 104 masks |
| Entries | 610 installed files and two documents |

All paths and CRCs passed. All 99 input hashes matched the tagged Git objects. An independent checkout reproduced 19 runtime files, metadata and documents, including the generated campaign. Test upgrades from v76, v77, v79, v80, v81, v82, v83, v84, v85, v86, v87 and v88 preserved all 20 protected files. A fresh upgrade from v77 with the public download also passed. No saves, startup selector, themes or Onion settings ship in the ZIP. Main remained at `bc708ad` with Pages serving its root.

## Play and release checks

The workflow passed 342 desktop and 559 native Node tests. The continuous controller simulation passed 3,789 checks. A Windows SDL preview reached the banquet and returned through Continue. QEMU ran the compiled ARM game in Linux using the Miyoo sysroot, SDL dummy video and audio, a simulated battery and disposable saves. Ten independent chapter ranges supplied 735 frames. The focused checks added 466, for 1,201 in total.

A separate ARM replay loaded the summit checkpoint with Freya at one HP and the rest of the company down. Ordinary Retry preserved that one HP. The optional Rally restored the party to a quarter of maximum health, with supplies and ability uses unchanged. Both defenders started at full strength. The rematch reached the original parapet rescue. The captured initiative lists show all ten participants in the church and leave space for the two fighters in the Tathlum duel.

Chapters 28–36 had the highest logged total across the ten ranges. Tracked assets and the three framebuffers reached 14,019,334 bytes. The 16 MiB QuickJS cap is separate. Neither measure includes OS or process overhead.

| ARM captures at 640×480 | Related scene |
| --- | --- |
| ![Freya alone before Rally](../../../docs/miyoo-v89/before.png) | ![Initiative after Rally](../../../docs/miyoo-v89/after.png) |
| ![The optional response](../../../docs/miyoo-v89/choice.png) | ![Oppian at the parapet](../../../docs/miyoo-v89/parapet.png) |
| ![Ten initiative entries](../../../docs/miyoo-v89/church.png) | ![Freya and the giant](../../../docs/miyoo-v89/duel.png) |

The images are lossless conversions of the emulated ARM output. Physical display, amplifier, D-pad, SD latency, suspend, shutdown and power loss still need hardware tests. Rally is optional. It does not replenish potions or abilities, change an opponent or guarantee a win. Some foes still fade in place. Desktop and native saves are separate.

[Build history](../BUILD-HISTORY.md) · [Upgrade guide](../README.md) · [One HP at the summit](../../../docs/rally-v89/README.md) · [Initiative](../../../docs/order-v89/README.md) · [Directions](../../../docs/guide-v89/README.md) · [Sound comparisons](../../../docs/contact-v89/README.md) · [Fallen poses](../../../docs/wardens-v89/README.md)
