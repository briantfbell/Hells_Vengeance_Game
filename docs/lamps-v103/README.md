# Longacre by candlelight

The church used the same four spots to cast light in four different rooms. In the hall the brightest part of each mask fell between the candles. At the Last Stand, the barrel beside the fire caught the flicker. The circles below mark the 33 × 49 sampling area on the original art. Pink shows the earlier positions. Green shows the new ones.

![Windows SDL comparisons of the church hall and the Last Stand](Placement.png)

## In motion

Each pair shows the darkest and brightest samples over four seconds. The value at right is the change in average green intensity on a scale of 0 to 255 in the central 7 × 9 area. Differences of a few levels give a quiet flicker at play size.

![Ash House, the Last Stand and two church rooms at four times their original size](Longacre103.png)

The inn, market and wharf keep their lighting on repeat visits. The two tiny wharf lanterns have only two and five bright gold pixels. Four and six warm pixels respectively varied by at least three levels in the new samples. The previous high point was two levels in both lanterns.

![Uskwood Inn, Hardship Hall, the wharf and the mines at four times their original size](Kantaria103.png)

## When the scenery changes

The quenching of the jail fire replaces the roof, and the shattered church loses the candles on two pews. In the grotto a darkened patch covers the fallen altar. Permanent light masks now stay clear of all three replacement areas. The scripted blazes and collapse retain their own effects. Replaying the first 15 chapters on Windows SDL after the final adjustment changed only the two altar frames among 213 captures. The primary and backup saves were identical.

## Checks and cost

* Recorded 648 Windows SDL backdrops across 18 rooms. At 34 of the 133 selected sources a warm pixel originally changed by at least three green levels. Now all 133 do. The largest change was seven. All 72 reduced-motion samples were identical within their room across times and versions.
* Across 18,000 grid positions the contact shadow stayed underfoot and the largest cast offset was 11 pixels. This sampled the lighting math, including non-walkable tiles.
* Repeated rooms now reuse the same light data. The retreat after Fort Estazano also picks up the fireplace. Across the game, 115 scenes use 89 light layouts and 465 sources. Three duplicate mask files are gone. The native mask bank grew by 349,452 bytes on disk. Each revised room needs at most 64,720 bytes for one active mask. The 18-light Kintargo street still sets the larger requirement.
* Five alternating runs per room timed 96 redraws of the backdrop and lighting with a warm cache. Across six rooms on Windows SDL each batch took 1–2 ms before and 2–3 ms after. These are host measurements of part of a frame. SD latency and handheld frame times still need a physical check.
* The optional [offline PC lighting sheet](../offline-v101/README.md) grew by 129,345 bytes. Two builds gave the same hash. In 96 paired Edge screenshots from the local folder and a local HTTP server, only 25 pixels differed by one channel level. An extra 96 screenshots with the sheet withheld confirmed that the game continued to draw the original art.
