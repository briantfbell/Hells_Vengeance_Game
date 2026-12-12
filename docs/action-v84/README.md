# A combat message for the current move

Jason’s strike was taking the last seven HP from Lencia while the dock still showed Draymus missing. On desktop the same delay could make a potion look like a hit from the previous enemy.

| Before | After |
| --- | --- |
| ![Jason hits while the previous miss remains](gallery-before.png) | ![The gallery now reports Jason’s hit](gallery-after.png) |
| ![The browser shows Bo’s previous move during J’Mal’s attack](logbefore-hit-2.png) | ![J’Mal’s attack on Dent is now visible](logafter-hit-2.png) |

During a regular strike the message names the current move and recipient. Contact adds the outcome, including [resolve damage](summit-after.png) or [actual HP restored](logafter-heal-2.png). The preview leaves the battle history alone. A completed action writes its original log once. Dice, damage, sounds, input timing and scripted dialogue retain their original order.

The Windows SDL comparison ran seven Fastness fights twice from the same chapter checkpoint. Both playthroughs returned identical checkpoint and backup files. The Edge comparison used an isolated Armory state, seeded a previous combat line and checked a hit, miss, potion and Guard during both windup and contact. A separate native test uses an ally missing only one HP to check the healing cap.
