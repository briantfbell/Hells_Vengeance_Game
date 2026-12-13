'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter17-v19.json'),'utf8');function start(){const a=createSession({primary:fixture});a.evaluate('resume()');return a;}
test('Egorian arrival source and complete input audit preserve custody, supplies and Falco welcome',async()=>{const source=fs.readFileSync(path.join(__dirname,'../../../art-test/egorian-arrival.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source.replace('return {install,load,mapImage','return {nativeStage:()=>({custodyWalkStarted,custodyWalkDuration}),install,load,mapImage')));const a=start();a.evaluate('globalThis.NativeAuditStart=18');await a.run('runChecks()');assert.equal(a.evaluate('quest.egorianArrivalComplete&&quest.oppianDelivered'),true);assert.equal(a.evaluate('errors.length'),0);});
test('Corrine takes the south gate after the temple and leaves an occupied gate clear on resume',async()=>{
 const a=start(),guide=app=>app.evaluate('worldActorFootprints().find(n=>n.id==="corrine")?.x');
 for(const id of ['egorianApproach','egorianSalute','egorianCross','egorianHandover','egorianEnterTemple','egorianSupply']){
  await a.run("chapterInteract('"+id+"')");
  assert.equal(guide(a),undefined);
 }
 await a.run("chapterInteract('egorianLeaveTemple')");
 assert.equal(guide(a),328);
 const raw=JSON.parse(a.files().primary);
 raw.position={x:328,y:360};
 const b=createSession({primary:JSON.stringify(raw)});
 b.evaluate('resume()');
 assert.equal(guide(b),376);
 assert.equal(b.evaluate('nearPoint().id'),'egorianThorntown');
 await b.run('key(2)');
 assert.equal(b.evaluate('units[0].x'),312);
 assert.equal(guide(b),376);
 await b.run('key(4)');
 assert.match(b.evaluate('dialog.speaker'),/Corrine/);
 await b.run('chapterDismiss()');
 assert.equal(b.evaluate('scene'),'egorian_manor');
 assert.equal(guide(b),undefined);
});

test('Tria uses a stable front questgiver frame and arrival rejects skipping the prisoner handover',()=>{const a=start();a.evaluate("setScene('egorian_manor',328,312);Port.render()");const m=a.evaluate('NATIVE_ART.npcs.tria'),first=a.drawing().find(d=>d.op==='blit'&&d.args[0]===m.atlas&&d.args[4]===m.row*m.cell);assert.ok(first);a.evaluate('Port.tick(1.2);Port.render()');assert.deepEqual(a.drawing().find(d=>d.op==='blit'&&d.args[0]===m.atlas&&d.args[4]===m.row*m.cell),first);const raw=JSON.parse(a.files().primary);raw.quest.egorianTempleSupplied=true;assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(raw))+')'),false);});
