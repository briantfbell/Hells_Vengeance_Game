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

async function defeatedSummit() {
  const app = createSession({primary});
  await app.run('(async()=>{' + [
    'let seed=48278;',
    'Math.random=()=>{seed=seed*16807%2147483647;return (seed-1)/2147483646;};',
    'resume();',
    'await chapterInteract("fastnessOppianFight");',
    'await key(4);',
    'for(let i=0;i<50&&battle;i++){',
    '  await until(()=>!battle||!battle.busy,"summit turn");',
    '  if(battle&&activeUnit())await chooseAction("attack",null,0);',
    '}',
    'await until(()=>dialog&&!battle,"loss");',
    'for(let i=0;i<10&&!dialog.choices;i++)await key(4);',
  ].join('\n')+'})()');
  assert.equal(app.evaluate('dialog.choices[1]'),'Rally and retry');
  assert.equal(app.evaluate('CORE.every(id=>!hp[id])'),true);
  return app;
}

async function retry(app,choice) {
  await app.run('(async()=>{await selectDialogueResponse('+choice+');await key(4);await pause();})()');
}

const other=JSON.stringify(require('./fixtures/checkpoint-chapter13-v15.json'));

test('memory Retry and Rally protect unreadable media until the same checkpoint returns',async()=>{
  for(const choice of [0,1]){
    const app=await defeatedSummit(),io=app.context.Native,read=io.readSave,write=io.writeSave;
    let writes=0;
    io.readSave=()=>{if(choice)throw Error('Read failed');return '';};
    io.writeSave=raw=>{writes++;return write(raw);};
    await retry(app,choice);
    const health=choice?11:1;
    assert.equal(app.evaluate('hp.freya'),health);
    assert.equal(app.evaluate('hp.jason'),choice?10:0);
    assert.match(app.evaluate('noticeText()'),/Autosave paused/);
    await app.run('(async()=>{await key(2);await pause();await key(8);await key(1);await key(4);})()');
    app.evaluate('Port.focusLost();Port.platformQuit()');
    assert.equal(app.files().primary,primary);
    assert.equal(writes,0);
    await app.run('(async()=>{for(const b of [7,1,1,1,4,6])await key(b);})()');
    assert.equal(JSON.parse(app.files().slots[1]).hp.freya,health);
    assert.equal(writes,0);
    io.readSave=read;
    app.setFiles(other,primary);
    assert.equal(app.evaluate('save(true)'),false);
    assert.equal(app.files().primary,other);
    assert.equal(writes,0);
    app.setFiles(primary,'');
    assert.equal(app.evaluate('save()'),true);
    assert.equal(writes,1);
    assert.equal(JSON.parse(app.files().primary).hp.freya,health);
    assert.equal(app.evaluate('checkpointError'),'');
    assert.equal(app.evaluate('errors.length'),0);
  }
});

test('Retry accepts a matching backup and sends a changed save to the menu for review',async()=>{
  const recovered=await defeatedSummit();
  recovered.setFiles('{',primary);
  await retry(recovered,0);
  assert.equal(recovered.evaluate('hp.freya'),1);
  assert.match(recovered.evaluate('noticeText()'),/backup/);
  assert.equal(recovered.files().primary,'{');
  const changed=await defeatedSummit();
  changed.setFiles(other,primary);
  await retry(changed,1);
  assert.match(changed.evaluate('dialog.lines.join(" ")'),/checkpoint changed/);
  await changed.run('dismiss()');
  assert.equal(changed.evaluate('mode'),'menu');
  assert.equal(changed.files().primary,other);
  assert.equal(changed.files().backup,primary);
});


test('only a readable matching primary can resume autosaves after a recovery',async()=>{
  const a=await defeatedSummit(),io=a.context.Native,read=io.readSave;
  io.readSave=()=>'';
  await retry(a,0);
  a.setFiles(other,primary);
  io.readSave=n=>n?read(n):'';
  assert.equal(a.evaluate('save(true)'),false,'even a matching backup cannot authorize replacing an unreadable primary');
  a.evaluate('resume()');
  assert.equal(a.evaluate('save(true)'),false,'an explicit reload cannot bypass the read failure');
  assert.equal(a.files().primary,other);
  assert.equal(a.files().backup,primary);
  io.readSave=read;
  assert.equal(a.evaluate('save(true)'),false,'a different healthy primary stays intact');
  a.evaluate('resume()');
  assert.equal(a.evaluate('scene'),JSON.parse(other).scene);
  assert.equal(a.evaluate('save(true)'),true);
  assert.equal(a.evaluate('checkpointError'),'');
  assert.equal(JSON.parse(a.files().primary).scene,JSON.parse(other).scene);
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

test('Rally with a matching backup but unreadable primary keeps manual saves independent',async()=>{
  const a=await defeatedSummit(),io=a.context.Native,read=io.readSave,write=io.writeSave;
  let writes=0;
  io.writeSave=raw=>{writes++;return write(raw);};
  a.setFiles(other,primary);
  io.readSave=n=>n?read(n):'';
  await retry(a,1);
  assert.equal(a.evaluate('hp.freya'),11);
  assert.equal(a.evaluate('save(true)'),false);
  assert.equal(writes,0);
  await a.run('(async()=>{for(const b of [8,7,1,1,1,4,6])await key(b);})()');
  assert.equal(JSON.parse(a.files().slots[1]).hp.freya,11);
  function checkLines(expected) {
    a.evaluate('Native.scope();Port.render()');
    const line=y=>a.drawing().filter(d=>d.op==='text' && d.args[1]===y).map(d=>d.args[2]);
    assert.deepEqual(line(380),[expected]);
    assert.deepEqual(line(401),[a.evaluate('checkpointError')]);
    assert.ok(expected.length<=54);
  }
  checkLines('Saved to Slot 1.');
  await a.run('key(1)');
  checkLines('X saves a slot. Loading needs the original checkpoint.');
  const slotWrite=io.writeSlot;
  io.writeSlot=()=>false;
  await a.run('key(6)');
  checkLines('Slot save failed. Check free space and launch.log.');
  io.writeSlot=slotWrite;
  await a.run('key(0)');
  for(const media of ['unreadable','different','restored']){
    if(media==='different')io.readSave=read;
    if(media==='restored')a.setFiles(primary,'');
    await a.run('key(4)');
    assert.equal(a.evaluate('overlay.kind'),'slot-load-confirm');
    await a.run('key(1)');a.evaluate('Port.render()');await a.run('key(4)');
    if(media!=='restored'){
      assert.equal(writes,0);
      assert.equal(a.files().primary,other);
      assert.equal(a.files().backup,primary);
      assert.equal(a.evaluate('overlay.kind'),'save-slots');
      checkLines('Load cancelled. Check the original checkpoint.');
      assert.match(a.evaluate('noticeText()'),/Autosave paused/);
    }
  }
  assert.equal(writes,1);
  assert.equal(a.files().backup,primary);
  assert.equal(JSON.parse(a.files().primary).hp.freya,11);
  assert.equal(a.evaluate('noticeText()'),'Loaded Slot 1.');
});
