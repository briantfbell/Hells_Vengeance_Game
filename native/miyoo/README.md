# Hell's Vengeance - Miyoo Mini Plus

Build 84 keeps the names and HP bars above the helmets in crowded fights. See the current attack, its target and the result as it lands. Six more opponents have distinct fallen poses. The update also improves the Molthune escape, four late conversations and several battle sounds.

## Install or update

1. Shut down the Miyoo and put its SD card in the PC.
2. Back up the whole App/HellsVengeance/saves folder if present. Extract Hells-Vengeance-Miyoo-UI-v84.zip to your PC.
3. Merge the extracted App/HellsVengeance folder into the SD card's App folder. Replace supplied files. Retain App/HellsVengeance/saves.
4. Safely eject the SD card, insert it and start the Miyoo. Launch Hell's Vengeance from Apps, or use the already-installed startup selector.

The archive contains no saves folder. Existing native checkpoints migrate automatically. Existing Onion startup and theme setup remain valid; no Onion settings change is needed for this update. This update includes only the game. Leave startup and theme files alone. Nothing in the build scripts modifies or formats an SD card.

If saving fails as you leave through Pause, **Cancel** keeps you in the game. Free up space and try again. Exiting during a fight, conversation or unfinished scene keeps the previous checkpoint. Wait for a successful save before switching off.

## Controls

- D-pad: movement and menu navigation.
- A: confirm or interact. In battle, A on Attack or a healing command first shows the target. Check the name and status, then press A again to act. B returns to commands. Guard, Phase and Smoke take effect immediately.
- A rising chime follows a successful manual save. Automatic checkpoints are silent. If saving fails, check the on-screen message before exiting.
- Dialogue: A advances the three-line reading pages; B returns to the previous page. After the question, D-pad selects a response, A reads or confirms it and B returns to the question. Wait for a new answer or page to appear before pressing A again. Long responses have their own reading pages.
- B: back; hold B with a direction to run.
- X: inventory. Y: party. The bag shows eight items. Up and Down move between rows, Left and Right move a page. Select an item with A to inspect, equip or use it. In Party, left/right selects a companion, A chooses an available free-roam leader, and X opens campaign history. History groups entries by source chapter and opens at the recent chapters: Up/Down changes pages, Left jumps to the beginning, Right to the latest page, and B/X returns to Party.
- Start: pause, save, load, main menu or Exit to Root Menu. Pause Y opens Settings & Saves. Press SELECT in Pause for the Controls card. B or SELECT returns to the same row. The pause menu shows active HP, potion stock, music and battery. LOW means at most a quarter of the character’s health remains. DOWN means zero HP.
- Select: area map in free exploration, details in battle. Turquoise corners mark your party. A gold diamond or numbers mark the active tasks. The compass gives a screen direction and cannot predict a clear path. Press B or Select to close the map. After the final plan review, A opens Planning maps and the Tathlum journal.
- Planning maps: D-pad moves the reference marker, A inspects notes or follows a passage, X toggles paths, B returns to the map list. Reference exploration does not change campaign progress.

The optional startup selector reads A: Play Hell's Vengeance and B: Exit to Root Menu. Play starts character selection or continues a valid checkpoint. The native main menu is a short, wide two-column grid; up/down chooses a row and left/right changes columns. Exit to Root Menu returns to Onion. The startup installation is removable; see boot/README.md.

## Campaign and artwork

Original story modules, encounters, enemy tactics, dice, progression, equipment and artwork are reused. J'Mal consistently uses the current red-skinned, black-haired armored design, including combat idle, attacks and fallen poses. The final banquet saves before returning to the native main menu; Continue restores the completed six-person party without a placeholder quest. The original ten Barleybridge/Warlock Island planning maps, interactive passages, reference cast and three journal entries are available.

Dialogue, illustrated reading screens, dice and combat use a consistent 116-pixel bottom panel. Dialogue paginates in three-line pages without dropping text; choices occupy separate pages. Speaker portraits reuse existing character artwork, including J'Mal's current design. Concealed identities remain concealed. Gold labels and borders, ivory prose and cyan changing values distinguish the interface from its content. Dice decelerate and settle with outlined numbers instead of solid number backing. NPC foot positions determine interaction reach, and NPC footprints block walking; Viggo can be approached and addressed from below without walking into him.

Townsfolk conversations retain the actual citizen identity, portrait variant and friendly name, including variants that change with the crowd's story state. Generic speaking roles have distinct existing headshots. Razelago's opaque placeholder is replaced by the original faint concealed silhouette. Future Ash House routes stay hidden until their source story handlers unlock them. The Compact office's stone, curtains and ember layer draw beneath the party; sermon props and intentional foreground layers retain their original order.

The gameplay map keeps its 40-pixel title bar through dialogue, ordinary travel summaries and inventory. Travel-summary titles appear in that bar; illustrated transitions such as Kintargo's burning Safehouse retain their full image and existing reading panel. Quest markers use the desktop's complete gold diamond with maroon inlay and follow the actual active quest targets. Characters are drawn by their visible foot position so the lower character appears in front, while original foreground props and staged occlusion remain supported.

Dice numbers are five percent larger with a slightly heavier stroke, centered six pixels lower on regular dice and three pixels lower on compact dice. Ocean water scrolls using the original texture parameters, with source foreground transparency preserving fixed decks and shorelines. Lamp flicker, street particles, the briefing glow and burned-shop embers are restored. Channel currents and scripted character, combat, weather and spell effects use original source behavior. The company and its foes have distinct downed poses. Sleeping, captive, defeated and recovered characters use their own story states. The original 640×480 artwork remains behind them.

The execution stage reuses the original Riley Kels and Bo head artwork, appearing only after the execution resolves and disappearing after the original missing-remains report. The two churchyard coffins draw beneath actors without adding collision. Grease spreads into irregular shaded pools with moving highlights; ignition and Burning Hands add layered flames, light and embers around the original fire atlas. Smoke bombs arc toward the enemy formation and disperse into soft translucent wisps. Original action timing, resource costs, dice, pause behavior and reduced-motion support remain intact.

Freya draws her katana for the duel with Vokadus and can change weapons after winning. J’Mal cannot drink while incapacitated by the temple injury. Checking the party before the safehouse rest leaves his potion in the shared supply.

A companion who is down or paralyzed keeps their place in the order. An enemy who has already taken a surprise action is marked ACTED. A five-second prompt can remind you of unused potions when most of the party is down between battles.

The original optional citizen conversations and captive Riley banter are available at their source story gates. Inventory supports item inspection, weapon comparisons/equipping and outside-combat 2D4+2 healing from the shared potion supply. Full-health/away companions and active scenes/battles retain the source restrictions. Party leadership can change when the source allows it, including Reese after he joins; forced viewpoints remain assigned. Party X opens all existing campaign-history entries.

Combat navigation follows the displayed two-column grid and skips unavailable actions without stranding charged abilities. SELECT begins with the selected command's source damage/cost/rules, followed by recent action history, enemy intentions and initiative. The command preview shows the active move and dice. Targeting previews the enemy’s plan, missing health or healing restrictions where available. Cyan corners mark the foe and mint corners mark the healing recipient. The active companion has a gold footlight. A downed companion is marked DOWN. Spent actions have muted labels and remaining counts. SELECT places the selected command, current enemy plans and initiative ahead of recent actions, with gold section labels and cyan changing values. Long initiative names use a fitting source short name while details retain the full name. Modal views suppress underlying control/header fragments. Source weapon banks, unarmed Guapo, all three enlarged Freya fights, Reese/Kuribu arrows, faded defeated enemies and the post-victory Viggo body are restored. The Longacre open-gate scenes use the original polygon composite; source sprite-clean masks, bell details and night shading are preserved. Illustrated journeys gain their authored light/water overlays while retaining the existing image/text layout.

Reduced Motion holds dice, initiative and healing/armored attack poses steady and uses the source short dice waits. Normal motion keeps the established animation pacing.

## Choosing an action

The target panel shows armor class and current health or resolve. Cover and bonuses update as the encounter changes. Potion and Mending keep your selected injured ally when eligible. Otherwise they suggest the eligible companion with the lowest percentage of health. Use the D-pad to change the target. Confirming a full-health ally keeps your turn and supplies. A potion warning appears before a forbidden use. Press B to return to the highlighted action without spending a turn.

Quick dice is optional and starts off. Press Start, then Y for Settings & Saves. Choose Quick dice and press A to toggle it. Ordinary combat rolls are shorter and enemy results appear on contact. The next turn still waits for the full animation. Story outcomes and initiative keep their normal timing. Reduced motion takes priority. Keep the whole saves folder when switching versions, including quick-dice.json and its backup.

## Checkpoints and audio

Native saves are versioned and validated up to 64 KiB, with atomic temporary-file writes, fsync and backup recovery. Older native saves remain supported. Four independent manual slots are available through Start, Y, then Save slots. Choose a slot with D-pad, X to save, A to preview a load. Slot cards include chapter and leader health; the preview shows the saved chapter milestone and party condition. Loading and replacing an occupied slot both require confirmation, with Cancel selected by default. Manual saves preserve the active checkpoint; loading keeps its previous valid generation as recovery backup. Slots can also recover progress from the title/main-menu pause when the active checkpoint is unavailable. Starting New Game with a valid current checkpoint requires confirmation and preserves a separate previous campaign before replacing it. Start, Y, Previous campaign previews and restores that recovery copy; it remains independent of ordinary autosaves and the four manual slots until another confirmed New Game replaces it. If the previous campaign cannot be preserved, New Game stops. Persistent checkpoint errors remain visible through menus until an actual checkpoint write succeeds. Retain the whole saves folder, including previous-campaign, slot and preferences files. Browser save import and section replay are not supported. Save outside active dialogue, journeys and battles; incomplete combat/cutscenes restart from a safe checkpoint.

A bowstring sounds at release. Physical misses have a separate descending note when the strike falls short. With reduced motion, the sound follows the shortened action.

The original seven opening recordings lead into a larger set of region and battle themes, including the final toast. Music defaults to 50%. In Start's pause menu, select Music and use left/right or A to choose Off, 25%, 50%, 75% or 100%. Music, effects volume and reduced-motion preferences are saved separately from campaign progress and survive restarts. Pause Y offers independent effects Off/25/50/75/100 and a reduced-motion toggle. Defaults remain music 50%, effects 100%, reduced motion Off. X plays the test chime in pause. The pause header shows Onion's battery percentage and charging state when available; missing readings display BAT --. The app reads the existing battery cache and does not control the power hardware. On Onion the launcher uses the existing libpadsp bridge and records diagnostics in launch.log. Use the Miyoo's physical volume controls as usual.

## Validation and local build

The release workflow uses Windows to bake art, font and PCM audio and Linux to compile and test a hard-float ARM executable against the Miyoo sysroot. The Windows step runs the browser and native Node tests. The Linux step exercises all 66 chapters in ten independent QEMU sessions, plus focused checks for the finale, checkpoint recovery, manual slots, profile corruption, controls, presentation and sprite placement. It stages only the installable runtime, installation notes and build history. It does not write to an SD card.

QEMU with dummy SDL drivers cannot verify physical frame timing, speaker levels, sleep, power loss or SD-card speed. The 640×480 SDL host still compensates for the panel rotation. Keep a full save backup before testing any prerelease.

The checked-in GitHub Actions workflow is the clean build reference. A local Windows build can use PowerShell 7, Python 3, Node, FFmpeg and WSL Ubuntu with the Miyoo v0.0.3 toolchain, QEMU and checksum-verified QuickJS 2025-09-13.

    npm ci --ignore-scripts
    ./package.ps1 -AuditFrom 66 -Ffmpeg <path-to-ffmpeg>

The PowerShell recipe accepts toolchain, distribution and emulator paths. Use -IncludeStartup only to build a separate optional startup archive. A game update does not require that archive. The command above starts its focused ARM audit at the finale. The release workflow also runs every chapter in ten ranges. Historical section audits are in audits/ and previous build notes are in BUILD-HISTORY.md.
