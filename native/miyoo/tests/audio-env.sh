#!/bin/sh
# Verify audio environment selection without loading fake libraries or changing the device.
set -eu
base=$(CDPATH='' cd "$(dirname "$0")/.." && pwd)
sandbox=$(mktemp -d)
card="$sandbox/SD card"
mkdir -p "$card/miyoo/lib"
: > "$card/miyoo/lib/libpadsp.so"
(
 unset LD_PRELOAD
 HV_BOOT_SD_ROOT="$card"
 . "$base/audio-env.sh"
 [ "$LD_PRELOAD" = "$card/miyoo/lib/libpadsp.so" ]
 unset LD_PRELOAD
)
echo 'PASS boot launcher selects Onion audio bridge, including paths with spaces'
(
 LD_PRELOAD='/already/onion/libpadsp.so'
 HV_BOOT_SD_ROOT="$card"
 . "$base/audio-env.sh"
 [ "$LD_PRELOAD" = '/already/onion/libpadsp.so' ]
 unset LD_PRELOAD
)
echo 'PASS Apps launch preserves an inherited audio bridge'
(
 LD_PRELOAD='/existing/other.so'
 HV_BOOT_SD_ROOT="$card"
 . "$base/audio-env.sh"
 [ "$LD_PRELOAD" = "$card/miyoo/lib/libpadsp.so:/existing/other.so" ]
 unset LD_PRELOAD
)
echo 'PASS audio bridge preserves other inherited preload libraries'
echo "Audio environment fixtures: $sandbox"
