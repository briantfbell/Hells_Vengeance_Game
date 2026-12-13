# Long sessions on PC

The offline edition keeps the opening, current and preceding chapter artwork ready. It now lets the browser reclaim map backdrops from older stretches of the campaign. This happens after the player enters the new field. Opening the load screen, cancelling a stalled image or discovering that the checkpoint changed during loading leaves the current field intact.

Longacre still needs the Ash House. Transfers, returning maps and shared image aliases also need special care. The character art, controls, studios and save format are unchanged. Online games retain every loaded map so a distant replay does not trigger a fresh download.

## Checks

Two separate Edge profiles opened local files from the [earlier version](https://github.com/briantfbell/Hells_Vengeance_Game/commit/35c35da80c24af2f3ab88218ff20a2b0d35dae9e) and the update. The same 496 replay states drew the same image sets across twelve stages. The ten planning maps matched too. No extra image requests were needed for the forward trip.

| Windows Edge measurement | Earlier | Updated |
| --- | ---: | ---: |
| Loader references at the party boat | 315 | 199 |
| Distinct images held in artwork and sprites | 311 | 195 |
| Private memory at the party boat | 1,733 MiB | 1,576 MiB |
| Private memory after 15 seconds at the title | 1,509 MiB | 1,367 MiB |

Private memory includes the test browser, renderer, graphics process and utilities. The readings vary. Two earlier trials showed 104 and 127 MiB less at the title. In three fast sweeps the median peak rose by 20 MiB. Expect fewer retained images after a long session. Peak usage and launch speed can move either way.

Replaying St. Ilnius from the boat and returning needed no new images. A distant jump to Fort Estazano read 27 earlier maps again, about 79 MiB. The local jump took about 61 ms on the test machine. Slower storage can take longer.

A second Edge run forced an image failure, cancellation and a changed checkpoint during loading. The original field and bookmark remained accessible. After jumping between earlier chapters, restoring the bookmark and using Continue in a fresh page, the party returned to the boat. Direct Continue needed 21 images. The [replay tests](../../tests/replay-navigation.test.cjs) cover both local and hosted behavior.
