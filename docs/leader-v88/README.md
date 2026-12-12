# Keeping the right expedition together

After the victory dialogue at St. Ilnius, changing Leader to Jason could dismiss J’Mal and bring Freya into the expedition while she was away. Reloading recovered J’Mal but left Jason as the new leader for the wider campaign. Loading an ordinary checkpoint already locked the selector correctly, which made this easy to miss.

| After the last statue, before the fix | After the same victory, corrected |
| --- | --- |
| ![An enabled selector brings the absent Freya back into the group](before.png) | ![The roster stays J’Mal, Jason, Reese and Draymus](after.png) |

## Verification

* Offline Edge started with Freya as campaign lead and the last turn of round six from a chapter 64 test save. Reese made the final attack. After chatting with Bruce, the test tried to choose Jason if the selector was active, then used Load checkpoint. The corrected build kept the selector on J’Mal, the four expedition members in order and Freya as the wider campaign lead throughout.
* [Regression tests](../../tests/replay-navigation.test.cjs) check the Pezzack ambush, the Western Star boarding, the Bellflower barge and the statues at St. Ilnius. Three paths failed before. All four passed after the change. The ordinary Western Star victory still allows changing leaders.
* The desktop now consults the same scene roster rules after a victory and on load. The native player menu already checks those rules. Two complete native simulations matched at 1,396 dialogue and travel events, at the final game state and in both checkpoint files.
* No save migration runs. Already saved leader choices are preserved. The game cannot tell which earlier changes were intentional.
