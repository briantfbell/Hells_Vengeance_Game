#!/bin/sh
# Exercise the real hook and launcher against an isolated fake SD tree.
set -eu
base=$(CDPATH='' cd "$(dirname "$0")/.." && pwd)
sandbox=$(mktemp -d)
card="$sandbox/SD card"
onion="$card/.tmp_update"
game="$card/App/HellsVengeance"
record="$sandbox/launch-arguments"
mkdir -p "$onion/config/startup" "$onion/bin" "$game"
cp "$base/launch.sh" "$game/launch.sh"
cp "$base/audio-env.sh" "$game/audio-env.sh"
cat > "$game/hv-campaign" <<'GAME'
#!/bin/sh
printf '%s\n' "$@" > "$HV_BOOT_RECORD"
exit "${HV_FAKE_RESULT:-0}"
GAME
cat > "$onion/bin/detectKey" <<'MENU'
#!/bin/sh
exit "${HV_FAKE_MENU:-1}"
MENU
chmod +x "$game/hv-campaign" "$onion/bin/detectKey"
export HV_BOOT_SD_ROOT="$card" HV_BOOT_RECORD="$record"
printf '0\n' > "$onion/config/startup/app"
printf '0\n' > "$onion/config/startup/tab"
touch "$onion/config/.noAutoStart"
run_hook() {
    : > "$record"
    sh "$base/boot/hells-vengeance.sh"
}
run_hook
[ "$(cat "$record")" = "--boot" ]
echo 'PASS startup hook forwards --boot through real launcher, including SD paths with spaces'
HV_FAKE_MENU=0 run_hook
[ ! -s "$record" ]
echo 'PASS hold MENU bypasses selector'
touch "$game/disable-boot"
run_hook
[ ! -s "$record" ]
rm "$game/disable-boot"
echo 'PASS disable-boot marker bypasses selector'
rm "$onion/config/.noAutoStart"
run_hook
[ ! -s "$record" ]
touch "$onion/config/.noAutoStart"
echo 'PASS auto-resume conflict leaves normal Onion startup alone'
for value in 1 2 3; do
    printf '%s\n' "$value" > "$onion/config/startup/app"
    run_hook
    [ ! -s "$record" ]
done
printf '0\n' > "$onion/config/startup/app"
echo 'PASS alternate startup frontends are left unchanged'
printf '5\n' > "$onion/config/startup/tab"
run_hook
[ ! -s "$record" ]
printf '0\n' > "$onion/config/startup/tab"
echo 'PASS non-default startup tab is left unchanged'
mv "$onion/bin/detectKey" "$onion/bin/detectKey.off"
run_hook
[ ! -s "$record" ]
mv "$onion/bin/detectKey.off" "$onion/bin/detectKey"
echo 'PASS missing Onion helper skips selector'
HV_FAKE_RESULT=42 run_hook
[ "$(cat "$record")" = "--boot" ]
grep -q 'returned 42; continuing normal Onion startup' "$game/boot.log"
echo 'PASS native app failure returns success to Onion caller'
[ "$(cat "$onion/config/startup/app")" = '0' ]
[ "$(cat "$onion/config/startup/tab")" = '0' ]
[ -f "$onion/config/.noAutoStart" ]
echo 'PASS startup hook does not edit Onion settings'
echo "Boot-hook fixtures: $sandbox"
