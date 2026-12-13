# Build 94 • Verified Miyoo Mini Plus prerelease

[Onion game ZIP](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v94/Hells-Vengeance-Miyoo-UI-v94.zip) · [Installation and release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v94) · [Tested commit](https://github.com/briantfbell/Hells_Vengeance_Game/commit/76f5977d7a0b417b576034b4fe098c115608f0bd) · [Workflow](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49042875431)

Published on 12 December 2026. The tag points at the tested source. The public download and GitHub asset metadata agree with the tested archive. A fresh anonymous download of the checksum matched the original byte for byte.

| Package | Verified value |
| --- | --- |
| ZIP | 159,423,401 bytes |
| SHA-256 | `dea1d608df6e9634b146bd70d0c271ee56589911258fc3d7e3f292b3b0c30dd0` |
| Extracted size | 267,612,212 bytes |
| ARM executable | 732,064 bytes, ELF32 Cortex-A7, hard float, flags 0x5000400 |
| Executable SHA-256 | `9344f406ca93058093779ff77b912033650871f0de17fed94a66590964bbc3fa` |
| Assets | 433 BMP, 59 WAV, 104 masks |
| Entries | 616 installed files and two documents |

All paths and CRCs passed. All 99 input hashes matched the tagged Git objects. An independent checkout reproduced 19 runtime files, metadata and documents, including the generated campaign. Test upgrades from v76, v77, v79, v80, v81, v82, v83, v84, v85, v86, v87, v88, v89, v90, v91, v92 and v93 preserved all 20 protected files. A fresh upgrade from v77 with the public download also passed. No saves, startup selector, themes or Onion settings ship in the ZIP. Main remained at `bc708ad` with Pages serving its root.

## Play and release checks

The workflow passed 362 desktop and 591 native Node tests. The continuous controller simulation passed 3,789 checks. A Windows SDL preview reached the party boat and returned through Continue. QEMU ran the compiled ARM game in Linux using the Miyoo sysroot, SDL dummy video and audio, a simulated battery and disposable saves. Ten independent chapter ranges supplied 735 frames. The focused checks added 472, for 1,207 in total.

The real event queue accepted a new selection only after review. A later Back, a change of direction and focus loss cancelled queued confirmations. Loading a manual slot kept the mine checkpoint intact until confirmation. Recovering at the main menu retained the abandoned battle backup. The Inferno Gate captures name Fex and the active spell. The two Belde views retain the same speaker through a wrong answer. The last pair shows the Wish and Bob’s return in Vyre.

Chapters 28–36 had the highest logged total across the ten ranges. Tracked assets and the three framebuffers reached 14,286,086 bytes. The 16 MiB QuickJS cap is separate. Neither measure includes OS or process overhead.

| ARM captures at 640×480 | Related scene |
| --- | --- |
| ![Stinking Cloud under Fex’s name](../../../docs/miyoo-v94/cloud.png) | ![Chain Lightning with the current party conditions](../../../docs/miyoo-v94/chain.png) |
| ![Yunero’s question in Belde](../../../docs/miyoo-v94/trivia.png) | ![Yunero’s hint after a wrong answer](../../../docs/miyoo-v94/retry.png) |
| ![El Guapo casts the Wish](../../../docs/miyoo-v94/wish.png) | ![Bob stands again in Vyre](../../../docs/miyoo-v94/recovered.png) |

The images are lossless conversions of the emulated ARM output. Physical display, amplifier, D-pad, SD latency, suspend, shutdown and power loss still need hardware tests. **Save caution.** Keep a verified backup before playing. Use one browser tab per campaign. If the card has read errors, stop playing and back up the card. A failed read can present occupied slots as empty, replace an unreadable checkpoint or save the defeated party over it on Retry. The [next source revision protects Retry and Rally](https://github.com/briantfbell/Hells_Vengeance_Game/blob/172287c2c67146cf525906c7d0cb286404e232b2/docs/retry-v95/README.md). These safeguards are absent from this ZIP.

On a confirmation prompt, move to the action, then press A separately. Direct clicks and taps still work on desktop. Desktop and native saves are separate. Some enemy poses are still shared. The Wish uses two existing tracks, which adds two native reads during that visit.

[Build history](../BUILD-HISTORY.md) · [Upgrade guide](../README.md) · [Save and load comparisons](../../../docs/save-review-v94/README.md) · [The eight casts and strikes](../../../docs/captions-v94/README.md) · [The Gray Men](../../../docs/nicolo-v94/README.md) · [Pezzack](../../../docs/pezzack-v94/README.md) · [Followers at rest](../../../docs/dialogue-v94/README.md) · [Vyre music recordings](../../../docs/vyre-v94/README.md)
