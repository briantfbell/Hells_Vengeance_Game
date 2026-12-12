'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {createSession}=require('../test-node.cjs');
const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter43-v45.json'),'utf8');
function start(){const a=createSession({primary:fixture});a.evaluate('Math.random=(()=>{let seed=48315;return()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646;};})();resume()');return a;}

test('source farm encounter, timed burn and Egorian return preserve progression and checkpoint guards',async()=>{
 const file=path.join(__dirname,'../../../art-test/sethic-farm.js'),source=fs.readFileSync(file,'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');
 assert.ok(compiled.includes(source.replace('return {install,load,mapImage','return {nativeStage:()=>({burn,burnDuration}),install,load,mapImage')));
 const provenance=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/provenance.json'),'utf8'));
 assert.equal(provenance.inputs['art-test/sethic-farm.js'],crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'));
 const a=start();a.evaluate('globalThis.NativeAuditStart=44');await a.run('runChecks()');
 assert.equal(a.evaluate('quest.sethicFarmComplete&&quest.sethicFarmDestroyed&&quest.sethicHogsDriven'),true);
 assert.equal(a.evaluate('NATIVE_ART.npcs.devil_hog.frames'),3);
 assert.equal(a.evaluate('NATIVE_ART.enemies.devil_hog.attackFrames'),true);
 assert.equal(a.evaluate('errors.length'),0);
 const saved=JSON.parse(a.files().primary);
 for(const flag of ['egorianVasvionChosen','sethicFarmReached','sethicFarmSurveyed','sethicHogsDriven','sethicFarmDestroyed']){
  saved.quest[flag]=false;
  assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(saved))+')'),false,flag+' is required before completion');
  saved.quest[flag]=true;
 }
});

test('farm gates destruction, resumes surveyed pens and draws source burn alpha and smoke through NativeCanvas',async()=>{
 const a=start();
 assert.equal(await a.run("SethicFarm.interact('farmDestroy')"),false);
 await a.run("chapterInteract('farmLeaveSalon')");
 assert.equal(await a.run("SethicFarm.interact('farmDestroy')"),false);
 await a.run("chapterInteract('farmSurveyPens')");
 assert.equal(await a.run("SethicFarm.interact('farmDestroy')"),false);
 assert.equal(a.evaluate('!!quest.sethicFarmDestroyed'),false);
 assert.equal(a.evaluate('save(true)'),true);a.evaluate('resume()');
 assert.equal(a.evaluate("SethicFarm.target().id==='farmHogsFight'&&SethicFarm.npcs().length===3"),true);
 await a.run("(async()=>{await chapterInteract('farmHogsFight');check(!save(true),'farm combat cannot serialize');await chapterFight('sethic_hogs');await walkNear('farmDestroy');await key(4);await until(()=>SethicFarm.nativeStage().burn?.token===epoch&&performance.now()-SethicFarm.nativeStage().burn.at>300,'farm source burn midpoint');Port.render();})()");
 assert.equal(a.evaluate('!!quest.sethicFarmDestroyed'),false);
 const crop=a.drawing().find(d=>d.op==='crop'&&d.args[0]==='sethic-farm-ruins');
 assert.ok(crop,'source ruin foreground is drawn during burn');
 assert.deepEqual(crop.args.slice(1,7),[0,40,0,0,640,400]);
 assert.ok(crop.args[7]>0&&crop.args[7]<255,'ruin foreground fades before completion');
 assert.ok(a.soundEffects.includes('fire'));
 await a.run('chapterDismiss()');
 assert.equal(a.evaluate("quest.sethicFarmDestroyed&&SethicFarm.nativeStage().burn===null&&SethicFarm.mapImage().nativeScene==='sethic-farm-ruins'"),true);
 a.evaluate('Port.render()');
 assert.ok(a.drawing().some(d=>d.op==='background'&&d.args[0]==='sethic-farm-ruins'));
 assert.equal(a.drawing().filter(d=>d.op==='box'&&['#81808c','#e48945'].includes(d.args[4])).length,12);
 assert.equal(a.evaluate('save(true)'),true);a.evaluate('resume()');
 assert.equal(a.evaluate("quest.sethicFarmDestroyed&&SethicFarm.target().id==='farmLeaveRuins'"),true);
 assert.equal(a.evaluate('errors.length'),0);
});
