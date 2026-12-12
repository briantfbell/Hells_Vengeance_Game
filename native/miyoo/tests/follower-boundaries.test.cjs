'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createSession} = require('../test-node.cjs');

// These are lifecycle boundaries, independent of the normal-controller route
// regressions in followers-postcombat.test.cjs. Read the expected world poses
// before the installed bridge calls the shared combat engine.
const fixture = fs.readFileSync(path.join(__dirname, 'fixtures/checkpoint-chapter13-v15.json'), 'utf8');
const value = (app, expression) => JSON.parse(app.evaluate('JSON.stringify(' + expression + ')'));
const poses = 'units.map(u=>({id:u.id,x:u.x,y:u.y,dir:u.dir,anim:u.anim,step:u.step}))';
async function mineBattle() {
  const app = createSession({primary:fixture});
  app.evaluate(`resume();let boundarySeed=48285;Math.random=()=>{boundarySeed=boundarySeed*16807%2147483647;return(boundarySeed-1)/2147483646;};
    let boundaryExpected=[];const boundaryStart=startBattle;
    startBattle=(...args)=>{boundaryExpected=units.map(u=>({id:u.id,x:u.step?.sx??u.x,y:u.step?.sy??u.y,dir:u.dir,anim:u.anim,step:null}));return boundaryStart(...args);};`);
  await app.run("(async()=>{for(const id of ['supplyRoad','supplyBrief','mineRoad','mineSurvey','mineFight'])await chapterInteract(id);})()");
  assert.equal(app.evaluate('battle?.kind'), 'supply_mines');
  return app;
}

test('active combat keeps its arena pose and does not write a world checkpoint', async () => {
  const app = await mineBattle(), arena = value(app, poses), before = app.files().primary;
  assert.notDeepEqual(arena, value(app, 'boundaryExpected'));
  app.evaluate('paintParty()');
  assert.deepEqual(value(app, poses), arena);
  assert.equal(app.evaluate('save(true)'), false);
  assert.equal(app.files().primary, before);
  assert.deepEqual(value(app, poses), arena);
});

test('aftermath restores the committed world formation once and clears stale motion', async () => {
  const app = await mineBattle(), expected = value(app, 'boundaryExpected');
  app.evaluate('battle=null;path=[[8,8]];held=15;keys.add(2);paintParty()');
  assert.deepEqual(value(app, poses), expected);
  assert.deepEqual(value(app, '({path,held,keys:[...keys]})'), {path:[],held:0,keys:[]});
  // A later legitimate world move cannot be rewound by another repaint.
  app.evaluate('units[0].x+=16;paintParty()');
  assert.equal(app.evaluate('units[0].x'), expected[0].x+16);
});

test('an explicit same-scene source reseed owns its complete new formation', async () => {
  const app = await mineBattle();
  app.evaluate("battle=null;seedParty(312,184,'right')");
  const expected = value(app, poses);
  app.evaluate('paintParty()');
  assert.deepEqual(value(app, poses), expected);
  assert.equal(app.evaluate('restoreNativeBattleFormation()'), false);
});

test('a source scene transition owns its replacement actors and placement', async () => {
  const app = await mineBattle();
  app.evaluate("battle=null;setScene('lamashtu_grotto',312,184,'left')");
  const expected = value(app, poses);
  app.evaluate('paintParty()');
  assert.deepEqual(value(app, poses), expected);
  assert.equal(app.evaluate('scene'), 'lamashtu_grotto');
  assert.equal(app.evaluate('restoreNativeBattleFormation()'), false);
});

test('an epoch change discards a pending formation permanently', async () => {
  const app = await mineBattle(), arena = value(app, poses);
  app.evaluate('battle=null;epoch++;paintParty()');
  assert.deepEqual(value(app, poses), arena);
  app.evaluate('epoch--;paintParty()');
  assert.deepEqual(value(app, poses), arena);
});

test('actual defeat restores world placement before its dialogue and retry reseeds the checkpoint', async () => {
  const app = await mineBattle(), expected = value(app, 'boundaryExpected'), checkpoint = app.files().primary;
  const beforeEpoch = app.evaluate('epoch');
  assert.equal(app.evaluate('for(const unit of units)hp[unit.id]=0;initiativeDefeat()'), true);
  assert.deepEqual(value(app, poses), expected);
  assert.equal(app.files().primary, checkpoint, 'the defeat boundary cannot overwrite the last checkpoint');
  await app.run('chapterDismiss()');
  assert.equal(app.evaluate('epoch'), beforeEpoch+1);
  assert.equal(app.evaluate('!!battle||!!dialog||!!journey||taskBusy'), false);
  assert.equal(app.evaluate('units.every(u=>passable(u.x,u.y))'), true);
  assert.deepEqual(value(app, 'units.map(u=>u.id).sort()'), value(app, '[...partyRoster()].sort()'));
  const retried = value(app, poses);
  app.evaluate('paintParty()');
  assert.deepEqual(value(app, poses), retried, 'no abandoned-combat pose leaks through retry');
  assert.equal(app.evaluate('errors.length'), 0);
});

test('removed actors stay removed and same-id replacement actors keep source placement', async () => {
  const app = await mineBattle(), expected = value(app, 'boundaryExpected');
  app.evaluate("battle=null;units=units.filter(u=>u.id!=='jamal');units=units.map(u=>u.id==='reese'?{id:'reese',x:328,y:200,dir:'left',anim:9,step:null}:u);paintParty()");
  assert.equal(app.evaluate("units.some(u=>u.id==='jamal')"), false);
  assert.deepEqual(value(app, poses), expected.filter(u=>u.id!=='jamal').map(u=>u.id==='reese'?{id:'reese',x:328,y:200,dir:'left',anim:9,step:null}:u));
});

test('combat begun during walking restores the last committed grid cell', async () => {
  const app = await mineBattle();
  app.evaluate('battle=null;paintParty();const boundaryDirection=WALK_DIRECTIONS.findIndex(d=>passable(units[0].x+d[0],units[0].y+d[1]));Port.press(boundaryDirection);Port.tick(.06);Port.release(boundaryDirection)');
  assert.ok(app.evaluate('units[0].step&&units[0].step.p>0&&units[0].step.p<1'));
  const expected = value(app, 'units.map(u=>({id:u.id,x:u.step?.sx??u.x,y:u.step?.sy??u.y,dir:u.dir,anim:u.anim,step:null}))');
  app.evaluate("startBattle(0,false,{kind:'boundary_probe',enemies:[{id:'kantaria_guard',name:'Guard',hp:10,max:10}]});battle=null;paintParty()");
  assert.deepEqual(value(app, poses), expected);
  for (const unit of value(app, poses)) {
    assert.equal(unit.x%16, 8);
    assert.equal(unit.y%16, 8);
    assert.equal(unit.step, null);
  }
});

test('repeated initialization of active combat retains the original world formation', async () => {
  const app = await mineBattle(), expected = value(app, 'boundaryExpected');
  app.evaluate("installNativeBattleMotion();startBattle(0,false,{kind:'boundary_repeated',enemies:[{id:'kantaria_guard',name:'Guard',hp:10,max:10}]});battle=null;paintParty()");
  assert.deepEqual(value(app, poses), expected);
  assert.equal(app.evaluate('errors.length'), 0);
});
