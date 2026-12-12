# Dismissal and Invisibility Purge

![Jason's casting poses on the handheld preview and desktop](casting98.png)

Jason remained in a standing idle during Dismissal in Chapter 29 and Invisibility Purge in Chapter 33. The native action selector missed the two spell names. Both spells now show his windup and release, followed by the stance for his equipped weapon at the existing 62% contact point. This also fixes the brief appearance of a mace during desktop recovery when the Lucerne hammer is equipped. Reduced motion holds the release pose.

The combat formations put the target at x=100 on the handheld, to Jason’s left at x=269. On desktop Jason stands at x=266, with his target at x=275. Each edition uses that screen’s target position. Only the two open-hand gestures need mirroring. Equipment recovery keeps the original handedness, and the mirrored release clears J’Mal and the party labels.

## Evidence

The top two pairs are Windows SDL preview captures from seeded chapter runs. The third pair uses the desktop canvas renderer with the recorded encounter state. The bottom strips show windup, release and recovery at the original pixel scale.

- The native bake reuses two cells from `cast-party-v1.png`. The 256 × 128 sheet loaded once in each encounter, adding 96 KiB to peak art memory and 885 bytes to the JavaScript measurement. No additional source image is required.
- All four primary and backup save files matched in the paired fixture runs. Twelve of 33 native captures changed. All changed pixels were within Jason’s combat position, x=213–314 and y=170–280.
- The 74-encounter replay matched all 659 sampled battle states and 51 aftermath groups. The only changed actor drawings in this replay were Jason’s two scripted spells. The geometry audit passed 10,267 associations. All 759 inspected frames, 324 desktop tests and 516 native tests passed.
- A separate movement check completed the prison road and patrolled quay with 38 directional inputs sampled at 30 Hz. No duplicate party members or detached shadows appeared in the reviewed approach and turn frames.

Measurements are from the Windows preview. The target handheld was not measured.
