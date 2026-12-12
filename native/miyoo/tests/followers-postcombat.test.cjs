'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createSession} = require('../test-node.cjs');

const roster = ['freya', 'jamal', 'jason', 'draymus', 'guapo', 'reese'];
const fixture = name => fs.readFileSync(path.join(__dirname, 'fixtures', name), 'utf8');
const value = (app, expression) => JSON.parse(app.evaluate('JSON.stringify(' + expression + ')'));
function session(name, seed = 48285) {
  const app = createSession({primary: fixture(name)});
  app.evaluate(`resume();let followerMotionSeed=${seed};Math.random=()=>{followerMotionSeed=followerMotionSeed*16807%2147483647;return(followerMotionSeed-1)/2147483646;};`);
  return app;
}
async function interact(app, id) { await app.run('chapterInteract(' + JSON.stringify(id) + ')'); }

// Use actual accessible tiles and D-pad presses. The test never sets unit/trail
// coordinates or changes the story state to simulate a repaired formation.
function farthestRoute(app) {
  return value(app, `(()=>{
    const first=[units[0].x,units[0].y], queue=[{point:first,buttons:[]}], seen=new Set([first.join(',')]);
    for(let at=0;at<queue.length;at++)for(let button=0;button<4;button++){
      const delta=WALK_DIRECTIONS[button], point=[queue[at].point[0]+delta[0],queue[at].point[1]+delta[1]],key=point.join(',');
      if(!seen.has(key)&&passable(...point)){seen.add(key);queue.push({point,buttons:[...queue[at].buttons,button]});}
    }
    return queue[queue.length-1];
  })()`);
}
function sampleFormation(app) {
  return value(app, `(()=>{
    const first=[units[0].x,units[0].y],queue=[first],seen=new Set([first.join(',')]);
    for(let at=0;at<queue.length;at++)for(const delta of WALK_DIRECTIONS){
      const point=[queue[at][0]+delta[0],queue[at][1]+delta[1]],key=point.join(',');
      if(!seen.has(key)&&passable(...point)){seen.add(key);queue.push(point);}
    }
    return {scene,lead,units:units.map(unit=>{
      const point=unit.step?[unit.step.tx,unit.step.ty]:[unit.x,unit.y];
      return {id:unit.id,x:unit.x,y:unit.y,point,passable:passable(...point),connected:seen.has(point.join(','))};
    })};
  })()`);
}
function settle(app) { app.evaluate('for(let frame=0;frame<20;frame++)Port.tick(.1)'); }
function movementObservation(app) {
  assert.equal(app.evaluate("mode==='game'&&!battle&&!taskBusy&&!dialog&&!journey&&!overlay"), true);
  settle(app);
  const initial = sampleFormation(app), positions = new Map(initial.units.map(unit => [unit.id, new Set([unit.x + ',' + unit.y])]));
  const before = app.evaluate('JSON.stringify({quest,hp,uses,potions,mendUses,inventory,progression})');
  let steps = 0;
  for (let leg = 0; leg < 2; leg++) {
    const route = farthestRoute(app);
    assert.ok(route.buttons.length >= 10, 'the source walk area provides a long route for the rear companion');
    for (const button of route.buttons) {
      app.evaluate(`Port.press(${button});Port.release(${button});for(let frame=0;frame<6;frame++)Port.tick(.04);`);
      assert.equal(app.evaluate('!!units[0].step'), false, 'each real D-pad step reaches its tile');
      for (const unit of value(app, 'units.map(unit=>({id:unit.id,x:unit.x,y:unit.y}))')) positions.get(unit.id).add(unit.x + ',' + unit.y);
      steps++;
    }
  }
  settle(app);
  assert.equal(app.evaluate('JSON.stringify({quest,hp,uses,potions,mendUses,inventory,progression})'), before,
    'walking changes no story flags, health, resources, equipment or progression');
  assert.equal(app.evaluate('errors.length'), 0);
  return {initial, final: sampleFormation(app), steps, moved: Object.fromEntries([...positions].map(([id, seen]) => [id, seen.size > 1]))};
}
function assertFollowing(observed, expected, label) {
  assert.deepEqual(observed.initial.units.map(unit => unit.id).sort(), [...expected].sort(), label + ': the source roster stays exact');
  assert.equal(new Set(observed.initial.units.map(unit => unit.id)).size, expected.length, label + ': companions are unique');
  for (const phase of ['initial', 'final']) for (const unit of observed[phase].units) {
    assert.ok(unit.passable && unit.connected, `${label}: ${unit.id} occupies the leader's walkable component ${phase}, got ${JSON.stringify(unit)}`);
  }
  for (const id of expected) assert.equal(observed.moved[id], true, label + ': ' + id + ' follows actual sustained D-pad movement');
  assert.ok(observed.steps >= 20);
}

let supplyRun;
async function supplyObservations() {
  if (supplyRun) return supplyRun;
  supplyRun = (async () => {
    const app = session('checkpoint-chapter13-v15.json'), results = {};
    for (const id of ['supplyRoad','supplyBrief','mineRoad','mineSurvey','mineFight']) await interact(app,id);
    await app.run("chapterFight('supply_mines')");
    assert.equal(app.evaluate('quest.mineDefendersCleared'),true);
    results.mines = movementObservation(app);
    assert.equal(app.evaluate('save(true)'), true);
    results.mineCheckpoint = app.files().primary;
    await interact(app, 'secureMines');
    for (const id of ['cultRoad','locateCult','cultFight']) await interact(app,id);
    await app.run("chapterFight('supply_cult')");
    assert.equal(app.evaluate('quest.cultDefeated'),true);
    results.cult = movementObservation(app);
    for (const id of ['destroyCult','tradeRoad','observeTrade','strikeMerchant','strikeCaptain']) await interact(app,id);
    assert.equal(app.evaluate('quest.merchantStruck&&quest.captainStruck&&!battle'),true);
    results.docks = movementObservation(app);
    for (const id of ['perimeterRoad','observeFort','isolateFort','perimeterFight']) await interact(app,id);
    await app.run("chapterFight('supply_fort')");
    assert.equal(app.evaluate('quest.perimeterCleared'),true);
    results.fort = movementObservation(app);
    return results;
  })();
  return supplyRun;
}

for (const [key,label] of [['mines','mine defenders'],['cult','cult defenders'],['fort','perimeter garrison']]) {
  test('all six companions resume walking after the actual ' + label + ' combat', async () => {
    const observed = await supplyObservations();
    assertFollowing(observed[key], roster, label);
  });
}

test('the noncombat supply docks retain all six moving companions after their original disappear/reappear scenes', async () => {
  const observed = await supplyObservations();
  assertFollowing(observed.docks, roster, 'supplier docks');
});

test('a real post-mine checkpoint resumes its victory and a moving six-person party without replaying combat', async () => {
  const observed = await supplyObservations(), app = createSession({primary:observed.mineCheckpoint});
  assert.equal(app.evaluate('validateSave(' + JSON.stringify(observed.mineCheckpoint) + ')'),true);
  app.evaluate('resume()');
  assert.equal(app.evaluate("quest.mineDefendersCleared&&!battle&&scene==='kantaria_mines'"),true);
  assertFollowing(movementObservation(app), roster, 'post-mine checkpoint restore');
});

test('Valor Fastness keeps its source six-person return formation moving after the real gate battle', async () => {
  const app = session('checkpoint-chapter14-v16.json',48286);
  for (const id of ['fastnessRoad','fastnessMuster','fastnessCharge']) await interact(app,id);
  await app.run("chapterFight('fastness_gate')");
  assert.equal(app.evaluate('quest.fastnessGateCleared&&!battle'),true);
  assertFollowing(movementObservation(app), roster, 'Fastness gate');
});

test('post-combat restoration preserves the four-person South Road assignment instead of adding absent companions', async () => {
  const app = session('checkpoint-chapter16-v18.json',48288);
  for (const id of ['southRoadDeparture','southRoadScout','southRoadInfantry']) await interact(app,id);
  await app.run("chapterFight('south_road_infantry')");
  assert.equal(app.evaluate('quest.roadInfantryCleared&&!battle'),true);
  assertFollowing(movementObservation(app), ['freya','jason','draymus','reese'], 'four-person road escort');
});
