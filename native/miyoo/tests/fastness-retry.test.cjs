'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {createSession} = require('../test-node.cjs');
const primary = fs.readFileSync(__dirname + '/scenarios/fastness-summit-v88.json','utf8');

test('the one-HP summit checkpoint can be retried normally or rallied through the parapet', async () => {
  const app = createSession({primary});
  app.evaluate(fs.readFileSync(__dirname + '/fastness-retry.js','utf8'));
  await app.run('checkFastnessRetry()');
  assert.equal(JSON.parse(app.files().primary).quest.fastnessSummitWon,true);
  assert.equal(app.evaluate('errors.length'),0);
});

test('Rally checks the saved party total, not the defeated party, and raises only low health', () => {
  const app = createSession({primary});
  app.evaluate('resume()');
  const s = JSON.parse(primary);
  const available = app.evaluate('canRally');
  const kind = s.scene;
  assert.equal(app.evaluate('CORE.reduce((sum,id)=>sum+STATS[id].hp,0)'),210);
  app.evaluate('for(const id of CORE)hp[id]=0');
  s.hp.freya=23;
  s.hp.jamal=30;
  assert.equal(available(kind,s),false);
  s.hp.jamal=29;
  assert.equal(available(kind,s),true);
  assert.equal(available('temple',s),false);
  assert.equal(available(kind,{...s,scene:'fastness_gallery'}),false);
  assert.equal(available(kind,{...s,quest:{...s.quest,chapter15Complete:true}}),false);
  assert.equal(available(kind,null),false);
  const source=JSON.stringify(s);
  const replay=createSession({primary:source});
  replay.evaluate('resume("fastness_summit")');
  assert.deepEqual(JSON.parse(replay.evaluate('JSON.stringify(hp)')),
    {freya:23,jamal:29,jason:10,draymus:8,guapo:9,reese:8});
  assert.equal(replay.files().primary,source);
});

test('the rally offer is confined to the ten linked Supply and Fastness fights', () => {
  const app = createSession({primary});
  app.evaluate('resume()');
  const available = app.evaluate('canRally');
  const s = JSON.parse(primary);
  for(const kind of ['supply_mines','supply_cult','supply_fort','fastness_gate','fastness_hall','fastness_chapel',
    'fastness_study','fastness_landing','fastness_gallery','fastness_summit','fastness_tower_base','church_entry','tathlum_giant_duel']){
    s.scene=({supply_mines:'kantaria_mines',supply_cult:'lamashtu_grotto',supply_fort:'kantaria_perimeter'})[kind]||kind;
    app.evaluate('scene='+JSON.stringify(s.scene));
    assert.equal(available(kind,s),!['fastness_tower_base','church_entry','tathlum_giant_duel'].includes(kind),kind);
  }
});
