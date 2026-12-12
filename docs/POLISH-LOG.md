# A Campaign Reborn • Development log

## 12 December 2026 • v77

The campaign ends with El Guapo's party boat and the original final cards. The Tathlum material remains planning. No new ending has been established. The last published handheld reference is [v76](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v76). The installed startup hook and theme do not need an update.

The working branch is `campaign-polish-v77`. The desktop baseline is `bc708ad`. The load screen wrap and diagnostic link were local changes, preserved in `4fb960d`. The previously untracked port, diagnostic, audits and fixtures are in `615e13b`. A separate snapshot retains original bytes outside the repository. The prior cloud session identified storage denial, replacement before map load, pause and initiative input failures. Recover these together with its regression cases.

A fresh local checkout passed 196 desktop and 372 native Node tests with v76 data after creating the missing sound output directory. The local v76 ZIP matches the audit SHA-256. The previous WSL cache is no longer available. The new workflow bakes assets on Windows, then builds and runs the actual Cortex-A7 executable on Linux under QEMU. It uses a clean staging area, simulated controls, temporary saves and dummy SDL drivers. Physical SD latency, panel orientation, controls, speakers, suspend, frame rate and RSS need hardware checks.

## Priorities and acceptance checks

| Priority | Area | Verify before closing |
| --- | --- | --- |
| P0 | Save and recovery | Denied storage, quota, occupied slots, failure loading destination art, replay chaining, scene saves, backup and corruption in fresh processes. |
| P0 | Native build | Pinned toolchain and QuickJS, 16 MiB JS heap, unchanged interrupt guards, new install, upgrade without saves or Onion files, download and verify. |
| P1 | Combat art | Unique fallen party poses, alternate costumes and recurring NPCs. Check actor feet, occlusion, attack silhouettes and reduced motion at 640×480. |
| P1 | Combat decisions | Make actor, target, attack costs, enemy plans and damage easy to read. Check large groups, scripted HP, numbers and names. Simulate fights before altering balance. |
| P1 | Exploration | Remove post-fight teleports, check grid collision and party formation, dialogue reach and quest gates. Walk the campaign, verify old checkpoints, inventory and equipment. |
| P1 | Audio | Compare opening and later track levels, loops, ambience and transitions. Verify mute, independent effects, clipping and startup. |
| P2 | Atmosphere and interface | Ground actors in the world. Check lamps, water, portraits, text bounds, menus, travel, accessibility and frame cost. |
| P2 | Fresh audit | Revisit the full recorded route, representative optional paths, final cards, planning and resume. Record evidence and outstanding hardware work. |

Each candidate needs an isolated desktop run, native regressions, historical fixture checks, visual review and a fresh ARM audit. Keep generated caches, recovery data and device configuration out of Git. Record future observations below.
