# Give each page a frame

In eight Windows SDL sessions through Chapter 33, 85 passages ran to more than one page. Two taps of A between frames could skip the last line of Corrine’s orders and jump from page one to page three of Nox’s payment. The same thing could happen in reverse with B.

Each tap now waits for the new page to appear before the next one can turn it. There is no added reading timer. The response selection still has its own confirmation check.

| Two rapid taps earlier | Same taps with the fix |
| --- | --- |
| ![Freya is already answering](brief-after-before.png) | ![Corrine asks for discretion](brief-after-after.png) |
| ![Payment skips to page three](nox-after-before.png) | ![The second page identifies the contractor](nox-after-after.png) |

The two [control](../../native/miyoo/tests/dialogue-choice.test.cjs) and [potion](../potion-v101/README.md) changes were checked together. Scripted sessions replayed 6,042 taps and 36,633 simulated frames with identical fight start and end times across 51 encounters, plus the separate Fastness gift check. Each primary and backup file matched the earlier run. Tests injected events with up to 120 ms between updates to model a slow frame. Actual Mini Plus controls remain untested.
