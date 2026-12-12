'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {createSession}=require('../test-node.cjs');
const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter45-v47.json'),'utf8');
function start(){const a=createSession({primary:fixture});a.evaluate('resume()');return a;}
async function enterBattle(a){await a.run("(async()=>{await chapterInteract('nicoloLeaveSalon');await chapterInteract('nicoloMeet');await chapterInteract('nicoloFight');})()");}
test('original Nicolo source, reveal, opening wound, supported combat and rescue survive the button audit',async()=>{
 const source=fs.readFileSync(path.join(__dirname,'../../../art-test/nicolo-arc.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');
 assert.ok(compiled.includes(source.replace('return {install,load,mapImage','return {nativeStage:()=>({ambushRevealEpoch,ready,strike}),install,load,mapImage')));
 const provenance=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/provenance.json'),'utf8'));assert.equal(provenance.inputs['art-test/nicolo-arc.js'],crypto.createHash('sha256').update(source).digest('hex'));
 const a=start();a.evaluate('globalThis.NativeAuditStart=46');await a.run('runChecks()');assert.equal(a.evaluate('quest.nicoloRescueComplete'),true);assert.equal(a.evaluate('errors.length'),0);
 for(const key of ['sethicFinanceComplete','nicoloLaneReached','nicoloAmbushed','nicoloGrayMenDriven','nicoloChecked']){const s=JSON.parse(a.files().primary);s.quest[key]=false;assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false,key);}
 const s=JSON.parse(a.files().primary);s.scene='egorian_nicolo_lane';assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false,'completed rescue cannot resume in the ambush lane');
});
test('original ready and lunge frames render, and Nicolo support deals at most six without a final blow',async()=>{
 const a=start();await enterBattle(a);assert.deepEqual(Array.from(a.evaluate('battle.enemies.map(e=>e.hp)')),[15,22,22]);
 const atlas='chapter-46-combat-nicolo-support';a.evaluate('Port.render()');assert.ok(a.drawing().some(d=>d.op==='blit'&&d.args[0]===atlas&&d.args[3]===0));
 a.evaluate('NicoloArc.support();Port.render()');assert.equal(a.evaluate('battle.enemies[0].hp'),9);assert.ok(a.drawing().some(d=>d.op==='blit'&&d.args[0]===atlas&&d.args[3]===128));
 a.evaluate('Port.tick(.4);Port.render()');assert.ok(a.drawing().some(d=>d.op==='blit'&&d.args[0]===atlas&&d.args[3]===0));
 a.evaluate('battle.enemies[0].hp=2;battle.enemies[1].hp=1;battle.enemies[2].hp=0;NicoloArc.support()');assert.deepEqual(Array.from(a.evaluate('battle.enemies.map(e=>e.hp)')),[1,1,0]);const strikeAt=a.evaluate('battle.nicoloStrikeAt');a.evaluate('Port.tick(.4);NicoloArc.support()');assert.deepEqual(Array.from(a.evaluate('battle.enemies.map(e=>e.hp)')),[1,1,0]);assert.equal(a.evaluate('battle.nicoloStrikeAt'),strikeAt);
 assert.equal(a.evaluate('NATIVE_ART.enemies.gray_man.attackFrames'),true);assert.deepEqual(Array.from(a.evaluate('NATIVE_ART.idleCycles.gray_man')),[0,2]);assert.equal(a.evaluate('errors.length'),0);
});
test('the partial revealed ambush resumes with all three attackers and cannot claim a return to reception',async()=>{
 const a=start();await a.run("(async()=>{await chapterInteract('nicoloLeaveSalon');await chapterInteract('nicoloMeet');check(save(true),'ambush checkpoint');})()");const raw=JSON.stringify(a.evaluate('capture()'));a.evaluate('resume()');assert.equal(JSON.stringify(a.evaluate('capture()')),raw);assert.equal(a.evaluate('NicoloArc.npcs().filter(n=>n.id===\'gray_man\').length'),3);
 const s=JSON.parse(a.files().primary);s.scene='egorian_feud_salon';assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false);await a.run("chapterInteract('nicoloFight')");assert.deepEqual(Array.from(a.evaluate('battle.enemies.map(e=>e.hp)')),[15,22,22]);
});
