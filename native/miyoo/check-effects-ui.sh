#!/bin/sh
set -eu
cd "$(dirname "$0")"
base="$PWD"
toolchain=${1:-/home/brian/.cache/hells-vengeance/miyoomini-toolchain}
emulator=${2:-/home/brian/.cache/hells-vengeance/qemu/usr/bin/qemu-arm}
cp effects-ui-checks.js checks.js dist/App/HellsVengeance/
effects_output="$base/build/effects-ui-checks-v108"
mkdir -p "$effects_output"
effects_saves=$(mktemp -d)
cp tests/fixtures/checkpoint-chapter5-v7.json "$effects_saves/checkpoint.json"
cd dist/App/HellsVengeance
SDL_VIDEODRIVER=dummy SDL_AUDIODRIVER=dummy "$emulator" -L "$toolchain/arm-linux-gnueabihf/libc" -E LD_LIBRARY_PATH=/usr/lib -E HV_EFFECTS_UI_AUDIT=1 ./hv-campaign --self-test "$effects_saves"
cp "$effects_saves/"effects-ui-*.bmp "$effects_output/"
cp "$effects_saves/checkpoint.json" "$effects_output/checkpoint.json"
echo "Native effects UI audit files: $effects_saves"
