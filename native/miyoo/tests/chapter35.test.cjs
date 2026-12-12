'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter34-v36.json'),'utf8');function start(){const a=createSession({primary:fixture});a.evaluate('resume()');return a;}
test('original Arego exit source preserves envoy terms, closing gate, teleport and reports',async()=>{const source=fs.readFileSync(path.join(__dirname,'../../../art-test/arego-exit.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source.replace('return {install,load,mapImage','return {nativeStage:()=>({sealStart,escapeStart}),install,load,mapImage')));const a=start();a.evaluate('globalThis.NativeAuditStart=35');await a.run('runChecks()');assert.equal(a.evaluate('quest.aregoReportsSent'),true);const s=JSON.parse(a.files().primary);s.quest.aregoGateSealed=false;assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false);assert.equal(a.evaluate('errors.length'),0);});
test('sealed gate uses original alternate background and no moving lava',()=>{const a=start();a.evaluate("quest.aregoGateSealed=true;setScene('arego_inferno_gate',328,296);Port.render()");assert.ok(a.drawing().some(d=>d.op==='background'&&d.args[0]==='arego-inferno-gate-sealed'));assert.ok(!a.drawing().some(d=>d.op==='box'&&d.args[4]==='#f69547'));});

test('the sealing floor and the final sparks stay behind the company',async()=>{
 const a=start();
 await a.run("(async()=>{await chapterInteract('aregoIntervention');await chapterInteract('aregoNegotiateExit');await walkNear('aregoSealPortal');await key(4);await until(()=>!!AregoExit.nativeStage().sealStart,'sealing');})()");
 const frame=a.evaluate('(ms)=>{clock=(AregoExit.nativeStage().sealStart.at+ms)/1000;Port.render();}');
 const ember=d=>d.op==='box'&&d.args[4]==='#ffca5b';
 let alpha=0;
 for(const time of [150,500,900,1020]){
  frame(time);
  const ops=a.drawing();
  const floor=ops.findIndex(d=>d.op==='crop'&&d.args[0]==='arego-inferno-gate-sealed');
  const first=ops.findIndex(d=>d.op==='blit'),flare=ops.findIndex(ember);
  assert.ok(floor>0&&floor<flare&&flare<first,'dissolve precedes both sparks and actors at '+time);
  assert.ok(ops[floor].args[7]>alpha);
  alpha=ops[floor].args[7];
  assert.ok(ops.some(d=>d.op==='blit'&&d.args[0]==='chapter-32-world-128'),'Visperthul remains on the field');
  assert.ok(ops.some(d=>d.op==='blit'&&d.args[0]==='walking'),'company remains on the field');
 }
 a.evaluate('reduce.matches=true;Port.render()');
 assert.ok(!a.drawing().some(d=>ember(d)||d.op==='crop'&&d.args[0]==='arego-inferno-gate-sealed'));
 a.evaluate('reduce.matches=false;resume();Port.tick(2);Port.render()');
 assert.ok(!a.drawing().some(ember));
 assert.ok(!a.evaluate('quest.aregoGateSealed'));
});
