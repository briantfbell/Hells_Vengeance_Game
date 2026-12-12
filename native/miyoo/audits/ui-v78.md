# Build 78 • Held after a failed controller replay

[Revision 79ac0ac](https://github.com/briantfbell/Hells_Vengeance_Game/commit/79ac0acd1c9a55b568c9ad13d2b186cb4ec2a25e) passed the standard local route and presentation tests. The [ARM workflow](https://github.com/briantfbell/Hells_Vengeance_Game/actions/runs/48994395043) covers the normal campaign route. An additional player sequence exposed a lock during the mine encounter.

Use the chapter 13 checkpoint and play through the mine fight. At “The defenders fall”, press **START**, **Down**, **Down**, **A** to reload. Go back into the fight and choose Guard. Initiative stays on the same actor. The old panel flag survived loading and rejected actions despite the visible command menu. This also affected defeat dialogue.

The sequence failed in a private Windows SDL build of the old source and succeeded after [5b0b9d9](https://github.com/briantfbell/Hells_Vengeance_Game/commit/5b0b9d9). See [the reproduction and recovery guide](../../../docs/MIYOO_RECOVERY.md). Build 79 adds this case to the ARM checks and includes the earlier work. The candidate for build 78 did not pass validation and has no release or installation package for players.
