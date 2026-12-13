/* Isolated presentation audit. The runner supplies original audited fixtures.
 * Source routes create the encounters; explicit target/HP/animation samples
 * exercise display states only and do not claim additional campaign victories. */
async function runNativeParityUIChecks() {
  const captures = [], frames = {}, original = {}, originalActor = drawCombatActor;
  const observations = {scope: 'Source-created encounter presentation, isolated target/health/animation samples; no forced victories or exhaustive campaign claim.', frames};
  let recording = false, calls = [], actors = [], seed = 48376;
  const originalRandom = Math.random;
  Math.random = () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };
  for (const name of ['text', 'box', 'blit', 'crop']) {
    original[name] = Native[name];
    Native[name] = (...args) => {
      if (recording) calls.push({op: name, args: [...args]});
      return original[name](...args);
    };
  }
  drawCombatActor = unit => {
    const start = calls.length;
    const value = originalActor(unit);
    if (recording && (battle.enemies.includes(unit) || units.includes(unit))) actors.push({
      side: battle.enemies.includes(unit) ? 'enemy' : 'party', index: battle.enemies.includes(unit) ? battle.enemies.indexOf(unit) : units.indexOf(unit), id: unit.id, hp: units.includes(unit) ? hp[unit.id] : unit.hp, max: units.includes(unit) ? STATS[unit.id].hp : unit.max,
      position: {...battlePosition(unit)}, pose: {...actionPose(unit)},
      calls: calls.slice(start),
    });
    return value;
  };
  const gameplay = () => JSON.stringify({quest, hp, uses, potions, mendUses, inventory, progression, units, trail,
    enemies: battle?.enemies, order: battle?.order, round: battle?.round, turn: battle?.turn, target: battle?.target});
  function fresh(key) {
    const source = NativeEnemyLabelFixtures[key];
    check(!!source && validateSave(JSON.stringify(source)), 'enemy label presentation starts from a validated original fixture ' + key);
    applyCheckpoint(structuredClone(source));
    notice = ''; noticeUntil = 0; checkpointError = '';
  }
  function sample(label) {
    const name = 'enemy-labels-' + label;
    check(!captures.includes(name), 'enemy label capture names are unique ' + name);
    const before = gameplay();
    calls = []; actors = []; recording = true;
    Port.render();
    recording = false;
    check(gameplay() === before, 'enemy label rendering preserves campaign combat and movement state');
    const layouts = JSON.parse(JSON.stringify(enemyLabelLayouts()));
    check(layouts.length === battle.enemies.length, 'enemy labels retain one entry per original encounter member');
    if (!battle.reveal) {
      check(layouts.every(row => row.side === (battle.enemies.length <= 3)), 'enemy labels select side versus dense layout by original encounter size');
      if (battle.enemies.length <= 3) {
        check(layouts.every((row, index) => row.fullName === ascii(battle.enemies[index].shortName || battle.enemies[index].name)), 'enemy labels retain the exact source short name behind any fitting abbreviation');
        check(layouts.every(row => !/\d+$/.test(row.fullName) || row.name.endsWith(row.fullName.match(/\d+$/)[0])), 'enemy label fitting preserves numbered opponent identity');
        const details = NativeCombatUI.inspectionRows().map(row => row.text).join(' ');
        check(!!battle.scripted || battle.enemies.every(enemy => details.includes(ascii(enemy.name))), 'enemy inspection retains complete original names where the source offers enemy details');
      }
      check(layouts.every(row => row.x >= 8 && row.y >= (row.side ? 28 : 24) && row.x + row.w <= 632 && row.y + row.h <= 270),
        'enemy label bounds fit the enemy portion of the display');
    }
    frames[name] = {scene, kind: battle.kind, reveal: !!battle.reveal, target: battle.target,
      scripted: !!battle.scripted, hiddenHealth: !!battle.script?.enemyStatus,
      layouts, enemies: battle.enemies.map(enemy => ({id: enemy.id, name: enemy.name, shortName: enemy.shortName,
        hp: enemy.hp, max: enemy.max, resolve: !!enemy.resolve, position: {...battlePosition(enemy)}})),
      calls, actors, gameplayUnchanged: true};
    captures.push(name);
    Native.snapshot(name);
  }
  function settle() {
    // Dismiss the reveal for isolated display samples without advancing a turn.
    battle.reveal = false; battle.pendingInit = false; battle.busy = false; taskBusy = false;
    dialog = null; journey = null; overlay = null; rollFx = null; floatingTexts = [];
    battle.control = {mode: 'enemy', action: 'attack', index: 0};
    battle.target = battle.enemies.findIndex(enemy => enemy.hp > 0);
  }
  async function route(key, ids, kind) {
    fresh(key);
    for (const id of ids) await chapterInteract(id);
    check(battle?.kind === kind, 'enemy label audit enters the original source encounter ' + kind);
  }
  function animationSamples(label) {
    const enemy = battle.enemies.find(actor => actor.hp > 0);
    const target = units.find(actor => hp[actor.id] > 0), duration = 600;
    const previous = battle.animation;
    for (const [name, phase] of [['windup', .18], ['impact', .56]]) {
      battle.animation = {type: 'attack', actor: enemy, target, hit: true, start: performance.now() - duration * phase, duration};
      sample(label + '-attack-' + name);
    }
    battle.animation = previous;
  }
  try {
    check(typeof enemyLabelLayouts === 'function', 'enemy label native layout helper is installed');
    const known = Native.spriteBounds('chapter-15-combat-128', 4, 128, 3);
    check(JSON.stringify([known.left, known.right, known.top, known.bottom]) === '[26,99,17,127]' && known.rows.length === 256,
      'native sprite bounds exposes the exact original Oppian three-frame opaque limits');
    check(JSON.stringify(known) === JSON.stringify(Native.spriteBounds('chapter-15-combat-128', 4, 128, 3)),
      'native sprite bounds reads deterministically without changing its source');
    const invalidBounds = [
      ['fractional row', ['chapter-15-combat-128', 4.5, 128, 3]],
      ['wrapping row', ['chapter-15-combat-128', 4294967300, 128, 3]],
      ['wrapping cell', ['chapter-15-combat-128', 4, 4294967424, 3]],
      ['wrapping frame count', ['chapter-15-combat-128', 4, 128, 4294967299]],
      ['out-of-atlas row', ['chapter-15-combat-128', 9999, 128, 3]],
      ['out-of-atlas frame count', ['chapter-15-combat-128', 4, 128, 4]],
      ['non-string atlas', [{toString: () => 'chapter-15-combat-128'}, 4, 128, 3]],
      ['non-finite row', ['chapter-15-combat-128', Infinity, 128, 3]],
      ['zero cell', ['chapter-15-combat-128', 4, 0, 3]],
      ['zero frame count', ['chapter-15-combat-128', 4, 128, 0]],
      ['extra argument', ['chapter-15-combat-128', 4, 128, 3, 0]],
    ];
    const rejected = [];
    for (const [label, args] of invalidBounds) {
      let error = null; try { Native.spriteBounds(...args); } catch (failure) { error = failure; }
      check(!!error, 'native sprite bounds rejects ' + label); rejected.push(label);
    }
    observations.boundsContract = {known, repeatEqual: true, rejected};

    fresh('fastness');
    setScene('fastness_summit', 328, 216);
    run(() => startBattle(0, false, FastnessArc.encounter('fastness_summit')));
    await until(() => !!battle?.reveal, 'enemy label source initiative reveal starts');
    check(battle.enemies.length === 2 && battle.enemies.some(enemy => enemy.id === 'oppian') &&
      battle.enemies.some(enemy => enemy.id === 'fastness_archon'), 'enemy label pair uses the original Oppian and Archon encounter');
    sample('oppian-initiative');
    settle(); sample('oppian-target');
    battle.target = 1; sample('archon-target');
    animationSamples('oppian');
    // Isolated views exercise the new artwork, assist targeting and the
    // contact phase independently of combat rolls and the live profile.
    const victim = units.find(u=>u.id==='jamal');
    const originalHP = hp[victim.id];
    const savedAlly = battle.ally;
    hp[victim.id]=0; battle.ally=victim.id;
    battle.control={mode:'ally',action:'potion',index:3};
    sample('fallen-companion');
    hp[victim.id]=originalHP; battle.ally=savedAlly;
    settle();
    battle.animation={type:'attack',actor:battle.enemies[0],target:victim,hit:true,
      start:performance.now()-407,duration:600};
    sample('impact-sparks');
    battle.animation=null;
    battle.control={mode:'commands',index:0};
    sample('command-preview');
    settle(); battle.target=1;
    const stable = enemyLabelLayouts().map(row => ({x: row.x, y: row.y, w: row.w, h: row.h}));
    const archon = battle.enemies.find(enemy => enemy.id === 'fastness_archon');
    archon.hp = Math.max(1, Math.floor(archon.max / 5));
    sample('archon-low-health');
    archon.hp = 0; sample('archon-defeated');
    check(JSON.stringify(enemyLabelLayouts().map(row => ({x: row.x, y: row.y, w: row.w, h: row.h}))) === JSON.stringify(stable),
      'enemy labels do not rearrange when a member is defeated');

    fresh('fastness');
    setScene('fastness_gate', 328, 216);
    startBattle(0, false, FastnessArc.encounter('fastness_gate'));
    check(battle.enemies.length === 4, 'enemy label dense control is the original four-defender Fastness gate');
    settle(); sample('dense-four');
    check(enemyLabelLayouts().every(row => row.y === 24 && row.bar.y + 4 <= 45 && row.name.startsWith('Guard ')), 'dense guards retain their numbers and HP above the helmets');
    battle.enemies[3].hp = 0; sample('dense-four-one-defeated');
    check(enemyLabelLayouts().every(row => !row.side), 'enemy label dense encounter remains dense after one foe falls');

    await route('political', ['movementRoad', 'gateDisturbance'], 'ovinnik');
    settle(); sample('gate-guardian-solo'); animationSamples('gate-guardian');

    await route('glade', ['gladeTrail', 'gladeAssault'], 'whisperwood_unicorn_assault');
    settle(); sample('unicorn-trio'); animationSamples('unicorn');

    await route('farm', ['farmLeaveSalon', 'farmSurveyPens', 'farmHogsFight'], 'sethic_hogs');
    settle(); sample('hog-trio'); animationSamples('hog');

    await route('nicolo', ['nicoloLeaveSalon', 'nicoloMeet', 'nicoloFight'], 'nicolo_gray_men');
    settle(); sample('gray-men-trio');

    await route('daggers', ['senaraSewers', 'sewerRendezvous', 'sewerGuild', 'daggersScout', 'daggersStrike'], 'senara_daggers');
    settle(); sample('daggers-on-watch');
    check(typeof battle.script.enemyStatus === 'function' && enemyLabelLayouts().every(row => !row.bar),
      'enemy label scripted guild statuses conceal numeric health and gauges');
    battle.daggerSpell = 'tentacles'; sample('daggers-blinded');
    check(enemyLabelLayouts().every(row => !row.bar), 'enemy label changed scripted status continues to conceal health gauges');

    fresh('fastness'); check(save(true), 'enemy label presentation restores and saves the original validated checkpoint');
    observations.endpoint = {scene, kind: battle?.kind || null, savedValid: validateSave(Native.readSave(0)), errors: [...errors]};
    check(!errors.length, 'enemy label presentation has no runtime or bridge errors');
    const metrics = Native.metrics();
    check(!metrics.jsBytes || metrics.jsBytes < 16 * 1024 * 1024 && metrics.assetBytes + metrics.frameBytes < 16 * 1024 * 1024,
      'enemy label presentation remains inside existing native allocation limits');
    Native.log('ENEMY LABELS V104 OBSERVATIONS ' + JSON.stringify(observations));
    Native.log('ENEMY LABELS V104 METRICS ' + JSON.stringify(metrics));
    Native.log('ENEMY LABELS V104 CAPTURES ' + JSON.stringify(captures));
    Native.log('PASS NATIVE ENEMY LABELS V104');
  } finally {
    recording = false;
    for (const name of Object.keys(original)) Native[name] = original[name];
    drawCombatActor = originalActor;
    Math.random = originalRandom;
  }
}
