# Costume continuity and motion

Jason returns to Hotel Barato with his cloak up. The party sees the disguise once `egorianJasonBack` is set. The story keeps that flag through Guapo's party boat. His earlier armor stays available for earlier scenes. Freya wears her servant's dress at the public discharge. The normal plate rules still wait for `paleArmorSummoned` to return her armor after that ceremony.

## Continuous and direct entry

Both rows for Jason use the same St. Ilnius encounter. The first loads the earlier chapters in order. The second enters the late section with a fresh desktop art cache, as a resume or replay would. The last two rows show Freya before the discharge and after the summons. The panels use the game's walk, idle, strike and fallen drawing functions on plain backgrounds at 640×480. Combat figures use a common 110-pixel reference height.

### Before

![Jason stands still and regains his plate when down or on direct entry](costumes-before.png)

### After

![The cloak persists in all four states in both runs](costumes-after.png)

The boat loads only walking art for these costumes. Each pair below uses the same step and facing, first with the earlier stages loaded and then with the boat stage alone.

![The six characters on the final replay, with matching poses at each facing](costumes-boat.png)

## Attacks and defeat

The cloak's idle stance follows the lowered hand at the end of the swing. An attack steps through three poses. Reduced motion holds the impact pose. El Guapo keeps his lunge and Reese her bow draw. The release frame leaves the moving arrow to the projectile renderer.

![El Guapo, Reese, Jason and Freya in combat](actor-motion.png)

Sethic, Luthon Malix and Parnoneryx now fade to 64 of 255 on Miyoo. Desktop sets quarter opacity when it draws these figures. The old native calculation multiplied this by a second fade and left only 14 of 255.

## Outer combat slots

The desktop lineup retains its original target positions and spacing. Outer figures have room for their full poses even during recoil. A rightmost El Guapo, J’Mal or Draymus turns inward around his foot anchor for the whole cycle. The actual step still follows the opponent. The third unicorn's horn, the rightmost guardian's recoil and the corners of the targeting bracket also fit. Freya's and J’Mal's strike crops include their blade tips on both platforms.

These strips sample the desktop renderer at rest and at 18%, 49.5%, 70% and 97.5% of the attack. Each panel shows an unscaled crop at the outer edge of the field. A red mark below the shadow indicates the original slot center. The darker strip outside the field exposes pixels that would have been lost at the screen edge.

### Before

![Clipped right-edge lunges and fragments of the previous strikes](combat-edge-before.png)

### After

![Five complete attacks with the same ground line and timing](combat-edge-after.png)

## Aim and release

Reese uses the position of her target for both bows. The string releases at 38% of the animation, and the arrow reaches its target at 62%. The initial position scales with the release hand in the original sprite. Reduced motion shows the released pose with a single arrow in flight. Miyoo stores one additional three-frame row for leftward shots, adding 144 KiB of 24-bit pixel data.

The comparisons below use the desktop drawing functions and native bitmap and line commands at 30%, 38.1% and 43% of the shot. Each row faces the actual target in that test formation. The native test checks both directions and both bows, including the pixel margins and silhouette of every mirrored frame.

![Reese firing left and right from her actual bow on desktop and Miyoo](reese-aim.png)

## Packed frame margins

These comparisons show actual 128-pixel cells in the prepared Miyoo bitmaps. The colored backgrounds replace the transparent key. In the first image, Riley's feather appears beneath Bolgart's boots. The captain and Draymus both reach into adjacent cells. The corrected crops, anchors and safe margins keep each pose in its own cell.

### Before

![Stray pixels and clipped limbs in packed combat cells](atlas-seams-before.png)

### After

![Clean cells with the full silhouettes](atlas-seams-after.png)

Miyoo keeps three columns for combat. Jason's new world sheet has twelve 64-pixel cells including mirrored steps and the fallen pose. His battle sheet grows from two cells to three. The battle fall uses a spare slot beside Reese. The added bitmap payload is 65,536 pixels, or 192 KiB at 24 bits per pixel, plus one bitmap header.

## Verification

Run `node --test tests/reese-aim.test.cjs` from both the root and the prepared Miyoo directory for the shot checks. Run `node scripts/full-audit.cjs` and `node --test tests/actor-continuity.test.cjs tests/title-loading.test.cjs` at the project root. After generating and baking the handheld assets, run `node --test tests/actor-continuity.test.cjs` and `node tests/geometry/census.cjs` from `native/miyoo`. Tests use checkpoint fixtures from both sides of the discharge and through the final boat chapter. The bitmap checks measure visible pixels at the edges of affected rows.

## Source art

The original standing civilian in `art-test/egorian-discharge-civilians-v1.png` supplies Jason's hotel and forward rest poses. ImageGen used that sheet as the reference for `art-test/egorian-jason-disguise-v1.png`, with transparency enabled. The renderers share the twelve source crops in `art-test/egorian-discharge.js` and the corner masks in `art-test/sprite-clean-rects.js`. The generation prompt follows.

```text
Use case: stylized-concept. Create one compact transparent PNG sprite atlas for an original late 1990s pixel-art fantasy RPG. Exactly TWELVE isolated sprites of ONE adult character, in FOUR COLUMNS by THREE ROWS. All 12 are ONLY the hooded dark-haired bearded adult man on the far RIGHT of the reference. Ignore the women entirely. Preserve this man's exact face, short dark hair, trimmed beard, dark brown eyes, age, serious demeanor, travel-worn charcoal-brown hood worn up, ragged long cloak wrapped over his shoulders, brown tunic and belt, brown trousers and dark boots. Ordinary civilian in disguise. No plate armor, insignia, symbols, magic glow, or other clothing. Match the reference's crisp 16-bit pixel art, distinct hand-shaped square pixel clusters, muted earth tones, warm light on the face, strong dark outline, realistic adult proportions with head one sixth of height, no blur. Clear and readable at 55px height.
Four equally spaced columns. Three rows. Use a nearly square canvas, cells large enough to fit each full-body pose with boots visible. All 12 sprites full-body inside their own transparent cell with ample empty margins. No touching or overlap, no text, labels, watermark, ground, shadows, backdrops, grid lines or pink. Camera just slightly above character, consistent perspective. Use same precise body size from sprite to sprite. First TWO ROWS are walking sprites, NO weapons or objects, with hands swinging naturally on either side.
TOP ROW from left to right: (1) facing directly toward camera walking, his right foot forward, left arm forward; (2) toward camera walking on the opposite step, left foot forward and right arm forward; (3) directly away from camera standing neutral, entire back toward us with his cloak and hood behind; (4) directly away from camera walking, left foot forward and right boot lifted back, cloak moving slightly.
MIDDLE ROW from left to right: (1) directly away from camera walking opposite step with right foot forward and left boot lifted back; (2) full profile side view facing right in a neutral standing pose; (3) walking in profile facing right, leading with near foot, cloak trailing; (4) walking in profile facing right on opposite step with far foot leading, near hand swung forward.
BOTTOM ROW, four separate poses, wider stances with foreshortening allowed. First THREE face right in 3/4 back view, in a combat sequence with the same simple compact medieval fantasy hammer, both hands on wooden handle. (1) preparing to strike, hammer raised at shoulder, near foot back. (2) forceful forward lunge to the right, hammer sweeping out in front. (3) recovery stance with hammer lowered at his side, cloak settling. (4) No hammer, INDEPENDENT fallen pose. Lying horizontally on his side, head on the left resting on a bent forearm, eyes closed, cloak pooled about him, knees folded to fit his cell. No injuries or blood.
Exactly four columns and three rows. Transparent background. All twelve poses of only the reference man, always hood up.
```
