# Suspend drawing and sound while hidden

When SDL reports that the app is hidden, the game continues polling for return or quit. It skips scene updates and drawing. The full mix fades to silence over one audio buffer, about 46 ms. The music, effects and any transition hold their place, then fade back in. The audio device stays open. Losing keyboard focus alone still leaves Pause visible and audible.

## Verification

Two Windows SDL captures used the same mine encounter and inputs. Each measurement covers 1.9 seconds after the outgoing fade had time to finish.

| While hidden | Before | After |
|---|---:|---:|
| Presented frames | 56 | 0 |
| Audible buffers | 42 | 0 |
| Battery cache polls | 2 | 0 |
| Event polls | 56 | 57 |

A simulated 620 ms delay before returning and pressing Back used to advance the game by 350 ms on the first frame. The revised clock discarded the gap. Separate checks covered visibility and input returning in either order, duplicated focus events, muted and unavailable audio, returning from boot, held keys and quitting while hidden. The mixer preserved each cursor and both gain settings across 200 combinations and 10,000 silent callbacks. The native audio recovery and continuity checks passed.

Focus loss still respects an existing menu. In a trial with Load highlighted, automatically saving would have replaced the checkpoint the player was about to restore. A platform quit while hidden still attempts a safe checkpoint.

The event traces used the ordinary native loop with SDL dummy drivers, an isolated test profile and a simulated battery cache. The native self-test keeps its synthetic clock running so its scripts can supply the next event. Actual Onion focus signals, physical speaker output and battery life remain unmeasured.
