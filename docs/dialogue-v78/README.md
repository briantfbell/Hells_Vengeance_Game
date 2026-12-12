# Dialogue and portrait checks

The desktop game now uses the original Miyoo portrait crops for the Egorian magistrate and mounted escort. Both fit the frame without stretching. The instrument buyer, blacksmith, brigand, lookout and prize officer also appear with the same character art used on Miyoo.

Zara’s intervention now identifies **Man in the Crowd** and shows the face assigned to the on-screen witness. Ordinary bystanders still use the current crowd’s faces. Both editions label the watchman in Hinji as **Guard**. On desktop, holding a number key no longer confirms a response through key repeat.

The Townhouse Lane journey still contains “fiancé” in the campaign source. Miyoo’s printable ASCII font displays “fiance” in place of the previous “fianc.”

| Scene | Before | After |
| --- | --- | --- |
| Freya’s testimony | ![Magistrate cropped at the nose](egorian-freya-testimony-before.png) | ![Full magistrate portrait](egorian-freya-testimony-after.png) |
| Zara enters the lane | ![Generic townsman](egorian-zara-intervention-before.png) | ![Named witness and his assigned portrait](egorian-zara-intervention-after.png) |
| Egorian escort | ![Unillustrated escort line](egorian-escort-before.png) | ![Rider portrait alongside the same line](egorian-escort-after.png) |

The first two rows are live desktop replay captures from sections 168 and 272. The third row shows the escort’s dialogue panel rendered from the same recorded line.

## Verification

- A complete run in the native test VM reached the banquet. All 1,318 dialogue and response panels fit the native layout. The 1,135 spoken entries retained their original speaker IDs, dialogue and answer text.
- Edge rendered the same route plus 85 optional dialogue examples. The desktop level-up sheet is separate, and four native letters and decrees use desktop parchment cards. Checks covered 1,215 dialogue calls and 265 cards per viewport. No clipped text or mismatched route portraits remained.
- Browser checks covered normal windows at 375×667, 800×600 and 1366×768, plus handheld mode at 320×200, 640×480 and 960×720. Six independent late-game loads also exercised 132 lines without relying on earlier scenes to preload their portraits.
- Every answer in 82 response menus was reachable. All 124 options returned the intended answer in both editions, including Riley’s five choices.

The automated sweep covers the played route and selected alternatives. It does not exhaust every optional branch or measure physical Miyoo performance. See [desktop regression tests](../../tests/replay-navigation.test.cjs), [Miyoo choice tests](../../native/miyoo/tests/dialogue-choice.test.cjs) and [portrait source checks](../../native/miyoo/tests/dialogue-portraits.test.cjs).
