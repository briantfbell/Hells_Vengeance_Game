# Build 92 • Verified Miyoo Mini Plus prerelease

[Onion game ZIP](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v92/Hells-Vengeance-Miyoo-UI-v92.zip) · [Installation and release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v92) · [Tested commit](https://github.com/briantfbell/Hells_Vengeance_Game/commit/9b73895d046c89bfaf56d00784348a86677d7afc) · [Workflow](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49039377869)

Published on 12 December 2026. The tag points at the tested source. The public download and GitHub asset metadata agree with the tested archive. A fresh anonymous download of the checksum matched the original byte for byte.

| Package | Verified value |
| --- | --- |
| ZIP | 159,385,781 bytes |
| SHA-256 | `2531799db157c0b3689609e4a9357d6fb0b5732e21f475a04364457b7ed08372` |
| Extracted size | 267,699,795 bytes |
| ARM executable | 732,060 bytes, ELF32 Cortex-A7, hard float, flags 0x5000400 |
| Executable SHA-256 | `0a3d36e00a7978438b333f10fc0eaff1a4c30a69125d746c42cc305671020f39` |
| Assets | 433 BMP, 59 WAV, 104 masks |
| Entries | 616 installed files and two documents |

All paths and CRCs passed. All 99 input hashes matched the tagged Git objects. An independent checkout reproduced 19 runtime files, metadata and documents, including the generated campaign. Test upgrades from v76, v77, v79, v80, v81, v82, v83, v84, v85, v86, v87, v88, v89, v90 and v91 preserved all 20 protected files. A fresh upgrade from v77 with the public download also passed. No saves, startup selector, themes or Onion settings ship in the ZIP. Main remained at `bc708ad` with Pages serving its root.

## Play and release checks

The workflow passed 351 desktop and 579 native Node tests. The continuous controller simulation passed 3,789 checks. A Windows SDL preview reached the party boat and returned through Continue. QEMU ran the compiled ARM game in Linux using the Miyoo sysroot, SDL dummy video and audio, a simulated battery and disposable saves. Ten independent chapter ranges supplied 735 frames. The focused checks added 470, for 1,205 in total.

The cloud stays below the party’s faces. The first branch of lightning leaves Fex’s hand. In the later capture the DOMINATED label stays clear of Reese’s HP. The two readouts still refer to the previous action during parts of the ambush. In the sanctuary the blue handprint stays on J’Mal without obscuring his health. The preview identifies the saved lead and opens on Cancel. In rapid navigation the previous save notice can remain below that preview.

Chapters 28–36 had the highest logged total across the ten ranges. Tracked assets and the three framebuffers reached 14,286,086 bytes. The 16 MiB QuickJS cap is separate. Neither measure includes OS or process overhead.

| ARM captures at 640×480 | Related scene |
| --- | --- |
| ![Cloud across the party](../../../docs/miyoo-v92/cloud.png) | ![First branch of lightning](../../../docs/miyoo-v92/chain.png) |
| ![Fex turning El Guapo](../../../docs/miyoo-v92/domination.png) | ![The company after the strike](../../../docs/miyoo-v92/party.png) |
| ![Riley’s touch in the sanctuary](../../../docs/miyoo-v92/touch.png) | ![Loading a saved campaign](../../../docs/miyoo-v92/slot.png) |

The images are lossless conversions of the emulated ARM output. Physical display, amplifier, D-pad, SD latency, suspend, shutdown and power loss still need hardware tests. On a confirmation prompt, release the D-pad, check the selected option and then press A. Pressing Right and A together can accept a replacement before its selection appears. This affects saving over a slot, loading and starting over. The Inferno Gate can display the previous action while the next spell starts. Both issues are addressed in the [v94 source](https://github.com/briantfbell/Hells_Vengeance_Game/commit/76f5977d7a0b417b576034b4fe098c115608f0bd).

Some defeated figures still fade in place. The save preview timings were measured on a Windows host. Desktop and native saves are separate.

[Build history](../BUILD-HISTORY.md) · [Upgrade guide](../README.md) · [The ambush with sound](../../../docs/ambush-v92/README.md) · [Riley’s touch](../../../docs/sanctuary-v92/README.md) · [Save preview timings](../../../docs/save-preview-v92.md)
