'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter6-v8.json'),'utf8');function start(){const a=createSession({primary:fixture});a.evaluate('resume()');return a;}
test('complete ChurchArc source runs with the same targeted chapter entry used on ARM',async()=>{
 const source=fs.readFileSync(path.join(__dirname,'../../../art-test/church-assault.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source.replace('return {ritualPose,soloFlank','return {nativeStage:()=>({breachBeat,ritualBeat,collapseStart,assassinStrike,dedicationEpoch,trackMarks,breachDuration,collapseDuration,strikeDuration}),ritualPose,soloFlank')));
 const a=start();a.evaluate('globalThis.NativeAuditStart=7');await a.run('runChecks()');assert.equal(a.evaluate('quest.chapter7Complete'),true);assert.equal(a.evaluate('inventory.equipped.jamal'),'mantis_blades');assert.equal(a.evaluate('errors.length'),0);
 const saved=JSON.parse(a.files().primary);saved.quest.churchRenovationPaid=false;assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(saved))+')'),false);
});
test('real church support cannot kill, Allamar channels, and her wolf vanishes on defeat',async()=>{
 const a=start();a.evaluate(`battle={kind:'church_entry',round:1,enemies:[{id:'church_acolyte',name:'Acolyte',hp:3,max:18}],busy:false};`);await a.run('ChurchArc.support()');assert.equal(a.evaluate('battle.enemies[0].hp'),1);
 a.evaluate(`battle={kind:'church_allamar',round:2,enemies:[{id:'allamar',name:'Allamar',hp:20,max:65},{id:'celestial_wolf',name:'Wolf',hp:24,max:24}],busy:false};`);await a.run('ChurchArc.enemyPreparation(battle.enemies[0])');assert.equal(a.evaluate('battle.enemies[0].hp'),25);a.evaluate('battle.enemies[0].hp=0;ChurchArc.dismissSummons(battle)');assert.equal(a.evaluate('battle.enemies[1].hp'),0);
});
test('ruined sanctuary precedes conversion and the hospice shares the Longacre theme',()=>{
 const a=start();a.evaluate(`quest.chapter7=true;quest.mantisTraining=true;scene='church_asmodeus';Port.render()`);assert.ok(a.drawing().some(d=>d.op==='background'&&d.args[0]==='church-broken'));a.evaluate('quest.churchConverted=true;Port.render()');assert.ok(a.drawing().some(d=>d.op==='background'&&d.args[0]==='church_asmodeus'));
 const expected={gate_watch:'gate_watch',church_watch:'church_watch',escape_jail:'escape_jail',
  gramel_gate:'gate_watch',longacre_church:'church_watch',execution_square:'execution_square',
  longacre_square:'longacre_square',rohalendi_hospice:'longacre_square',church_entry:'ambient'};
 for(const [location,cue] of Object.entries(expected)){
  a.evaluate('scene='+JSON.stringify(location));
  assert.equal(a.evaluate('nativeMusicCue()'),cue,location);
 }
});

test('enlarged Freya leaves all four enemy HP readouts visible in the header',async()=>{
 const a=start();await a.run(`(async()=>{quest.chapter7=true;setScene('church_hall',328,312);run(()=>ChurchArc.interact('hallFight'));await chapterDismiss();battle.reveal=false;Port.render();})()`);
 const tags=a.drawing().filter(d=>d.op==='text'&&d.args[1]===24&&d.args[2].includes('/'));assert.equal(tags.length,4);for(const tag of tags){assert.ok(tag.args[0]>=8);assert.ok(tag.args[0]+tag.args[2].length*11<=632);}assert.ok(a.drawing().some(d=>d.op==='blit'&&d.args[0]==='chapter-7-combat-giant'));
});

test('Riley’s touch holds J’Mal for the sanctuary opener and leaves his health readable',async()=>{
 const a=start();
 a.evaluate(`quest.chapter7=quest.churchLoadout=quest.hallCleared=quest.resurrectionBroken=true;
  setScene('church_sanctuary',328,312);inventory=Inventory.equip(inventory,quest,'jamal','kukri');`);
 await a.run("ChurchArc.interact('sanctuaryFight')");
 a.evaluate('battle.reveal=false');
 const before=a.evaluate('JSON.stringify(capture())');
 function frame(t,visible){
  a.evaluate(`clock=${t};Native.scope();Port.render()`);
  const draws=a.drawing(),texts=draws.filter(d=>d.op==='text').map(d=>d.args);
  const label=texts.find(r=>r[2]==='PARALYZED');
  assert.equal(!!label,visible);
  if(visible){
   assert.ok(label[0]>=148&&label[1]>164&&label[1]+14<185);
   assert.ok(texts.some(r=>r[1]===308&&r[0]===125&&r[2]===a.evaluate("hp.jamal+'/'+STATS.jamal.hp")));
  }
  return draws.filter(d=>d.op==='blit'&&d.args[0]==='parity-combat-church-weapons'&&d.args[1]<100).map(d=>d.args);
 }
 const held=frame(0,true);
 assert.equal(held.length,1);
 for(const t of [.55,1.1,1.68,2.2])assert.deepEqual(frame(t,true),held);
 a.evaluate('reduce.matches=true');
 const ink=()=>a.drawing().filter(d=>d.op==='radial'||d.op==='box'&&['#80beed','#dcffff'].includes(d.args[4]));
 frame(.1,true);const resting=ink();assert.ok(resting.length>10);
 frame(.75,true);assert.deepEqual(ink(),resting);
 assert.equal(a.evaluate('JSON.stringify(capture())'),before);
 a.evaluate('reduce.matches=false;battle.round=2');
 assert.notDeepEqual(frame(.55,false),held);
 a.evaluate('battle.round=1;hp.jamal=0');frame(.55,false);
 a.evaluate("hp.jamal=12;battle.paralyzed=null");frame(.55,false);
});
