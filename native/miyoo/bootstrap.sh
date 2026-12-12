#!/bin/sh
# Pinned, checksum-verified QuickJS release. Toolchain remains a separate prerequisite.
set -eu
cache=${HV_NATIVE_CACHE:-/home/brian/.cache/hells-vengeance}
mkdir -p "$cache"
archive="$cache/quickjs-2025-09-13-2.tar.xz"
if [ ! -f "$archive" ]; then
 curl -fL https://bellard.org/quickjs/quickjs-2025-09-13-2.tar.xz -o "$archive.download"
 mv "$archive.download" "$archive"
fi
printf '%s  %s\n' 996c6b5018fc955ad4d06426d0e9cb713685a00c825aa5c0418bd53f7df8b0b4 "$archive" | sha256sum -c -
if [ ! -f "$cache/quickjs-2025-09-13/quickjs.c" ]; then tar xf "$archive" -C "$cache"; fi
