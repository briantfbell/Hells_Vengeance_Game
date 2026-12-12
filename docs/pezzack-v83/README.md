# Fire over Pezzack

The original scene has Bruce fly over the manse as a blue dragon. Fire takes the building while the holding wing survives. The flame now follows the moving jaw, catches the banner and then three windows, and stops before the prisoners’ wing. The prisoners still cross the bridge at the original moment.

![Desktop and Windows SDL before and after, including reduced motion](Pezzack-comparison.png)

The Strix keep their original artwork. Their three widths are now 60, 56 and 52 pixels within the same 51 cells. The flock sweeps left with staggered banking and altitude. At least four silhouettes stay fully in frame while the fifth enters or leaves. Reduced motion holds all five in place.

## Checks

* Of 32 paired Windows SDL captures, all 11 outside the breath, fire and Strix sequence matched byte for byte. Both final checkpoints and backups matched. Peak asset memory remained 6,065,042 bytes.
* A 400-frame adapter test exercised all 51 cells. Separate checks on desktop and native frames placed 11,946 sampled highlights on opaque wing pixels, using 181 angles at each of three widths.
* The integrated asset pass rebuilt only the flight sheet and reused 422 other cached sheets. The new sheet remains 626,742 bytes. All 306 browser-side Node tests, 501 native Node tests, 747 art checks and 7,197 combat label associations passed. These are software checks. Handheld frame rate remains unmeasured.
