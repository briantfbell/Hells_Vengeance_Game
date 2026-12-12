# The last defenders of Kantaria and Barrowood

The West Tower angel, summit Archon and Barrowood druid remained upright after reaching zero HP, sometimes for more than 40 seconds while other opponents took their turns.

- At the [West Tower](tower.png), the defender sits between his wings and braces a hand on the ground.
- On the [summit](archon.png), the Chronicle says the Archon is driven back. He drops to one knee with a wing drawn in. Oppian’s resolve and later rescue are unchanged.
- In the [Barrowood](druid.png), the druid folds over his staff, clutching his cloak. His label moves seven pixels to leave room.

![Earlier Windows SDL and desktop poses alongside the new ones](detail.png)

The comparison isolates the pose change. The linked full screens include the regional colors and latest HUD. They come from a Windows SDL preview. The [original sheet](../../art-test/fallen-wardens-v1.png) was generated with OpenAI image generation using this game's Kantaria, Fastness and Barrowood costume sheets as references. The game reads individual crops from the unmodified artwork.

## Testing

The isolated change affected 19 actor draws across 659 combat states, all at zero HP. The 51 field groups, attacks, story events and 1,390 result timings matched. A direct desktop reload at Barrowood reproduced the same pose. The integrated SDL build replayed Chapters 12, 15 and 57. Across 72 frame pairs the six primary and backup files matched.

The native row has three 96 × 96 cells and uses 81 KiB of RGB data in affected fights. The desktop source is 2,172 × 724, roughly 6 MiB when decoded as RGBA. Physical device measurements remain open.
