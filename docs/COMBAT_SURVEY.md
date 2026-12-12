# Combat pacing and party survival

After generating the handheld campaign and assets, run these commands from the repository root.

```sh
node scripts/combat-survey.cjs 80
node scripts/campaign-pressure.cjs 125
```

The [survey](../scripts/combat-survey.cjs) records 74 phases on the complete controller route. Four use scripted commands, including the opening of the Senara wagon escort. Each of the 70 rolled fights starts with the actual party, equipment, injuries and supplies from that route. The survey rerolls initiative with seeds 1–80. It attacks the first living enemy, uses available specials and heals a potion-eligible ally below 45% HP, preferring Mending.

The 5,600 isolated trials averaged 3.50 rounds, 14.65 player decisions and 53.13 seconds of programmed battle delays. No party was wiped out. At least one enemy attack dropped a party member in 173 trials, twice before player input. St. Ilnius, seed 60, counted 12.28 seconds of opening animation. Two confirmation prompts around Bruce’s Blink divide that stretch. From the last prompt, the archons take 10.63 seconds to finish the opening on Miyoo at standard speed. The longest interval between decisions was 17.76 seconds in the Armory heist, seed 77. These figures exclude initiative reveal time, reading time, player choices and rendering. See the [Quick dice comparison](QUICK_DICE.md) for the shorter waits and the unchanged story scenes. They measure authored timings with normal dice, without estimating hardware performance.

The [linked-route check](../scripts/campaign-pressure.cjs) carries wounds and supplies forward without retries. Each column shows completed routes out of 125.

| Route | Basic attacks | Skills and healing |
| --- | ---: | ---: |
| Supply through Valor’s Fastness | 90 | 124 |
| Barrow trail through the covenant | 125 | 125 |
| Tathlum through Dark Rain | 125 | 125 |
| Dinyar through St. Ilnius | 122 | 124 |

In the attack-only Fastness run for seed 90, Reese reached the summit alone at 11 HP with both potions unused. The party lost before its first action. Inventory lets the player help downed allies before the next fight. These are repeatable strategy samples. The campaign's combat stats and story outcomes remain unchanged.
