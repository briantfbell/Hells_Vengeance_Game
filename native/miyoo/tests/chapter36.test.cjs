'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter35-v37.json'),'utf8');function start(){const a=createSession({primary:fixture});a.evaluate('resume()');return a;}
test('original public discharge source preserves lost powers, solo crowd, Zara and reunion',async()=>{const source=fs.readFileSync(path.join(__dirname,'../../../art-test/egorian-discharge.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source.replace('return {install,load,mapImage','return {nativeStage:()=>({strike,throwsAt,helmetEpoch,freyaFront,freyaBack,servant}),install,load,mapImage')));const a=start();a.evaluate('globalThis.NativeAuditStart=36');await a.run('runChecks()');assert.equal(a.evaluate('quest.egorianDischargeComplete'),true);const s=JSON.parse(a.files().primary);s.quest.egorianZaraStoppedCrowd=false;assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false);assert.equal(a.evaluate('errors.length'),0);});
test('civilian front/back/left art keeps its anchor and Jason has no mending or maximize commands',()=>{const a=start();a.evaluate("quest.egorianJasonBack=true;quest.egorianFreyaDischarged=true;uses.jason=0;mendUses=0;applyProgression();setScene('egorian_discharge_square',328,192);sprite('freya',320,240,'left')");const world=a.drawing().find(d=>d.op==='blit'&&d.args[0]==='chapter-36-civilian-world');assert.ok(world);assert.equal(world.args[1]+world.args[5]/2,320);a.evaluate("quest.egorianDischargeHome=true;setScene('egorian_hotel_barato',328,232);startBattle(0,false,{kind:'civilian-audit',enemies:[{id:'kantaria_guard',name:'Guard',hp:20,max:20}]});battle.reveal=null;battle.scripted=true;battle.scriptActor='jason';Port.render()");assert.ok(a.drawing().some(d=>d.op==='blit'&&d.args[0]==='chapter-36-combat-civilian'));assert.equal(a.evaluate("commands().some(c=>c[0]==='mend'||c[0]==='maximize')"),false);assert.equal(a.evaluate('SPECIAL.jason.uses'),0);assert.equal(a.evaluate('Inventory.hasFreyaPlate(quest)'),false);});
test('Freya crosses the square in her plain dress and stands still at each stop',async()=>{
 const a=start();
 await a.run("(async()=>{for(const id of ['egorianJasonReturns','egorianHearDischarge','egorianGoToKeep'])await chapterInteract(id);})()");
 const before=a.evaluate('JSON.stringify(capture())'),steps=new Set();
 const frame=(dir,anim)=>{
  a.evaluate("Native.scope();sprite('freya',320,240,'"+dir+"',"+anim+")");
  const [name,x,y,sx,sy,width]=a.drawing().find(d=>d.op==='blit').args;
  assert.equal(name,'chapter-36-civilian-world');
  assert.equal(width,64);assert.equal(y,181);assert.ok(Math.abs(x+32-320)<=1);
  return sx+'/'+sy;
 };
 for(const dir of ['up','down','left','right']){
  a.evaluate('reduce.matches=false');
  const idle=frame(dir,null);
  for(const t of [0,.2])steps.add(frame(dir,t));
  steps.add(idle);
  for(const t of [.1,.3])assert.equal(frame(dir,t),idle);
  a.evaluate('reduce.matches=true');
  for(const t of [0,.2])assert.equal(frame(dir,t),idle);
 }
 assert.equal(steps.size,12);
 assert.equal(a.evaluate('JSON.stringify(capture())'),before);
 assert.equal(a.evaluate('errors.length'),0);
});
