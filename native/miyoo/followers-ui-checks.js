/* Isolated Node/ARM controller audit. Staged as parity-ui-checks.js only for
 * HV_PARITY_UI_AUDIT; never included in a shipped game archive. */
async function runNativeParityUIChecks() {
  const original = {snapshot: Native.snapshot, random: Math.random};
  const captures = new Set(), counts = new Map();
  const observations = {scope: 'Actual Chapter Fourteen route and Fastness gate; real D-pad walking, no forced quest/HP/unit/trail state.', battles: {}, controls: {}, frames: {}};
  const expected = ['freya', 'jamal', 'jason', 'draymus', 'guapo', 'reese'];
  let seed = 48285;
  Math.random = () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };
  Native.snapshot = name => {
    const clean = String(name).toLowerCase().replace(/[^a-z0-9-]/g, '-');
    const base = clean.startsWith('followers-') ? clean : 'followers-' + clean;
    const count = (counts.get(base) || 0) + 1;
    counts.set(base, count);
    const unique = count === 1 ? base : base + '-' + count;
    check(!captures.has(unique), 'followers audit capture names are unique: ' + unique);
    captures.add(unique);
    observations.frames[unique] = {mode, scene, battle: battle?.kind || null, formation: formation()};
    original.snapshot(unique);
  };
  const rules = () => JSON.stringify({quest, hp, uses, potions, mendUses, inventory, progression});
  const resources = () => ({hp: {...hp}, uses: {...uses}, potions, mendUses});
  function sample(name) {
    const before = rules(), party = JSON.stringify(units), history = JSON.stringify(trail);
    Port.render();
    check(rules() === before && JSON.stringify(units) === party && JSON.stringify(trail) === history,
      'followers world rendering preserves gameplay and party movement state');
    Native.snapshot(name);
  }
  function component() {
    const first = [units[0].x, units[0].y], queue = [{point: first, buttons: []}], seen = new Set([first.join(',')]);
    for (let at = 0; at < queue.length; at++) for (let button = 0; button < 4; button++) {
      const delta = WALK_DIRECTIONS[button], point = [queue[at].point[0] + delta[0], queue[at].point[1] + delta[1]], key = point.join(',');
      if (!seen.has(key) && passable(...point)) { seen.add(key); queue.push({point, buttons: [...queue[at].buttons, button]}); }
    }
    return {seen, farthest: queue[queue.length - 1]};
  }
  function formation() {
    const reachable = component().seen;
    return {scene, lead, trail: trail.slice(0, 16).map(point => [...point]), units: units.map(unit => {
      const destination = unit.step ? [unit.step.tx, unit.step.ty] : [unit.x, unit.y];
      return {id: unit.id, x: unit.x, y: unit.y, dir: unit.dir, anim: unit.anim,
        step: unit.step ? {...unit.step} : null, destination, passable: passable(...destination), connected: reachable.has(destination.join(','))};
    })};
  }
  function checkFormation(value, label) {
    check(value.units.length === expected.length && new Set(value.units.map(unit => unit.id)).size === expected.length &&
      expected.every(id => value.units.some(unit => unit.id === id)), 'followers actual source roster remains all six unique companions ' + label);
    for (const unit of value.units) check(unit.passable && unit.connected,
      'followers ' + unit.id + ' stays on the leader reachable walk area ' + label);
  }
  async function walkParty(label) {
    check(mode === 'game' && !battle && !taskBusy && !dialog && !journey && !overlay,
      'followers movement begins only in ordinary playable exploration');
    await until(() => !units[0].step, 'followers leader completes its current step');
    await delay(2000, true);
    const before = rules(), initial = formation(), seen = new Map(initial.units.map(unit => [unit.id, new Set([unit.x + ',' + unit.y])])), lengths = [];
    checkFormation(initial, label + ' before walking');
    sample(label + '-restored');
    for (let leg = 0; leg < 2; leg++) {
      const route = component().farthest;
      check(route.buttons.length >= 10, 'followers actual map permits a sustained rear-companion walking route');
      lengths.push(route.buttons.length);
      for (const button of route.buttons) {
        await key(button);
        await until(() => !units[0].step, 'followers real D-pad step finishes');
        for (const unit of units) seen.get(unit.id).add(unit.x + ',' + unit.y);
      }
    }
    await delay(2000, true);
    const final = formation(), moved = Object.fromEntries([...seen].map(([id, points]) => [id, points.size > 1]));
    checkFormation(final, label + ' after walking');
    check(expected.every(id => moved[id]), 'followers all six companions actually move during both real walking routes');
    const after = rules();
    check(after === before, 'followers sustained walking changes no story flags health uses potions gear or progression');
    sample(label + '-walked');
    const positions = Object.fromEntries([...seen].map(([id, points]) => [id, [...points].map(point => point.split(',').map(Number))]));
    return {initial, final, moved, positions, routeLengths: lengths, steps: lengths.reduce((a, b) => a + b, 0),
      gameplayBefore: JSON.parse(before), gameplayAfter: JSON.parse(after), gameplayUnchanged: true};
  }
  async function interaction(id, pick) { await chapterInteract(id, pick); }
  async function fight(label, id, kind, victory) {
    const before = {formation: formation(), resources: resources()};
    checkFormation(before.formation, label + ' before combat');
    sample(label + '-before-combat');
    await interaction(id);
    const encounter = battle;
    check(encounter?.kind === kind, 'followers audit enters the original combat ' + kind);
    await chapterFight(kind);
    check(!battle && quest[victory], 'followers original encounter victory and aftermath finish ' + kind);
    const after = {formation: formation(), resources: resources(), enemies: encounter.enemies.map(enemy => ({id: enemy.id, hp: enemy.hp, max: enemy.max}))};
    check(after.enemies.every(enemy => enemy.hp === 0), 'followers source enemies are genuinely defeated ' + kind);
    sample(label + '-victory');
    const walking = await walkParty(label);
    observations.battles[kind] = {before, after, walking, sourceVictory: victory};
  }
  async function closeMenus() {
    for (let count = 0; overlay && count < 4; count++) await key(8);
    check(!overlay, 'followers audit closes actual menus before exploration');
  }
  try {
    const supplied = readSave();
    check(!!supplied && supplied.quest.chapter13Complete && !supplied.quest.chapter14,
      'followers audit begins from the actual Chapter Thirteen checkpoint');
    Port.startBoot(); await key(4);
    check(mode === 'game' && quest.chapter13Complete && !quest.chapter14, 'followers boot A resumes the supplied source checkpoint');
    for (const id of ['supplyRoad', 'supplyBrief', 'mineRoad', 'mineSurvey']) await interaction(id);
    await fight('mines', 'mineFight', 'supply_mines', 'mineDefendersCleared');

    // Exercise the player's normal checkpoint controls between the two scenes.
    await key(8); await key(1); await key(4); await closeMenus();
    const saved = Native.readSave(0), savedRules = rules();
    check(validateSave(saved) && JSON.parse(saved).quest.mineDefendersCleared,
      'followers actual post-mine checkpoint retains the won encounter');
    sample('mine-checkpoint-saved');
    await key(8); await key(1); await key(1); await key(4); await closeMenus();
    check(scene === 'kantaria_mines' && quest.mineDefendersCleared && !battle && rules() === savedRules,
      'followers actual checkpoint load keeps victory HP uses potions equipment and progression');
    observations.controls.postMineLoad = {gameplayBefore: JSON.parse(savedRules), gameplayAfter: JSON.parse(rules()),
      gameplayUnchanged: true, victoryPreserved: true, walking: await walkParty('mine-reloaded')};

    for (const id of ['secureMines', 'cultRoad', 'locateCult']) await interaction(id);
    await fight('cult', 'cultFight', 'supply_cult', 'cultDefeated');
    for (const id of ['destroyCult', 'tradeRoad', 'observeTrade']) await interaction(id);
    sample('docks-before-suppliers');
    await interaction('strikeMerchant', dialog => dialog.choices.length === 2 ? 1 : 0);
    await interaction('strikeCaptain');
    check(quest.merchantStruck && quest.captainStruck && !battle,
      'followers actual noncombat supplier scenes retain their original story outcome');
    observations.controls.docks = await walkParty('docks');
    for (const id of ['perimeterRoad', 'observeFort', 'isolateFort']) await interaction(id);
    await fight('perimeter', 'perimeterFight', 'supply_fort', 'perimeterCleared');
    for (const id of ['supplyReportRoad', 'supplyReport', 'supplyEnd']) await interaction(id);
    check(quest.chapter14Complete, 'followers complete the original mine cult supplier and perimeter chapter');
    for (const id of ['fastnessRoad', 'fastnessMuster']) await interaction(id);
    await fight('fastness', 'fastnessCharge', 'fastness_gate', 'fastnessGateCleared');
    check(quest.chapter14Complete && quest.chapter15 && quest.fastnessGateCleared && !quest.chapter15Complete,
      'followers comparison ends at the actual original Fastness gate aftermath');
    check(save(true) && !!readSave(), 'followers final source-valid checkpoint persists normally');
    check(errors.length === 0, 'followers audit has no runtime or bridge errors');
    const metrics = Native.metrics();
    check(metrics.jsBytes < 16 * 1024 * 1024 && metrics.assetBytes + metrics.frameBytes < 16 * 1024 * 1024,
      'followers audit remains within actual native allocation guards');
    observations.endpoint = {scene, chapter14Complete: quest.chapter14Complete, chapter15: quest.chapter15,
      fastnessGateCleared: quest.fastnessGateCleared, roster: units.map(unit => unit.id), errors: [...errors]};
    Native.log('FOLLOWERS V75 OBSERVATIONS ' + JSON.stringify(observations));
    Native.log('FOLLOWERS V75 METRICS ' + JSON.stringify(metrics));
    Native.log('FOLLOWERS V75 CAPTURES ' + JSON.stringify([...captures]));
    Native.log('PASS NATIVE FOLLOWERS V75');
  } finally { Math.random = original.random; Native.snapshot = original.snapshot; }
}
