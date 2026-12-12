#!/bin/sh
cd "$(dirname "$0")" || exit 1
mkdir -p saves || exit 1
export HV_TEST_SAVE_DIR="$PWD/saves"
export LD_LIBRARY_PATH="/usr/miyoo/lib:/usr/lib:/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
{
    echo "Hell's Vengeance Miyoo hardware test"
    date
    uname -a
    echo "Runtime paths: $LD_LIBRARY_PATH"
    ./hv-test
    result=$?
    echo "Test exited with status $result"
} > launch.log 2>&1
exit "$result"
