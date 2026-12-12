# Optional Hell's Vengeance startup

This package adds an optional startup screen showing the existing game artwork:

- **A: Play Hell's Vengeance** opens character selection on the first run or resumes a valid checkpoint directly.
- **B: Exit to Root Menu** returns to Onion's normal Favorites/Games/Apps/Settings screen.

It also includes the same artwork as an optional replacement for Onion's brief loading splash. This is an SD-card customization. Nothing here flashes firmware or replaces Onion's runtime/menu programs.

## Updating an existing installation

Merge this package's App/HellsVengeance folder into the existing App folder and retain saves. The existing startup hook and theme image can stay installed; no repeat setup is required.

## Install

1. Copy this package's `App/HellsVengeance` into the SD card's `App` folder. Merge and replace the supplied files; retain the existing `saves` folder. These are updated game files with `--boot` support.
2. In Onion, open **Apps > Tweaks > System > Startup** and set:
   - **Auto-resume last game: Off**
   - **Start application: MainUI**
   - **MainUI: Start tab: Main menu**
3. On your PC, show hidden files in Explorer. Copy `Optional/startup/hells-vengeance.sh` into the SD card's existing `.tmp_update/startup` folder. Create `startup` if absent. Its final path must be `.tmp_update/startup/hells-vengeance.sh`.
4. Optionally replace the Onion loading splash: back up your active theme's `Themes/<your theme>/skin/extra/bootScreen.png`, then copy `Optional/branding/bootScreen.png` into that location. Preserve its exact capitalization. Use the supplied PNG upright; the game's final 180-degree display correction does not apply to this theme file.
5. Safely eject, reinsert, and boot. A starts/resumes the game. B leaves the selector and lets Onion show its normal menu. You can still launch the game through Apps normally. Start > Exit to Root Menu also returns to Onion after playing.

The startup settings in step 2 prevent Onion's own auto-resume or another selected frontend from opening after you press B. The hook checks them and skips itself if they conflict, recording the reason in `App/HellsVengeance/boot.log`. It never edits those settings for you.

## What appears during boot

With the optional theme image installed:

**Miyoo firmware logo > Hell's Vengeance loading image > Hell's Vengeance A/B screen**

The very first "Miyoo Linux Games" image is embedded in the device firmware. Making Hell's Vengeance the literal first image requires a separate firmware-logo change, usually with Easy Logotweak. That utility writes firmware and carries a documented risk of bricking. This package deliberately leaves that logo and the firmware untouched. The interactive choice belongs to the SD-card software and cannot run before the firmware has started it.

## Bypass and undo

- Hold **MENU** from power-on until the normal menu appears to bypass this selector for a boot. The hook uses Onion's own `detectKey` helper.
- To disable it permanently, remove only `.tmp_update/startup/hells-vengeance.sh` from the SD card. Alternatively, create a file named exactly `disable-boot` in `App/HellsVengeance`.
- Restore your saved `bootScreen.png` to undo the theme image change. You may then restore your preferred startup settings in Tweaks.
- A missing/incomplete game, missing helper, or a game process that exits with an error returns control to Onion. The hook never launches MainUI itself or replaces the normal Onion boot loop.

## Compatibility and verification

The startup folder and ordering were checked against Onion's official v4.3.0 and v4.3.1-1 runtime source. Exact installed Onion version and cold-boot behavior have not been checked on Brian's device. The known firmware number `202306282128` is the Miyoo firmware version, not the Onion version. The installed Onion version is also stored on the SD card at `.tmp_update/onionVersion/version.txt`.

Local tests cover first-run A, checkpoint continuation, backup recovery, B returning control to the caller, MENU bypass, conflicting startup settings, missing helpers, and native launch failure. The actual ARM build also renders the selector and passes opening campaign checks under QEMU. Device startup timing, stock-menu return, power handling, physical audio and the theme splash still need a hardware test. Report `App/HellsVengeance/boot.log` and `launch.log` if needed.

## Sources

- [Onion startup code, v4.3.1-1](https://github.com/OnionUI/Onion/blob/v4.3.1-1/static/build/.tmp_update/runtime.sh)
- [Onion startup settings](https://onionui.github.io/docs/apps/tweaks#startup)
- [Onion theme splash customization](https://onionui.github.io/docs/theme-design)
- [Firmware logo utility and its documented risk](https://onionui.github.io/docs/apps/logotweak)
