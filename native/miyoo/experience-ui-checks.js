/* Audit-only v74 controller profiles. The native runner supplies an isolated
 * checkpoint, preferences and OS permissions. This file never replaces a writer. */
async function runNativeParityUIChecks() {
  const profile = globalThis.NativeExperienceProfile;
  check(['recovery', 'archive-failure', 'write-failure', 'reduced', 'visual', 'combat'].includes(profile), 'experience profile is explicitly selected');
  const label = profile.toUpperCase().replace(/-/g, ' '), prefix = 'experience-' + profile + '-';
  const previous = {random: Math.random, snapshot: Native.snapshot, pause};
  const names = new Set(), duplicates = new Map(), observations = {profile};
  let seed = profile === 'visual' ? 48318 : 48278;
  Math.random = () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };
  Native.snapshot = value => {
    const clean = String(value).toLowerCase().replace(/[^a-z0-9-]/g, '-'), base = clean.startsWith(prefix) ? clean : prefix + clean;
    const count = (duplicates.get(base) || 0) + 1, name = count === 1 ? base : base + '-' + count;
    duplicates.set(base, count);
    check(!names.has(name), 'experience snapshots are unique: ' + name);
    names.add(name); previous.snapshot(name);
  };
  const state = () => JSON.stringify(capture());
  const slots = () => [1, 2, 3, 4].map(n => Native.readSlot(n));
  const textCalls = calls => calls.filter(call => call.op === 'text').map(call => call.args);
  function sample(name, validate = () => {}) {
    const before = state(), methods = ['text', 'blit', 'box', 'line'], originals = {}, calls = [];
    for (const method of methods) {
      originals[method] = Native[method];
      Native[method] = (...args) => { calls.push({op: method, args}); return originals[method](...args); };
    }
    try {
      Port.render(); validate(calls);
      check(state() === before, 'experience painting preserves every campaign checkpoint field');
      Native.snapshot(name);
      return calls;
    } finally { for (const method of methods) Native[method] = originals[method]; }
  }
  async function closeMenus() {
    for (let n = 0; n < 12 && overlay; n++) await key(5);
    check(!overlay, 'experience controller closes its nested menus');
  }
  async function home() {
    await closeMenus(); await key(8); await key(7);
    check(overlay?.kind === 'storage-home', 'experience Start then Y opens actual Settings and Saves');
  }
  async function selectHome(index) {
    check(overlay?.kind === 'storage-home', 'experience settings selection begins in the correct view');
    for (let n = 0; n < 6 && overlay.index !== index; n++) await key(1);
    check(overlay.index === index, 'experience D-pad reaches its settings row');
  }
  async function newGameConfirmation() {
    await closeMenus(); await key(8);
    const wanted = pauseRows().findIndex(row => row.toLowerCase() === 'main menu');
    check(wanted >= 0, 'experience retains the ordinary Main menu action');
    for (let n = 0; n < 6 && overlay.index !== wanted; n++) await key(1);
    await key(4);
    check(mode === 'menu', 'experience actual pause action opens the main menu');
    await key(1); await key(4);
    check(mode === 'selection', 'experience New Game opens the original lead selection');
    await key(4);
    check(overlay?.kind === 'new-game-confirm' && overlay.index === 0, 'experience replacement confirmation defaults to Cancel');
  }
  async function church() {
    for (const id of ['churchArcRoad', 'missingRemains', 'followChurchTracks', 'breachChurch', 'entryFight']) await chapterInteract(id);
    check(battle?.kind === 'church_entry' && battle.reveal, 'experience controller reaches the original church-entry initiative');
  }
  async function partyTurn() {
    if (battle.reveal) await key(4);
    await until(() => !battle.busy && !taskBusy && !!activeUnit(), 'experience actual party turn');
  }
  function hasWarning(calls, warning) { return textCalls(calls).some(row => row[2] === ascii(warning).slice(0, 54)); }

  async function recovery() {
    check(quest.guapoBanquetComplete, 'experience recovery starts from the actual completed campaign');
    const originalSlots = slots(), originalPrevious = Native.readPrevious();
    check(originalSlots.every(raw => validateSave(raw)), 'experience recovery has four valid independent seeded manual slots');
    const initial = state(); await key(7); await key(6);
    check(overlay?.kind === 'history', 'experience Party X opens actual campaign history');
    const expectedHistory = NativePlayerMenu.historyEntries(quest, progression).flatMap(row => wrap(row, 53));
    const latestHistory = NativePlayerMenu.historyRecords(quest, progression).slice(-1)[0];
    check(JSON.stringify(overlay.rows.map(row => row.value)) === JSON.stringify(expectedHistory), 'experience history retains every source line in actual chapter order');
    check(latestHistory.chapter === 66 && !/Corrine/.test(latestHistory.text), 'experience latest history describes the actual final chapter rather than the earlier Corrine event');
    const pages = Math.max(1, Math.ceil(overlay.rows.length / 13)), initialPage = overlay.page;
    sample('history-recent', calls => {
      const visible = textCalls(calls).filter(row => row[0] === 24 && row[1] >= 104 && row[1] <= 344).map(row => row[2]);
      check(JSON.stringify(visible) === JSON.stringify(expectedHistory.slice((pages - 1) * 13)), 'experience actual recent history page paints the final chapter lines');
    });
    check(initialPage === pages - 1 && pages > 1, 'experience history opens at recent events');
    await key(2); check(overlay.page === 0, 'experience Left jumps directly to oldest history'); sample('history-oldest');
    await key(3); check(overlay.page === pages - 1, 'experience Right jumps directly to latest history'); sample('history-latest');
    check(state() === initial, 'experience history navigation changes no campaign state');
    observations.history = {entries: NativePlayerMenu.historyEntries(quest, progression).length, lines: overlay.rows.length, pages, initialPage, oldestPage: 0, latestPage: overlay.page, latestChapter: latestHistory.chapter, latestText: latestHistory.text, sourceLinesRetained: true, finalChapterVisible: true, pure: true};
    await home(); await selectHome(3); await key(4);
    check(overlay?.kind === 'save-slots', 'experience opens all four actual manual-slot previews');
    const previews = overlay.entries.map(row => ({ordinal: row.ordinal, chapter: row.chapter, title: row.title, objective: row.objective, scene: row.scene, lead: row.lead, condition: row.condition, health: row.health}));
    check(new Set(previews.map(row => row.scene)).size === 1 && new Set(previews.map(row => row.lead)).size === 1, 'experience equal-location slots retain their original common place and lead');
    check(new Set(previews.map(row => row.chapter + ' ' + row.title)).size === 4 && previews.every(row => row.condition && row.objective && row.health.length), 'experience slot chapter and health previews distinguish four source stages');
    observations.slots = previews; sample('slot-previews');
    const current = Native.readSave(0); await key(4);
    check(overlay?.kind === 'slot-load-confirm' && overlay.index === 0, 'experience loading a slot first presents Cancel-default details');
    sample('slot-load-cancel'); await key(4);
    check(overlay?.kind === 'save-slots' && Native.readSave(0) === current && slots().every((raw, i) => raw === originalSlots[i]), 'experience default slot-load cancellation preserves checkpoint and all four slots');
    observations.loadPreview = {cancelDefault: true, cancelPreserved: true};
    await newGameConfirmation();
    const original = Native.readSave(0), completed = state();
    sample('new-game-cancel', calls => check(!textCalls(calls).some(row => row[2] === 'CHOOSE YOUR LEAD'), 'experience New Game confirmation suppresses underlying lead-selection headings'));
    await key(4);
    check(!overlay && mode === 'selection' && state() === completed && Native.readSave(0) === original && Native.readPrevious() === originalPrevious && slots().every((raw, i) => raw === originalSlots[i]), 'experience default New Game cancellation preserves every campaign and manual slot');
    await key(4); check(overlay?.kind === 'new-game-confirm' && overlay.index === 0, 'experience reopening character confirmation offers the replacement safeguard again');
    sample('new-game-default', calls => check(!textCalls(calls).some(row => row[2] === 'CHOOSE YOUR LEAD'), 'experience repeated replacement confirmation masks the selection underlay with Cancel selected'));
    await key(1); sample('new-game-confirm'); await key(4);
    check(mode === 'game' && Native.readPrevious() === original && !readSave().quest.guapoBanquetComplete, 'experience confirmed New Game archives the exact completed checkpoint before its opening');
    sample('new-game-started'); await chapterDismiss();
    check(quest.briefed && !taskBusy && !dialog && !journey, 'experience completes the original opening briefing through controller input');
    check(Native.readPrevious() === original, 'experience opening autosaves retain the independent previous campaign');
    for (let n = 0; n < 3; n++) check(save(true), 'experience ordinary new-campaign checkpoint remains writable');
    check(Native.readPrevious() === original && slots().every((raw, i) => raw === originalSlots[i]), 'experience repeated new-campaign saves preserve the independent archive and manual slots');
    observations.newGame = {cancelDefault: true, cancelPreserved: true, selectionUnderlaySuppressed: true, archivedBeforeOpening: true, archiveUnchangedAfterBriefing: true, archiveUnchangedAfterMultipleWrites: true, manualSlotsPreserved: true};
    sample('new-game-autosaved'); await home(); await selectHome(4); sample('previous-available'); await key(4);
    check(overlay?.kind === 'previous-confirm' && overlay.index === 0, 'experience previous campaign restoration defaults to Cancel');
    sample('previous-cancel'); const opening = Native.readSave(0); await key(4);
    check(overlay?.kind === 'storage-home' && Native.readSave(0) === opening, 'experience default previous-campaign cancellation preserves the new campaign');
    await key(4); await key(1); sample('previous-confirm'); await key(4);
    check(!overlay && mode === 'game' && quest.guapoBanquetComplete && Native.readSave(0) === original && Native.readSave(1) === opening && Native.readPrevious() === original, 'experience explicit restoration returns the full original campaign and keeps its new-campaign recovery backup');
    check(slots().every((raw, i) => raw === originalSlots[i]), 'experience restoring a campaign preserves every manual slot');
    observations.restore = {cancelDefault: true, cancelPreserved: true, originalRestored: true, openingBackupPreserved: true, manualSlotsPreserved: true}; sample('previous-restored');
  }

  async function archiveFailure() {
    check(quest.guapoBanquetComplete, 'experience archive refusal begins from the actual completed campaign');
    await newGameConfirmation();
    const current = Native.readSave(0), oldPrevious = Native.readPrevious(), manual = slots(), completed = state();
    await key(1); await key(4);
    check(overlay?.kind === 'new-game-confirm' && mode === 'selection' && !taskBusy && !dialog && !journey, 'experience a real archive write refusal prevents the opening narrative from starting');
    check(Native.readSave(0) === current && Native.readPrevious() === oldPrevious && state() === completed && slots().every((raw, i) => raw === manual[i]), 'experience failed archive preserves the current campaign previous generation and every manual slot');
    check(/Previous campaign save failed/.test(noticeText()), 'experience archive refusal is explained on screen');
    sample('archive-blocked', calls => check(hasWarning(calls, noticeText()), 'experience archive failure message is actually painted'));
    observations.archiveFailure = {openingBlocked: true, currentPreserved: true, previousPreserved: true, manualSlotsPreserved: true, message: noticeText()};
  }

  async function writeFailure() {
    const current = Native.readSave(0), backup = Native.readSave(1);
    check(save(true) === false && !!checkpointError && /Save failed/.test(noticeText()), 'experience actual checkpoint write refusal creates a persistent failure status');
    const warning = noticeText(), views = [];
    function warningSample(name) { sample(name, calls => check(hasWarning(calls, warning), 'experience persistent save failure is visible in ' + name)); views.push(name); }
    warningSample('world'); await key(6); check(overlay?.kind === 'inventory', 'experience failure probe opens Inventory'); warningSample('inventory');
    await key(7); check(overlay?.kind === 'party', 'experience failure probe opens Party'); await key(4);
    check(noticeText() === warning && notice !== warning, 'experience ordinary Party feedback does not replace the checkpoint failure'); warningSample('party');
    await key(6); check(overlay?.kind === 'history', 'experience failure probe opens actual recent history'); warningSample('history');
    await home(); await key(3);
    check(notice === 'Preferences saved.' && noticeText() === warning, 'experience a successful preferences write cannot clear a failed campaign checkpoint'); warningSample('settings');
    await closeMenus();
    check(Native.readSave(0) === current && Native.readSave(1) === backup, 'experience failed writes and menu navigation leave both checkpoint generations unchanged');
    warningSample('permission-release');
    let attempts = 0;
    await until(() => { attempts++; return save(true); }, 'experience same-process checkpoint permission recovery', 1800);
    check(checkpointError === '' && !/Save failed/.test(noticeText()), 'experience only a successful real checkpoint write clears its persistent error');
    check(validateSave(Native.readSave(0)) && Native.readSave(1) === current && validateSave(Native.readSave(1)), 'experience recovered write retains a valid current checkpoint and the previous valid backup');
    sample('checkpoint-recovered');
    observations.writeFailure = {views, persistentAcrossMenus: true, preferencesCannotClear: true, sameProcessRecovered: true, attempts, clearedAfterSuccessfulWrite: true, originalBackupRetained: true};
  }

  async function reduced() {
    const preferences = Native.readPreferences();
    check(validatePreferences(preferences) && JSON.parse(preferences).reduced && reduce.matches, 'experience Reduced Motion On comes from a valid saved preference');
    await church();
    const order = JSON.stringify(battle.order), first = sample('initiative-0'), age0 = clock - battle.revealStartedAt;
    await delay(200, true); const second = sample('initiative-1'), age1 = clock - battle.revealStartedAt;
    check(JSON.stringify(first) === JSON.stringify(second) && JSON.stringify(battle.order) === order, 'experience reduced initiative keeps its complete presentation static and its stored order unchanged');
    check(!textCalls(first).some(row => row[2] === 'Rolling...'), 'experience reduced initiative immediately displays its actual stored totals');
    observations.initiative = {static: true, storedOrderUnchanged: true, age0, age1, order: JSON.parse(order)};
    await partyTurn();
    const preexisting = rollFx, samples = []; let observed = null;
    pause = async () => {
      await previous.pause();
      const roll = currentRoll();
      if (!roll || roll === preexisting || roll.sides !== 20 || samples.length >= 2 || clock - roll.start >= roll.rollingFor) return;
      if (!observed) observed = roll;
      if (roll !== observed) return;
      const before = JSON.stringify(roll), age = clock - roll.start, calls = sample('roll-' + samples.length);
      check(JSON.stringify(roll) === before, 'experience reduced roll painting keeps the authoritative values unchanged');
      samples.push({age, values: roll.values.slice(), modifier: roll.modifier, total: roll.total, rollingFor: roll.rollingFor, duration: roll.duration, pose: nativeDicePose(roll, age, 0), calls: calls.filter(call => call.op === 'blit' && call.args[0] === 'dice' || call.op === 'text' && call.args[1] >= UI.panelY)});
    };
    await chooseAction('attack'); pause = previous.pause;
    check(samples.length === 2 && JSON.stringify(samples[0].calls) === JSON.stringify(samples[1].calls), 'experience both real early reduced Attack roll frames are static');
    check(JSON.stringify(samples[0].values) === JSON.stringify(samples[1].values) && samples.every(row => row.rollingFor === .08 && row.duration === .2 && row.pose.face === row.values[0] && row.pose.x === 0 && row.pose.y === 0), 'experience reduced Attack uses stored dice and source eighty-plus-one-hundred-twenty millisecond waits');
    check(Native.readPreferences() === preferences && reduce.matches, 'experience reduced play leaves the saved preference byte-identical');
    observations.roll = {static: true, storedValuesUnchanged: true, frames: samples}; observations.preferencesPreserved = true;
  }

  async function visual() {
    check(quest.nicoloRescueComplete && !quest.paleBallComplete, 'experience visual route starts at the actual section forty-six checkpoint');
    await key(6);
    sample('menu-footer', calls => check(!textCalls(calls).some(row => row[1] === 460), 'experience Inventory suppresses the old world-control footer'));
    await closeMenus();
    for (const id of ['paleLeaveSalon', 'paleMeetGuests', 'paleMysterio', 'paleMeetQueen', 'paleChallenge', 'paleSummonArmor', 'paleDuel']) await chapterInteract(id);
    check(battle?.kind === 'pale_vokadus_duel' && battle.reveal, 'experience source interactions reach the real Vokadus initiative');
    await delay(2300, true);
    const calls = sample('initiative-name'), rows = textCalls(calls), name = rows.find(row => row[2] === 'Vokadus'), dice = rows.find(row => row[1] === name?.[1] && /^D20 /.test(row[2]));
    check(!!name && !!dice && name[0] + (name[2].length - 1) * 11 + 16 < dice[0], 'experience the source short name and settled D20 occupy separate glyph columns');
    check(!rows.some(row => row[1] === 24), 'experience initiative omits underlying enemy HP labels');
    await key(9); check(overlay?.kind === 'details', 'experience SELECT exposes actual initiative details');
    check(NativeCombatUI.inspectionRows().some(row => row.text.includes('Hellknight Vokadus Fex')), 'experience details retain the full original enemy name'); sample('full-name-details');
    observations.visual = {worldFooterSuppressed: true, sourceShortName: name[2], fullNameInDetails: true, enemyHPBandHidden: true,
      name: {x: name[0], y: name[1], text: name[2], right: name[0] + (name[2].length - 1) * 11 + 16}, dice: {x: dice[0], y: dice[1], text: dice[2]}};
  }

  async function combat() {
    await church(); await partyTurn();
    check(activeUnit().id === 'jamal', 'experience actual JMal turn owns the source smoke charge');
    const ready = sample('ready'), bars = ready.filter(call => call.op === 'box' && call.args[3] === 3 && call.args[4] === '#453643');
    check(bars.filter(call => call.args[1] === 329).length === units.length && bars.filter(call => call.args[1] === 41).length === battle.enemies.length, 'experience normal combat shows compact source-accurate party and enemy health tracks');
    await chooseAction('smoke');
    for (let n = 0; n < 25; n++) {
      await until(() => !battle.busy && !taskBusy && !!activeUnit(), 'experience next JMal smoke turn');
      if (activeUnit().id === 'jamal') break;
      await chooseAction('guard');
    }
    check(activeUnit().id === 'jamal' && quest.smokeUsed && !NativeCombatUI.available('smoke'), 'experience an actual Smoke action consumes its source charge');
    const spent = sample('smoke-spent'), texts = textCalls(spent), smoke = texts.find(row => row[2].includes('Smoke bomb'));
    check(smoke && smoke[3] === UI.muted && texts.some(row => row[1] === smoke[1] && row[2] === ' [0]' && row[3] === UI.muted), 'experience spent Smoke shows a muted label and zero remaining charge');
    const before = state(), turn = battle.turn, focused = [];
    for (let n = 0; n < 20; n++) { await key(3); focused.push(commands()[battle.control.index][0]); }
    check(!focused.includes('smoke') && battle.turn === turn && state() === before, 'experience ordinary grid movement skips the spent command without spending a turn');
    await selectCombatCommand(commands().findIndex(row => row[0] === 'guard')); await key(9);
    const semantic = NativeCombatUI.inspectionRows(), index = title => semantic.findIndex(row => row.text === title);
    check(index('SELECTED COMMAND') < index('CURRENT ENEMY PLANS') && index('CURRENT ENEMY PLANS') < index('INITIATIVE ORDER') && index('INITIATIVE ORDER') < index('RECENT COMBAT'), 'experience current enemy plans and initiative precede recent history');
    sample('tactics', calls => check(['SELECTED COMMAND', 'CURRENT ENEMY PLANS'].every(title => textCalls(calls).some(row => row[2] === title && row[3] === UI.label)), 'experience combat section headings use actual gold label glyphs'));
    const historyPage = Math.floor(index('RECENT COMBAT') / 14);
    for (let n = 0; n < historyPage; n++) await key(3);
    sample('history', calls => check(textCalls(calls).some(row => row[2] === 'RECENT COMBAT' && row[3] === UI.label), 'experience paged history retains its gold section heading'));
    observations.combat = {partyTracks: bars.filter(call => call.args[1] === 329).length, enemyTracks: bars.filter(call => call.args[1] === 41).length, smokeSpent: true, smokeMuted: true, smokeCount: 0, spentNeverFocused: true,
      ordering: {selected: index('SELECTED COMMAND'), plans: index('CURRENT ENEMY PLANS'), initiative: index('INITIATIVE ORDER'), history: index('RECENT COMBAT')}, semanticRows: semantic, historyPage, latestLogDuplicated: !!lastLog && semantic.some(row => row.text === lastLog)};
    check(!observations.combat.latestLogDuplicated, 'experience the latest action is not duplicated before the current tactical information');
  }

  try {
    const supplied = readSave(); check(!!supplied, 'experience profile has a valid supplied actual checkpoint');
    Port.startBoot(); await key(4);
    check(mode === 'game' && !battle && !dialog && !journey, 'experience boot A resumes the supplied checkpoint through normal controls');
    if (profile === 'recovery') await recovery();
    else if (profile === 'archive-failure') await archiveFailure();
    else if (profile === 'write-failure') await writeFailure();
    else if (profile === 'reduced') await reduced();
    else if (profile === 'visual') await visual();
    else await combat();
    check(errors.length === 0, 'experience profile completes without runtime or bridge errors');
    const metrics = Native.metrics();
    check(metrics.jsBytes < 16 * 1024 * 1024 && metrics.assetBytes + metrics.frameBytes < 16 * 1024 * 1024, 'experience profile remains within native allocation guards');
    observations.endpoint = {scene, mode, complete: !!quest.guapoBanquetComplete, activeCheckpointValid: validateSave(Native.readSave(0)), errors: errors.slice()};
    Native.log('EXPERIENCE ' + label + ' OBSERVATIONS ' + JSON.stringify(observations));
    Native.log('EXPERIENCE ' + label + ' METRICS ' + JSON.stringify(metrics));
    Native.log('EXPERIENCE ' + label + ' CAPTURES ' + JSON.stringify([...names]));
    Native.log('PASS NATIVE V74 EXPERIENCE ' + label);
  } finally { Math.random = previous.random; Native.snapshot = previous.snapshot; pause = previous.pause; }
}
