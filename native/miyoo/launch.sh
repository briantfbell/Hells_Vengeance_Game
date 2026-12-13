#!/bin/sh
cd "$(dirname "$0")" || exit 1
mkdir -p saves || exit 1
export HV_CAMPAIGN_SAVE_DIR="$PWD/saves"
export LD_LIBRARY_PATH="/usr/miyoo/lib:/usr/lib:/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
{
 echo "Hell's Vengeance - native full campaign build 103"
 date
 uname -a
 if [ -f ./audio-env.sh ]; then . ./audio-env.sh; fi
 echo "Runtime: $LD_LIBRARY_PATH"
 echo "Audio bridge: ${LD_PRELOAD:-not set}; SDL audio driver: ${SDL_AUDIODRIVER:-auto}"
 if [ -x /customer/app/jsonval ]; then
  echo "Device volume: $(/customer/app/jsonval vol); device mute: $(/customer/app/jsonval mute)"
 fi
 ./hv-campaign "$@"
 result=$?
 echo "Campaign exited with status $result"
} > launch.log 2>&1
exit "$result"
