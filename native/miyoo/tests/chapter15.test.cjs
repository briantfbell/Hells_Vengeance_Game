'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter14-v16.json'),'utf8');function start(){const a=createSession({primary:fixture});a.evaluate('resume()');return a;}
test('Fastness source and complete seven-encounter input audit preserve capture and rescue',async()=>{const source=fs.readFileSync(path.join(__dirname,'../../../art-test/valor-fastness.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source.replace('return {install,load,mapImage','return {nativeStage:()=>({chargeStarted,chargeDuration,fallStarted,fallDuration,parapet}),install,load,mapImage')));const a=start();a.evaluate('globalThis.NativeAuditStart=15');await a.run('runChecks()');assert.equal(a.evaluate('quest.chapter15Complete&&quest.fastnessOppianRescued&&quest.fastnessOppianCaptured'),true);assert.equal(a.evaluate('errors.length'),0);});
test('original cleric mending, one-time warpriest prayer and Archon cover stay active',async()=>{const a=start();a.evaluate("setScene('fastness_chapel',328,216);startBattle(0,false,FastnessArc.encounter('fastness_chapel'));battle.enemies[0].hp-=10;battle.enemies[1].intent={canMend:true}");assert.equal(await a.run('FastnessArc.enemySupport(battle.enemies[1])'),true);assert.equal(a.evaluate('battle.enemies[0].hp'),22);a.evaluate("battle=null;setScene('fastness_landing',328,216);startBattle(0,false,FastnessArc.encounter('fastness_landing'));battle.enemies[0].hp=20;battle.enemies[0].intent={battlePrayer:true}");assert.equal(await a.run('FastnessArc.enemySupport(battle.enemies[0])'),true);assert.equal(a.evaluate('battle.enemies[0].hp'),28);a.evaluate('battle.enemies[0].hp=10');assert.equal(await a.run('FastnessArc.enemySupport(battle.enemies[0])'),false);assert.equal(a.evaluate('battle.enemies[0].hp'),10);a.evaluate("battle=null;setScene('fastness_summit',328,216);startBattle(0,false,FastnessArc.encounter('fastness_summit'))");assert.equal(a.evaluate('EnemyTactics.defense(battle.enemies[0],battle.enemies,STATS)'),16);a.evaluate('battle.enemies[1].hp=0');assert.equal(a.evaluate('EnemyTactics.defense(battle.enemies[0],battle.enemies,STATS)'),14);});
test('source journey artwork, dead defenders and Oppian resolve are visible',async()=>{const a=start();a.evaluate("quest.chapter15=true;quest.fastnessGateCleared=true;setScene('fastness_gate',328,216);Port.render()");const m=a.evaluate('NATIVE_ART.npcs.kantaria_guard');assert.ok(a.drawing().filter(d=>d.op==='blit'&&d.args[0]===m.atlas&&d.args[4]===m.proneRow*m.cell).length===4);a.evaluate("setScene('fastness_summit',328,216);startBattle(0,false,FastnessArc.encounter('fastness_summit'));battle.reveal=null;Port.render()");assert.ok(a.drawing().some(d=>d.op==='text'&&d.args[2].includes('RES')));a.evaluate("battle=null;travel('fastness_hall',328,344);Port.render()");assert.equal(a.evaluate('journey.illustration'),'transition-valors-fastness-v1.png');assert.ok(a.drawing().some(d=>d.op==='background'&&d.args[0]==='journey-fastness_hall'));});

test('the three reanimated soldiers leave the party and the charge approach clear',async()=>{
 const a=start();
 const leader=game=>[...game.evaluate('[units[0].x,units[0].y]')];
 await a.run("chapterInteract('fastnessRoad')");
 assert.deepEqual(leader(a),[328,344]);
 await a.run("walkNear('fastnessMuster')");
 assert.deepEqual(leader(a),[328,312]);
 // Keep even the less direct approaches open if the player circles the guards.
 a.evaluate('const openTiles=[];for(let y=8;y<400;y+=16)for(let x=8;x<640;x+=16)if(passable(x,y))openTiles.push([x,y])');
 await a.run("chapterInteract('fastnessMuster')");
 assert.deepEqual(leader(a),[328,312]);
 a.evaluate("const soldiers=FastnessArc.npcs().filter(u=>u.id==='fastness_undead')");
 assert.equal(a.evaluate('soldiers.length'),3);
 assert.ok(a.evaluate('soldiers.every(s=>units.every(u=>Math.abs(s.x-u.x)>=24||Math.abs(s.y-u.y)>=48))'));
 assert.ok(a.evaluate('openTiles.every(([x,y])=>passable(x,y))'));
 const restored=createSession({primary:a.files().primary});
 restored.evaluate('resume()');
 for(const game of [a,restored]){
  assert.deepEqual(leader(game),[328,312]);
  await game.run("walkNear('fastnessCharge')");
  assert.deepEqual(leader(game),[328,264]);
  assert.equal(game.evaluate('nearPoint().id'),'fastnessCharge');
 }
});
