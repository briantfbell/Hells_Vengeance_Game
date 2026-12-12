# Battle targeting

The active command stays outlined while choosing a recipient. Use the arrows or D-pad to change targets. **Enter** or **A** confirms. The desktop Back button and **Esc** or **B** return to the chosen command. Clicking a different ally first shows what will happen. Click that ally again or the highlighted command to spend a healing use.

| Desktop at 640×480 | Before | After |
| --- | --- | --- |
| Freya chooses Challenge | ![Earlier target selection](v78-skill.png) | ![Challenge, Viggo's defense and his plan](v79-skill.png) |
| J’Mal after the temple strike | ![Earlier healing selection](v78-hurt.png) | ![Injury warning before spending a potion](v79-hurt.png) |

These desktop captures use an isolated opening encounter set up for comparison. The preview reads actual armor class, including cover, attack modifiers and current damage dice. It adds the bonus die for a foe already struck this round when J’Mal uses Sneak Attack. A full-health warning still leaves the decision to the player. A forbidden potion still costs nothing. Scripted scenes keep their own commands and text.

| Native skill | Native healing |
| --- | --- |
| ![J’Mal selecting an acolyte in the church](hud-special.png) | ![Freya selected for aid](hud-down.png) |

The native shots above use the Windows SDL preview, the church approach from the chapter six checkpoint and a forced zero HP value for the healing example.

## Checks

* Tested the shared readout against 38 combat scenarios, including worn equipment, changing cover, special costs, story injuries, bonus damage and opponent intent. The preview has no random rolls or save writes.
* On Edge, cycled through 2,101 actor, command and enemy combinations at each of six viewport sizes from 320×240 to 1536×864. The set reused recorded enemy names and sizes and a fixed long intent. No command, vital, action or plan text overflowed. The keyboard and click path also covered canceling, refusing a potion and choosing a different recipient.
* The continuous controller replay now captures the first temple enemy and the forbidden healing target before confirmation. The native tests inspect text bounds, resources, arrow keys, cancellation and disabled commands. See [Quick dice](../QUICK_DICE.md) for the separate timing comparison.
