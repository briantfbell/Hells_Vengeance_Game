#!/bin/sh
# Optional Onion startup hook. No firmware or Onion runtime modifications.
# Onion v4.3.0 and v4.3.1-1 execute *.sh in .tmp_update/startup before MainUI.
sd_root=${HV_BOOT_SD_ROOT:-/mnt/SDCARD}
onion="$sd_root/.tmp_update"
game="$sd_root/App/HellsVengeance"
[ -d "$game" ] || exit 0

boot_selector() {
    echo "Hell's Vengeance startup hook - build 2"
    date
    [ ! -f "$game/disable-boot" ] || { echo "Disabled by disable-boot file"; return; }
    # As with Onion's own auto-resume bypass, hold MENU while booting.
    if [ ! -x "$onion/bin/detectKey" ]; then
        echo "Missing Onion detectKey helper; returning to normal startup"
        return
    fi
    if "$onion/bin/detectKey" 1; then
        echo "MENU held: bypassing Hell's Vengeance"
        return
    fi
    # These user-selected settings make B lead to MainUI, not auto-resume or another frontend.
    if [ ! -f "$onion/config/.noAutoStart" ]; then
        echo "Set Tweaks > System > Startup > Auto-resume last game to Off"
        return
    fi
    startup_app=$(cat "$onion/config/startup/app" 2>/dev/null)
    if [ "$startup_app" != "0" ]; then
        echo "Set Tweaks > System > Startup > Start application to MainUI"
        return
    fi
    startup_tab=0
    if [ -f "$onion/config/startup/tab" ]; then
        startup_tab=$(cat "$onion/config/startup/tab")
    fi
    if [ "$startup_tab" != "0" ]; then
        echo "Set MainUI: Start tab to Main menu"
        return
    fi
    if [ ! -x "$game/hv-campaign" ] || [ ! -f "$game/launch.sh" ]; then
        echo "Game installation incomplete; returning to Onion"
        return
    fi
    echo "Launching optional A/B selector"
    (cd "$game" && sh ./launch.sh --boot)
    result=$?
    echo "Game/selector returned $result; continuing normal Onion startup"
}
boot_selector > "$game/boot.log" 2>&1
# Never turn a missing game or SDL failure into a failed Onion boot.
exit 0
