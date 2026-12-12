# JMal artwork correction - passed, build56

The approved source art-test/jamal-lore-v3.png shows red skin, black hair and dark leather armor. There is no story appearance transition. The native generator previously loaded jamal-frames-v3.js before combat-idles.js, replacing the v3 combat idle and down model with obsolete idle-jamal.png. The executable load order now matches the browser: base idles first, then the v3 override.

All25 JMal manifest entries use the approved sheet:16 walking,1 portrait,3 combat idle,1 combat down,3 attack and1 scripted world-prone. Generated source COMBAT_IDLES.jamal retains the approved model. Full pose crops, anchors, scale bases, cycles and native draw selections are checked against authoritative v3 metadata. Five new tests also exercise real ceremony unconscious and Inferno Gate rescue button paths. Full suite:161 tests passed.

ARM SDL snapshots reviewed: jamal-current-world-and-portrait.bmp, jamal-current-combat-idle.bmp, jamal-current-combat-attack.bmp and jamal-current-combat-fallen.bmp. Real Bellflower boarding combat and existing barn progression were replayed under QEMU. Fresh-process primary/backup restore, corrupt rejection and a valid save above16KiB within64KiB passed. Evidence: build/package-v56.log and build/checks/.

Package: dist/Hells-Vengeance-Miyoo-Chapter-54-v56.zip, SHA-256 35CA659E14F61828E92B0AE6BEB463C616A37E246BBAE3702512DE37690F7503. Optional startup bundle: Hells-Vengeance-Miyoo-Boot-v56.zip. Archives exclude saves and test scripts. Replace supplied app files and retain saves. Startup setup and existing checkpoints remain compatible. No browser files changed, SD writes, push, paid services or usage resets. Physical-device confirmation remains with Brian.

The campaign goal remains paused. No new chapter was implemented for this fix; section54 was already applied before the pause, and its pending validation was completed for this current-state package. Section55 is next when Brian resumes.
