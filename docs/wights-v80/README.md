# Winter wights

![Miyoo and desktop before and after the lighting and portal changes](comparison.png)

- **Chapter 61.** Cold light separates the two existing frozen figures from the cliff. The marker clears their heads. Their interaction stays at (504, 200), and the ward motes still appear after inspection. The passage narration confirms that the undead remain frozen outside. The frost stays on the slope and uses no additional map or sprite.
- **Chapter 63.** The portal cores covered the warriors' faces on Miyoo. Each opening now recedes as its warrior emerges. The second closes about 1.5 seconds into the original 2.2-second sequence. The warriors, coffin and rescue still follow their scripted paths and timing.

The comparison uses unscaled field crops from the Windows SDL preview and the desktop canvas renderer. The lower rows place both sides of the slope together. Desktop already drew the portals behind the warriors. Its change is clearest around their shoulders. These captures use simulated input and campaign checkpoints. They do not measure physical screen brightness.

After preparing the native assets, run `node --test tests/field-light.test.cjs tests/chapter61.test.cjs tests/chapter63.test.cjs tests/stage-props.test.cjs` from `native/miyoo`. The checks cover the light masks, marker clearance, inspection order, staged emergence and reduced motion.
