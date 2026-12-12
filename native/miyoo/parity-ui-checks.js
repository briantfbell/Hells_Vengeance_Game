/* Real controller parity profiles. The shell supplies an actual retained
 * Chapter Three or Chapter Six checkpoint; all subsequent changes use inputs. */
async function runNativeParityUIChecks() {
  const checkpoint = readSave();
  check(!!checkpoint, 'parity UI begins with a valid actual checkpoint');
  const profile = checkpoint.quest.chapter6Complete && !checkpoint.quest.chapter7 ? 'combat' : checkpoint.quest.chapter3Complete && !checkpoint.quest.chapter4 ? 'player' : null;
  check(!!profile, 'parity UI accepts only its two retained source checkpoint profiles');
  const previous = {random: Math.random, snapshot: Native.snapshot, pause, choose: chooseAction, interact: chapterInteract};
  const names = new Set(), observed = new Set();
  let seed = profile === 'player' ? 48275 : 48278, rileyQuestion = null;
  Math.random = () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };
  Native.snapshot = name => {
    const prefix = 'parity-' + profile + '-', clean = String(name).toLowerCase().replace(/[^a-z0-9-]/g, '-');
    const unique = clean.startsWith(prefix) ? clean : prefix + clean;
    check(!names.has(unique), 'parity UI capture names are unique: ' + unique);
    names.add(unique); previous.snapshot(unique);
  };
  function has(name) { return names.has('parity-' + profile + '-' + name); }
  function sample(name, validate = () => {}) {
    const before = JSON.stringify(capture()), oldText = text, oldBlit = Native.blit, oldLine = Native.line;
    const calls = [];
    text = (...args) => { calls.push({op: 'text', args}); return oldText(...args); };
    Native.blit = (...args) => { calls.push({op: 'blit', args}); return oldBlit(...args); };
    Native.line = (...args) => { calls.push({op: 'line', args}); return oldLine(...args); };
    try {
      Port.render(); validate(calls);
      check(JSON.stringify(capture()) === before, 'parity UI rendering preserves every campaign checkpoint field');
      Native.snapshot(name);
      return calls;
    } finally { text = oldText; Native.blit = oldBlit; Native.line = oldLine; }
  }
  async function closeMenus() {
    for (let i = 0; i < 12 && overlay; i++) await key(5);
    check(!overlay, 'parity UI controller closes nested menus');
  }
  async function inspect(id, name) {
    await closeMenus(); await key(6);
    check(overlay?.kind === 'inventory', 'parity UI X opens the real selectable inventory');
    const index = Inventory.items(quest, potions).findIndex(item => item.id === id);
    check(index >= 0, 'parity UI inspects an actually owned source item');
    for (let i = 0; i < 80 && overlay.index !== index; i++) await key(1);
    check(overlay.index === index, 'parity UI D-pad reaches the requested inventory entry');
    if (name) sample(name + '-list');
    await key(4);
    check(overlay?.kind === 'item' && overlay.itemId === id, 'parity UI A opens actual item inspection');
    if (name) sample(name + '-item');
  }
  async function selectMember(id) {
    await closeMenus(); await key(7);
    // The C frame loop paints between inputs. Give the Node dry run the same
    // first paint so the view initializes its selection to the current lead.
    Port.render();
    for (let i = 0; i < CORE.length && CORE[overlay.index] !== id; i++) await key(3);
    check(overlay?.kind === 'party' && CORE[overlay.index] === id, 'parity UI controller selects a present party member');
  }
  async function loadCheckpoint() {
    await closeMenus(); await key(8);
    const wanted = pauseRows().findIndex(row => row === 'Load checkpoint');
    check(wanted >= 0, 'parity UI retains the ordinary checkpoint load action');
    for (let i = 0; i < pauseRows().length && overlay.index !== wanted; i++) await key(1);
    await key(4);
    check(!overlay && !battle && mode === 'game', 'parity UI ordinary checkpoint loading resumes gameplay');
  }
  async function speak(id, name) {
    const before = JSON.stringify(quest);
    await walkNear(id); await key(4);
    check(!!dialog, 'parity UI actual optional citizen opens dialogue');
    sample(name);
    await chapterDismiss();
    check(JSON.stringify(quest) === before, 'parity UI optional conversations do not invent quest progress');
  }
  async function settingsAndSlots() {
    check(typeof NativeStorageMenu === 'object' && typeof Native.readSlot === 'function' && typeof Native.readPreferences === 'function', 'parity UI has real native slot and preference bindings');
    await closeMenus(); await key(8); await key(7);
    check(overlay?.kind === 'storage-home', 'parity UI pause Y opens settings and manual saves');
    sample('settings-default');
    await key(1); await key(2);
    check(NativeStorageMenu.preferences().effects === 75, 'parity UI Effects changes independently to seventy-five percent');
    sample('settings-effects-75');
    await key(1); await key(4);
    check(reduce.matches && NativeStorageMenu.preferences().reduced, 'parity UI exposes the actual reduced-motion option');
    sample('settings-reduced-motion');
    const changed = Native.readPreferences();
    check(validatePreferences(changed) && JSON.parse(changed).effects === 75 && JSON.parse(changed).reduced, 'parity UI native preferences are stored separately from campaign data');
    await key(4); await key(0); await key(3);
    check(!reduce.matches && NativeStorageMenu.preferences().effects === 100 && musicPercent === 50, 'parity UI restores default presentation preferences through controls');
    sample('settings-restored');
    await key(1); await key(1); await key(4);
    check(overlay?.kind === 'save-slots', 'parity UI opens all four independent native slots');
    const primary = Native.readSave(0), saved = [];
    sample('slots-empty');
    for (let i = 0; i < 4; i++) {
      await key(6);
      const raw = Native.readSlot(i + 1);
      check(validateSave(raw) && JSON.parse(raw).lead === 'reese', 'parity UI saves the actual Reese checkpoint in each manual slot');
      saved.push(raw);
      check(Native.readSave(0) === primary, 'parity UI slot writes preserve the normal checkpoint');
      if (i < 3) await key(1);
    }
    sample('slots-four-saved');
    await key(6);
    check(overlay?.kind === 'slot-confirm' && overlay.index === 0, 'parity UI occupied slots default to Cancel');
    sample('slots-replace-cancel-default');
    await key(4);
    check(overlay?.kind === 'save-slots' && Native.readSlot(4) === saved[3], 'parity UI default confirmation preserves an occupied slot');
    await selectMember('freya'); await key(4);
    check(lead === 'freya', 'parity UI source lead control changes the current campaign');
    await closeMenus(); await key(8); await key(7);
    for (let i = 0; i < 3; i++) await key(1);
    await key(4);
    for (let i = 0; i < 3; i++) await key(1);
    await key(6);
    check(overlay?.kind === 'slot-confirm', 'parity UI an explicit overwrite requires confirmation');
    await key(1); await key(4);
    check(JSON.parse(Native.readSlot(4)).lead === 'freya' && [1, 2, 3].every(n => Native.readSlot(n) === saved[n - 1]), 'parity UI replacing one slot preserves the other three');
    sample('slots-replaced-four');
    await key(1); await key(4);
    check(overlay?.kind === 'slot-load-confirm' && overlay.index === 0, 'parity UI loading a slot previews it with Cancel selected');
    sample('slots-load-preview');
    await key(4);
    check(overlay?.kind === 'save-slots' && lead === 'freya', 'parity UI default load cancellation preserves the active campaign');
    await key(4); await key(1); await key(4);
    check(lead === 'reese' && readSave()?.lead === 'reese' && !overlay, 'parity UI loads a manual slot through the normal checkpoint restore path');
    sample('slots-loaded-reese');
  }
  async function playerProfile() {
    check(quest.chapter3Complete && !quest.chapter4 && hp.jason === 32 && potions === 2, 'parity player starts with actual joined Reese and source-combat wounds');
    await inspect('potion', 'inventory-potion'); await key(4);
    for (let i = 0; i < 12 && partyRoster()[overlay.index] !== 'jason'; i++) await key(1);
    check(overlay?.kind === 'potion-target' && partyRoster()[overlay.index] === 'jason', 'parity player chooses the actually wounded Jason');
    sample('potion-target');
    const stock = potions, beforeHP = hp.jason;
    await key(4); await until(() => !!currentRoll(), 'actual source inventory healing roll');
    check(rollFx.sides === 4 && rollFx.values.length === 2 && rollFx.modifier === 2, 'parity player inventory uses the original two-D4-plus-two roll');
    sample('potion-roll'); await key(8);
    const phase = clock - rollFx.start;
    sample('potion-roll-paused'); await delay(250, true);
    check(clock - rollFx.start === phase && potions === stock && hp.jason === beforeHP, 'parity player pause freezes an uncommitted inventory potion');
    await key(5); await until(() => !taskBusy && !NativePlayerMenu.busy(), 'actual source inventory potion finishes');
    check(hp.jason === STATS.jason.hp && potions === stock - 1 && overlay?.kind === 'potion-target', 'parity player healing caps at source maximum and consumes exactly one potion');
    sample('potion-healed');
    const healed = JSON.stringify(capture()); await key(4); await delay(100, true);
    check(JSON.stringify(capture()) === healed && !NativePlayerMenu.busy(), 'parity player full-health refusal does not roll or spend another potion');
    sample('potion-full-refusal');
    await inspect('guapo', 'inventory-away-owner');
    const away = JSON.stringify(inventory); await key(4);
    check(JSON.stringify(inventory) === away, 'parity player away-owner equipment remains locked');
    await selectMember('reese');
    sample('party-reese', calls => {
      const portrait = dialoguePortrait('reese');
      check(calls.some(({op,args}) => op === 'blit' && args[0] === portrait.atlas &&
        args[3] === portrait.x && args[4] === portrait.y && args[5] === 80 && args[6] === 80) &&
        calls.some(({op,args}) => op === 'text' && args[2] === hp.reese + '/' + STATS.reese.hp),
        'parity player Party shows the matching face and current health');
    });
    await key(4);
    check(lead === 'reese' && units[0].id === 'reese' && new Set(units.map(u => u.id)).size === units.length, 'parity player Reese becomes the unique free-roam leader');
    sample('party-reese-leading'); await loadCheckpoint();
    check(lead === 'reese' && units[0].id === 'reese' && hp.jason === STATS.jason.hp && potions === stock - 1, 'parity player actual checkpoint restores Reese and inventory healing');
    sample('reese-checkpoint-loaded');
    await selectMember('reese'); await key(6);
    check(overlay?.kind === 'history', 'parity player Party X opens the original campaign history');
    await key(2);
    const expected = Progression.history(quest, progression).flatMap(row => wrap(row, 53)), seen = [];
    for (let i = 0; i < 100; i++) {
      sample('history-page-' + i, calls => {
        const top = 48;
        seen.push(...calls.filter(call => call.op === 'text' && call.args[0] === 24 && call.args[1] >= top + 56 && call.args[1] <= top + 56 + 12 * 20).map(call => call.args[2]));
      });
      if (overlay.page + 1 >= Math.ceil(overlay.rows.length / 13)) break;
      await key(4);
    }
    check(JSON.stringify(seen) === JSON.stringify(expected), 'parity player history pages retain every original progression line');
    await settingsAndSlots();
    await selectMember('freya'); await key(4); await closeMenus();
    check(lead === 'freya', 'parity player restores the original leader before the story route');
    chapterInteract = async (id, pick) => {
      await previous.interact(id, pick);
      if (id === 'lastStandRoad' || id === 'takePrisoners') {
        const citizens = townsfolk().map(u => u.id);
        check(citizens.length > 0 && citizens.every(citizen => visiblePoints().some(p => p.id === citizen)), 'parity player early source citizens all have interaction points');
        await speak(citizens[0], id === 'lastStandRoad' ? 'citizen-last-stand' : 'citizen-jail');
      }
      if (id === 'rileyQuestion') {
        check(visiblePoints().some(p => p.id === 'rileyBanter'), 'parity player captured Riley exposes his source optional conversation');
        sample('riley-captive');
        for (let question = 0; question < 5; question++) {
          const before = JSON.stringify(quest); rileyQuestion = question;
          await walkNear('rileyBanter'); await key(4); sample('riley-question-' + question);
          await chapterDismiss(() => question); rileyQuestion = null;
          check(JSON.stringify(quest) === before, 'parity player Riley questions leave mandatory quest progress unchanged');
        }
      }
    };
    await runChapterFourChecks();
    check(quest.chapter4Complete && !quest.chapter5, 'parity player finishes the actual fourth chapter without advancing Five');
    check([0, 1, 2, 3].every(i => has('riley-reply-' + i)), 'parity player captures all four original Riley answers');
  }
  async function combatProfile() {
    check(quest.chapter6Complete && !quest.chapter7 && !!NATIVE_ART.parityArt, 'parity combat starts with source Chapter Six and baked parity artwork');
    const requested = new Set(); let grid = false, history = false;
    chooseAction = async (action, ally, enemy = null) => {
      if (battle?.kind === 'church_entry' && !grid) {
        grid = true; const before = JSON.stringify(capture()), turn = battle.turn;
        sample('command-grid');
        const beforeConfirm=seed;
        for(let n=0;n<2;n++){Port.press(4);Port.release(4);}
        check(!battle.busy && battle.control.mode==='enemy' && battle.turn===turn &&
          seed===beforeConfirm && JSON.stringify(capture())===before,
          'parity queued A taps stop on a visible target without using the action');
        await pause();
        await key(5); await key(1);
        check(commands()[battle.control.index][0] === 'guard', 'parity combat Down moves from Attack to the displayed Guard row');
        sample('command-grid-down'); await key(9);
        check(overlay?.kind === 'details' && NativeCombatUI.detailsRows().join(' ').includes('halve damage'), 'parity combat SELECT explains the actual selected source command');
        sample('selected-command-help'); await key(9);
        check(JSON.stringify(capture()) === before && battle.turn === turn, 'parity combat inspection and grid navigation do not spend a turn or resource');
        await inspect('freya', 'combat-item-locked'); await key(4);
        check(JSON.stringify(capture()) === before, 'parity combat inventory cannot change equipment during the fight');
        sample('combat-equipment-refusal'); await closeMenus();
        check(!noticeText(), 'parity combat exiting inventory clears the old refusal over the actor header');
        const full = units.find(u => hp[u.id] === STATS[u.id].hp);
        check(!!full && potions > 0, 'parity combat has a full-health companion and potion');
        const beforeSeed = seed;
        await selectCombatCommand(commands().findIndex(row => row[0] === 'potion'));
        const proposed=commandRecipient('potion'), original=battle.ally;
        sample('healing-hover', calls => {
          const hint=calls.find(call => call.op === 'text' && call.args[1] === 430);
          check(hint?.args[2].includes(proposed ? ascii(NAMES[proposed]) : 'No eligible ally') &&
            !calls.some(call => call.op === 'line' && call.args[4] === UI.value) &&
            calls.some(call => call.op === 'line' && call.args[4] === '#92e3c0')===!!proposed,
            'parity healing preview identifies an ally without marking an enemy');
        });
        check(battle.ally===original && seed===beforeSeed, 'parity healing preview preserves selection and dice');
        await key(4);
        check(!proposed || battle.ally===proposed, 'parity A follows the suggested healing target');
        for (let n = 0; n < units.length && battle.ally !== full.id; n++) await key(3);
        check(battle.ally === full.id && battle.control.mode === 'ally', 'parity combat reaches the full-health target');
        await key(4);
        check(!battle.busy && battle.control.mode === 'ally' && battle.turn === turn && seed === beforeSeed &&
          JSON.stringify(capture()) === before, 'parity combat full HP preserves the turn, inventory and next roll');
        sample('full-hp-protected', calls => {
          const labels = calls.filter(call => call.op === 'text').map(call => call.args[2]);
          check(labels.some(s => s.includes('Full HP')) && !labels.some(s => s.includes('A Confirm')),
            'parity combat full-health preview omits confirm');
        });
        await key(5);
      }
      if (['church_hall', 'church_sanctuary', 'church_allamar'].includes(battle?.kind) && !observed.has(battle.kind)) {
        observed.add(battle.kind);
        const freya = units.find(u => u.id === 'freya');
        check(!!freya && battlePosition(freya).height === 145 && inventory.equipped.freya === 'naginata', 'parity combat preserves enlarged Freya in all three source fights');
        sample('enlarged-' + battle.kind.replace('church_', ''));
      }
      if (battle?.kind === 'church_entry' && ['freya', 'jason', 'jamal'].includes(activeUnit()?.id) && !requested.has(activeUnit().id)) {
        requested.add(activeUnit().id); action = 'attack';
      }
      if (!history && has('weapon-freya') && has('weapon-jason') && has('weapon-jamal') && NativeCombatUI.historyRows().length) {
        history = true; await key(9); sample('combat-history'); await key(1); sample('combat-history-page-two'); await key(9);
      }
      return previous.choose(action, ally, enemy);
    };
    await runChapterSevenChecks();
    check(['freya', 'jason', 'jamal'].every(id => has('weapon-' + id)), 'parity combat captures all three equipped source Church weapon attacks');
    check(['reese', 'kuribu'].every(id => ['flight', 'impact'].every(phase => has('arrow-' + id + '-' + phase))), 'parity combat captures real Reese and Kuribu arrows in flight and at impact');
    check(has('fallen-acolyte'), 'parity combat captures an actual faded fallen enemy before battle ends');
    check(history, 'parity combat captures bounded source action history');
    check(quest.chapter7Complete && !quest.chapter8, 'parity combat finishes the actual church chapter without advancing Eight');
    await inspect('freya', 'equipment-compare');
    check(inventory.equipped.freya === 'naginata', 'parity combat source awards leave the original Church weapon equipped');
    await key(4);
    check(inventory.equipped.freya === 'freya' && STATS.freya.dmg[1] === 10, 'parity combat inventory equips the actually owned starting katana');
    sample('equipment-katana-equipped');
    await inspect('naginata', 'equipment-naginata'); await key(4);
    check(inventory.equipped.freya === 'naginata' && STATS.freya.dmg[1] === 8, 'parity combat controller restores the actual source naginata');
    sample('equipment-naginata-equipped'); await closeMenus(); await loadCheckpoint();
    check(inventory.equipped.freya === 'naginata' && quest.chapter7Complete, 'parity combat checkpoint reload retains chosen equipment and source progress');
  }
  pause = async () => {
    await previous.pause();
    if (profile === 'player' && rileyQuestion !== null && rileyQuestion < 4 && dialog?.speakerId === 'riley' && !dialog.choices && !has('riley-reply-' + rileyQuestion)) sample('riley-reply-' + rileyQuestion);
    if (profile !== 'combat' || !battle) return;
    const a = battle.animation, phase = actionPhase(a);
    if (a?.type === 'attack' && battle.kind === 'church_entry' && ['freya', 'jason', 'jamal'].includes(a.actor.id) && phase > .35 && phase < .6 && !has('weapon-' + a.actor.id)) {
      const expected = {freya: 'naginata', jason: 'lucerne', jamal: 'kukri'}[a.actor.id];
      check(inventory.equipped[a.actor.id] === expected, 'parity combat weapon captures use the actual source-equipped loadout');
      sample('weapon-' + a.actor.id);
    }
    if (a?.type === 'attack' && ['reese', 'kuribu'].includes(a.actor.id)) {
      const label = phase > .45 && phase < .6 ? 'flight' : phase > .64 && phase < .72 ? 'impact' : null;
      if (label && !has('arrow-' + a.actor.id + '-' + label)) sample('arrow-' + a.actor.id + '-' + label, calls => {
        check(['#dccba2', '#a5b4c0', '#745949'].every(color => calls.some(call => call.op === 'line' && call.args[4] === color)), 'parity combat live arrows retain all three original projectile colors');
      });
    }
    if (battle.kind === 'church_entry' && !a && !currentRoll() && battle.enemies.some(e => e.hp === 0) && battle.enemies.some(e => e.hp > 0) && !has('fallen-acolyte')) sample('fallen-acolyte');
  };
  try {
    Port.startBoot(); await key(4);
    check(mode === 'game' && !battle && !dialog && !journey, 'parity UI boot A resumes the actual supplied checkpoint');
    if (profile === 'player') await playerProfile(); else await combatProfile();
    check(save(true) && !!readSave(), 'parity UI saves the actual completed profile checkpoint');
    const completed = JSON.stringify(capture()); resume();
    check(JSON.stringify(capture()) === completed, 'parity UI completed profile restores exactly');
    sample('complete');
    check(errors.length === 0, 'parity UI has no runtime or bridge errors');
    const metrics = Native.metrics();
    check(metrics.jsBytes < 16 * 1024 * 1024 && metrics.assetBytes + metrics.frameBytes < 16 * 1024 * 1024, 'parity UI stays within native allocation caps');
    const label = profile.toUpperCase();
    Native.log('PARITY ' + label + ' UI METRICS ' + JSON.stringify(metrics));
    Native.log('PARITY ' + label + ' UI CAPTURES ' + JSON.stringify([...names]));
    Native.log('PASS NATIVE PARITY ' + label + ' UI PRESENTATION ' + names.size + ' captures');
  } finally {
    Math.random = previous.random; Native.snapshot = previous.snapshot; pause = previous.pause; chooseAction = previous.choose; chapterInteract = previous.interact;
  }
}
