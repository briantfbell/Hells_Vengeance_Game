/* Presentation only: the roll's stored values are the sole result. */
function nativeDicePose(roll, age, index) {
  if (reduce.matches) return {face: roll.values[index], x: 0, y: 0, rolling: false};
  const elapsed = Math.max(0, age), rolling = elapsed < roll.rollingFor;
  const progress = Math.min(1, elapsed / roll.rollingFor);
  // A deterministic, slowing face cycle never touches the gameplay RNG.
  const beat = Math.floor((2 * progress - progress * progress) * 14);
  const decay = rolling ? 1 : Math.pow(Math.max(0, 1 - (elapsed - roll.rollingFor) / .22), 2);
  return {
    face: rolling ? 1 + (beat + index * 7) % roll.sides : roll.values[index],
    x: Math.round(Math.sin(elapsed * 32 + index * 1.7) * 1.5 * decay),
    y: Math.round(Math.sin(elapsed * 27 + index * 1.1) * 3 * decay),
    rolling,
  };
}

function drawNativeDie(sides, value, x, y, small = false, bounce = 0) {
  const row = Math.max(0, NATIVE_ART.diceSides.indexOf(sides)), size = small ? 32 : 64;
  Native.blit('dice', Math.round(x), Math.round(y + bounce), row * 64, small ? 64 : 0, size, size);
  const label = String(value);
  // Centered native scaling retains the anchor; shift only the numeral down10%
  // of the die, leaving the approved artwork and deterministic motion intact.
  text(x + (size - label.length * 11) / 2, y + (small ? 9 : 29) + bounce, label, '#fff6d9', '#000000', 1.05, 1.2);
}

function drawNativeRoll() {
  const r = currentRoll();
  if (!r) return;
  const age = clock - r.start, rolling = !reduce.matches && age < r.rollingFor;
  const top = UI.panelY, left = UI.panelX, right = left + UI.panelW - 12;
  panel(left, top, UI.panelW, UI.panelH);
  text(left + 12, top + 6, wrap(r.label)[0], '#f2dba9');

  const compact = r.values.length > 3, gap = compact ? 40 : 76;
  const diceX = left + 20, diceY = top + (compact ? 42 : 30);
  r.values.forEach((value, i) => {
    const pose = nativeDicePose(r, age, i);
    drawNativeDie(r.sides, pose.face, diceX + i * gap + pose.x, diceY, compact, pose.y);
    text(diceX + i * gap + (compact ? 0 : 12), top + 95, 'D' + r.sides, '#a79eac');
  });

  const x = diceX + r.values.length * gap + 12;
  const columns = Math.max(1, Math.floor((right - x) / 11));
  const equation = r.values.join(' + ') + (r.modifier ? ' ' + (r.modifier > 0 ? '+ ' : '- ') + Math.abs(r.modifier) : '') + ' = ' + r.total;
  const rows = rolling ? ['...'] : wrap(equation, columns);
  rows.slice(0, 2).forEach((row, i) => text(x, top + 36 + i * 22, row, rolling ? '#a79eac' : '#8fd8e3', rolling ? null : '#100d14'));
  const context = wrap(rolling ? 'Rolling dice' : (r.context || 'Result'), columns);
  const contextY = top + (rows.length > 1 ? 89 : 67);
  context.slice(0, rows.length > 1 ? 1 : 2).forEach((row, i) => text(x, contextY + i * 22, row, '#f1ede7'));
}
