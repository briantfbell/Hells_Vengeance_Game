# Build 79 • Verified Miyoo Mini Plus prerelease

[Download the Onion game ZIP](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v79/Hells-Vengeance-Miyoo-UI-v79.zip) · [Installation and release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v79) · [Tested commit](https://github.com/briantfbell/Hells_Vengeance_Game/commit/2b8df3f6a2b1c3e8e9743bfd91179d36ab9c14c9) · [Workflow](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49001303405)

Published on 12 December 2026. The tag points to the tested revision. GitHub's asset digest and a fresh public download both matched the original ZIP. The checksum file also matched byte for byte.

| Package | Verified value |
| --- | --- |
| Zip file | 158,264,065 bytes |
| SHA-256 | `0eeef174366897a1bbba238fec0d40590ad7f1cd90f21d477d31e3ce718ed8b9` |
| Extracted size | 265,445,071 bytes |
| ARM executable | 703,388 bytes, ELF32 Cortex-A7, hard-float flags 0x5000400 |
| Executable SHA-256 | `ae82ee0825d7eefb4ca8f4cd61ee50701cd3bebf224a365f43ab6d6d34dae5ef` |
| Assets | 422 BMP, 37 WAV, 104 masks |
| Entries | 583 installed files and two documents |

The package passed all CRC and path checks. All 97 listed source hashes matched the Git objects. The runtime scripts, generated campaign, launcher, metadata and documents matched an independent checkout. Isolated merges from v76 and v77 retained all 20 protected test files. A second v77 merge used the public download. Main remained at `bc708ad`, with Pages serving the root of that branch.

## Play and release tests

The clean build ran 253 desktop and 434 native Node tests. The continuous controller simulation passed 3,789 checks. The actual executable ran on Linux under QEMU with the Miyoo sysroot, SDL dummy video and audio, isolated saves and temporary battery data. Ten independent sessions completed Chapters 1–66. They captured 735 frames. Focused tests contributed another 447, including the finale, old checkpoints, profile recovery, item use, combat labels, story staging, effects and the menu. The mine victory reload accepted Guard and advanced initiative. The audio probe recovered a missing track and suppressed repeated failed reads.

The largest logged peak for tracked assets plus the three framebuffers was 13,421,094 bytes in the Chapter 28–36 range. Script memory has its own 16 MiB cap. These counters exclude OS overhead and cannot predict physical frame rate.

| Choosing the lead | Temple dialogue |
| --- | --- |
| ![Freya in the hall](../../../docs/miyoo-v79/lead.png) | ![Viggo speaks from the altar](../../../docs/miyoo-v79/temple.png) |
| ![Healing a fallen party member](../../../docs/miyoo-v79/aid.png) | ![Reese on the church flank](../../../docs/miyoo-v79/cimri.png) |
| ![The party arrives at the banquet](../../../docs/miyoo-v79/banquet.png) | ![Original final card](../../../docs/miyoo-v79/outro.png) |

These are captures from the emulated ARM executable, converted from BMP to PNG without rescaling. The physical panel, speaker, button timing, real SD latency, battery and suspend remain untested. The release omits saves and all startup, theme and Onion configuration files. See the [build history](../BUILD-HISTORY.md) and [upgrade directions](../README.md).

In v79, avoid confirming a full-health target in battle. Two Kintargo residents lack their field sprites, and a companion can drop behind at a sharp bend. The subsequent development branch addresses these issues.
