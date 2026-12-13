# Kintargo on the Night of Ashes

The opening street's old light masks caught ivy, a roof and dark water while missing the quay and ship lanterns above the two moving reflections. I kept the same 18 light sources and placed them on 16 lanterns and the two large upper windows. The small side windows retain their painted light. The original animation, reflections, marker, cast-shadow routine and image are unchanged.

![Lamp centers and measured shimmer](Kintargo.png)

The pink ellipses flag masks with fewer than seven bright gold samples in their central 7 × 9 pixels. Six of the original centers passed this check. All 18 pass now. Movement is intentionally delicate. In 32 samples over four seconds, 8 of the 18 chosen panes previously had seven or more warm pixels varying by at least three green levels. Now all 18 do. Peak green range on those pixels remains seven levels on SDL and eight on desktop. The [unmarked comparison](compact-readout.png) shows how restrained the result is at field scale.

The party's contact shadows stay planted at all 243 floor tile centers tested. The short cast shadows still change direction when the nearest lamp changes. Maximum offset remains 11 pixels. I walked to the Silver Star, the Dottari and the ship in the Windows SDL preview and replayed those field states with the desktop Canvas renderer. The route and stopping cells match the original. At reduced motion the stationary ship approach produced identical frames two seconds apart in each renderer.

The native lamp cache remains 116,496 bytes. Three additional moving side windows cost 19,416 bytes and added little at 640 × 480, so they are omitted. Six 160-frame loops on Windows SDL took 94–96 ms each versus 96–102 ms originally. This checks for a gross regression on the host and does not measure handheld hardware.

Regenerate the campaign and bake the masks using the normal asset preparation. The new key is `scene-lamps-3a37e1b5ec2aed42`. The regression test checks six landmarks even before baking, then checks all 18 glass centers when the mask is present. The initial v100 comparison passed 653 native and 397 desktop tests, the 778-frame audit and all 10,267 label associations across 74 battles.

## Inside the shop, temple, armory and caves

The Silver Star and temple below it keep the original number of light sources. The armory’s moving light now comes from the two braziers by the south door. The fungus shelter has one golden lantern. All three visits now use its glow and leave the green mushrooms alone. Sharing that mask removes 25,900 bytes from the native light files.

![Four pairs of dim and bright phases taken from Windows SDL](interiors.png)

The chart compares the mean green level in a 7 × 9 patch at the dimmest and brightest frames. The values are deliberately small. Of 144 Windows SDL captures, 128 cover four seconds per room and version. The 16 reduced-motion backdrops match within each room across time and versions. All 29 new centers include at least seven warm highlights. Both previously empty masks have gone. Across 4,000 grid positions the contact shadows stayed on the feet and the largest cast offset was 11 pixels.

The desktop Canvas figures above use readable textures. Some browsers restrict pixel access when opening index.html from disk. The original PC v100 ZIP could silently lose the moving highlights in that mode.
