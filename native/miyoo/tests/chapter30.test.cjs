'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter29-v31.json'),'utf8');function start(){const a=createSession({primary:fixture});a.evaluate('resume()');return a;}
test('unchanged graveyard source preserves guild intelligence, Balisse, heart and lockdown',async()=>{const source=fs.readFileSync(path.join(__dirname,'../../../art-test/senara-graveyard.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source));const a=start();a.evaluate('globalThis.NativeAuditStart=30');await a.run('runChecks()');assert.equal(a.evaluate('quest.senaraLockdownObserved'),true);const s=JSON.parse(a.files().primary);s.quest.senaraAngelHeart=false;assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false);assert.equal(a.evaluate('errors.length'),0);});
test('Balisse alternates physical sword and radiant flame, and the original flame renders',()=>{const a=start();a.evaluate("setScene('senara_graveyard',328,224);const max=STATS.senara_balisse.hp;startBattle(0,false,{kind:'senara_graveyard_angel',enemies:[{id:'senara_balisse',name:'Balisse',hp:max,max}]});battle.reveal=null;EnemyTactics.plan(battle.enemies,units,hp,STATS,2);battle.animation={actor:battle.enemies[0],target:units[0],type:battle.enemies[0].intent.effect,start:performance.now()-300,duration:600,hit:true};Port.render()");assert.equal(a.evaluate('battle.enemies[0].intent.physical'),false);assert.equal(a.evaluate('battle.enemies[0].intent.extra'),3);assert.ok(a.drawing().some(d=>d.op==='box'&&d.args[4]==='#f9dc91'));a.evaluate('EnemyTactics.plan(battle.enemies,units,hp,STATS,1)');assert.equal(a.evaluate('battle.enemies[0].intent.physical'),true);assert.equal(a.evaluate('NATIVE_ART.enemies.senara_lockdown_barricade'),undefined);});
test('Senara holds quiet only during the Chronicle and wind leaves a stable field',async()=>{
 const a=start(),run=s=>a.evaluate(s);
 run("setScene('senara_graveyard',328,224);globalThis.gustPixels=()=>{const out=[];SenaraGraveyard.wind((...p)=>out.push(p),40);return JSON.stringify(out)}");
 assert.equal(run("gustPixels()"),"[]");
 run("void SenaraGraveyard.afterBattle([328,224])");
 assert.equal(run("SenaraGraveyard.hush()"),true);
 run("for(let i=0;i<19;i++)Port.tick(1/30);Port.render()");
 assert.ok(a.drawing().some(d=>d.op==="box"&&d.args[4]==="#dfa761"));
 const blowing=run("gustPixels()");
 const settled=run("reduce.matches=true;gustPixels()");
 assert.notEqual(blowing,settled);
 assert.equal(JSON.parse(settled).filter(p=>p[4]==="#fff4ce").length,3);
 assert.equal(run("reduce.matches=false;for(let i=0;i<95;i++)Port.tick(1/30);gustPixels()"),settled);
 assert.equal(run("SenaraGraveyard.hush()"),true);
 await a.run("chapterDismiss()");
 assert.equal(run("SenaraGraveyard.hush()"),false);
 assert.equal(run("gustPixels()"),settled);
 assert.equal(run("scene='senara_villa';gustPixels()"),"[]");
});
test('an early dismissal and a session reset cannot keep Senara quiet',async()=>{
 const a=start(),run=s=>a.evaluate(s);
 run("setScene('senara_graveyard',328,224);void SenaraGraveyard.afterBattle([328,224])");
 await a.run("chapterDismiss()");
 assert.equal(run("SenaraGraveyard.hush()"),false);
 run("void SenaraGraveyard.afterBattle([328,224]);epoch++");
 assert.equal(run("SenaraGraveyard.hush()"),false);
 run("Port.render()");
 assert.equal(a.drawing().filter(d=>d.op==='box'&&d.args[4]==='#fff4ce').length,3);
});
