# El Guapo’s toast, Chapter 66

At the banquet, the company faced the table throughout El Guapo’s toast. On the handheld the group then disappeared for both pages of the closing message. The illustration followed an empty deck.

![The toast, the closing message and a desktop view with El Guapo leading](BanquetToast.png)

El Guapo now faces the company and nearby listeners turn toward him. Their feet stay where the player stopped. The toast hides the banquet marker and the handheld keeps the party on deck until the illustration appears. The desktop retains its full-screen text card. The invitation, dialogue, timing, final illustration, controls and return to the main menu are unchanged.

## Checks in an isolated build

- The Windows SDL preview and desktop field canvas produced the same poses from 18 formations, covering every leader and three approaches. The lower pair of screenshots enlarges the desktop view twofold.
- All 264 resumed handheld cases held the same six sprites through both closing pages, covering all 22 reachable interaction tiles, the six leaders and both motion settings. The lowest sprite cell ended at screen row 336, clear of the panel at 354.
- Both Chapter 66 replays completed. Native positions, directions, clocks, campaign flags and checkpoint and backup bytes matched the baseline. Only the toast and closing-message frames changed in 80 paired captures. Peak native asset usage held at 6,743,498 bytes.
- All 361 desktop and 590 native tests passed. The full audit checked 774 sprite frames and 496 replay entries.

## Give the page turn a pause

After the staging pass, the [first closing page](early.png) still stopped after the word “your”. The first page now ends on a complete sentence, leaving the Tathlum plan and the last joke together on page two.

| First page | Second page |
| --- | --- |
| ![End of the recorded campaign](page1.png) | ![The plans and the last line](page2.png) |

The handheld already shares a four-line passage evenly across two pages. When both halves can still use two lines, a complete sentence now takes priority at the page turn. Short passages, explicit line breaks, choice text, dialogue with more than four lines and the desktop presentation keep their existing wrapping.

A before and after replay recorded 1,396 dialogue and travel panels. Of 95 four-line passages, 60 now turn on a sentence boundary, up from 16. The 44 changes covered 34 scenes, including 19 narrow portrait panels. The shortest revised row had 22 characters. All text, line counts, timestamps, saves and 3,789 controller checks matched. The [Chapter 66 test](../../native/miyoo/tests/chapter66.test.cjs) checks both pages and their original words.
