'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createSession } = require('../test-node.cjs');
const checkpoint = require('./fixtures/checkpoint-chapter57-v59.json');

const companions = ['freya', 'jamal', 'reese', 'draymus'];
async function enterMalix(freyaHP) {
  const state = structuredClone(checkpoint);
  for (const id of companions) state.hp[id] = 0;
  state.hp.freya = freyaHP;
  state.hp.guapo = 9; // Absent from this chapter.
  const a = createSession({ primary: JSON.stringify(state) });
  assert.equal(a.evaluate('validateSave(Native.readSave(0))'), true);
  a.evaluate(`
    Math.random=(()=>{let seed=48329;return()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646;};})();
    resume();
  `);
  const resources = () => a.evaluate('JSON.stringify({uses,mendUses,potions,inventory})');
  const before = resources();
  await a.run(`(async () => {
    await chapterInteract('covenantArrive');
    await chapterInteract('covenantParley');
    await chapterInteract('covenantBattle');
  })()`);
  assert.equal(a.evaluate('battle?.kind === "barrow_malix" && battle.reveal'), true);
  assert.equal(a.evaluate('hp.jason'), state.hp.jason);
  assert.equal(a.evaluate('hp.guapo'), state.hp.guapo);
  assert.equal(resources(), before);
  return a;
}

test('a valid Jason-only checkpoint can survive the fatal spell and defeat Malix', async () => {
  const a = await enterMalix(0);
  for (const id of companions) {
    assert.equal(a.evaluate(`hp.${id}`), a.evaluate(`STATS.${id}.hp`), id);
  }
  await a.run(`(async () => {
    await key(4);
    await until(() => !battle || !battle.busy, 'fatal opening resolves');
  })()`);
  assert.equal(a.evaluate('hp.jason'), 0);
  assert.equal(a.evaluate('!!(battle?.covenantJasonKilled && activeUnit())'), true);
  await a.run('fightCovenantChecks()');
  assert.equal(a.evaluate('quest.covenantBattleWon && hp.jason === 0 && errors.length === 0'), true);
});

test('even one standing companion keeps the original wounds before Malix', async () => {
  const a = await enterMalix(1);
  assert.equal(a.evaluate('hp.freya'), 1);
  for (const id of companions.slice(1)) assert.equal(a.evaluate(`hp.${id}`), 0, id);
});
