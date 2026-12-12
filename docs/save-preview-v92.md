# Opening Save slots in the late campaign

A Chapter 66 checkpoint carries 579 quest keys and 140 journal entries. Opening four slots used to reconstruct the journal 220 times, including 216 temporary copies of those flags. The slot needs only the current chapter’s last milestone. It now compares that chapter and any later chapter that could claim a shared entry. The full journal keeps its order, duplicates and original text.

## Host timing

On a Windows QuickJS and SDL preview we opened Pause with START, pressed Y, moved down three times and pressed A. The table gives median warm time across 11 repeats after a cold open, from event polling through the completed frame. It excludes frame pacing sleep, snapshots and garbage collection sampling. Each profile ran in a fresh process with the 16 MiB JavaScript limit and disposable test storage.

| Four occupied slots | Before | After | Journal reads before → after |
| --- | ---: | ---: | ---: |
| Chapter 2 | 5.109 ms | 5.187 ms | 4 → 4 |
| Chapter 36 | 14.285 ms | 6.556 ms | 100 → 8 |
| Chapters 56, 59, 63 and 66 | 35.615 ms | 9.468 ms | 200 → 8 |
| Chapter 66 | 41.212 ms | 9.642 ms | 220 → 8 |

The first open for four final saves fell from 62.793 to 25.078 ms. The 28 panel captures and 24 synthetic save files across these four profiles matched byte for byte. No new cache, persistent data or save format is involved.

## Two trips through the menus

We restored each chapter in order twice. At every stop we opened the map, party, journal, Pause, Settings and slots, previewed a load and an overwrite, then cancelled and checked the active campaign. With the four mixed slots above, journal calls fell from 26,400 to 1,056. Both builds made 1,056 save validations. All 132 original slot frames exceeded 33.33 ms on this host. The updated preview finished all 132 within that time. Collected memory stayed level across passes. The benchmark is sensitive to host load. SD card latency and timing on the handheld still need measurement.

The [recovery regression](../native/miyoo/tests/recovery-interface.test.cjs) compares objectives against complete history on 73 old checkpoints, limits final chapter preview work to eight history calls and checks that reading the slots leaves the files intact.
