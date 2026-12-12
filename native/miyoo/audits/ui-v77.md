# Build 77 • Native release audit

[Prerelease](https://github.com/briantfbell/Hells_Vengeance_Game/releases/tag/miyoo-v77) · [Game ZIP](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v77/Hells-Vengeance-Miyoo-UI-v77.zip) · [SHA-256](https://github.com/briantfbell/Hells_Vengeance_Game/releases/download/miyoo-v77/Hells-Vengeance-Miyoo-UI-v77.zip.sha256) · [Source](https://github.com/briantfbell/Hells_Vengeance_Game/tree/78b97b5777edda2e8236022b4978d8f751f5de57) · [Windows and Linux build logs](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/48990829150)

12 December 2026. The tag points to `78b97b5777edda2e8236022b4978d8f751f5de57`. The default desktop branch remained at `bc708ad` and Pages remained on the root of main. v76 remains available. The main release was left unchanged.

## Package

**Hells-Vengeance-Miyoo-UI-v77.zip**

155,499,508 bytes zipped and 261,514,330 bytes expanded. SHA-256 `ce13d99bbf32419fe76c0d70a701c6b919bf0ff7ba9ea1a159f676ddbf861a80`.

The archive includes INSTALL.txt, BUILD-HISTORY.md and 579 files under App/HellsVengeance. The latter include 420 BMPs, 35 WAVs, 104 binary assets and the 699,284-byte ARM32 hard-float executable. ELF flags are 0x5000400. Executable SHA-256 `b575d46d00a76e01d77009391ea56856fde8613224e97839be0ebf4fad128afc`.

The public ZIP and checksum were downloaded without signing in. GitHub's asset digest, local candidate and downloaded file agree. Every CRC, filename, file type and launch permission passed. An isolated merge over the published v76 ZIP checked every installed byte and retained all 18 protected files including the active checkpoint, four slots, backups, preferences, previous campaign, startup script, theme and unrelated app. No SD card was mounted. To repeat, run `python tests/upgrade.py UPDATE.zip PREVIOUS.zip` from the native source with the update's original .sha256 alongside it.

## Evidence

- Fresh Windows build with 218 desktop and 391 native JavaScript tests. The packaged campaign and provenance match a clean checkout byte for byte, including all 97 desktop inputs. A Windows working copy with automatic CRLF conversion produced different hashes. Use the clean checkout settings in the build workflow.
- 73 historical saves loaded and rendered across 51 distinct scenes. The continuous controller simulation visited 175 distinct scenes in 213 visits and played 74 fights of 71 kinds. All 3,787 checks passed through the boat, planning, credits and boot navigation.
- A separate census using the actual package art sampled 2,904 sparse formations including 2,716 animation phases. Each of 7,197 readouts stayed closest to its own enemy without covering another readout, opaque enemy or allied support drawing. The test includes the convoy formation change.
- QEMU with the Miyoo sysroot and dummy SDL drivers ran the actual release binary. It checked rotation, audio APIs, battery fixtures, chapter 66 and planning, padded and corrupt saves, fresh-process backup recovery, settings, story and combat. All 447 captured frames measured 640×480. These comprise 26 final-section frames, 173 general UI, 33 story, 73 spell/effect, 57 player, 61 combat and 24 enemy-target frames. The chapter-by-chapter continuous replay above ran under Node.
- The ARM log reported up to 6,374,284 bytes of JS at exit, 8,567,334 peak tracked asset bytes and 3,686,400 bytes of framebuffers in the logged processes. These counters exclude some process overhead. The 16 MiB QuickJS cap and three-second interruption guard are intact.

## Visual checks

The comparisons use the v76 final audit and the v77 ARM runs. The single-character pose is a diagnostic at the same foot position. The target preview now exposes Reese's weapon roll and the enemy's intended action.

| View | v76 | v77 |
| --- | --- | --- |
| J’Mal | ![Rotated J’Mal](../../../docs/miyoo-v77/v76-jamal.png) | ![Grounded J’Mal](../../../docs/miyoo-v77/v77-jamal.png) |
| Oppian | ![Previously selected target](../../../docs/miyoo-v77/v76-target.png) | ![Selected target with command and intent](../../../docs/miyoo-v77/v77-target.png) |

| J’Mal as a potion target | End of the recorded adventure |
| --- | --- |
| ![Revive preview](../../../docs/miyoo-v77/v77-revive.png) | ![Original final card](../../../docs/miyoo-v77/v77-boat.png) |

## Upgrade and limits

Back up the entire saves folder. Merge App/HellsVengeance into App, replacing the supplied files and retaining saves. No startup or theme installation is needed. Keep the pre-upgrade backup. Physical frame pacing, controls, SD latency, sound balance, suspend and power loss remain unverified. v78 development addresses out-of-order journals and an unusual damaged-file case involving a zero byte after a complete JSON value.
