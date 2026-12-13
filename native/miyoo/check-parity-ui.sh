#!/bin/sh
set -eu
cd "$(dirname "$0")"
base="$PWD"
toolchain=${1:-/home/brian/.cache/hells-vengeance/miyoomini-toolchain}
emulator=${2:-/home/brian/.cache/hells-vengeance/qemu/usr/bin/qemu-arm}
cp parity-ui-checks.js checks.js dist/App/HellsVengeance/
parity_output="$base/build/parity-ui-checks-v101"
run_profile() {
 profile=$1
 fixture=$2
 parity_saves=$(mktemp -d)
 cp "$base/tests/fixtures/$fixture" "$parity_saves/checkpoint.json"
 (
  cd "$base/dist/App/HellsVengeance"
  SDL_VIDEODRIVER=dummy SDL_AUDIODRIVER=dummy "$emulator" -L "$toolchain/arm-linux-gnueabihf/libc" -E LD_LIBRARY_PATH=/usr/lib -E HV_PARITY_UI_AUDIT=1 ./hv-campaign --self-test "$parity_saves"
 )
 mkdir -p "$parity_output/$profile"
 cp "$parity_saves/"parity-"$profile"-*.bmp "$parity_output/$profile/"
 cp "$parity_saves/checkpoint.json" "$parity_output/$profile/checkpoint.json"
 for extra in preferences.json preferences.json.bak slot-1.json slot-2.json slot-3.json slot-4.json slot-4.json.bak; do
  if [ -f "$parity_saves/$extra" ]; then cp "$parity_saves/$extra" "$parity_output/$profile/$extra"; fi
 done
 echo "Native parity $profile UI audit files: $parity_saves"
}
run_profile player checkpoint-chapter3-v6.json
run_profile combat checkpoint-chapter6-v8.json
