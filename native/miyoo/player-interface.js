/* Controller views over the unchanged desktop Inventory/Progression models. */
window.NativePlayerMenu = (() => {
  const kinds = new Set(['inventory', 'item', 'potion-target', 'party', 'history']);
  const PAGE_ROWS = 13, ITEMS_PER_PAGE = 8;
  let potionJob = null;
  const currentParty = () => partyRoster();
  const members = () => CORE.filter(id => id !== 'reese' || quest.reeseJoined);
  const free = () => mode === 'game' && !battle && !taskBusy && !dialog && !journey;
  const sign = n => (n >= 0 ? '+' : '-') + Math.abs(n);
  const diceText = spec => spec[0] + 'D' + spec[1] + (spec[2] ? sign(spec[2]) : '');
  const field = (label, value) => ({label: label + ': ', value: String(value)});
  const items = () => Inventory.items(quest, potions);
  const activeJob = () => {
    if (potionJob && potionJob.epoch !== epoch) potionJob = null;
    return potionJob;
  };
  function tell(value) {
    notice = value;
    noticeUntil = wallClock + 4;
  }
  function rowsFor(values) {
    return values.flatMap(value => {
      if (typeof value === 'string') return wrap(value, 53).map(part => ({value: part}));
      const label = ascii(value.label), lines = wrap(value.value, 53 - label.length);
      return lines.map((part, i) => ({label: i ? '' : label, value: part, field: true}));
    });
  }
  function historyRecords(q = quest, p = progression, chapter = null) {
    const source = Progression.history(q, p), records = source.map((text, sourceIndex) => ({text, chapter: 0, sourceIndex}));
    // Save previews need the chapter for each entry. Keep every original
    // string, including duplicate entries, in its source order per chapter.
    for (const story of nativeStories) {
      // A preview needs one chapter. Earlier matches cannot win attribution,
      // but a later match can still claim a shared milestone.
      if (chapter !== null && story.chapter < chapter) continue;
      const keys = [...new Set([...(story.flags || []), ...Object.keys(story.fields || {}), story.started, story.complete].filter(Boolean))].filter(key => Object.prototype.hasOwnProperty.call(q, key));
      if (!keys.length) continue;
      const without = {...q};
      keys.forEach(key => { delete without[key]; });
      const remaining = new Map();
      Progression.history(without, p).forEach(text => remaining.set(text, (remaining.get(text) || 0) + 1));
      for (const record of records) {
        const count = remaining.get(record.text) || 0;
        if (count) remaining.set(record.text, count - 1);
        else record.chapter = Math.max(record.chapter, story.chapter);
      }
    }
    if (chapter !== null) return records.filter(row => row.chapter === chapter);
    return records.sort((a, b) => a.chapter - b.chapter || a.sourceIndex - b.sourceIndex);
  }
  // The shared journal already emits campaign order. Only save previews
  // need the more expensive per-chapter attribution above.
  function historyEntries(q = quest, p = progression) { return Progression.history(q, p); }
  // A stale item refusal must not cover the next turn's actor and round.
  // Save failures and scene errors have their own recovery paths.
  function clearFeedback() {
    if (Number.isFinite(noticeUntil)) {
      notice = '';
      noticeUntil = 0;
    }
  }
  function normalize(o) {
    if (!Number.isInteger(o.index)) o.index = 0;
    if (!Number.isInteger(o.page)) o.page = 0;
    if (!o.playerReady) {
      clearFeedback();
      if (o.kind === 'party') o.index = Math.max(0, members().indexOf(units[0]?.id ?? lead));
      o.playerReady = true;
    }
    return o;
  }
  function pageRows(rows, o, top) {
    const pages = Math.max(1, Math.ceil(rows.length / PAGE_ROWS));
    o.page = clamp(o.page, 0, pages - 1);
    rows.slice(o.page * PAGE_ROWS, (o.page + 1) * PAGE_ROWS).forEach((row, i) => {
      const y = top + 56 + i * 20;
      if (row.label) text(24, y, row.label, UI.label);
      text(24 + (row.label || '').length * 11, y, row.value, row.field ? UI.value : UI.text);
    });
    text(522, top + 12, (o.page + 1) + '/' + pages, UI.value);
    return pages;
  }
  function frame(title, top) {
    panel(10, top, 620, 468 - top);
    text(24, top + 12, title, UI.label);
    box(24, top + 39, 592, 1, UI.border);
  }
  function itemFor(o) { return items().find(item => item.id === o.itemId); }
  function editableOwner(item) {
    return free() && !activeJob() && item?.kind === 'weapon' && !item.equipLocked && currentParty().includes(item.owner);
  }
  function canDrink(id) {
    return free() && !activeJob() && potions > 0 && !potionRefusal(id) && currentParty().includes(id) && hp[id] < STATS[id].hp;
  }
  function leadAllowed(id) {
    if (!free() || activeJob() || !currentParty().includes(id) || !CORE.includes(id)) return false;
    syncRoster();
    // The original selector locks staged/solo rosters. The generic later-story
    // adapter also exposes its fixed roster, including forced group order.
    return !soloParty() && !$('character').disabled && !nativeStoryValue('roster');
  }
  function changeLead(id) {
    if (!leadAllowed(id)) { tell('The current scene keeps its assigned leader.'); return; }
    if (id === lead) { tell(NAMES[id] + ' is already leading.'); return; }
    const first = units[0], displaced = units.find(u => u.id === id), previous = lead;
    if (!first || !displaced) return;
    if (first.step) { first.x = first.step.sx; first.y = first.step.sy; }
    lead = id;
    displaced.id = previous;
    first.id = id;
    first.step = null;
    path = []; held = 0; keys.clear();
    tell(NAMES[id] + ' now leads the party.');
    save();
  }
  function equip(item) {
    if (item.equipLocked) { tell('Freya needs her katana to duel Vokadus.'); return; }
    if (!editableOwner(item)) { tell(battle ? 'Equipment is locked during combat.' : 'That companion is away or the scene is busy.'); return; }
    if (inventory.equipped[item.owner] === item.id) { tell('Already equipped.'); return; }
    inventory = Inventory.equip(inventory, quest, item.owner, item.id);
    applyProgression();
    tell(NAMES[item.owner] + ' equipped ' + Inventory.weapon(inventory, item.owner).name);
    save();
  }
  function drink(id, returnTo) {
    const refusal = potionRefusal(id);
    if (refusal) { tell(refusal); return; }
    if (!canDrink(id)) {
      tell(potions <= 0 ? 'No potions remaining.' : !free() ? 'Finish the scene or battle before using a potion.' : 'Choose a present companion below full health.');
      return;
    }
    const job = potionJob = {epoch, id, returnTo};
    // Inventory normally freezes game time. Release its overlay while the
    // original source roll runs so the shared dice panel/timing can progress.
    // START may pause it. Load/new game increments epoch and cancels commitment.
    overlay = null;
    run(async () => {
      try {
        const value = await damage([2, 4, 2], NAMES[id] + ' - Healing potion');
        if (job.epoch !== epoch || potionJob !== job || mode !== 'game') return;
        if (battle || potions <= 0 || potionRefusal(id) || !currentParty().includes(id)) return;
        const before = hp[id];
        hp[id] = Math.min(STATS[id].hp, hp[id] + value);
        potions--;
        overlay = returnTo;
        tell(NAMES[id] + ' healed ' + (hp[id] - before) + ' HP. Potions left: ' + potions + '/2');
        save(true);
      } finally {
        if (potionJob === job) potionJob = null;
      }
    });
  }
  function historyFrom(o) {
    const rows = rowsFor(historyEntries());
    return {kind: 'history', rows, page: Math.max(0, Math.ceil(rows.length / PAGE_ROWS) - 1), from: o};
  }
  function key(b) {
    activeJob();
    if (b === 8 || b === 10) return false;
    if (!overlay || !kinds.has(overlay.kind)) return false;
    const o = normalize(overlay);
    if (o.kind === 'inventory') {
      const all = items(); o.index = clamp(o.index, 0, Math.max(0, all.length - 1));
      if (b === 5 || b === 6) overlay = null;
      else if (b === 7) overlay = {kind: 'party', page: 0};
      else if (b < 4 && all.length) {
        o.index = b < 2 ? (o.index + (b === 0 ? -1 : 1) + all.length) % all.length : clamp(o.index + (b === 2 ? -ITEMS_PER_PAGE : ITEMS_PER_PAGE), 0, all.length - 1);
      } else if (b === 4 && all[o.index]) overlay = {kind: 'item', itemId: all[o.index].id, page: 0, from: o};
    } else if (o.kind === 'item') {
      const item = itemFor(o);
      if (!item) { overlay = o.from || {kind: 'inventory', page: 0, index: 0}; return true; }
      if (b === 5) overlay = o.from;
      else if (b === 6) overlay = null;
      else if (b < 4) o.page = Math.max(0, o.page + (b === 0 || b === 2 ? -1 : 1));
      else if (b === 4) {
        if (item.kind === 'weapon') equip(item);
        else if (item.kind === 'consumable') {
          const present = currentParty();
          overlay = {kind: 'potion-target', index: Math.max(0, present.findIndex(id => canDrink(id))), page: 0, from: o};
        }
      }
    } else if (o.kind === 'potion-target') {
      const present = currentParty(); o.index = clamp(o.index, 0, Math.max(0, present.length - 1));
      if (b === 5) overlay = o.from;
      else if (b === 6) overlay = null;
      else if (b < 4 && present.length) {
        // A full heal leaves the highlighted row outside the eligible set.
        // Start there so Down still moves toward the next companion.
        const direction = b === 0 || b === 2 ? -1 : 1;
        for (let step = 1; step <= present.length; step++) {
          const next = (o.index + direction * step + present.length) % present.length;
          if (canDrink(present[next])) {
            if (next !== o.index) o.shownRecipient = null;
            o.index = next;
            return true;
          }
        }
        // With no eligible targets, keep every row available for inspection.
        o.index = (o.index + direction + present.length) % present.length;
      } else if (b === 4 && present[o.index]) drink(present[o.index], o);
    } else if (o.kind === 'party') {
      const all = members(); o.index = clamp(o.index, 0, all.length - 1);
      if (b === 5 || b === 7) overlay = null;
      else if (b === 6) overlay = historyFrom(o);
      else if (b === 2 || b === 3) { o.index = (o.index + (b === 2 ? -1 : 1) + all.length) % all.length; o.page = 0; }
      else if (b === 0 || b === 1) o.page = Math.max(0, o.page + (b === 0 ? -1 : 1));
      else if (b === 4) changeLead(all[o.index]);
    } else {
      const rows = o.rows || (o.rows = rowsFor(historyEntries())), pages = Math.max(1, Math.ceil(rows.length / PAGE_ROWS));
      o.page = clamp(o.page, 0, pages - 1);
      if (b === 5 || b === 6) overlay = o.from || {kind: 'party', page: 0};
      else if (b === 7) overlay = null;
      else if (b === 0 || b === 1) o.page = clamp(o.page + (b === 0 ? -1 : 1), 0, pages - 1);
      else if (b === 2) o.page = 0;
      else if (b === 3) o.page = pages - 1;
      else if (b === 4) { if (o.page < pages - 1) o.page++; else overlay = o.from || {kind: 'party', page: 0}; }
    }
    if (!overlay && battle) clearFeedback();
    return true;
  }
  function itemRows(item) {
    const rows = [item.name, '', item.description];
    if (item.kind === 'weapon') {
      const id = item.owner, selected = Inventory.stats(Progression.stats(originalStats[id], id, progression.levels[id]), {equipped: {[id]: item.id}}, id, quest);
      const damage = stat => diceText(stat.dmg) + (stat.frostDice ? ' + 1D6 frost' : '');
      rows.push('', field('Owner', NAMES[id] + (currentParty().includes(id) ? '' : ' (away)')),
        field('Attack', 'D20' + sign(selected.atk)), field('Damage', damage(selected)));
      if (inventory.equipped[id] !== item.id) {
        rows.push(field('Equipped', Inventory.weapon(inventory, id).name),
          field('Current attack', 'D20' + sign(STATS[id].atk)), field('Current damage', damage(STATS[id])));
      }
      if (id === 'freya') rows.push('Challenge uses the equipped weapon damage die.');
      if (!free()) rows.push('Equipment changes are locked during scenes and combat.');
    } else if (item.kind === 'consumable') rows.push('', 'Choose a present companion to heal. Full-health companions do not consume a potion.');
    else if (item.kind === 'gear') rows.push('', field(item.record ? 'Record' : 'Worn by', NAMES[item.owner]));
    else rows.push('', 'Story item - inspect only.');
    return rowsFor(rows);
  }
  function partyFace() {
    if (overlay?.kind !== 'party') return null;
    const all = members(), selected = normalize(overlay);
    return dialoguePortrait(all[clamp(selected.index, 0, all.length - 1)]);
  }

  function vitals(id) {
    const now = hp[id], max = STATS[id].hp;
    const ratio = clamp(now / max, 0, 1);
    const flag = now === 0 ? 'DOWN' : ratio <= .25 ? 'LOW' : '';
    return {ratio, flag, amount: now + '/' + max, color: flag ? '#f3a180' : UI.value};
  }

  function meter(x, y, width, health) {
    box(x, y, width, 5, '#49323a');
    if (!health.ratio) return;
    const fill = Math.max(1, Math.round(width * health.ratio));
    box(x, y, fill, 5, health.flag ? '#a64e3e' : '#34777d');
    box(x, y, fill, 3, health.color);
  }

  function pauseParty(top) {
    const present = mode === 'game' && units.filter(u => CORE.includes(u.id));
    if (!present?.length || present.length > 6) return false;
    const x = 306, y = top + 49;
    box(284, y, 1, 364 - y, '#63483a');
    text(x, y, 'PARTY', UI.label);
    text(461, y, 'Potions', UI.label);
    text(573, y, potions + '/2', UI.value);
    present.forEach(({id}, i) => {
      const row = y + 34 + 39 * i, h = vitals(id);
      text(x, row, NAMES[id], UI.text);
      if (h.flag) text(423, row, h.flag, h.color);
      text(509, row, 'HP', UI.muted);
      text(608 - h.amount.length * 11, row, h.amount, h.color);
      meter(x, row + 23, 302, h);
    });
    return true;
  }

  function drawParty(o, top) {
    const all = members();
    o.index = clamp(o.index, 0, all.length - 1);
    const id = all[o.index], h = vitals(id), stats = STATS[id], face = partyFace();
    const away = !currentParty().includes(id), canLead = !away && leadAllowed(id);
    const role = away ? 'AWAY' : units[0]?.id === id ? 'LEADER' : '';
    frame('PARTY - ' + ascii(NAMES[id]) + '   Lv ' + progression.levels[id], top);
    if (role) text(324, top + 12, role, away ? UI.muted : UI.label);
    text(534, top + 12, '< ' + (o.index + 1) + '/' + all.length + ' >', UI.value);

    box(26, top + 54, 84, 84, UI.border);
    box(28, top + 56, 80, 80, '#100e17');
    if (face?.atlas) Native.blit(face.atlas, 28, top + 56, face.x, face.y, 80, 80);
    text(130, top + 54, BIOS[id].role, UI.text);
    const y = top + 85;
    text(130, y, 'HP');
    text(167, y, h.amount, h.color);
    if (h.flag) text(240, y, h.flag, h.color);
    text(328, y, 'AC');
    text(364, y, String(stats.ac), UI.value);
    text(446, y, 'Attack');
    text(534, y, 'D20' + sign(stats.atk), UI.value);
    meter(130, top + 115, 480, h);

    const rows = partyRows(id, !away && !canLead), count = 8, pages = Math.ceil(rows.length / count);
    o.page = clamp(o.page, 0, pages - 1);
    rows.slice(o.page * count, (o.page + 1) * count).forEach((row, i) => {
      const yy = top + 154 + i * 24 + (row.field ? 0 : 8);
      if (!row.field && i && rows[i-1].field) box(26, yy - 9, 584, 1, '#63483a');
      if (row.label) text(26, yy, row.label, UI.label);
      text(row.field ? 136 : 26, yy, row.value, row.field ? UI.value : UI.text);
    });
    const paging = pages > 1 ? '   Up/Down: Details ' + (o.page + 1) + '/' + pages : '';
    text(24, 424, 'Left/Right: Member' + paging, UI.muted);
    const action = canLead && id !== lead ? 'A: Lead   ' : '';
    text(24, 446, action + 'X: History   B/Y: Close', UI.muted);
  }
  function partyRows(id, fixedLeader) {
    const stats = STATS[id], skill = SPECIAL[id];
    const revoked = id === 'jason' && quest.egorianJasonBack;
    const rows = [field('Weapon', Inventory.weapon(inventory, id).name),
      field('Damage', diceText(stats.dmg) + (stats.frostDice ? ' + 1D6 frost' : '')),
      field('Skill', revoked ? 'Clerical powers revoked' : skill.name + ' [' + Math.max(0, skill.uses - uses[id]) + '/' + skill.uses + ']  ' + diceText(skill.dmg) + (stats.frostDice ? ' + 1D6 frost' : '')),
      field('Potions', potions + '/2  shared')];
    for (const item of items()) if (item.owner === id && item.bonus) rows.push(item.bonus);
    rows.push({
      jamal: 'Sneak Attack: +1D6 if already hit this round.',
      jason: revoked ? 'Jason can attack, guard and use potions.' : 'Mending: ' + mendUses + '/2 uses, heals 2D8+3 HP.',
      draymus: skill.name === 'Shocking Grasp' ? 'Shocking Grasp strikes through Spectral Hand.' : BIOS.draymus.ability,
      freya: BIOS.freya.ability,
      reese: 'Aimed Shot adds +2 to hit.',
      guapo: 'Panache Thrust adds +2 to hit.'
    }[id]);
    if (fixedLeader) rows.push('The current scene keeps its assigned leader.');
    return rowsFor(rows);
  }
  // The map and field share the same filtered objectives. Only place the
  // party and the visible goal points. Hidden story actors stay off the map.
  function partyPin(x, y) {
    for (const s of [-1, 1]) for (const t of [-1, 1]) {
      const a = x + s * 10, b = y + t * 10;
      line(a, b, a - s * 5, b, '#0b1120', 5);
      line(a, b, a, b - t * 5, '#0b1120', 5);
      line(a, b, a - s * 5, b, '#84f6ee', 2);
      line(a, b, a, b - t * 5, '#84f6ee', 2);
    }
    box(x - 4, y - 4, 9, 9, '#10232c');
    box(x - 2, y - 2, 5, 5, '#9dfdf5');
  }
  function goalPin(x, y, number) {
    if (number) {
      box(x - 10, y - 10, 21, 22, '#17101b');
      box(x - 8, y - 8, 17, 18, '#ffd981');
      text(x - 5, y - 6, String(number), '#381529');
    } else {
      for (const s of [-1, 1]) for (const t of [-1, 1])
        line(x + s * 8, y, x, y + t * 8, '#2e1222', 6);
      for (const s of [-1, 1]) for (const t of [-1, 1])
        line(x + s * 8, y, x, y + t * 8, '#ffdc80', 3);
    }
  }
  function drawBearing(p, actor, y) {
    const close = nearPoint()?.id === p.id;
    const dx = p.x - actor.x, dy = p.y - actor.y;
    // The field is paused. Search only once each time SELECT opens it.
    if (overlay.detour === undefined) overlay.detour = fieldDetour(actor, p, passable);
    const hint = overlay.detour;
    const a = hint ? hint.dx : Math.abs(dx) > Math.abs(dy) * .4142 ? Math.sign(dx) : 0;
    const b = hint ? hint.dy : Math.abs(dy) > Math.abs(dx) * .4142 ? Math.sign(dy) : 0;
    const x = 409;
    for (const s of [-1,1]) for (const t of [-1,1]) {
      line(x + s*32, y + t*13, x + s*13, y + t*32, '#7a5838', 2);
      line(x + s*32, y, x + s*32, y + t*13, '#a37c48', 2);
      line(x, y + t*32, x + s*13, y + t*32, '#a37c48', 2);
      line(x + s*35, y, x + s*24, y + t*4, '#f0ce86', 1);
      line(x, y + t*35, x + s*4, y + t*24, '#f0ce86', 1);
      box(x + s*19 - 1, y + t*19 - 1, 3, 3, '#b28a52');
    }
    if (close || !a && !b) {
      line(x-11,y-1,x-4,y+7,'#91ecdb',4);
      line(x-4,y+7,x+11,y-9,'#91ecdb',4);
    } else {
      const u = a && b ? 15 : 21;
      line(x-a*u,y-b*u,x+a*u,y+b*u,'#90e7eb',2);
      for (const side of [-1,1]) {
        const sx = side * b * u / 4, sy = -side * a * u / 4;
        line(x+a*u,y+b*u,x+sx,y+sy,side>0?'#ffe39f':'#cf9953',3);
        line(x-a*u,y-b*u,x+sx,y+sy,'#547689',2);
      }
      box(x-4,y-4,9,9,'#57342e');
      box(x-2,y-2,5,5,'#ffd788');
    }
    const direction = [b < 0 ? 'Up' : b > 0 ? 'Down' : '', a < 0 ? 'Left' : a > 0 ? 'Right' : ''].filter(Boolean).join(' / ');
    text(461, y-23, close ? 'In reach' : hint ? 'Start with' : 'From party', UI.muted);
    text(461, y+3, close ? 'Close, then A' : hint ? hint.label.replace(' then ', ' > ') : direction || 'Here', UI.value);
  }
  function showingMap() {
    return overlay?.kind === 'details' && free() && !briefingOpen && units.length > 0;
  }
  function mapGoal(x, y, px, py, number) {
    // Keep a marker readable when the party is on the action tile. Leave
    // the party fixed and join the displaced flag to its original point.
    const dx = x - px, dy = y - py;
    if (Math.abs(dx) < 25 && Math.abs(dy) < 25) {
      const sx = px + (dx < 0 ? -31 : 31), sy = py + (dy > 0 ? 31 : -31);
      const horizontal = Math.abs(dx) > Math.abs(dy) && sx >= 39 && sx <= 332;
      const gx = horizontal ? sx : x;
      const gy = horizontal ? y : sy < 132 || sy > 305 ? 2*py - sy : sy;
      line(x, y, gx, gy, '#220e1a', 4);
      line(x, y, gx, gy, '#ffdc80', 2);
      goalPin(gx, gy, number);
    } else goalPin(x, y, number);
  }
  function fieldGuide() {
    const {chapter, title} = NativeStorageMenu.chapterInfo(quest);
    const {targets} = NativeQuestMarker.current(), actor = units[0];
    const parallel = window.DinyarRecon?.parallelObjective(), goal = objective();
    panel(10, 48, 620, 420);
    text(24, 58, uiTitle('Chapter ' + chapter + '   ' + title, 53), UI.label);
    box(24, 82, 592, 1, UI.border);
    text(24, 89, goal, UI.text);
    box(24, 117, 324, 204, UI.border);
    const available = Native.fieldMap(26, 119);
    if (!available) {
      box(26, 119, 320, 200, UI.surface);
      text(75, 209, 'Map unavailable', UI.muted);
    }
    const mapX = u => 26 + clamp(Math.round(u.x / 2), 13, 306);
    const mapY = u => 119 + clamp(Math.round(u.y / 2), 13, 186);
    partyPin(380, 132);
    text(400, 123, 'Party', UI.value);
    if (targets.length <= 1) goalPin(501, 132, 0);
    text(targets.length > 1 ? 496 : 520, 123, targets.length > 1 ? 'Goals' : 'Goal', UI.label);
    box(366, 152, 250, 1, '#67483a');
    for (const [i, p] of targets.entries()) {
      const y = 167 + i * 53, single = targets.length === 1;
      const n = single ? 0 : i + 1;
      if (available) mapGoal(mapX(p), mapY(p), mapX(actor), mapY(actor), n);
      const duplicate = single && ascii(p.label) === ascii(goal);
      if (!duplicate) {
        goalPin(380, y + 9, n);
        linesAt(400, y, wrap(p.label, 19), 20, UI.text);
      }
      if (single) drawBearing(p, actor, duplicate ? 235 : 276);
    }
    if (available) partyPin(mapX(actor), mapY(actor));
    if (!targets.length) text(366, 169, 'No active marker', UI.muted);
    box(24, 334, 592, 1, UI.border);
    if (parallel) linesAt(24, 344, wrap(parallel), 20, UI.text);
    else {
      text(24, 345, 'D-pad: move     Hold B: run     A: interact', UI.text);
      text(24, 373, 'X: inventory    Y: party        START: pause', UI.text);
    }
    box(24, 412, 592, 1, '#67483a');
    text(24, 432, quest.barleybridgePlanReviewed ? 'A: Planning maps and Tathlum journal' : 'SELECT: map / combat details', UI.label);
    text(521, 432, 'B: close', UI.muted);
  }
  function draw() {
    activeJob();
    if (showingMap()) {
      fieldGuide();
      return true;
    }
    if (!overlay || !kinds.has(overlay.kind)) return false;
    const o = normalize(overlay), top = mode === 'game' && !battle && !briefingOpen && !journey?.illustration ? 48 : 24;
    if (o.kind === 'inventory') {
      const all = items(); o.index = clamp(o.index, 0, Math.max(0, all.length - 1));
      const page = Math.floor(o.index / ITEMS_PER_PAGE), pages = Math.max(1, Math.ceil(all.length / ITEMS_PER_PAGE));
      frame('INVENTORY', top); text(522, top + 12, (page + 1) + '/' + pages, UI.value);
      all.slice(page * ITEMS_PER_PAGE, (page + 1) * ITEMS_PER_PAGE).forEach((item, i) => {
        const y = top + 53 + i * 32;
        if (page * ITEMS_PER_PAGE + i === o.index) { box(24, y - 2, 592, 28, UI.selected); box(24, y - 2, 3, 28, UI.border); }
        const tag = ascii(Inventory.tag(item, inventory, NAMES[item.owner]));
        Native.blit('inventory-icons',34,y,Inventory.icon(item)*24,0,24,24);
        text(68, y + 2, uiTitle(item.name, 38), UI.label);
        text(603 - 11*tag.length, y + 2, tag, tag === 'EQ' ? UI.value : UI.muted);
      });
      box(24, top + 315, 592, 1, UI.border);
      text(24, top + 328, battle ? 'Equipment and potions are locked in combat.' : 'EQ marks the equipped weapon.', UI.text);
      text(24, 424, 'Up/Down: Item   Left/Right: Page', UI.muted);
      text(24, 446, 'A: Inspect   Y: Party   B/X: Close', UI.muted);
    } else if (o.kind === 'item') {
      const item = itemFor(o);
      if (!item) { overlay = o.from || {kind: 'inventory', page: 0, index: 0}; return draw(); }
      frame('ITEM DETAILS', top);
      Native.blit('inventory-icons',203,top+9,Inventory.icon(item)*24,0,24,24);
      pageRows(itemRows(item), o, top);
      const action = item.kind === 'weapon' ? inventory.equipped[item.owner] === item.id ? 'Already equipped' : editableOwner(item) ? 'A: Equip' : 'Equipment locked' : item.kind === 'consumable' ? 'A: Choose companion' : 'Inspect only';
      text(24, 424, action + '   D-pad: Read pages', UI.muted);
      text(24, 446, 'B: Inventory   X: Close', UI.muted);
    } else if (o.kind === 'potion-target') {
      const present = currentParty(); o.index = clamp(o.index, 0, Math.max(0, present.length - 1));
      frame('HEALING POTION', top); text(500, top + 12, potions + '/2', UI.value);
      present.forEach((id, i) => {
        const y = top + 56 + i * 34, enabled = canDrink(id);
        if (i === o.index) { box(24, y - 2, 592, 28, UI.selected); box(24, y - 2, 3, 28, UI.border); }
        text(34, y + 2, NAMES[id], enabled ? UI.label : UI.muted);
        text(270, y + 2, hp[id] + '/' + STATS[id].hp + (potionRefusal(id) ? '  INJURED' : hp[id] >= STATS[id].hp ? '  FULL' : ''), enabled ? UI.value : UI.muted);
      });
      text(24, 340, 'Heals 2D4+2 HP, up to maximum health.', UI.text);
      text(24, 362, 'Uses the same potion supply as combat.', UI.text);
      const injury = !battle && present.includes('jamal') && potionRefusal('jamal');
      if (injury) text(24, 384, injury, UI.muted);
      const action = !potions ? 'No potions left' : !free() ? 'Potions locked'
        : canDrink(present[o.index]) ? 'A: Use potion'
        : present.some(canDrink) ? 'Choose a hurt companion' : 'No one can drink';
      text(24, 424, 'D-pad: Companion   ' + action, UI.muted);
      text(24, 446, 'B: Item details   X: Close', UI.muted);
      o.shownRecipient = present[o.index];
    } else if (o.kind === 'party') {
      drawParty(o, top);
    } else {
      frame('CAMPAIGN HISTORY', top);
      const pages = pageRows(o.rows || (o.rows = rowsFor(historyEntries())), o, top);
      text(24, 424, 'Up/Down: Page   Left: Oldest   Right: Latest', UI.muted);
      text(24, 446, 'A: ' + (o.page < pages - 1 ? 'Next page' : 'Party') + '   B/X: Party   Y: Close', UI.muted);
    }
    return true;
  }
  return Object.freeze({key, draw, showingMap, partyFace, pauseParty, busy: () => !!activeJob(), leadAllowed, historyRecords, historyEntries});
})();
