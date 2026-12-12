'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
const fixture=name=>fs.readFileSync(path.join(__dirname,'fixtures',name),'utf8');
const value=(app,expression)=>JSON.parse(app.evaluate('JSON.stringify('+expression+')'));
function session(file='checkpoint-chapter6-v8.json',reduced=false,seed=48278){
 const app=createSession({primary:fixture(file),preferences:JSON.stringify({version:1,music:50,effects:100,reduced})});
 app.evaluate(`resume();let presentation74Seed=${seed};Math.random=()=>{presentation74Seed=presentation74Seed*16807%2147483647;return(presentation74Seed-1)/2147483646;};`);
 return app;
}
async function church(reduced=false){
 const app=session(undefined,reduced);
 await app.run("(async()=>{for(const id of ['churchArcRoad','missingRemains','followChurchTracks','breachChurch','entryFight'])await chapterInteract(id);})()");
 return app;
}
async function partyTurn(app){await app.run("(async()=>{if(battle.reveal)await key(4);await until(()=>!battle.busy&&!taskBusy&&!!activeUnit(),'v74 actual party turn');})()");}
function frame(app,expression='Port.render()'){app.evaluate('Native.scope();'+expression);return structuredClone(app.drawing());}
const textRows=calls=>calls.filter(c=>c.op==='text').map(c=>c.args);
const dieRows=calls=>calls.filter(c=>c.op==='blit'&&c.args[0]==='dice'||c.op==='text'&&c.args[1]>=85&&c.args[1]<430&&/^\d+$/.test(c.args[2]));

test('saved reduced motion holds real initiative and Attack dice static while normal reveal still moves',async()=>{
 const reduced=await church(true),order=reduced.evaluate('JSON.stringify(battle.order)'),early=dieRows(frame(reduced));
 await reduced.run('delay(200,true)');
 assert.deepEqual(dieRows(frame(reduced)),early,'initiative displays stored dice immediately without bounce, slide or face cycling');
 assert.equal(reduced.evaluate('JSON.stringify(battle.order)'),order);
 assert.ok(!textRows(reduced.drawing()).some(row=>row[2]==='Rolling...'));
 await partyTurn(reduced);
 await reduced.run("(async()=>{await selectCombatCommand(commands().findIndex(row=>row[0]==='attack'));await key(4);await key(4);await until(()=>!!currentRoll(),'v74 real attack roll');})()");
 const before=value(reduced,'rollFx'),a=frame(reduced,'drawNativeRoll()');
 await reduced.run('delay(80,true)');
 const b=frame(reduced,'drawNativeRoll()');
 assert.deepEqual(b,a,'the complete native roll panel is static');
 assert.deepEqual(value(reduced,'rollFx'),before,'rendering retains the authoritative roll');
 assert.deepEqual(value(reduced,'nativeDicePose(rollFx,.033,0)'),{face:before.values[0],x:0,y:0,rolling:false});
 assert.equal(before.rollingFor,.08);assert.equal(before.duration,.20);
 const normal=await church(false),normalA=dieRows(frame(normal));await normal.run('delay(200,true)');
 assert.notDeepEqual(dieRows(frame(normal)),normalA,'normal-motion reveal keeps its approved animation');
 assert.equal(reduced.evaluate('errors.length'),0);assert.equal(normal.evaluate('errors.length'),0);
});

test('real reduced healing and armored Freya attacks hold source poses while impact and stock commit once',async()=>{
 const app=await church(true);await partyTurn(app);
 const healing=[];app.context.record74Healing=phase=>healing.push({phase,calls:structuredClone(app.drawing())});
 app.evaluate("const presentation74Pause=pause;pause=async()=>{await presentation74Pause();if(battle?.animation?.type==='potion'){Native.scope();drawAction();record74Healing(actionPhase());}};");
 const before=app.evaluate('hp.freya=STATS.freya.hp-5');
 const stock=app.evaluate('potions');await app.run("chooseAction('potion','freya')");
 const visible=healing.flatMap(row=>row.calls.filter(c=>c.op==='blit'&&c.args[0]==='effects'));
 assert.ok(visible.length>=2);for(const call of visible){assert.equal(call.args[3],384);assert.equal(call.args[7],166);}
 assert.equal(app.evaluate('potions'),stock-1);assert.ok(app.evaluate('hp.freya')>before);assert.ok(app.evaluate('hp.freya<=STATS.freya.hp'));
 const plate=session('checkpoint-chapter21-v23.json',true,48294),poses=[];
 await plate.run("(async()=>{for(const id of ['excruciationLeave','excruciationCharges','excruciationFollow','excruciationNoble','excruciationFight'])await chapterInteract(id);if(battle.reveal)await key(4);await until(()=>!battle.busy&&!taskBusy&&!!activeUnit(),'v74 source plate turn');})()");
 plate.context.record74Plate=()=>poses.push(structuredClone(plate.drawing()));
 plate.evaluate("const presentation74PlatePause=pause;pause=async()=>{await presentation74PlatePause();if(battle?.animation?.actor.id==='freya'&&battle.animation.type==='attack'){Native.scope();drawCombatActor(battle.animation.actor);record74Plate();}};");
 await plate.run("chooseAction('attack')");
 const bank=plate.evaluate('NATIVE_ART.plateCombat.atlas'),cell=plate.evaluate('NATIVE_ART.plateCombat.cell');
 const actual=poses.flatMap(calls=>calls.filter(c=>c.op==='blit'&&c.args[0]===bank));assert.ok(actual.length>=2);
 for(const call of actual)assert.equal(call.args[3],cell,'constant .55 source phase retains plate frame one');
 assert.equal(app.evaluate('errors.length'),0);assert.equal(plate.evaluate('errors.length'),0);
});

test('long real Vokadus initiative names fit separate columns and keep full names in semantic details',async()=>{
 const app=session('checkpoint-chapter46-v48.json',false,48318);
 await app.run("(async()=>{for(const id of ['paleLeaveSalon','paleMeetGuests','paleMysterio','paleMeetQueen','paleChallenge','paleSummonArmor','paleDuel'])await chapterInteract(id);})()");
 const before=app.evaluate('JSON.stringify(capture())'),order=app.evaluate('JSON.stringify(battle.order)');
 for(const wait of [0,2200]){
  if(wait)await app.run('delay('+wait+',true)');
  const calls=textRows(frame(app));
  for(const row of calls.filter(row=>row[0]>=104&&row[0]<=124&&row[1]>=85&&row[1]<430))assert.ok(row[0]+(row[2].length-1)*11+16<333,JSON.stringify(row));
  assert.ok(!calls.some(row=>row[1]===36),'initiative suppresses underlying enemy HP tags');
 }
 assert.ok(textRows(app.drawing()).some(row=>row[2]==='Vokadus'));
 assert.ok(value(app,'NativeCombatUI.inspectionRows()').some(row=>row.text.includes('Hellknight Vokadus Fex')));
 assert.equal(app.evaluate('JSON.stringify(capture())'),before);assert.equal(app.evaluate('JSON.stringify(battle.order)'),order);
 assert.equal(app.evaluate("NativeCombatUI.initiativeName({name:'An extremely long companion name'},null,true)").length,18);
 assert.ok(app.evaluate("NativeCombatUI.initiativeName({name:'An extremely long companion name'},null,true)").endsWith(' (DOWN)'));
});

test('spent Smoke is visibly depleted and dimmed while live command geometry remains unchanged',async()=>{
 const app=await church();await partyTurn(app);
 const before=textRows(frame(app));assert.ok(before.some(row=>row[2]===' [1]'&&row[3]===app.evaluate('UI.value')));
 await app.run("(async()=>{await chooseAction('smoke');for(let i=0;i<25;i++){await until(()=>!battle.busy&&!taskBusy&&!!activeUnit(),'v74 JMal after smoke');if(activeUnit().id==='jamal')break;await chooseAction('guard');}})()");
 assert.equal(app.evaluate("activeUnit().id==='jamal'&&quest.smokeUsed&&!NativeCombatUI.available('smoke')"),true);
 const after=textRows(frame(app)),smoke=after.find(row=>row[2].includes('Smoke bomb'));
 assert.equal(smoke[3],app.evaluate('UI.muted'));assert.ok(after.some(row=>row[1]===smoke[1]&&row[2]===' [0]'&&row[3]===app.evaluate('UI.muted')));
 const state=app.evaluate('JSON.stringify(capture())');
 for(let i=0;i<20;i++){await app.run('key(3)');assert.notEqual(app.evaluate('commands()[battle.control.index][0]'),'smoke');}
 assert.equal(app.evaluate('JSON.stringify(capture())'),state);
});

test('live tactics and initiative precede bounded history with gold labels, cyan values and ivory prose',async()=>{
 const app=await church();await partyTurn(app);await app.run('key(1)');
 app.evaluate('for(let i=0;i<16;i++)NativeCombatUI.record("History marker "+i)');
 const state=app.evaluate('JSON.stringify(capture())'),rows=value(app,'NativeCombatUI.inspectionRows()'),index=name=>rows.findIndex(row=>row.text===name);
 assert.ok(index('SELECTED COMMAND')<index('CURRENT ENEMY PLANS'));
 assert.ok(index('CURRENT ENEMY PLANS')<index('INITIATIVE ORDER'));
 assert.ok(index('INITIATIVE ORDER')<index('RECENT COMBAT'));
 assert.equal(rows.filter(row=>row.text.includes('History marker')).length,12);
 assert.ok(!rows.some(row=>row.text.includes('History marker 3 ')));
 await app.run('key(9)');
 const visible=textRows(frame(app));
 assert.ok(visible.some(row=>row[2]==='SELECTED COMMAND'&&row[3]===app.evaluate('UI.label')));
 assert.ok(visible.some(row=>row[2]==='CURRENT ENEMY PLANS'&&row[3]===app.evaluate('UI.label')));
 assert.ok(visible.some(row=>row[2].includes('Guard -')&&row[3]===app.evaluate('UI.value')));
 assert.ok(visible.some(row=>row[2].includes('halve damage')&&row[3]===app.evaluate('UI.text')));
 assert.equal(app.evaluate('JSON.stringify(capture())'),state);assert.equal(app.evaluate('errors.length'),0);
});

test('menu overlays suppress the underlying world footer without shifting the map or changing state',()=>{
 const app=session('checkpoint-chapter3-v6.json');
 const regular=frame(app);assert.ok(textRows(regular).some(row=>row[1]===460));
 const state=app.evaluate('JSON.stringify(capture())');app.evaluate('Port.press(6);Port.release(6)');
 const opened=frame(app);assert.ok(!textRows(opened).some(row=>row[1]===460));
 assert.ok(opened.some(c=>c.op==='background'&&c.args[1]===40));
 assert.equal(app.evaluate('JSON.stringify(capture())'),state);
});

test('thin HP gauges use clamped widths and a shape cue for low health without touching source state',()=>{
 const app=session(),state=app.evaluate('JSON.stringify(capture())');
 const low=frame(app,'drawCombatHPBar(320,329,86,1,40,true)');
 const fill=low.find(c=>c.op==='box'&&c.args[4]==='#e8a17a'&&c.args[3]===3);
 assert.ok(fill&&fill.args[2]>=1);assert.ok(textRows(low).some(row=>row[2]==='!'));
 const zero=frame(app,'drawCombatHPBar(320,329,86,0,40,true)');assert.equal(zero.filter(c=>c.op==='box').length,1,'downed health keeps an empty track');
 const full=frame(app,'drawCombatHPBar(10,58,84,100,40,false)');
 assert.ok(full.filter(c=>c.op==='box').every(c=>c.args[0]>=8&&c.args[0]+c.args[2]<=632));
 assert.equal(app.evaluate('JSON.stringify(capture())'),state);
});

test('source-scripted condition badges keep hidden enemy health private and preserve their numeric-free labels',async()=>{
 const app=session('checkpoint-chapter24-v26.json');
 await app.run("(async()=>{for(const id of ['senaraSewers','sewerRendezvous','sewerGuild','daggersScout','daggersStrike'])await chapterInteract(id);})()");
 assert.equal(app.evaluate("typeof battle.script.enemyStatus"),'function');
 const state=app.evaluate('JSON.stringify(capture())'),calls=frame(app);
 assert.ok(textRows(calls).some(row=>row[2].includes('ON WATCH')));
 assert.ok(!calls.some(c=>c.op==='box'&&c.args[1]<250&&c.args[3]===3&&c.args[4]==='#453643'),'script conditions do not reveal an enemy HP gauge');
 assert.equal(app.evaluate('JSON.stringify(capture())'),state);assert.equal(app.evaluate('errors.length'),0);
});

test('actual New Game confirmation hides lead-selection text while retaining its background and Cancel-default recovery safeguard',async()=>{
 const app=session('checkpoint-ui-v73.json');
 await app.run("(async()=>{await key(8);for(let i=0;i<4;i++)await key(1);await key(4);await key(1);await key(4);})()");
 assert.equal(app.evaluate('mode'),'selection');
 assert.ok(textRows(frame(app)).some(row=>row[2]==='CHOOSE YOUR LEAD'),'the normal selection heading remains available');
 const state=app.evaluate('JSON.stringify(capture())');await app.run('key(4)');
 assert.equal(app.evaluate('overlay.kind'),'new-game-confirm');assert.equal(app.evaluate('overlay.index'),0);
 const files=app.files(),calls=frame(app),rows=textRows(calls);
 assert.ok(!rows.some(row=>row[2]==='CHOOSE YOUR LEAD'||row[0]===186&&row[1]===85),'confirmation has no clipped selection heading or character title');
 assert.ok(!calls.some(call=>call.op==='blit'&&call.args[0]==='portraits'),'covered selection art is not repainted beneath the modal');
 assert.ok(calls.some(call=>call.op==='box'&&call.args[0]===0&&call.args[1]===0&&call.args[2]===640&&call.args[3]===480&&call.args[4]==='#0b1018'),'the existing selection background remains');
 assert.ok(rows.some(row=>row[2]==='START NEW GAME?'));
 assert.equal(app.evaluate('JSON.stringify(capture())'),state);await app.run('key(4)');
 assert.equal(app.evaluate('overlay'),null);assert.equal(app.evaluate('mode'),'selection');assert.deepEqual(app.files(),files);
 assert.ok(textRows(frame(app)).some(row=>row[2]==='CHOOSE YOUR LEAD'),'cancelling restores normal lead selection');
 assert.equal(app.evaluate('errors.length'),0);
});
