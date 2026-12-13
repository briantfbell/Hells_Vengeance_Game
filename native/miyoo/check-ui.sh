#!/bin/sh
set -eu
cd "$(dirname "$0")"
base="$PWD"
toolchain=${1:-/home/brian/.cache/hells-vengeance/miyoomini-toolchain}
emulator=${2:-/home/brian/.cache/hells-vengeance/qemu/usr/bin/qemu-arm}
cp ui-checks.js checks.js dist/App/HellsVengeance/
ui_output="$base/build/ui-checks-v102"
mkdir -p "$ui_output"
ui_saves=$(mktemp -d)
ui_battery=$(mktemp -d)
printf '84\n' > "$ui_battery/percBat"
printf '{"charging":3}\n' > "$ui_battery/.axp_result"
cd dist/App/HellsVengeance
SDL_VIDEODRIVER=dummy SDL_AUDIODRIVER=dummy "$emulator" -L "$toolchain/arm-linux-gnueabihf/libc" -E LD_LIBRARY_PATH=/usr/lib -E HV_UI_AUDIT=1 -E HV_TEST_BATTERY_DIR="$ui_battery" ./hv-campaign --self-test "$ui_saves"
cp "$ui_saves/"*.bmp "$ui_output/"
echo "Native UI audit files: $ui_saves"
