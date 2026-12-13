'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter36-v38.json'),'utf8');function start(){const a=createSession({primary:fixture});a.evaluate('resume()');return a;}
test('unchanged fountain source preserves paired outings, source assignment and Remesiana return',async()=>{const source=fs.readFileSync(path.join(__dirname,'../../../art-test/egorian-fountain.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source));const a=start();a.evaluate('globalThis.NativeAuditStart=37');await a.run('runChecks()');assert.equal(a.evaluate('quest.remesianaFlorioLead'),true);const s=JSON.parse(a.files().primary);s.quest.egorianTailorAftermathSeen=false;assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false);assert.equal(a.evaluate('errors.length'),0);});
test('source fountain water animates and reduced mode suppresses its moving particles',()=>{const a=start();a.evaluate("setScene('egorian_fountain',328,344);Port.render()");assert.ok(a.drawing().some(d=>d.op==='box'&&d.args[4]==='#b9d2d9'&&d.args[5]>0));a.evaluate('reduce.matches=true;Port.render()');assert.ok(!a.drawing().some(d=>d.op==='box'&&d.args[4]==='#b9d2d9'));});

test('both Remesiana landings use the boards and retain exits from older saves',async()=>{
 for(const [chapter,file,count] of [[2,'checkpoint-v2.json',5],[37,'checkpoint-chapter36-v38.json',6]]){
  const a=createSession({primary:fs.readFileSync(path.join(__dirname,'fixtures',file),'utf8')});
  a.evaluate(`globalThis.NativeAuditStart=${chapter};globalThis.NativeAuditEnd=${chapter};
   const atHarbor=chapterInteract;let landing;
   chapterInteract=async function(id,...args){
    await atHarbor(id,...args);
    if(id==='voyageLand'||id==='egorianDepartForRemesiana')landing=JSON.stringify(capture());
   };`);
  await a.run('runChecks()');
  const base=JSON.parse(a.evaluate('landing'));
  const positions=()=>JSON.parse(a.evaluate('JSON.stringify(units.map(u=>[u.x,u.y]))'));
  function restore(position){
   a.setFiles(JSON.stringify({...base,position}),'');a.evaluate('units=[];resume()');
   assert.deepEqual(positions()[0],[position.x,position.y]);
   assert.equal(new Set(positions().map(String)).size,count);
   assert.ok(a.evaluate('units.slice(1).every(u=>passable(u.x,u.y,[]))'));
  }
  function walk(route){
   for(const d of route){
    assert.ok(a.evaluate('beginWalkDirection('+'UDLR'.indexOf(d)+')'));
    a.evaluate('updateWalking(.2)');
    assert.equal(new Set(positions().map(String)).size,count);
   }
  }
  restore(base.position);
  assert.deepEqual(positions(),[[520,280],[488,248],[536,312],[456,248],[600,344],[488,184]].slice(0,count));
  assert.ok(a.evaluate('!passable(520,344)&&!passable(584,312)&&!passable(600,248)'));
  walk('DRDRDRRRD');assert.deepEqual(positions()[0],[600,344]);
  walk('ULLLULULU');assert.deepEqual(positions()[0],[520,280]);
  // A leader saved on either side of the pier keeps the exact tile and
  // can walk back to deck level without pulling companions onto the water.
  for(const [x,y,route] of [[504,344,'RRRRR'],[600,264,'LLLLL'],[584,312,'LL']]){
   restore({x,y});walk(route);assert.ok(a.evaluate('units.every(u=>passable(u.x,u.y,[]))'));
  }
 }
});

test('companions clear the narrow turn around Florio at a walk and at a run',()=>{
 const primary=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter37-v39.json'),'utf8');
 for(const [x,y,route,run,fps] of [
  [536,184,'L'.repeat(9)+'UU'+'L'.repeat(19)+'R'.repeat(19)+'DD'+'R'.repeat(9),false,60],
  [600,344,'ULLLULULUUU'+'U'.repeat(4)+'L'.repeat(8)+'UU'+'L'.repeat(19),true,30]
 ]){
  const saved=JSON.stringify({...JSON.parse(primary),position:{x,y}});
  const a=createSession({primary:saved});
  a.evaluate('resume()');if(run)a.evaluate('Port.press(5)');
  for(const d of route){
   assert.ok(a.evaluate('beginWalkDirection('+'UDLR'.indexOf(d)+')'));
   assert.ok(a.evaluate('(()=>{for(let i=0;i<20&&units[0].step;i++)Port.tick(1/'+fps+');return !units[0].step})()'));
  }
  a.evaluate('for(let f=0;f<'+fps*3+';f++)Port.tick(1/'+fps+')');
  assert.ok(a.evaluate('units.every(u=>!u.step&&Math.hypot(u.x-units[0].x,u.y-units[0].y)<=128)'));
  assert.equal(a.files().primary,saved);
 }
});
