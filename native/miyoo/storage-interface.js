/* Four independent native slots and a separate, strictly versioned preferences
 * file. Campaign checkpoints retain their existing format and recovery path. */
window.validatePreferences = function validatePreferences(raw) {
  try {
    if (typeof raw !== 'string' || raw.length > 4096) return false;
    const value = JSON.parse(raw), levels = [0, 25, 50, 75, 100];
    return !!value && !Array.isArray(value) && typeof value === 'object' &&
      Object.keys(value).length === 4 && Object.keys(value).every(key => ['version', 'music', 'effects', 'reduced'].includes(key)) &&
      value.version === 1 && levels.includes(value.music) && levels.includes(value.effects) && typeof value.reduced === 'boolean';
  } catch { return false; }
};

window.NativeStorageMenu = (() => {
  const levels = [0, 25, 50, 75, 100];
  const defaults = () => ({version: 1, music: 50, effects: 100, reduced: false});
  const kinds = new Set(['storage-home', 'save-slots', 'slot-confirm', 'slot-load-confirm', 'previous-confirm', 'new-game-confirm', 'unsaved-confirm']);
  let preferences = defaults();
  let quickDice = false, diceUnsaved = false;
  const unsaved = new Set();
  const percent = n => n === 0 ? 'Off' : n + '%';
  const free = () => mode === 'game' && units.length > 0 && !battle && !taskBusy && !dialog && !journey;
  const loadAllowed = () => !battle && !taskBusy && !dialog && !journey;
  function tell(message) {
    if (checkpointError && overlay?.kind === 'save-slots') {
      overlay.receipt = {text: message, until: wallClock + 4};
      return;
    }
    notice = message;
    noticeUntil = wallClock + 4;
  }
  function apply() {
    musicPercent = preferences.music;
    muted = musicPercent === 0;
    reduce.matches = preferences.reduced;
    Native.volume(musicPercent);
    if (typeof Native.effectsVolume === 'function') Native.effectsVolume(preferences.effects);
  }
  function persist(key) {
    // Music, effects and motion share a file. Quick dice is saved separately.
    try {
      if (Native.writePreferences?.(JSON.stringify(preferences))) {
        const retry = unsaved.size > 0;
        unsaved.clear();
        if (retry || overlay?.kind === 'storage-home')
          tell(diceUnsaved ? 'Audio and motion saved.' : 'Preferences saved.');
        return true;
      }
    } catch {}
    unsaved.add(key);
    tell('Settings could not be saved. Check SD card space.');
    return false;
  }
  function init() {
    unsaved.clear();
    diceUnsaved = false;
    let raw = '';
    try { if (typeof Native.readPreferences === 'function') raw = Native.readPreferences(); } catch {}
    preferences = validatePreferences(raw) ? JSON.parse(raw) : defaults();
    try { quickDice = Native.readQuickDice?.() === true; } catch { quickDice = false; }
    apply();
    return {...preferences};
  }
  function rememberMusic(value) {
    if (!levels.includes(value)) return false;
    preferences.music = value;
    return persist('music');
  }
  function toggleQuickDice() {
    quickDice = !quickDice;
    try { diceUnsaved = !Native.writeQuickDice?.(quickDice); }
    catch { diceUnsaved = true; }
    tell(diceUnsaved ? 'Quick dice for this session only. Check SD space.' : 'Quick dice saved.');
  }
  function change(key, direction = 1) {
    if (key === 'reduced') preferences.reduced = !preferences.reduced;
    else preferences[key] = levels[(levels.indexOf(preferences[key]) + direction + levels.length) % levels.length];
    apply();
    persist(key);
  }
  function chapterInfo(q) {
    let chapter = 1;
    for (let n = 2; n <= 12; n++) if (q['chapter' + n] || q['chapter' + n + 'Complete']) chapter = n;
    for (const story of nativeStories) if (q[story.started || ('chapter' + story.chapter)] || q[story.complete]) chapter = Math.max(chapter, story.chapter);
    const titles = ['', 'Kintargo Mission', 'The Western Star', 'The Hellfire Compact', 'Last Stand', 'Debts and Rumors', 'Political Movement', 'The Church', 'The Armory', 'Fort Estazano', 'Court of Spears', 'Kantaria', 'Disruption'];
    const title = nativeStories.find(story => story.chapter === chapter)?.title || titles[chapter] || 'Campaign';
    return {chapter, title};
  }
  function preview(raw) {
    if (!validateSave(raw)) return {raw: '', scene: '', lead: '', chapter: 0, title: '', objective: '', condition: '', health: []};
    const saved = JSON.parse(raw), q = saved.quest;
    const equipment = Inventory.validate(saved.inventory, q);
    const progression = saved.version === 2 ? saved.progression : Progression.migrate(q);
    const {chapter, title} = chapterInfo(q);
    const currentMilestones = NativePlayerMenu.historyRecords(q, progression, chapter);
    // Source history is grouped by chapter rather than treating its original
    // array order as chronology. A chapter with no source milestone uses its
    // actual title, never an unrelated earlier chapter's final array entry.
    const objective = currentMilestones.length ? currentMilestones[currentMilestones.length - 1].text : title;
    const members = CORE.filter(id => id !== 'reese' || q.reeseJoined);
    const health = members.map(id => {
      const stats = Inventory.stats(Progression.stats(originalStats[id], id, progression.levels[id] || 1), equipment, id, q);
      return {id, name: NAMES[id], hp: saved.hp[id], max: stats.hp};
    });
    const leader = health.find(row => row.id === saved.lead);
    return {raw, scene: saved.scene, lead: saved.lead, chapter, title, objective, health,
      condition: leader ? 'HP ' + leader.hp + '/' + leader.max : ''};
  }
  function currentRaw() {
    for (let n = 0; n < 2; n++) {
      let raw = '';
      try { raw = Native.readSave(n); } catch { return null; }
      if (raw === null || validateSave(raw)) return raw;
    }
    return '';
  }
  function readPrevious() {
    let raw = '';
    try { if (typeof Native.readPrevious === 'function') raw = Native.readPrevious(); } catch { raw = null; }
    return {...preview(raw), unavailable: raw === null};
  }
  function readSlot(ordinal) {
    let raw = '';
    try { if (typeof Native.readSlot === 'function') raw = Native.readSlot(ordinal); } catch { raw = null; }
    return {ordinal, ...preview(raw), unavailable: raw === null};
  }
  const readSlots = () => [1, 2, 3, 4].map(readSlot);
  function writeSlot(ordinal, raw) {
    try { return typeof Native.writeSlot === 'function' && Native.writeSlot(ordinal, raw); } catch { return false; }
  }
  function saveSlot(o, ordinal, raw) {
    overlay = o;
    if (!free() || !validateSave(raw)) { tell('Finish the scene or battle before saving.'); return; }
    if (!writeSlot(ordinal, raw)) { tell('Slot save failed. Check free space and launch.log.'); return; }
    o.entries = readSlots();
    // The receipt belongs to this selection. A load or replacement prompt
    // must never inherit a different slot's success message.
    if (Number.isFinite(noticeUntil)) noticeUntil = 0;
    if (o.entries[ordinal - 1].raw !== raw) {
      o.receipt = {text: 'Could not verify Slot ' + ordinal + '. Read it again.', until: wallClock + 4};
      return;
    }
    o.receipt = {text: 'Saved to Slot ' + ordinal + '.', until: wallClock + 4};
    GameAudio.effect('saved');
  }
  function requestSave(o) {
    if (!free()) { tell('Finish the scene or battle before saving.'); return; }
    const ordinal = o.index + 1, raw = JSON.stringify(capture());
    if (!validateSave(raw)) { tell('The current state cannot be saved yet.'); return; }
    const existing = readSlot(ordinal);
    if (Number.isFinite(noticeUntil)) noticeUntil = 0;
    o.entries[o.index] = existing;
    if (existing.unavailable) {
      o.receipt = {text: 'Slot read failed. Nothing replaced.', until: wallClock + 4};
      return;
    }
    if (existing.raw) overlay = {kind: 'slot-confirm', index: 0, ordinal, raw, existing, epoch, from: o};
    else saveSlot(o, ordinal, raw);
  }
  function requestLoad(o) {
    if (!loadAllowed()) { tell('Finish the scene or battle before loading.'); return; }
    const existing = readSlot(o.index + 1);
    if (Number.isFinite(noticeUntil)) noticeUntil = 0;
    // Back from a successful retry should also show the freshly read slot.
    o.entries[o.index] = existing;
    if (!existing.raw) {
      o.receipt = {text: existing.unavailable ? 'Slot read failed. Try again.' : 'This slot has no valid save.', until: wallClock + 4};
      return;
    }
    overlay = {kind: 'slot-load-confirm', index: 0, existing, epoch, from: o};
  }
  function requestPrevious(o) {
    if (!loadAllowed()) { tell('Finish the scene or battle before loading.'); return; }
    const existing = readPrevious();
    o.previous = existing;
    if (!existing.raw) { tell(existing.unavailable ? 'Campaign read failed. Try again.' : 'No previous campaign is saved.'); return; }
    overlay = {kind: 'previous-confirm', index: 0, existing, epoch, from: o};
  }
  function requestNewGame(id) {
    if (!OPENING_ROSTER.includes(id) || mode !== 'selection' || !canReplaceCheckpoint()) return false;
    const raw = currentRaw();
    if (raw === null) { tell('Checkpoint read failed. New Game cancelled.'); return false; }
    if (!raw) return initialize(id);
    overlay = {kind: 'new-game-confirm', index: 0, id, existing: preview(raw), epoch, fromMode: mode, fromSelection: selection};
    return true;
  }
  function commitNewGame(o) {
    if (!canReplaceCheckpoint() || mode !== o.fromMode || epoch !== o.epoch || currentRaw() !== o.existing.raw) {
      overlay = null; tell('The checkpoint changed. Review New Game again.'); return;
    }
    let archived = false;
    try { archived = typeof Native.writePrevious === 'function' && Native.writePrevious(o.existing.raw); } catch {}
    if (!archived) { o.message = 'Previous campaign save failed. New Game was not started.'; tell('Previous campaign save failed. New Game cancelled.'); return; }
    // Independent recovery must be readable before replacing the active save.
    if (readPrevious().raw !== o.existing.raw) { o.message = 'Previous campaign could not be verified. New Game was not started.'; tell('Previous campaign could not be verified. Try again.'); return; }
    initialize(o.id, o.existing.raw);
  }
  function commitLoad(o) {
    if (!loadAllowed() || epoch !== o.epoch) { overlay = o.from; tell('The scene changed. Review the save again.'); return; }
    const latest = o.kind === 'previous-confirm' ? readPrevious() : readSlot(o.existing.ordinal);
    if (latest.raw !== o.existing.raw) {
      if (o.from.kind === 'save-slots') o.from.entries = readSlots();
      else o.from.previous = readPrevious();
      overlay = o.from; tell('This save changed. Review it before loading.'); return;
    }
    if (!canReplaceCheckpoint()) {
      overlay = o.from;
      tell('Load cancelled. Check the original checkpoint.');
      return;
    }
    let written = false;
    try { written = Native.writeSave(latest.raw); } catch {}
    if (!written) {
      // Directory sync can fail after the new checkpoint is already visible.
      o.message = 'Retry to finish loading. Cancel cannot undo a write already on the SD card.';
      setCheckpointError('Load failed. The checkpoint may have changed.');
      return;
    }
    retryReadBlocked = false;
    clearCheckpointError();
    // Load precisely the reviewed and committed bytes. A fresh read could
    // pick a different backup after a successful write.
    const committed = JSON.parse(latest.raw);
    if (bootSession) rememberBootCheckpoint(committed, false);
    resume(null, committed);
    tell(o.kind === 'previous-confirm' ? 'Previous campaign restored.' : 'Loaded Slot ' + latest.ordinal + '.');
  }
  function backFromHome(o) { overlay = o.from || {kind: 'pause', index: 0, page: 0}; }
  function key(b) {
    if (b === 8 || b === 10) return false;
    if (overlay?.kind === 'pause' && b === 7) {
      overlay = {kind: 'storage-home', index: 0, page: 0, previous: readPrevious(), from: overlay};
      return true;
    }
    if (!overlay || !kinds.has(overlay.kind)) return false;
    const o = overlay;
    if (!Number.isInteger(o.index)) o.index = 0;
    if (o.kind === 'storage-home') {
      o.index = clamp(o.index, 0, 6);
      if (b === 5 || b === 7) backFromHome(o);
      else if (b === 0 || b === 1) o.index = (o.index + (b === 0 ? -1 : 1) + 7) % 7;
      else if ((b === 2 || b === 3 || b === 4) && o.index < 3) change(['music', 'effects', 'reduced'][o.index], b === 2 ? -1 : 1);
      else if (b === 4 && o.index === 3) overlay = {kind: 'save-slots', index: 0, entries: readSlots(), from: o};
      else if (b === 4 && o.index === 4) requestPrevious(o);
      else if ((b === 2 || b === 3 || b === 4) && o.index === 5) toggleQuickDice();
      else if (b === 4 && o.index === 6) backFromHome(o);
    } else if (o.kind === 'save-slots') {
      if (b <= 7) o.receipt = null;
      o.index = clamp(o.index, 0, 3);
      if (b === 5 || b === 7) overlay = o.from;
      else if (b < 4) o.index = (o.index + (b === 0 || b === 2 ? -1 : 1) + 4) % 4;
      else if (b === 4) requestLoad(o);
      else if (b === 6) requestSave(o);
    } else {
      o.index = clamp(o.index, 0, 1);
      if (b === 5 || b === 7 || (b === 4 && o.index === 0)) {
        overlay = o.kind === 'new-game-confirm' ? null : o.from;
      } else if (b < 4) {
        // SDL can drain a direction and A before drawing the new selection.
        o.index = 1 - o.index;
        o.reviewed = false;
      }
      else if (b === 4 && o.kind === 'unsaved-confirm') {
        if (o.epoch !== epoch || mode !== 'game') { overlay = null; return true; }
        leavePause(o.exit);
      }
      else if (b === 4 && o.kind === 'new-game-confirm') commitNewGame(o);
      else if (b === 4 && o.kind === 'slot-confirm') {
        if (!free() || o.epoch !== epoch) { overlay = o.from; tell('The scene changed; save again when ready.'); }
        else if (readSlot(o.ordinal).raw !== o.existing.raw) { o.from.entries = readSlots(); overlay = o.from; tell('This slot changed. Review it before saving.'); }
        else saveSlot(o.from, o.ordinal, o.raw);
      } else if (b === 4) commitLoad(o);
    }
    return true;
  }
  function frame(title, top) {
    panel(10, top, 620, 468 - top);
    text(24, top + 12, title, UI.label);
    box(24, top + 39, 592, 1, UI.border);
  }
  function labelValue(x, y, label, value, capacity = 53) {
    text(x, y, label, UI.label);
    text(x + label.length * 11, y, uiTitle(value, capacity - label.length), UI.value);
  }
  function briefLines(value, limit = 2, columns = 53) {
    const rows = wrap(value, columns);
    if (rows.length <= limit) return rows;
    return rows.slice(0, limit - 1).concat(rows[limit - 1].slice(0, columns - 3) + '...');
  }
  function drawConfirmation(o, top) {
    if (o.kind === 'unsaved-confirm') {
      frame(o.exit ? 'EXIT TO ROOT MENU?' : 'RETURN TO MAIN MENU?', top);
      text(24, top + 68, 'The game could not save this checkpoint.', UI.label);
      text(24, top + 96, 'If you leave now, recent progress may be lost.', UI.text);
      text(24, top + 150, 'Cancel to keep playing and try saving again.', UI.text);
      drawConfirmationChoices(o, top, o.exit ? 'Exit without saving' : 'Main menu without saving');
      return;
    }
    const saved = o.existing;
    const replacing = o.kind === 'slot-confirm', starting = o.kind === 'new-game-confirm', previous = o.kind === 'previous-confirm';
    const title = replacing ? 'REPLACE SLOT ' + o.ordinal + '?' : starting ? 'START NEW GAME?' : previous ? 'RESTORE PREVIOUS CAMPAIGN?' : 'LOAD SLOT ' + saved.ordinal + '?';
    frame(title, top);
    labelValue(24, top + 58, 'Chapter: ', saved.chapter + ' - ' + saved.title);
    labelValue(24, top + 80, 'Location: ', scenes[saved.scene]?.name || saved.scene);
    const milestones = briefLines(saved.objective, 2, 42);
    text(24, top + 104, 'Milestone: ', UI.label);
    text(145, top + 104, milestones[0] || '', UI.text);
    if (milestones[1]) text(24, top + 124, milestones[1], UI.text);
    labelValue(24, top + 150, 'Saved lead: ', NAMES[saved.lead] + ' - ' + saved.condition);
    // Three 18-character columns keep the HP beside its owner at 640x480.
    saved.health.forEach((row, i) => {
      const x = 24 + (i % 3) * 198, y = top + 174 + Math.floor(i / 3) * 20;
      const hp = row.hp + '/' + row.max;
      text(x, y, row.name, UI.text);
      text(x + (15 - hp.length) * 11, y, hp, UI.value);
    });
    const message = o.message || (starting ? 'Current campaign is kept until your next New Game. Manual slots are kept.'
      : replacing ? 'The normal checkpoint and other slots are kept.'
      : 'Loaded campaign becomes the active checkpoint. Other saved campaigns are kept.');
    linesAt(24, top + 218, wrap(message, 53).slice(0, 2), 20, UI.text);
    const confirm = replacing ? 'Replace Slot ' + o.ordinal : starting ? 'Start New Game' : previous ? 'Restore previous' : 'Load Slot ' + saved.ordinal;
    drawConfirmationChoices(o, top, confirm);
  }
  function drawConfirmationChoices(o, top, confirm) {
    ['Cancel', confirm].forEach((label, i) => {
      const y = top + 274 + i * 40;
      if (i === o.index) { box(24, y - 3, 592, 32, UI.selected); box(24, y - 3, 3, 32, UI.border); }
      text(36, y + 3, label, UI.label);
    });
    text(24, 424, 'D-pad: Choose   A: Confirm', UI.muted);
    text(24, 446, 'B/Y: Cancel', UI.muted);
    o.reviewed = o.index === 1;
  }
  function draw() {
    if (!overlay || !kinds.has(overlay.kind)) return false;
    const o = overlay, top = mode === 'game' && !battle && !briefingOpen && !journey?.illustration ? 48 : 24;
    if (!Number.isInteger(o.index)) o.index = 0;
    if (o.kind === 'storage-home') {
      o.index = clamp(o.index, 0, 6);
      frame('SETTINGS & SAVES', top);
      const previous = o.previous || (o.previous = readPrevious());
      const mark = (value, temporary) => value + (temporary ? ' (session)' : '');
      const rows = [
        ['Music', mark(percent(preferences.music), unsaved.has('music'))],
        ['Effects', mark(percent(preferences.effects), unsaved.has('effects'))],
        ['Reduced motion', mark(preferences.reduced ? 'On' : 'Off', unsaved.has('reduced'))], ['Save slots', '4 manual slots'],
        ['Previous campaign', previous.unavailable ? 'Read failed' : previous.raw ? 'Chapter ' + previous.chapter : 'None saved'],
        ['Quick dice', mark(quickDice ? 'On' : 'Off', diceUnsaved)], ['Back', 'Pause menu']
      ];
      rows.forEach(([label, value], i) => {
        const y = top + 56 + i * 35;
        if (i === o.index) { box(24, y - 3, 592, 32, UI.selected); box(24, y - 3, 3, 32, UI.border); }
        text(36, y + 3, label, UI.label); text(314, y + 3, value, UI.value);
      });
      text(24, 358, o.index === 5 ? 'Quick dice shortens rolls and enemy turns.' : 'Preferences are separate from campaign saves.', UI.text);
      text(24, 380, o.index === 5 ? 'Reduced motion takes priority.' : 'New Game preserves a separate previous campaign.', UI.text);
      text(24, 424, 'Up/Down: Choose  Left/Right/A: Change', UI.muted);
      text(24, 446, 'B/Y: Pause menu', UI.muted);
    } else if (o.kind === 'save-slots') {
      o.index = clamp(o.index, 0, 3);
      frame('MANUAL SAVE SLOTS', top);
      const entries = o.entries || (o.entries = readSlots());
      entries.forEach((entry, i) => {
        const y = top + 59 + i * 63;
        if (i === o.index) { box(24, y - 4, 592, 57, UI.selected); box(24, y - 4, 3, 57, UI.border); }
        text(36, y, 'Slot ' + entry.ordinal, UI.label);
        text(152, y, entry.unavailable ? 'Read failed' : entry.raw ? uiTitle(scenes[entry.scene].name, 40) : 'Empty', UI.value);
        if (entry.raw) {
          labelValue(36, y + 18, 'Chapter: ', entry.chapter + ' - ' + entry.title, 52);
          labelValue(36, y + 36, 'Lead: ', NAMES[entry.lead] + ' | ' + entry.condition, 52);
        } else text(36, y + 24, entry.unavailable ? 'A: Try reading this slot again' : 'X: Save the current campaign here', UI.text);
      });
      // Keep a persistent checkpoint warning and a separate slot result legible together.
      const feedback = checkpointError && o.receipt && wallClock < o.receipt.until && o.receipt.text;
      const hint = retryReadBlocked && free() ? 'X saves a slot. Loading needs the original checkpoint.'
        : free() ? 'A previews a load; X saves the current campaign.'
        : loadAllowed() ? 'Load a slot; saving needs an active game.' : 'Saving/loading is locked during this scene.';
      text(24, 380, feedback || hint, UI.text);
      text(24, 424, 'D-pad: Slot   A: Preview load   X: Save', UI.muted);
      text(24, 446, 'B/Y: Settings', UI.muted);
    } else drawConfirmation(o, top);
    return true;
  }
  return Object.freeze({init, rememberMusic, musicUnsaved: () => unsaved.has('music'), key, draw, preview, chapterInfo, requestNewGame, preferences: () => ({...preferences}), quickDice: () => quickDice});
})();
