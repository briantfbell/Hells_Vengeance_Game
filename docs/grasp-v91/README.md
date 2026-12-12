# Shocking Grasp at the Armory

J’Mal’s ambush gives Draymus one encounter with Shocking Grasp. The Chronicle describes the spell traveling through his Spectral Hand. The new hand rises, flexes and breaks into small arcs over the target’s chest.

| Before | After |
| --- | --- |
| ![Four bars over the target](before.png) | ![Blue fingers and three electric forks](after.png) |
| ![The new hand forming](release.png) | ![The new hand closing](closing.png) |

The top row compares the same moment on the 640 × 480 Windows SDL preview. The second row shows the approach and release of the new spell. No additional image file is needed at runtime. The actor, ability, roll, damage, hit timing and encounter script are unchanged. Reduced motion shows a single held pose. A miss leaves the target clear.

A seeded Chapter 8 replay used the old Chapter 7 checkpoint. The primary and backup output matched. The native scene kept its 8,298,454-byte peak for tracked assets. In Edge the player approached the ambush, heard the intruders and entered combat. The drawing test covers the five positions, including the ranger closest to the right edge.

[Watch the Armory cast with sound](armory.mp4). The 66-frame preview pairs a Windows SDL replay with the same seeded controller run through the SDL mixer at the stock 50% music and 100% effects settings. Frames 30, 37 and 45 mark the release, first visible sparks and impact. The hand appears at about 233 ms. The second crackle starts at 228 ms. The clip uses 735 audio samples per video frame. Separate tests used the 1,024-sample callback buffer.

Only the four Armory releases changed on the campaign route. Chill Touch keeps its old sound. All 319 paired frames and the primary and backup files matched after adding the sound. An Edge audio worklet recorded a timestamp irregularity before a reduced-motion cast on one pass. An independent counter later recorded 1,167,744 consecutive samples through the irregular timestamps. This isolated the issue to the recorder’s timing labels. Handheld speaker and driver timing remain untested.
