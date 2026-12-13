# Offline PC lighting

Opening index.html from disk can prevent the browser from reading pixels back from its canvas. In Edge that made the title flames, lanterns and regional battle colors disappear without a warning. The game now draws those effects from an optional 2.19 MiB sheet made by the hosted renderer. It loads alongside the title. Players can keep their normal browser settings.

## Before and after

These Edge frames isolate the background at the same game time, with and without the optional sheet in the same build. The first three show the original combat painting and the regional colors applied to its smoke. The gold rings stay in place. Watch the glass by the quay and the spell in the upper left of the title during play.

| Original fallback from disk | Restored effects from disk |
| --- | --- |
| ![Western Star earlier](sea-before.png) | ![Western Star sea blue](sea-after.png) |
| ![Whisperwood earlier](woods-before.png) | ![Whisperwood green](woods-after.png) |
| ![Pale duel earlier](duel-before.png) | ![Pale duel violet](duel-after.png) |
| ![Opening street without shimmer](street-before.png) | ![Opening street with shimmer](street-after.png) |
| ![Title without sampled effects](title-before.png) | ![Title with the spell and flames](title-after.png) |

## Checks

The lighting sheet covers 411 lights in 92 layouts used by 113 fields, five title regions and three combat paintings. A second bake in the same browser produced identical bytes.

Thirty captures each from local disk, localhost and a copy with the sheet unavailable cover ten scenes at two animation times plus Reduced motion. Of 9,216,000 pixels compared between local and hosted play, six differed by one color level out of 255. All three runs reached the title menu and rendered without script errors. Without the sheet the game kept the original static artwork and embers. Hosted play made no request for the sheet. The native renderer uses its own lighting.

## Refreshing the sheet

For changes to lights, sampled artwork, the title masks or the three battle colors, run the [bake tool](../../scripts/bake-local-lighting.cjs) from the same checkout as the server. The tool uses Playwright Core and a local Chromium installation. Neither is needed to play.

1. Run `npm start` from the project root. Leave the game on its default localhost port.
2. With playwright-core available to Node, run `node scripts/bake-local-lighting.cjs http://127.0.0.1:8080/ "path to your Chromium executable"`.
3. Inspect new captures from disk and localhost. Run `node --test tests/replay-navigation.test.cjs`. Its signature covers the layout, source names and PNG. After reviewing a deliberate change, update the expected digest to the observed one and rerun the checks.
