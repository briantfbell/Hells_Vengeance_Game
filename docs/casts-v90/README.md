# Casting toward the target

| Before | After |
| --- | --- |
| ![Draymus facing away](before.png) | ![Draymus reaching toward Dent](after.png) |
| ![Jason directing Burning Hands](jason.png) | ![Jason returns to his equipped stance](recovery.png) |

The bottom pair shows two stages of the revised cast. Draymus turns on the open-hand release. Jason can turn earlier and returns to his equipped stance on contact. Reduced motion holds the release. The new native cell occupies 48 KiB in memory. The existing two Jason cells can add another 96 KiB in an encounter that previously had no left-facing casts.

![Pose sequences in the desktop and handheld layouts](poses.png)

At the right edge, the first desktop pass clipped Draymus's fingers against the frame. He now skips the outward tilt there.

![Right edge comparison](edge.png)

The four full frames above use Windows SDL with the same assets, script, checkpoint and random seed on both sides. The paired tests covered Chapters 7, 8, 9 and 12, plus a separate Armory replay with reduced motion. Of 81 sampled actor frames, 42 changed. Every changed pixel stayed within the casting character's 128-pixel cell. All ten primary and backup files matched. These tests used local copies of the fixtures.
