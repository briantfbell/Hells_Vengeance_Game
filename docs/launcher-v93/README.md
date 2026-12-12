# Where Play takes you

| Before A | After A |
| --- | --- |
| ![Backup available](after-backup.png) | ![Restored campaign and recovery notice](after-load.png) |

On the optional Onion startup path the lower panel now names the saved chapter and location. The [previous launcher](before-backup.png) announced recovery even if the player pressed B to exit. The new one waits for a successful load. A reads the files again so a change since startup takes effect. Only the preview text and an availability flag stay in memory.

| Case | Preview |
| --- | --- |
| Fresh card | [Choose your lead](after-fresh.png) |
| Returning player | [Resume the saved scene](after-primary.png) |
| Nonempty files rejected by the validator | [No valid checkpoint](after-broken.png) |
| Slot 1 loaded, then back to the launcher | [The new chapter](after-switch.png) |
| Long location | [The Angel Knight’s Hill](after-long.png) |

An empty or inaccessible file reported as empty by the host looks like a new game. The ordinary Apps title route stays separate. No startup, theme or save configuration is installed.

## Checks

24 paired Windows SDL sessions used disposable storage. Ordinary title, menu and Continue captures were byte-identical. With a primary checkpoint the total file reads through Play fell from three to two. With a fallback they fell from six to four. The idle screen made no additional reads. Separate tests covered 148 primary and backup previews, 175 location names, failed writes and changing the files before A.

Over 20 warm Chapter 66 trials on a Windows host, median work for Play fell from 3.084 to 2.444 ms with a primary and from 3.163 to 2.439 ms with a backup. The largest observed increase in retained JavaScript memory was 932 bytes. Physical SD latency, buttons and display remain untested.
