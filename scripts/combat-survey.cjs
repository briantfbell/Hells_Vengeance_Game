'use strict';
// Run after native generation. Test data stays in memory and JSON goes to stdout.
const { createSession } = require('../native/miyoo/test-node.cjs');

async function collect() {
  const app = createSession(), phases = [];
  app.context.recordPhase = raw => phases.push(JSON.parse(raw));
  app.evaluate('(' + function instrument() {
    const start = startBattle, reveal = beginInitiative;
    function record() {
      // The gift controller check creates a second gate fight in the council room.
      if (battle.kind === 'fastness_gate' && scene === 'kantaria_council') return;
      recordPhase(JSON.stringify({scene, lead, quest, progression, inventory, hp, uses,
        potions, mendUses, units, battle}));
    }
    startBattle = (...args) => {
      const result = start(...args);
      if (battle.scripted) record();
      return result;
    };
    // The wagon escort continues from a scripted command into a rolled fight.
    beginInitiative = () => { record(); return reveal(); };
  }.toString() + ')()');
  await app.run('runChecks()');
  if (app.evaluate('errors.length || scene !== "guapo_party_boat"')) throw Error('Incomplete controller route');
  return phases;
}

// Runs inside a separate, disposable VM. Count authored waits, skip user input
// and story aftermath, and leave all attacks, initiative and dice in game code.
function simulator() {
  let trial, seed;
  Math.random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let z = Math.imul(seed ^ (seed >>> 15), seed | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
  save = () => true;
  say = async () => 0;
  run = () => { trial.finished = true; };
  delay = async ms => { trial.ms += ms; };
  const strike = enemyStrike;
  enemyStrike = async (enemy, token) => {
    const target = enemy.intent?.target, before = hp[target];
    await strike(enemy, token);
    if (before > 0 && hp[target] === 0) {
      trial.knockout = true;
      if (!trial.turns) trial.earlyKnockout = true;
    }
  };

  function choose() {
    const available = commands().map(r => r[0]).filter(action => NativeCombatUI.available(action));
    const ratio = id => hp[id] / STATS[id].hp;
    const ally = units.map(u => u.id).filter(id => !potionRefusal(id)).sort((a,b) => ratio(a) - ratio(b))[0];
    battle.target = battle.enemies.findIndex(e => e.hp > 0);
    if (ally && ratio(ally) < .45 && (available.includes('mend') || available.includes('potion'))) {
      battle.ally = ally;
      return available.includes('mend') ? 'mend' : 'potion';
    }
    return available.includes('special') ? 'special' : 'attack';
  }

  return async (raw, seedNumber) => {
    seed = seedNumber;
    epoch++;
    mode = 'game';
    floatingTexts.length = 0;
    ({scene, lead, quest, progression, inventory, hp, uses, potions, mendUses, units, battle} = JSON.parse(raw));
    applyProgression();
    trial = {turns: 0, ms: 0, longest: 0, knockout: false, earlyKnockout: false};
    beginInitiative();
    const current = battle;
    let previous = 0;
    await startInitiative();
    trial.opening = trial.ms;
    while (battle) {
      if (!activeUnit() || battle.busy || ++trial.turns > 180) throw Error('Stalled at ' + current.kind);
      trial.longest = Math.max(trial.longest, trial.ms - previous);
      previous = trial.ms;
      await performActionImpl(choose());
    }
    if (!trial.finished || errors.length) throw Error('Invalid aftermath for ' + current.kind);
    return {...trial, rounds: current.round, lost: units.every(u => hp[u.id] <= 0)};
  };
}

function summarize(samples) {
  const mean = key => +(samples.reduce((sum, s) => sum + s[key], 0) / samples.length).toFixed(2);
  const peak = key => {
    const s = samples.reduce((a,b) => a[key] >= b[key] ? a : b);
    return {kind:s.kind, seed:s.seed, ms: Math.round(s[key])};
  };
  return {
    trials:samples.length, losses:samples.filter(s => s.lost).length,
    winsWithKO:samples.filter(s => !s.lost && s.knockout).length,
    beforeInputKO:samples.filter(s => s.earlyKnockout).length,
    meanRounds:mean('rounds'), meanDecisions:mean('turns'), meanDelayMs:mean('ms'),
    worstOpening:peak('opening'), worstWait:peak('longest')
  };
}

async function main() {
  const trials = Number(process.argv[2] || 80);
  if (!Number.isSafeInteger(trials) || trials < 1) throw Error('Expected a positive integer trial count');
  const phases = await collect(), app = createSession();
  const simulate = app.evaluate('(' + simulator.toString() + ')()');
  const samples = [], encounters = [];
  for (const phase of phases) {
    const {kind, scripted} = phase.battle;
    if (scripted) { encounters.push({kind,scripted}); continue; }
    const raw = JSON.stringify(phase), batch = [];
    for (let seed = 1; seed <= trials; seed++) {
      batch.push({kind, seed, ...await simulate(raw,seed)});
      app.soundEffects.length = 0;
    }
    samples.push(...batch);
    encounters.push({kind, ...summarize(batch)});
  }
  console.log(JSON.stringify({phases:phases.length, scripted:phases.filter(p => p.battle.scripted).length,
    summary:summarize(samples), encounters},null,2));
}

main().catch(error => { console.error(error); process.exitCode = 1; });
