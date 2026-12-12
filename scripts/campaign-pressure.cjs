'use strict';
// From the repository root, after generating native/miyoo/build/campaign.js,
// run "node scripts/campaign-pressure.cjs [trials]". JSON goes to stdout only.
// Unlike the isolated combat checks, play each route without retries, carrying
// the fixture's party, wounds, equipment and supplies through every encounter.
const { createSession } = require('../native/miyoo/test-node.cjs');

const checkpoints = {
  13: require('../native/miyoo/tests/fixtures/checkpoint-chapter13-v15.json'),
  56: require('../native/miyoo/tests/fixtures/checkpoint-chapter56-v58.json'),
  59: require('../native/miyoo/tests/fixtures/checkpoint-chapter59-v61.json'),
  63: require('../native/miyoo/tests/fixtures/checkpoint-chapter63-v65.json'),
};

// This function runs inside a private test-node VM. It uses the same arc
// interactions, initiative, commands, damage rolls and aftermath as the port.
// Skip travel screens and dialogue input. Count authored battle waits, excluding
// player response time, frame quantization and any pauses outside combat.
async function trial(chapter, policy, seed) {
  let waitMs = 0, defeated = false, followup;
  // Mulberry32 mixes consecutive seeds even on the first initiative die.
  // Continue one stream across the route instead of reseeding every fight.
  Math.random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let z = Math.imul(seed ^ (seed >>> 15), seed | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
  save = () => true;
  say = async () => 0;
  journeyCard = async (_title, _summary, commit) => { if (commit) commit(); };
  delay = async ms => { if (battle) waitMs += ms; };
  run = fn => {
    if (followup) throw Error('Overlapping story continuations');
    restoreNativeBattleFormation();
    followup = fn;
  };
  fail = async () => { defeated = true; };
  resume();
  const routes = {
    13: [[SupplyArc, 'chapter14Complete'], [FastnessArc, 'fastnessSummitWon']],
    56: [[BarrowTrail, 'barrowTrailComplete'], [BarrowCovenant, 'covenantBattleWon']],
    59: [[TathlumHunt, 'tathlumHuntComplete'], [DarkRain, 'darkrainBearWon']],
    63: [[DinyarRecon, 'westcrownDeployed'], [IlniusFountain, 'ilniusPaladinSlain']],
  };

  function choose() {
    battle.target = battle.enemies.findIndex(e => e.hp > 0);
    if (policy === 'attack') return 'attack';
    const can = action => commands().some(c => c[0] === action) && NativeCombatUI.available(action);
    const ratio = id => hp[id] / STATS[id].hp;
    const ally = units.map(u => u.id).filter(id => !potionRefusal(id))
      .sort((a, b) => ratio(a) - ratio(b))[0];
    if (ally && ratio(ally) < .45) {
      battle.ally = ally;
      if (can('mend')) return 'mend';
      if (can('potion')) return 'potion';
    }
    return can('special') ? 'special' : 'attack';
  }

  const events = [];
  for (const [arc, goal] of routes[chapter]) {
    for (let i = 0; !quest[goal]; i++) {
      const id = arc.target()?.id;
      if (!id || i > 40) throw Error('Stalled on ' + goal + ' in ' + scene);
      await arc.interact(id);
      if (!battle) continue;
      if (battle.pendingInit) beginInitiative();
      if (!battle.reveal || battle.scripted) throw Error('Unsupported encounter ' + battle.kind);
      const current = battle;
      const firstDie = current.order.find(e => e.side === 'party' && e.index === 0).die;
      const startingHP = Object.fromEntries(units.map(u => [u.id, hp[u.id]]));
      const startingPotions = potions;
      let decisions = 0;
      waitMs = 0;
      await startInitiative(); // Includes the scripted Malix and Ilnius openings.
      while (battle) {
        if (!activeUnit() || battle.busy || ++decisions > 150) throw Error('Stalled in ' + battle.kind);
        await performActionImpl(choose());
      }
      if (!followup || errors.length) throw Error('Invalid aftermath for ' + current.kind);
      const knockedOut = units.some(({ id }) => startingHP[id] > 0 && hp[id] === 0 &&
        !(current.covenantJasonKilled && id === 'jason'));
      await followup();
      followup = null;
      events.push({
        kind: current.kind, firstDie, startingHP, startingPotions, defeated, knockedOut,
        decisions, rounds: current.round, waitMs, endingPotions: potions,
      });
      if (defeated) return events;
    }
  }
  if (!events.length || errors.length) throw Error('Invalid route from chapter ' + chapter);
  return events;
}

function runner(chapter) {
  if (!Object.hasOwn(checkpoints, chapter)) throw Error('Unknown checkpoint');
  const app = createSession({ primary: JSON.stringify(checkpoints[chapter]) });
  if (!app.evaluate('validateSave(Native.readSave(0))')) throw Error('Stale chapter ' + chapter + ' checkpoint');
  const play = app.evaluate('(' + trial.toString() + ')');
  return async (policy, seed) => {
    if (!['attack', 'skills'].includes(policy)) throw Error('Unknown policy');
    if (!Number.isSafeInteger(seed)) throw Error('Expected an integer seed');
    app.soundEffects.length = app.music.length = 0;
    return structuredClone(await play(chapter, policy, seed));
  };
}

async function measure(chapter, policy, trials) {
  if (!Number.isSafeInteger(trials) || trials < 1) throw Error('Expected a positive integer trial count');
  const play = runner(chapter);
  const encounters = [], faces = new Set();
  let wins = 0, decisions = 0, waitMs = 0;
  for (let seed = 1; seed <= trials; seed++) {
    const events = await play(policy, seed);
    faces.add(events[0].firstDie);
    events.forEach((event, index) => {
      // Three successive giant duels share an ID. Keep them separate by position.
      const row = encounters[index] ??= {
        kind: event.kind, reached: 0, defeats: 0, defeatsBeforeInput: 0, winsWithNewKO: 0,
      };
      if (row.kind !== event.kind) throw Error('Unexpected route change at ' + event.kind);
      row.reached++;
      if (event.defeated) {
        row.defeats++;
        row.firstLossSeed ??= seed;
        if (!event.decisions) {
          row.defeatsBeforeInput++;
          row.firstLossBeforeInputSeed ??= seed;
        }
      } else if (event.knockedOut) row.winsWithNewKO++;
    });
    if (events.at(-1).defeated) continue;
    wins++;
    for (const event of events) {
      decisions += event.decisions;
      waitMs += event.waitMs;
    }
  }
  return {
    checkpointChapter: Number(chapter), policy, trials, wins,
    winPercent: +(100 * wins / trials).toFixed(2),
    distinctFirstInitiativeRolls: faces.size,
    meanDecisionsOnWin: wins ? +(decisions / wins).toFixed(1) : null,
    meanBattleDelaySecondsOnWin: wins ? +(waitMs / 1000 / wins).toFixed(1) : null,
    encounters,
  };
}

async function main() {
  const trials = Number(process.argv[2] ?? 500);
  const rows = [];
  for (const chapter of Object.keys(checkpoints)) {
    for (const policy of ['attack', 'skills']) rows.push(await measure(chapter, policy, trials));
  }
  console.log(JSON.stringify({
    attack: 'Basic attacks against the first living enemy.',
    skills: 'Same target. Heal below 45% HP, including fallen allies when allowed. Otherwise spend available specials.',
    seeds: '1 through trial count, one continuous stream per attempt. No retries.',
    rows,
  }, null, 2));
}

if (require.main === module) main().catch(err => { console.error(err); process.exitCode = 1; });
module.exports = { runner, measure };
