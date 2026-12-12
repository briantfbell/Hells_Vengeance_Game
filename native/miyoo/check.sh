#!/bin/sh
set -eu
cd "$(dirname "$0")"
base="$PWD"
toolchain=${1:-/home/brian/.cache/hells-vengeance/miyoomini-toolchain}
emulator=${2:-/home/brian/.cache/hells-vengeance/qemu/usr/bin/qemu-arm}
audit_from=${3:-1}
case "$audit_from" in *[!0-9]*|0) echo "Invalid audit chapter" >&2; exit 1;; esac
sh tests/audio-env.sh
sh tests/boot-hook.sh
sh build.sh "$toolchain"
cp checks.js dist/App/HellsVengeance/checks.js
mkdir -p build/checks
saves=$(mktemp -d)
if [ "$audit_from" -gt 1 ]; then
 previous=$((audit_from-1))
 set -- "$base/tests/fixtures/checkpoint-chapter$previous-v"*.json
 [ "$#" -eq 1 ] && [ -f "$1" ] || { echo "Expected one audited previous chapter fixture" >&2; exit 1; }
 cp "$1" "$saves/checkpoint.json"
fi
cd dist/App/HellsVengeance
SDL_VIDEODRIVER=dummy SDL_AUDIODRIVER=dummy "$emulator" -L "$toolchain/arm-linux-gnueabihf/libc" -E LD_LIBRARY_PATH=/usr/lib -E HV_AUDIT_FROM="$audit_from" ./hv-campaign --self-test "$saves"
cp "$saves/"*.bmp "$base/build/checks/"
cp "$saves/checkpoint.json" "$base/build/checks/"
run_save_check() {
 SDL_VIDEODRIVER=dummy SDL_AUDIODRIVER=dummy "$emulator" -L "$toolchain/arm-linux-gnueabihf/libc" -E LD_LIBRARY_PATH=/usr/lib ./hv-campaign "$1" "$saves"
}
run_save_check --verify-save
cp "$saves/checkpoint.json" "$saves/unpadded.json"
{ printf '%17000s' ''; cat "$saves/unpadded.json"; } > "$saves/checkpoint.json"
run_save_check --verify-save
cp "$saves/unpadded.json" "$saves/checkpoint.json"
echo "PASS ARM checkpoint larger than16KiB restored within64KiB limit"
cp "$saves/checkpoint.json" "$saves/checkpoint.json.bak"
printf 'corrupt active checkpoint' > "$saves/checkpoint.json"
run_save_check --verify-save
printf 'corrupt backup checkpoint' > "$saves/checkpoint.json.bak"
run_save_check --reject-save
echo "Native test files: $saves"
