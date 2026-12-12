'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { runner, measure } = require('../../../scripts/campaign-pressure.cjs');

test('supply wounds and supplies carry into Fastness, then reset on the next trial', async () => {
  const play = runner(13);
  const events = await play('skills', 1);
  assert.equal(events.length, 10);
  assert.equal(events[0].kind, 'supply_mines');
  assert.equal(events.at(-1).kind, 'fastness_summit');
  assert.ok(events.every(e => !e.defeated && e.waitMs > 0 && e.decisions > 0));
  assert.ok(events.at(-1).startingPotions < events[0].startingPotions);
  assert.ok(Object.values(events.at(-1).startingHP).includes(0));
  for (let i = 1; i < events.length; i++) {
    assert.equal(events[i].startingPotions, events[i - 1].endingPotions);
  }
  await play('attack', 90);
  assert.deepEqual(await play('skills', 1), events);
});

test('all initiative faces appear and every failed attempt counts exactly once', async () => {
  const result = await measure(13, 'attack', 100);
  assert.equal(result.distinctFirstInitiativeRolls, 20);
  assert.ok(result.wins < result.trials);
  let reached = result.trials;
  for (const row of result.encounters) {
    assert.equal(row.reached, reached);
    reached -= row.defeats;
  }
  assert.equal(result.wins, reached);
  const lost = result.encounters.find(row => row.defeatsBeforeInput);
  assert.ok(lost);
  const retry = await runner(13)('attack', lost.firstLossBeforeInputSeed);
  assert.equal(retry.at(-1).kind, lost.kind);
  assert.equal(retry.at(-1).decisions, 0);
  assert.equal(retry.at(-1).defeated, true);
});

test('the late routes include the fatal spell, every solo duel and the Ilnius party split', async () => {
  const barrow = await runner(56)('skills', 1);
  assert.equal(barrow.at(-1).kind, 'barrow_malix');
  assert.equal(barrow.at(-1).knockedOut, false, 'scripted death is excluded from combat losses');
  const hunt = await runner(59)('skills', 1);
  assert.deepEqual(hunt.map(e => Object.keys(e.startingHP)), [['freya'], ['freya'], ['freya'], ['reese']]);
  const dinyar = await runner(63)('skills', 1);
  assert.deepEqual(dinyar.map(e => e.kind),
    ['dinyar_watch', 'dinyar_parnoneryx', 'ilnius_archons', 'ilnius_paladin']);
  assert.ok('freya' in dinyar[1].startingHP);
  assert.ok(!('freya' in dinyar[2].startingHP) && 'draymus' in dinyar[2].startingHP);
});
