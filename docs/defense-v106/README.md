# Whose protection is still active?

| After Freya uses Guard at Fort Arego | With the new marks |
| --- | --- |
| ![J’Mal’s turn before the change](Earlier.png) | ![The shield remains beside Freya’s HP](Guard.png) |
| ![Draymus choosing while Guard and Phase are active](Phase.png) | ![SELECT describes both defenses](Details.png) |

The blue shield stays beside Freya’s HP while her Guard is active. When J’Mal spends a tunic charge, the purple figure stays beside his HP even when the background makes his faded sprite hard to see. Each mark clears at its owner's next turn. On the Mini Plus, press SELECT for the effects and duration under Party Conditions.

These are successive turns in the Windows SDL preview using the Fort Arego fixture and a fixed combat seed. The 44 × 20 sheet adds 2,640 bytes when either mark is needed. It loaded once in this fight. A mark never replaces a scripted status, DOWN, the HP gauge or a number.

![A staged Edge check of low health and both marks in a five-person formation](Desktop.png)

The Edge stress check forces several conditions at once to compare spacing. [Combat text tests](../../tests/combat-text.test.cjs) include the low HP warning, zero health and hidden statuses. The [native test](../../native/miyoo/tests/combat-interface.test.cjs) uses the two actual commands at Fort Arego and follows them through target selection and the next turn. The display reads the original combat flags. No timer, extra turn or save field was added.
