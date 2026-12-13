#!/bin/sh
set -eu
cd "$(dirname "$0")"
base="$PWD"
toolchain=${1:-/home/brian/.cache/hells-vengeance/miyoomini-toolchain}
emulator=${2:-/home/brian/.cache/hells-vengeance/qemu/usr/bin/qemu-arm}
profile_saves=$(mktemp -d)
cp tests/fixtures/checkpoint-chapter3-v6.json "$profile_saves/checkpoint.json"
cp profile-checks.js checks.js dist/App/HellsVengeance/
mkdir -p build/profile-checks-v100
cd dist/App/HellsVengeance
run_profile(){
 SDL_VIDEODRIVER=dummy SDL_AUDIODRIVER=dummy "$emulator" -L "$toolchain/arm-linux-gnueabihf/libc" -E LD_LIBRARY_PATH=/usr/lib -E HV_PROFILE_STORAGE_AUDIT="$1" ./hv-campaign --self-test "$profile_saves"
}
run_profile write
printf 'corrupt slot primary' > "$profile_saves/slot-1.json"
printf 'corrupt preferences primary' > "$profile_saves/preferences.json"
printf 'corrupt previous campaign primary' > "$profile_saves/previous-campaign.json"
run_profile recover
# A second recovery proves that writing over a corrupt primary did not clobber
# the previously valid backup with the corrupt generation.
printf 'corrupt slot primary again' > "$profile_saves/slot-1.json"
printf 'corrupt preferences primary again' > "$profile_saves/preferences.json"
printf 'corrupt previous campaign primary again' > "$profile_saves/previous-campaign.json"
run_profile recover
printf 'corrupt slot primary' > "$profile_saves/slot-1.json"
printf 'corrupt slot backup' > "$profile_saves/slot-1.json.bak"
printf 'corrupt preferences primary' > "$profile_saves/preferences.json"
printf 'corrupt previous campaign primary' > "$profile_saves/previous-campaign.json"
printf 'corrupt preferences backup' > "$profile_saves/preferences.json.bak"
printf 'corrupt previous campaign backup' > "$profile_saves/previous-campaign.json.bak"
run_profile corrupt
cp "$profile_saves/checkpoint.json" "$base/build/profile-checks-v100/checkpoint.json"
echo "PASS NATIVE PROFILE FOUR FRESH PROCESSES: $profile_saves"
run_profile quiet
echo "PASS NATIVE PROFILE FIVE FRESH PROCESSES: $profile_saves"

# The launcher must wait for Play before announcing a backup recovery.
profile_saves=$(mktemp -d)
printf 'invalid primary' > "$profile_saves/checkpoint.json"
cp "$base/tests/fixtures/checkpoint-chapter42-v44.json" "$profile_saves/checkpoint.json.bak"
run_profile boot
cmp "$profile_saves/checkpoint.json.bak" "$base/tests/fixtures/checkpoint-chapter42-v44.json"
for frame in launcher-backup launcher-resume; do
 test -s "$profile_saves/$frame.bmp"
 cp "$profile_saves/$frame.bmp" "$base/build/profile-checks-v100/"
done
