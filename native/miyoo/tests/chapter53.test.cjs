'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter52-v54.json'),'utf8');
function start(primary=fixture){const a=createSession({primary});a.evaluate('Math.random=(()=>{let seed=48324;return()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646;};})();resume()');return a;}
function valid(a,s){return a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')');}
const {assertEnemyHeaders}=require('./geometry/combat-headers.cjs');
async function prepare(a){await a.run("(async()=>{await chapterInteract('bellflowerBrief');await chapterInteract('bellflowerPrepare');await chapterInteract('bellflowerHost');})()");}

test('original Bellflower source and extracted victory hook preserve the guarded rescue and failed trap',async()=>{
 const file=path.join(__dirname,'../../../art-test/bellflower-barge.js'),source=fs.readFileSync(file,'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source.replace('return {install,load,mapImage','return {nativeStage:()=>({cutaway,captives}),install,load,mapImage')));
 const engine=fs.readFileSync(path.join(__dirname,'../../../art-test/chapter-engine.js'),'utf8'),hook=engine.slice(engine.indexOf('function finishBellflowerBoarding(){'),engine.indexOf('async function advanceInitiative('));assert.ok(compiled.includes(hook.trim()));
 const provenance=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/provenance.json'),'utf8'));assert.equal(provenance.inputs['art-test/bellflower-barge.js'],crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'));assert.ok(provenance.functions.includes('finishBellflowerBoarding'));
 const a=start();a.evaluate('globalThis.NativeAuditStart=53');await a.run('runChecks()');assert.equal(a.evaluate('quest.bellflowerBargeComplete&&quest.bellflowerHeld'),true);assert.equal(a.evaluate('errors.length'),0);
 const saved=JSON.parse(a.files().primary);for(const key of ['pezzackComplete','bellflowerReached','bellflowerPrepared','bellflowerPartyStarted','bellflowerHeld']){const s=structuredClone(saved);s.quest[key]=false;assert.equal(valid(a,s),false,key);}
 for(const scene of ['egorian_bellflower_barge','pezzack_egorian']){const s=structuredClone(saved);s.scene=scene;assert.equal(valid(a,s),false,'cannot resume completed barge in '+scene);}
 const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/assets.json'),'utf8')),captives=manifest.extraAtlases.find(a=>a.name==='chapter-53-captives');assert.equal(captives.entries.length,10);assert.ok(captives.entries.every(e=>e.height===37));
 const poses=manifest.extraAtlases.flatMap(a=>a.entries).filter(e=>e.src==='bellflower-boarders-v1.png');assert.ok(poses.some(e=>e.height===39));assert.ok(poses.some(e=>e.height===72));assert.equal(a.evaluate('NATIVE_ART.enemies.bellflower_boarder.attackFrames'),true);assert.deepEqual(Array.from(a.evaluate('NATIVE_ART.idleCycles.bellflower_boarder')),[0,2]);
});

test('real pre-boarding checkpoint restores the host roster and all four enemy labels fit the combat header',async()=>{
 let a=start();const unavailable=JSON.parse(fixture);unavailable.scene='egorian_migos_hideaway';assert.equal(valid(a,unavailable),false,'hideaway requires actual recall');
 assert.equal(await a.run("BellflowerBarge.interact('bellflowerRecall')"),false);await a.run("chapterInteract('bellflowerBrief')");assert.equal(await a.run("BellflowerBarge.interact('bellflowerBoarders')"),false);await a.run("chapterInteract('bellflowerPrepare')");assert.equal(await a.run("BellflowerBarge.interact('bellflowerRecall')"),false);await a.run("chapterInteract('bellflowerHost')");
 assert.equal(a.evaluate('save(true)'),true);const partial=a.evaluate('JSON.stringify(capture())');a=start(a.files().primary);assert.equal(a.evaluate('JSON.stringify(capture())'),partial);assert.equal(a.evaluate("units.length===5&&units.some(u=>u.id==='draymus')&&!units.some(u=>u.id==='guapo')&&BellflowerBarge.target().id==='bellflowerBoarders'"),true);
 await a.run("chapterInteract('bellflowerBoarders')");assert.equal(a.evaluate('save(true)'),false);assert.equal(a.evaluate('battle.order.length'),9);a.evaluate('Port.render()');
 assert.equal(a.evaluate('battle.reveal'),true);assert.equal(a.drawing().filter(d=>d.op==='text'&&d.args[1]===24).length,0,'initiative masks enemy labels');
 const heading=a.drawing().filter(d=>d.op==='text'&&d.args[1]===7).sort((a,b)=>a.args[0]-b.args[0]);assert.equal(heading.length,2);
 assert.equal(heading[0].args[2],'BELLFLOWER BARGE');assert.equal(heading[1].args[2],'ROUND 1 INITIATIVE');assert.equal(heading[0].args[3],a.evaluate('UI.label'));assert.equal(heading[1].args[3],a.evaluate('UI.value'));assert.notEqual(heading[0].args[3],heading[1].args[3]);assert.ok(heading[0].args[0]+heading[0].args[2].length*11<heading[1].args[0]);assert.ok(heading[1].args[0]+heading[1].args[2].length*11<=632);
 await a.run("(async()=>{await key(4);await until(()=>!battle.busy&&!taskBusy&&!!activeUnit(),'first real boarding party turn');})()");a.evaluate('Port.render()');assertEnemyHeaders(a,['Rescuer 1 19/19','Rescuer 2 19/19','Rescuer 3 19/19','Rescuer 4 19/19']);
 await a.run('holdBellflowerRound()');assert.equal(a.evaluate('quest.bellflowerHeld&&!battle&&BellflowerBarge.npcs().length===0'),true);assert.equal(a.evaluate('errors.length'),0);
});

test('the hold ends this round, even after another actor takes the opening',async()=>{
 const a=start();
 await prepare(a);
 await a.run("walkNear('bellflowerBoarders')");
 a.evaluate('Math.random=(()=>{let s=1;return()=>((s=s*16807%2147483647)-1)/2147483646;})();');
 await a.run("chapterInteract('bellflowerBoarders')");
 assert.equal(a.evaluate('battle.order[0].side'),'enemy');
 await a.run('key(4)');
 const ready=()=>a.run("until(()=>!battle||!battle.busy&&!taskBusy&&!!activeUnit(),'boarding command')");
 const cue=()=>{
  a.evaluate('Native.scope();Port.render()');
  return a.drawing().filter(d=>d.op==='text'&&d.args[1]===334).map(d=>d.args);
 };
 await ready();
 const order=JSON.parse(a.evaluate('JSON.stringify(battle.order)'));
 for(const entry of order)assert.ok(86+11*entry.name.length<328,entry.name);
 let end=0,turns=0;
 while(a.evaluate('!!battle')&&turns++<6){
  const before=a.evaluate('JSON.stringify([battle.turn,hp,potions,mendUses,uses])');
  const rows=cue(),next=rows.find(r=>r[0]===86),goal=rows.find(r=>r[0]===328);
  assert.equal(goal[2],'HOLD ONE ROUND');
  assert.ok(goal[0]+goal[2].length*11<492);
  assert.ok(next[0]+next[2].length*11<goal[0]);
  if(a.evaluate('battle.turn')===order.length-1){
   assert.equal(next[2],'End of round');end++;
  }else assert.equal(next[2],a.evaluate('ascii(battle.order[battle.turn+1].name)'));
  assert.equal(a.evaluate('JSON.stringify([battle.turn,hp,potions,mendUses,uses])'),before);
  await a.run("chooseAction('guard')");
  await ready();
 }
 assert.equal(end,1);
 assert.equal(a.evaluate('!battle&&quest.bellflowerHeld&&!errors.length'),true);
});

test('source health boundaries, conditional recovery, captive motion and recall glow use the real boarding flow',async()=>{
 for(const [before,after]of [[0,1],[1,1],[8,5]]){const boundary=start();await prepare(boundary);boundary.evaluate('hp.draymus='+before);await boundary.run("chapterInteract('bellflowerBoarders')");assert.equal(boundary.evaluate('hp.draymus'),after);}
 const a=start();await prepare(a);a.evaluate('globalThis.bargeTranscript=[];globalThis.bargeOriginalSay=say;say=(...args)=>{bargeTranscript.push(args[1]);return bargeOriginalSay(...args);};globalThis.bargeOriginalAfterBattle=BellflowerBarge.afterBattle;BellflowerBarge.afterBattle=position=>{hp.jason=0;return bargeOriginalAfterBattle(position);};');await a.run("chapterInteract('bellflowerBoarders')");
 await a.run('holdBellflowerRound(false)');assert.equal(a.evaluate('hp.jason'),1);assert.equal(a.evaluate("BellflowerBarge.nativeStage().cutaway.name==='rescue'"),true);a.evaluate('Port.tick(.5);Port.render()');
 const state=a.evaluate('BellflowerBarge.nativeStage()'),time=a.evaluate('(performance.now()-BellflowerBarge.nativeStage().cutaway.started)/1750'),actors=Array.from(a.evaluate('BellflowerBarge.npcs()'));assert.equal(state.cutaway.duration,1750);assert.equal(actors.length,2);
 actors.forEach((actor,index)=>{const original=state.captives[index],pace=Math.max(0,Math.min(1,(time-index*.12)/.82)),gather=Math.max(0,Math.min(1,(pace-.2)/.22));assert.ok(Math.abs(actor.x-(original.x+(316-original.x)*gather))<.000001);assert.ok(Math.abs(actor.y-(original.y+(352-original.y)*pace))<.000001);});assert.equal(a.drawing().filter(d=>d.op==='blit'&&d.args[0]==='chapter-53-captives').length,2);
 await a.run('chapterDismiss()');assert.equal(a.evaluate("bargeTranscript.includes('Jason comes round as Freya pulls him clear of the fighting.')"),true);
 await a.run("(async()=>{await walkNear('bellflowerRecall');await key(4);for(let i=0;i<100&&BellflowerBarge.nativeStage().cutaway?.name!=='recall';i++){if(dialog)await key(4);else await pause();}check(BellflowerBarge.nativeStage().cutaway?.name==='recall','source recall begins');})()");a.evaluate('Port.tick(.4);Port.render()');
 assert.equal(a.evaluate('BellflowerBarge.nativeStage().cutaway.duration'),1000);const glows=a.drawing().filter(d=>d.op==='radial'&&d.args[4]==='#d3afff'),sparks=a.drawing().filter(d=>d.op==='box'&&d.args[4]==='#e2cdfb');assert.equal(glows.length,5);assert.equal(sparks.length,35);assert.ok(glows.every(d=>d.args[12]===1));assert.ok(sparks.every(d=>d.args[6]===1));
 await a.run('chapterDismiss()');assert.equal(a.evaluate("quest.bellflowerBargeComplete&&scene==='egorian_migos_hideaway'&&units.length===5&&!units.some(u=>u.id==='guapo')"),true);assert.equal(a.evaluate('save(true)'),true);const b=start(a.files().primary);assert.equal(b.evaluate("quest.bellflowerBargeComplete&&scene==='egorian_migos_hideaway'&&units.length===5"),true);assert.equal(a.evaluate('errors.length'),0);
});
