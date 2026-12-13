'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createSession } = require('../test-node.cjs');
const primary = JSON.stringify(require('./fixtures/checkpoint-chapter13-v15.json'));
function start(initial={}) {
  const app = createSession({primary,...initial});
  app.evaluate('let seedForRolls=48285; Math.random=()=>{seedForRolls=seedForRolls*16807%2147483647;return (seedForRolls-1)/2147483646;};resume()');
  return app;
}
function key(app,b) { app.evaluate('Port.press('+b+');Port.release('+b+')'); }
function selectQuickDice(app) {
  for (const b of [8,7,0,0]) key(app,b);
  assert.equal(app.evaluate('overlay.kind'),'storage-home');
  app.evaluate('Native.scope();NativeStorageMenu.draw()');
  const labels = app.drawing().filter(call=>call.op==='text').map(call=>call.args);
  assert.ok(labels.some(row=>row[2]==='Quick dice'));
  assert.ok(labels.some(row=>row[2].includes('Reduced motion takes priority')));
  for (const [x,y,label] of labels) assert.ok(x+label.length*11<=630 && y+20<=468,label);
}

test('Quick dice is opt-in and persists through Settings & Saves without rewriting saves or v1 preferences', () => {
  for (const music of [0,25,50,75,100]) {
    const preferences=JSON.stringify({version:1,music,effects:100-music,reduced:music===25});
    const app=start({preferences,preferencesBackup:'old',slots:{1:primary},previous:primary});
    const before=app.files();
    assert.equal(app.evaluate('NativeStorageMenu.quickDice()'),false);
    selectQuickDice(app);
    key(app,4);
    assert.deepEqual(app.files(),{...before,quickDice:'true'});
    const restored=start(app.files());
    assert.equal(restored.evaluate('NativeStorageMenu.quickDice()'),true);
    assert.equal(restored.evaluate('muted'),music===0);
    assert.equal(restored.evaluate('reduce.matches'),music===25);
    assert.equal(restored.audioState.musicPercent,music);
    assert.equal(restored.audioState.effectsPercent,100-music);
    selectQuickDice(restored);
    key(restored,2);
    assert.deepEqual(restored.files(),{...before,quickDice:'false',quickDiceBackup:'true'});
    key(restored,3);
    assert.equal(restored.evaluate('NativeStorageMenu.quickDice()'),true);
    key(restored,1); key(restored,4);
    assert.equal(restored.evaluate('overlay.kind'),'pause');
  }
});

test('Quick dice rejects malformed inputs, recovers its last valid value and reports a failed write', () => {
  for (const invalid of ['','true\0','true\n','"true"','1','TRUE','null','true'+' '.repeat(4096)]) {
    const app=start({quickDice:invalid});
    assert.equal(app.evaluate('NativeStorageMenu.quickDice()'),false);
  }
  const app=start({quickDice:'bad',quickDiceBackup:'true'}), host=app.context.Native;
  assert.equal(app.evaluate('NativeStorageMenu.quickDice()'),true);
  for (const bad of ['true',1,null,undefined,{}]) assert.equal(host.writeQuickDice(bad),false);
  assert.equal(host.writeQuickDice(false,true),false);
  assert.throws(()=>host.readQuickDice(false));
  assert.equal(host.writeQuickDice(false),true);
  assert.equal(app.files().quickDiceBackup,'true');
  app.evaluate('NativeStorageMenu.init()');
  selectQuickDice(app);
  host.writeQuickDice=()=>{throw Error('storage unavailable');};
  key(app,4);
  assert.equal(app.evaluate('NativeStorageMenu.quickDice()'),true);
  assert.match(app.evaluate('notice'),/session only/);
  assert.equal(app.files().quickDice,'false');
});

test('ordinary combat only, with story, scripted, initiative and reduced-motion timings intact', async () => {
  const app=start({quickDice:'true'});
  const timing=()=>[app.evaluate('rollFx.rollingFor'),app.evaluate('rollFx.duration')];
  await app.run("rollDice('Outside combat',20)");
  assert.deepEqual(timing(),[.52,1.05]);
  await enterMine(app);
  await app.run("rollDice('Attack',20)");
  assert.deepEqual(timing(),[.16,.49]);
  await app.run("damage([2,6,0],'Damage')");
  assert.deepEqual(timing(),[.26,.59]);
  assert.equal(await app.run("storyRoll('Story',17,5,'Fixed')"),22);
  assert.deepEqual(timing(),[.52,1.05]);
  for (const flag of ['scripted','reveal']) {
    app.evaluate('battle.'+flag+'=true');
    await app.run("rollDice('Guarded',20)");
    assert.deepEqual(timing(),[.52,1.05]);
    app.evaluate('battle.'+flag+'=false');
  }
  app.evaluate('reduce.matches=true');
  await app.run("rollDice('Reduced',20)");
  assert.deepEqual(timing(),[.08,.20]);
});

async function enterMine(app) {
  await app.run("(async()=>{for(const id of ['supplyRoad','supplyBrief','mineRoad','mineSurvey','mineFight']) await chapterInteract(id);await key(4);await until(()=>!battle.busy,'first turn');})()");
}

test('pause freezes an active roll, changing the option applies next roll, busy presses do not queue', async () => {
  const app=start();
  await enterMine(app);
  await app.run(`(async()=>{
    const act=performActionImpl;
    let commands=0;
    performActionImpl=async action=>{commands++;return act(action);};
    await key(4);await key(4);await until(()=>!!currentRoll(),'rolling');
    const first=rollFx;
    await key(8);
    const frozen=clock;
    for(const b of [7,0,0,4])await key(b);
    for(let n=0;n<45;n++)await pause();
    check(clock===frozen&&rollFx===first&&first.duration===1.05,'active roll stayed frozen');
    check(NativeStorageMenu.quickDice(),'quick selected');
    await key(8);
    for(let n=0;n<7;n++)await key(4);
    await until(()=>!battle.busy,'one action complete');
    check(commands===1,'no second command');
    await rollDice('Next',20);
    check(rollFx.duration===.49,'next roll uses the new option');
  })()`);
});

test('Continue with muted audio keeps the chosen pace and the same settled dice',async()=>{
  const first=start({preferences:JSON.stringify({version:1,music:0,effects:0,reduced:false})});
  selectQuickDice(first);key(first,4);
  const saved=first.files();
  assert.equal(saved.quickDice,'true');
  for(const quickDice of ['true','false']){
    const app=start({...saved,quickDice});
    assert.equal(app.audioState.musicMuted,true);
    assert.equal(app.audioState.effectsPercent,0);
    await enterMine(app);
    app.evaluate('Math.random=()=>.4');
    for(const [sides,count,expected,line] of [[20,1,12,'9 + 3 = 12'],[6,2,9,'3 + 3 + 3 = 9']]){
      const roll='rollDice("Test",'+sides+','+count+',3)';
      assert.equal(await app.run(roll),expected);
      const [tumble,duration]=app.evaluate('[rollFx.rollingFor,rollFx.duration]');
      assert.equal(tumble,quickDice==='true'?(sides===20 ? .16 : .26):.52);
      assert.equal(Math.round(1000*(duration-tumble)),quickDice==='true'?330:530);
      app.evaluate('Native.scope();drawNativeRoll()');
      const values=app.drawing().filter(c=>c.op==='text').map(c=>c.args[2]);
      assert.ok(values.includes(line));
      assert.equal(values.filter(v=>v===(sides===20?'9':'3')).length,count);
    }
    assert.equal(app.files().quickDice,quickDice);
  }
});

test('Quick dice reports each enemy hit or miss at contact for at least the original hold',async()=>{
  for(const quickDice of ['false','true']){
    const app=start({quickDice});
    await enterMine(app);
    await app.run(`(async()=>{
      battle.turn=battle.order.findIndex(row=>row.side==='enemy');battle.busy=true;
      const e=Initiative.actor(battle.order[battle.turn],units,battle.enemies);
      const write=log;let reports=[];log=s=>{write(s);reports.push({s,at:clock,contact:!!battle.animation});};
      for(const hit of [false,true]){
        reports=[];Math.random=()=>hit ? .999 : 0;e.actedRound=0;
        const target=units.find(u=>u.id===e.intent.target),before=hp[target.id];
        await enemyStrike(e,epoch);
        check(reports.length===1&&lastLog===reports[0].s,'one enemy result');
        check(reports[0].contact===NativeStorageMenu.quickDice(),'only Quick dice moves the log to impact');
        check(clock-reports[0].at>=.22&&clock-reports[0].at<.27,'full result window');
        check((hp[target.id]<before)===hit,'HP matches contact');
        check(!battle.animation&&battle.busy,'whole animation before input');
        Port.render();
      }
    })()`);
    assert.equal(app.evaluate('errors.length'),0);
  }
});

test('the seeded two-chapter button replay preserves rolls, cue order, HP and both saves', async () => {
  async function replay(quickDice) {
    const app=start({quickDice}),attacks=new Set();
    app.context.markAttack=()=>attacks.add(app.soundEffects.length);
    app.evaluate(`const rolls=[], actualRoll=rollDice;
      rollDice=async (...args)=>{
        if(args[1]===20&&!args[5]&&battle?.order?.length&&!battle.scripted&&!battle.reveal)markAttack();
        const total=await actualRoll(...args);
        rolls.push([rollFx.label,rollFx.values,total]);
        return total;
      };`);
    await app.run('(async()=>{await runChapterFourteenChecks();await runChapterFifteenChecks();})()');
    const {primary,backup}=app.files();
    return {clock:app.evaluate('clock'),attacks,state:{primary,backup,sounds:app.soundEffects,rolls:app.evaluate('JSON.stringify({rolls,hp})')}};
  }
  const normal=await replay('false'),quick=await replay('true');
  assert.ok(quick.clock<normal.clock);
  assert.ok(normal.attacks.size>0);
  assert.deepEqual(quick.attacks,normal.attacks);
  const sounds=normal.state.sounds.map((cue,i)=>normal.attacks.has(i)?'dice-short':cue);
  assert.deepEqual(quick.state,{...normal.state,sounds});
});

test('the next ordinary throw clears old results while recent hits retain 400 ms',async()=>{
 for(const [quick,reduced,settle] of [[false,false,.52],[true,false,.16],[false,true,.08]]){
  const app=start({quickDice:String(quick)});
  await enterMine(app);
  app.evaluate('reduce.matches='+reduced);
  await app.run(`(async()=>{
   floatingTexts=[];
   flash(units[0],'MISS');
   const first=floatingTexts[0];
   await delay(250);
   flash(units[0],'-5');
   const second=floatingTexts[1];
   const now=clock;
   await rollDice('Next turn',20);
   globalThis.timing=[first.start,first.until,second.start,second.until,now,second.second];
  })()`);
  const [a,b,c,d,now,separate]=app.evaluate('timing');
  assert.ok(separate);
  assert.ok(Math.abs(b-Math.min(a+.85,Math.max(a+.4,now+settle)))<1e-5);
  assert.ok(Math.abs(d-Math.max(c+.4,now+settle))<1e-5);
 }
});

test('a flank with no intervening roll respects the 400 ms floor and leaves its own damage up',async()=>{
 for(const low of [false,true]){
  const app=start();
  await enterMine(app);
  app.evaluate('reduce.matches='+low);
  await app.run(`(async()=>{
   floatingTexts=[];
   flash(units[0],'MISS');
   const previous=floatingTexts[0];
   await delay(250);
   const enemy=battle.enemies[0];
   await animateAction({id:'cimri'},enemy,'attack',true,()=>{
    globalThis.contactResult=[previous.until-previous.start,floatingTexts.includes(previous)];
    flash(enemy,'-4');
   });
  })()`);
  const [life,visible]=app.evaluate('contactResult');
  assert.ok(Math.abs(life-.4)<1e-6);
  assert.equal(visible,low);
  assert.ok(app.evaluate("floatingTexts.some(f=>f.value==='-4'&&Math.abs(f.until-f.start-.85)<1e-6)"));
 }
});
