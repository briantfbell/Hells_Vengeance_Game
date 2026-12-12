# Build 81 • Verified Miyoo Mini Plus prerelease

[Download the Onion game ZIP](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v81/Hells-Vengeance-Miyoo-UI-v81.zip) · [Installation and release notes](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v81) · [Tested commit](https://github.com/briantfbell/Hells_Vengeance_Game/commit/b160094363cdd49222e9ea7b049eeb7519567fe6) · [Workflow](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/49010584783)

Published on 12 December 2026. The tag points at the tested source. The public ZIP and GitHub’s asset metadata match the tested archive. A fresh anonymous download of the checksum also matched the original byte for byte.

| Package | Verified value |
| --- | --- |
| ZIP | 158,806,716 bytes |
| SHA-256 | `edcb5c612b5b0546d351a6c1c6f847179436216b59e20851495b3176b973ee2a` |
| Extracted size | 266,094,011 bytes |
| ARM executable | 727,960 bytes, ELF32 Cortex-A7, hard-float flags 0x5000400 |
| Executable SHA-256 | `f3fb924b128e229308c2d9ea5cbea87622e081e3e56463b01a3dee5ee76fd7ff` |
| Assets | 424 BMP, 43 WAV, 104 masks |
| Entries | 591 installed files and two documents |

All paths and CRCs passed. All 99 input hashes matched the tagged Git objects. Nineteen runtime files, metadata and documents including the generated campaign matched an independent checkout. Simulated merges from v76, v77, v79 and v80 kept all 20 protected files, as did a repeat upgrade from v77 using the public download. The package has no saves, startup selector, theme or Onion settings. Main remained at `bc708ad` with Pages serving the root of that branch.

## Play and release checks

The clean workflow passed 285 desktop and 478 native Node tests. A continuous controller simulation passed 3,789 checks. A Windows SDL preview played from the opening to the completed banquet, verified Continue and returned to the boot selector. In Linux, QEMU ran the Cortex-A7 game with the Miyoo sysroot, SDL dummy video and audio, synthetic battery data and isolated saves. All ten independent chapter ranges passed. They contributed 735 frames. Focused checks added 449, for 1,184 captures in all.

The ARM tests opened Pause, matched Reese’s face and health, exercised ordinary and simultaneous confirmations over the bath splash and loaded a manual slot after leaving a battle through Main menu. The previous checkpoint was preserved. The largest logged total for tracked assets and the three framebuffers in the ten chapter ranges was 13,799,666 bytes in Chapters 28–36. The QuickJS cap is separate at 16 MiB. These figures exclude process and OS overhead.

| Health and shared supplies | Reese’s equipment |
| --- | --- |
| ![Party at pause](../../../docs/miyoo-v81/pause.png) | ![Reese with her bow](../../../docs/miyoo-v81/reese.png) |
| ![Inventory with weapon icons](../../../docs/miyoo-v81/bag.png) | ![The first eligible turn](../../../docs/miyoo-v81/turn.png) |
| ![Sylvestra and the basin](../../../docs/miyoo-v81/basin.png) | ![The original last card](../../../docs/miyoo-v81/boat.png) |

Each frame comes from the emulated ARM build, converted losslessly to PNG at 640×480. The battery values are simulated. The physical screen, amplifier, controls, SD performance, suspend, shutdown and real power loss need hardware checks. See the [build history](../BUILD-HISTORY.md), [upgrade directions](../README.md) and [Quick dice comparison](../../../docs/QUICK_DICE.md).

In this version, wait for an answer to appear before pressing A again. Two separate A taps in a single SDL frame can choose the first answer immediately. The next branch guards unseen responses.
