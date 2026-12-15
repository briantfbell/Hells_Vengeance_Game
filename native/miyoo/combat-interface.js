/* Native combat controls and inspection. Original campaign functions own all
 * costs, dice, damage and turns; descriptions delegate to the desktop source. */
window.NativeCombatUI = (() => {
  installNativeBattleMotion();
  let historyBattle = null;
  const recent = [];

  function available(action, actor = activeUnit()) {
    if (!battle || !actor) return false;
    if (battle.script?.command()) return true;
    if (action === 'special') return !(unarmedWeapon(actor.id) || actor.id === 'jason' && quest.egorianJasonBack) && uses[actor.id] < SPECIAL[actor.id].uses;
    if (action === 'potion') return potions > 0;
    if (action === 'mend') return actor.id === 'jason' && !quest.egorianJasonBack && mendUses > 0;
    if (action === 'smoke') return actor.id === 'jamal' && !quest.smokeUsed;
    if (action === 'phase') return !!Inventory.giftCharges(quest, actor.id);
    if (action === 'maximize') return actor.id === 'jason' && !quest.egorianJasonBack && !!Inventory.giftCharges(quest, actor.id) && uses[actor.id] < SPECIAL[actor.id].uses;
    return action === 'attack' || action === 'guard';
  }

  function filterCommands(rows, actor = activeUnit()) {
    if (!actor || battle?.script?.command()) return rows;
    return rows.filter(row => !(row[0] === 'special' && (unarmedWeapon(actor.id) || actor.id === 'jason' && quest.egorianJasonBack)));
  }

  function normalize() {
    const c = battle?.control, rows = commands();
    if (!c || c.mode !== 'commands' || !rows.length) return;
    if (!Number.isInteger(c.index) || !rows[c.index] || !available(rows[c.index][0])) c.index = Math.max(0, rows.findIndex(row => available(row[0])));
  }

  function navigate(index, button, rows = commands()) {
    if (!rows.length || button < 0 || button > 3) return index;
    const cols = 2, rowCount = Math.ceil(rows.length / cols), start = Number.isInteger(index) && rows[index] ? index : 0;
    let row = Math.floor(start / cols), col = start % cols;
    // Keep the same geometric axis while skipping a disabled/missing cell. A
    // short final row therefore wraps vertically without changing columns.
    const limit = button < 2 ? rowCount : cols;
    for (let i = 0; i < limit; i++) {
      if (button < 2) row = (row + (button === 0 ? -1 : 1) + rowCount) % rowCount;
      else col = (col + (button === 2 ? -1 : 1) + cols) % cols;
      const next = row * cols + col;
      if (next !== start && rows[next] && available(rows[next][0])) return next;
    }
    // A disabled row/column must not strand an otherwise usable gift. Prefer
    // geometric movement above, then scan enabled cells in reading order.
    const direction = button === 0 || button === 2 ? -1 : 1;
    for (let step = 1; step < rows.length; step++) {
      const next = (start + direction * step + rows.length) % rows.length;
      if (available(rows[next][0])) return next;
    }
    return start;
  }

  function key(button) {
    if (button < 0 || button > 3 || !battle || battle.reveal || battle.busy || taskBusy || battle.control?.mode !== 'commands') return false;
    normalize();
    battle.control.index = navigate(battle.control.index, button);
    return true;
  }

  function detailsRows() {
    const actor = activeUnit(), c = battle?.control;
    if (!actor || !c) return ['COMMAND HELP', 'Wait for a party member\'s turn.', ''];
    const scripted = battle.script?.command(), rows = commands();
    const selected = c.mode === 'commands' ? rows[c.index] : rows.find(row => row[0] === c.action);
    if (!selected) return [];
    const description = scripted ? scripted.description || scripted.name : commandSummary(selected[0], actor.id);
    const label = scripted?.name || selected[1].replace(/\s+\[[^\]]+\]$/, '');
    const target = c.mode === 'ally' ? NAMES[battle.ally] : c.mode === 'enemy' ? battle.enemies[battle.target]?.name : null;
    return ['SELECTED COMMAND', ...wrap(label + ' - ' + NAMES[actor.id]), ...wrap((description || '').replace(/^[^|]+\|\s*/, '')), ...(target ? wrap('Selected target: ' + target) : []), ''];
  }

  // Keep the public string views for source/QA callers. The visible inspection
  // uses semantic rows so live information is first and labels keep their style.
  function inspectionRows() {
    const rows = [], add = (kind, values) => values.forEach(text => rows.push({kind, text}));
    const selected = detailsRows();
    if (selected.length) {
      add('label', [selected[0]]);
      selected.slice(1).forEach((text, i) => add(i === 0 || text.startsWith('Selected target:') ? 'value' : 'text', [text]));
    }
    const plans = battle?.enemies.filter(enemy => enemy.hp > 0) || [];
    if (plans.length) {
      add('label', ['CURRENT ENEMY PLANS']);
      if (battle.smoke) add('value', wrap('Smoke -4 to hit this round' + (smokeDuration(battle.smoke) > 1 ? ' and next' : '')));
      plans.forEach(enemy => add('value', wrap(EnemyTactics.preview(enemy, NAMES, false, battle.enemies, hp))));
      add('text', ['']);
    }
    const conditions = units.flatMap(unit => battle?.script?.partyStatus?.(unit) ? wrap(NAMES[unit.id] + ' - ' + battle.script.partyStatus(unit)) : []);
    for (const u of units) {
      const mark=defenseMark(u);
      if (mark) conditions.push(...wrap(NAMES[u.id] + (mark==='phase'
        ? ' - Phase, avoids attacks until next turn'
        : ' - Guard, +4 AC, half damage until next turn')));
    }
    if (conditions.length) { add('label', ['PARTY CONDITIONS']); add('value', conditions); add('text', ['']); }
    if (battle?.order?.length) {
      add('label', ['INITIATIVE ORDER']);
      battle.order.forEach(entry => add('value', wrap(entry.name + ' - D20 ' + entry.die + ' + ' + entry.modifier + ' = ' + entry.total)));
      add('text', ['']);
    }
    if (diceLine) { add('label', ['LATEST DICE']); add('value', wrap(diceLine)); add('text', ['']); }
    const history = historyRows();
    if (history.length) { add('label', [history[0]]); add('text', history.slice(1)); }
    return rows;
  }
  function commandLabel(row) {
    if (row[0] === 'special' && !battle?.script?.command()) {
      const cue = sneakCue(row[0], activeUnit()?.id);
      if (cue) return row[1].replace(' [', cue.label + ' [');
    }
    return row[0] === 'smoke' && !battle?.script?.command() ? row[1].replace(/\s+\[[^\]]+\]$/, '') + ' [' + (quest.smokeUsed ? 0 : 1) + ']' : row[1];
  }
  function initiativeName(entry, actor, down) {
    const suffix = down ? ' (DOWN)' : '', capacity = 18 - suffix.length;
    const name = ascii(actor?.shortName || entry.name);
    return (name.length > capacity ? name.slice(0, Math.max(0, capacity - 3)) + '...' : name) + suffix;
  }

  function reset() { historyBattle = null; recent.length = 0; }
  function record(message) {
    if (!battle || typeof message !== 'string' || !message) return;
    if (historyBattle !== battle) { historyBattle = battle; recent.length = 0; }
    const row = { round: battle.round, turn: battle.turn, message: message.slice(0, 1024) }, last = recent[recent.length - 1];
    if (last && last.round === row.round && last.turn === row.turn && last.message === row.message) return;
    recent.push(row);
    if (recent.length > 12) recent.shift();
  }
  function historyRows() {
    if (historyBattle !== battle || !recent.length) return [];
    return ['RECENT COMBAT', ...recent.slice().reverse().flatMap(row => wrap('R' + row.round + ' - ' + row.message)), ''];
  }

  function isArcher(a) { return !!a && ['reese', 'kuribu', 'ilnius_sylvestra'].includes(a.actor?.id) && ['attack', 'special'].includes(a.type); }
  function arrow(g, a, phase, from, to) {
    if (!isArcher(a)) return false;
    const p = reduce.matches ? .6 : phase;
    if (p <= .38 || p >= .72) return true;
    const x = to.x, y = to.y - to.height * .55, flight = Math.max(0, Math.min(1, (p - .38) / .24));
    const release = a.actor.id === 'reese' ? reeseAim(from, to, true) : null;
    const sx = release?.x ?? (from.x + (a.actor.id === 'ilnius_sylvestra' ? -22 : 17));
    const sy = release?.y ?? (from.y - from.height * .6);
    const ax = sx + (x - sx) * flight, ay = sy + ((a.hit ? y : y + 24) - sy) * flight, angle = Math.atan2(y - sy, x - sx);
    g.save();
    try {
      g.translate(ax, ay); g.rotate(angle); g.globalAlpha = 1;
      g.fillStyle = '#dccba2'; g.fillRect(-13, -1, 20, 2);
      g.fillStyle = '#a5b4c0'; g.fillRect(6, -2, 4, 4);
      g.fillStyle = '#745949'; g.fillRect(-14, -3, 4, 6);
    } finally { g.restore(); }
    return true;
  }
  function actorFrame(a) {
    if (reduce.matches) return a.actor.id === 'reese' ? 2 : 1;
    const p = actionPhase(a);
    const swing = a.type === 'attack' || a.type === 'special' && !['jason','draymus'].includes(a.actor.id);
    return p < .25 ? 0 : p < (a.actor.id === 'reese' ? .38 : swing ? .7 : .62) ? 1 : 2;
  }

  function commandHint(action, actor) {
    const [name, rules] = commandCardSummary(action, actor.id).split('\n');
    // Use the same equipment, costs and dice as the desktop command card.
    if (action==='attack') {
      const [hit,damage]=rules.split(' ');
      return uiTitle(name+'  /  Hit '+hit+'    Damage '+damage,53);
    }
    if (action==='potion' || action==='mend') {
      const label=action==='potion'?'Potion':'Mending', id=commandRecipient(action);
      const who=id ? NAMES[id] : 'No eligible ally';
      return label+'  /  '+rules+(battle.control?.mode==='commands'?'  /  '+who:'');
    }
    const cue = sneakCue(action, actor.id);
    if (cue) return uiTitle('Base ' + rules + '  /  ' + cue.reason, 53);
    return uiTitle(name + '  /  ' + rules, 53);
  }

  function targetHint(c, info = combatTargetInfo(c, activeUnit())) {
    if (!info || battle.script?.enemyStatus) return '';
    return uiTitle(info.note.replace(/^Plan · /,'Plan  /  '),53);
  }

  function drawCues(target) {
    if (!battle || battle.reveal || battle.busy || taskBusy) return;
    const friendly=target && units.includes(target);
    if (target && target.opacity !== 0 && (friendly || target.hp > 0)) {
      const down = friendly && hp[target.id] === 0;
      const v = battlePosition(target), radius = down ? 43 : Math.min(45, Math.max(26, v.height * .3));
      const left = Math.max(8, v.x - radius), right = Math.min(632, v.x + radius), top = Math.max(64, v.y - (down ? 36 : v.height)), bottom = Math.min(274, v.y + 2);
      for (const [x, y, dx, dy] of [[left, top, 1, 1], [right, top, -1, 1], [left, bottom, 1, -1], [right, bottom, -1, -1]]) {
        const color = friendly ? '#92e3c0' : UI.value;
        line(x, y, x + dx * 8, y, '#1c1220', 4); line(x, y, x, y + dy * 8, '#1c1220', 4);
        line(x, y, x + dx * 8, y, color, 2); line(x, y, x, y + dy * 8, color, 2);
      }
    }
    if (battle.order?.length) {
      const hold = window.BellflowerBarge?.retreatReady(battle);
      const next = Initiative.next(battle.order, battle.turn, units, battle.enemies, hp, battle.round, battle.paralyzed, hold);
      if (next || hold) {
        text(20, 334, 'NEXT', UI.label);
        text(86, 334, next ? ascii(next.name).slice(0, hold ? 21 : battle.smoke ? 36 : 48) : 'End of round', UI.value);
      }
      if (hold) text(328, 334, 'HOLD ONE ROUND', UI.label);
      if (battle.smoke) text(492, 334, 'SMOKE -4 ' + smokeDuration(battle.smoke) + 'R', UI.value);
    }
  }

  return Object.freeze({ initiativeRows:10, available, filterCommands, normalize, navigate, key, detailsRows, inspectionRows, commandLabel, initiativeName, commandHint, targetHint, record, reset, historyRows, isArcher, arrow, actorFrame, drawCues });
})();
