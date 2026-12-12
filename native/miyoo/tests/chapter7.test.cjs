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
