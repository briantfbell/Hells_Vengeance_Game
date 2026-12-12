#!/bin/sh
# Source from launch.sh. Use the same OSS audio bridge as Onion's MainUI launcher.
# No device settings, audio-server processes or display flags are changed.
hv_audio_environment() {
    hv_audio_sd=${HV_BOOT_SD_ROOT:-/mnt/SDCARD}
    case "${LD_PRELOAD:-}" in
        *libpadsp.so*) return ;;
    esac
    for hv_audio_bridge in "$hv_audio_sd/miyoo/lib/libpadsp.so" /customer/lib/libpadsp.so; do
        if [ -f "$hv_audio_bridge" ]; then
            export LD_PRELOAD="$hv_audio_bridge${LD_PRELOAD:+:$LD_PRELOAD}"
            return
        fi
    done
}
hv_audio_environment
