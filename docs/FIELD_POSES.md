# Field poses

Two original transparent sheets cover the 13 characters who still appeared
turned sideways on the campaign route. The [art record](FALLEN_POSES.json)
lists the source sprites and prompts. These are field-only poses. They leave
combat art, dialogue, pathfinding and save data intact.

## Recurring figures and the patrol

Sethic falls alive and unable to continue at the mansion. He rests on his
forearm in both scenes, scaled to the mansion and altar separately.
The ovinnik curls up with its bell and feather. The accuser keeps the same
clothes and pose while carried and retains the original fade at the river.
The altar uses Riley's human form with his head clear of the objective marker.
The upright bard, his ghast and Bolgart in the stocks use their original art.
The two patrol rangers have different silhouettes.

![Original Miyoo, revised Miyoo and desktop field draws](fallen-patrol.png)

## Crossings and city scenes

Bolgart holds his head. Efisio looks up from the street. Joe keeps his
patched coat until his return. Rhona's sprite is drawn clear of the party.
The noble lies above the crowd. His guards use three poses and a reflected
fourth in their existing atlas row.

In the discharge square the Chronicle identifies the thrower as a man and
the nameplate calls him “Man in the Crowd”. The old sprite and handheld
portrait selected the hooded woman at index 3. Both editions now use the
laborer at index 2 and his matching field pose. Other spectators are unchanged.

![Original Miyoo, revised Miyoo and desktop field draws](fallen-crossings.png)

These comparisons use actual game-size crops. The Miyoo columns replay
recorded campaign draws against each version's baked bitmaps. The desktop
column renders the matching scenes in software. The tavern and initial noble
cutscene use the captured NPC list to hold their temporary stage positions.

## Loading and checks

Each sheet decodes to 6 MiB of RGBA pixels. The voyage loads the crossings
sheet. Longacre adds the patrol sheet. A direct Barrowood replay loads only
the patrol sheet of these two. Neither sheet is needed on the title screen.
The source PNGs total 4,677,237 bytes. On Miyoo the sprites replace existing
cells. Four 64-pixel guard cells fit inside the old 384-by-128 row. Retiring
seven unused rotated crowd cells saves 86,016 bytes of 24-bit bitmap data.

Run `node --test tests/field-poses.test.cjs` from the repository root and
again from `native/miyoo` after preparing assets. The route observer recorded
74 battle starts and 3,237 distinct draw samples. None used rotated standing
art for a downed character. Intentional motion such as the airborne escape
still uses its own animation.
