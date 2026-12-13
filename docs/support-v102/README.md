# Which hit dealt four damage?

J’Mal just took four points. Cimri’s next hit deals exactly four to Allamar. Without a dice roll in between, the earlier figure was still on J’Mal when the caption had already changed.

| Earlier | With the action check |
| --- | --- |
| ![Four over J’Mal as Cimri reaches](earlier.png) | ![The old figure has cleared](ready.png) |

[The next four appears on Allamar after contact](landed.png). Recent results retain their first 400 ms, including when a new action starts without a dice roll. A single action can still show a heal and damage separately.

## Paired controller runs

Each complete campaign simulation included 1,439 actions and 2,299 rolls. These counts measure earlier figures still present at the instant of contact, before the new result appears.

| Mode | Earlier | Updated | Updated on Cimri’s ten contacts |
| --- | ---: | ---: | ---: |
| Normal | 11 | 0 | 0 |
| Quick dice | 14 | 0 | 0 |
| Reduced motion | 30 | 15 | 7 |

All 15 remaining overlaps were 400 ms old or younger. Commands, event times, rolls, HP, sound counts and both saves matched per pair. Windows SDL also completed Chapter 7 with both motion settings, the same primary and backup bytes, and peak tracked assets of 9,695,852 bytes. Browser and native regressions check the fresh figure directly.

## The Inferno Gate

The devils wound Reese before he takes the talisman. The previous damage figure was still visible as he jumped. This made crossing the gate look like another hit. The jump now shows his 18 remaining HP without the earlier −12.

| Windows SDL v101 | Windows SDL v102 |
| --- | --- |
| ![Old damage on the gate crossing](reese-before.png) | ![Clear gate crossing](reese-after.png) |
