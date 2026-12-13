# Build 95 • Verified Miyoo Mini Plus prerelease

[Onion game ZIP](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v95/Hells-Vengeance-Miyoo-UI-v95.zip) · [Installation and release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v95) · [Tested commit](https://github.com/briantfbell/Hells_Vengeance_Game/commit/58188d047bd38d711dbfb38f3ade3f31678f47a2) · [Workflow](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49045657368)

Published on 12 December 2026. The tag points at the tested source. The public download and GitHub asset metadata agree with the tested archive. A fresh anonymous download of the checksum matched the original byte for byte.

| Package | Verified value |
| --- | --- |
| ZIP | 159,456,820 bytes |
| SHA-256 | `0399eccc53483e23f21980b145e2ea5322400e1c674d1680c99d3a4b92bb5556` |
| Extracted size | 267,649,788 bytes |
| ARM executable | 732,068 bytes, ELF32 Cortex-A7, hard float, flags 0x5000400 |
| Executable SHA-256 | `f6b0cebf16b74d5207869e015cf2355b7bc8af907f924407d33308f4eedbda45` |
| Assets | 433 BMP, 60 WAV, 104 masks |
| Entries | 617 installed files and two documents |

All paths and CRCs passed. All 99 input hashes matched the tagged Git objects. An independent checkout reproduced 19 runtime files, metadata and documents, including the generated campaign. Test upgrades from v76, v77, v79, v80, v81, v82, v83, v84, v85, v86, v87, v88, v89, v90, v91, v92, v93 and v94 preserved all 20 protected files. A fresh upgrade from v77 with the public download also passed. No saves, startup selector, themes or Onion settings ship in the ZIP. Main remained at `bc708ad` with Pages serving its root.

## Play and release checks

The workflow passed 366 desktop and 605 native Node tests. The continuous controller simulation passed 3,789 checks. A Windows SDL preview reached the party boat and returned through Continue. QEMU ran the compiled ARM game in Linux using the Miyoo sysroot, SDL dummy video and audio, a simulated battery and disposable saves. Ten independent chapter ranges supplied 735 frames. The focused checks added 474, for 1,209 in total.

The Linux test forced a read failure in a writable directory. The unreadable primary and manual slot resisted replacement, and both backups survived. The ARM route recovered the party for Retry at Valor’s Fastness. A manual slot retained Freya at 1 HP while autosave was paused. Restoring the readable primary restored saving, and the Rally rematch reached the parapet rescue. The load and replace screens keep HP beside party names and Cancel selected first. At the Crown’s choice, the first page ends at the sentence break. All six companions remain on the party boat through the closing page.

Chapters 28–36 had the highest logged total across the ten ranges. Tracked assets and the three framebuffers reached 14,315,678 bytes. The 16 MiB QuickJS cap is separate. Neither measure includes OS or process overhead.

| ARM captures at 640×480 | Related scene |
| --- | --- |
| ![Read failure at the summit after Retry](../../../docs/miyoo-v95/retry.png) | ![Slot 1 confirmed while autosave is paused](../../../docs/miyoo-v95/slot.png) |
| ![Load preview with name and HP pairs](../../../docs/miyoo-v95/load.png) | ![Replace preview opens on Cancel](../../../docs/miyoo-v95/replace.png) |
| ![The Crown’s choice at a sentence break](../../../docs/miyoo-v95/crown.png) | ![All six companions at the last toast](../../../docs/miyoo-v95/toast.png) |

The images are lossless conversions of the emulated ARM output. Physical display, amplifier, D-pad, SD latency, suspend, shutdown and power loss still need hardware tests. Keep an independent backup and use one browser tab per game. If the card reports read errors, preserve the original files before making further changes. A simulated read failure cannot reproduce every hardware fault or power loss. Use A to retry a read. If errors persist, stop playing and check the card before making further changes.

On confirmation prompts, select the action and press A separately. Desktop and native saves are separate. Some enemy poses are still shared. At very rapid input rates a redundant UI sound can drop while four effects are playing.

[Build history](../BUILD-HISTORY.md) · [Upgrade guide](../README.md) · [File read recovery](../../../docs/storage-v95/README.md) · [Checkpoint recovery in two tabs and on handheld](../../../docs/retry-v95/README.md) · [Save previews](../../../docs/slot-notices-v95/README.md) · [Whisperwood poses](../../../docs/webs-v95/README.md) · [Silver Star recordings](../../../docs/silver-star-v95/README.md) · [Party boat comparison](../../../docs/toast-v95/README.md)
