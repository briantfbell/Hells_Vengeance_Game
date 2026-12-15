#!/bin/sh
set -eu
cd "$(dirname "$0")"
base="$PWD"
toolchain=${1:-/home/brian/.cache/hells-vengeance/miyoomini-toolchain}
emulator=${2:-/home/brian/.cache/hells-vengeance/qemu/usr/bin/qemu-arm}
cp story-ui-checks.js checks.js dist/App/HellsVengeance/
story_output="$base/build/story-ui-checks-v108"
mkdir -p "$story_output"
story_saves=$(mktemp -d)
cp tests/fixtures/checkpoint-chapter2-v5.json "$story_saves/checkpoint.json"
cd dist/App/HellsVengeance
SDL_VIDEODRIVER=dummy SDL_AUDIODRIVER=dummy "$emulator" -L "$toolchain/arm-linux-gnueabihf/libc" -E LD_LIBRARY_PATH=/usr/lib -E HV_STORY_UI_AUDIT=1 ./hv-campaign --self-test "$story_saves"
cp "$story_saves/"story-ui-*.bmp "$story_output/"
cp "$story_saves/checkpoint.json" "$story_output/checkpoint.json"
echo "Native story UI audit files: $story_saves"
