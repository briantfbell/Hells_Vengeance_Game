'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter5-v7.json'),'utf8');function start(){const a=createSession({primary:fixture});a.evaluate('resume()');return a;}
test('Ash House paws and the Angel Knight sunburst occupy separate rows of the lore sheet',()=>{
 const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/assets.json'),'utf8'));
 for(const [name,id] of [['chapter-2-world','krenshar'],['chapter-6-world','false_knight'],['chapter-6-combat','false_knight']]){
  const atlas=manifest.extraAtlases.find(a=>a.name===name);
  const frames=atlas.entries.filter(e=>e.src==='lore-creatures-v2.png');
  assert.equal(frames.length,3);
  for(const [i,f] of frames.entries()){
   if(id==='krenshar'){
    assert.equal(f.y+f.h,[429,431,432][i]);
    assert.equal(f.basis,353);
   }else{
    assert.equal(f.y,[444,443,440][i]);
    assert.equal(f.y+f.h,[965,966,967][i]);
    assert.equal(f.basis,527);
   }
  }
 }
});

test('complete Political Movement source and native button audit preserve original outcomes',async()=>{
 const original=fs.readFileSync(path.join(__dirname,'../../../art-test/political-movement.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(original.replace('return {drawWatch,drawArrest','return {nativeStage:()=>({mountedStart,gateRush,deputyArrival,arrestBeat,executionArrival,gateRushDuration}),drawWatch,drawArrest')));
 const a=start();await a.run('runChapterSixChecks()');assert.equal(a.evaluate('quest.chapter6Complete'),true);assert.equal(a.evaluate('quest.boExecuted'),true);assert.equal(a.evaluate('rollFx'),null);assert.equal(a.evaluate('units.length'),6);assert.equal(a.evaluate('errors.length'),0);
});
test('reduced motion holds the same mounted pose through the square reveal',async()=>{
 const a=start(),seen=[];
 a.context.observeMount=()=>{
  const sprite=a.drawing().find(c=>c.op==='blit'&&c.args[0]==='chapter-6-mounted');
  assert.ok(sprite);seen.push(sprite.args[3]);
 };
 await a.run(`(async()=>{
  reduce.matches=true;
  const oldPause=pause;
  pause=async()=>{await oldPause();
   if(PoliticalMovement.nativeStage().mountedStart){
    Port.render();observeMount();
    const stage=PoliticalMovement.nativeStage;
    PoliticalMovement.nativeStage=()=>({...stage(),mountedStart:performance.now()-1500});
    try{Port.render();observeMount();}finally{PoliticalMovement.nativeStage=stage;}
   }
  };
  await runChapterSixChecks();
 })()`);
 assert(seen.length>=2);
 assert(seen.every(x=>x===256),'only the middle pose is used while the dialogue is held');
});

test('solo church watch restores from a real intermediate chapter checkpoint',async()=>{
 const a=start();await a.run(`(async()=>{let seed=48271;Math.random=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646;};await chapterInteract('movementRoad');await chapterInteract('gateDisturbance');await chapterFight('ovinnik');await chapterInteract('gateReturn');await chapterInteract('feyReport');await chapterInteract('churchStandRoad');await chapterInteract('churchConfront');await chapterInteract('churchRestRoad');await chapterInteract('watchRoad');check(save(true),'solo watch saved');resume();check(units.length===1&&units[0].id==='jamal','solo roster restored');await chapterInteract('watchPost');await chapterInteract('churchWatch');check(units.length===6,'full company restored at jailbreak');await chapterInteract('cimriAccount');await chapterInteract('escapeTrail');await chapterInteract('trailWoods');check(!quest.escapeTrailLost,'forest route alone insufficient');await chapterInteract('trailStreet');check(quest.escapeTrailLost,'reverse trail order completes');})()`);assert.equal(a.evaluate('errors.length'),0);
});
test('initiative pages retain every roll for encounters with more than ten participants',async()=>{
 const a=start();a.evaluate(`battle={reveal:true,order:Array.from({length:12},(_,i)=>({side:'party',index:i%units.length,name:'Test '+i,die:12,modifier:2,total:14,tie:i})),revealStartedAt:0};`);
 a.evaluate('combatKey(1)');assert.equal(a.evaluate('battle.revealPage'),1);a.evaluate('combatKey(0)');assert.equal(a.evaluate('battle.revealPage'),0);assert.equal(a.evaluate('battle.order.length'),12);
});

test('open gate shows one J’Mal, standing through the warning and prone before initiative',async()=>{
 for(const reduced of [false,true]){
  const a=start(),seen=new Set();
  a.context.observeGate=(fallen,row,col,hp)=>{
   const shots=a.drawing().filter(c=>c.op==='blit').map(c=>c.args);
   assert.equal(shots.filter(b=>b[0]==='walking'&&b[4]===row*64).length,fallen?0:1);
   const prone=shots.filter(b=>b[0]==='party-prone-world'&&b[3]===col*64);
   assert.equal(prone.length,fallen?1:0);
   if(fallen)assert.equal(prone[0][7],255);
   assert.ok(hp>0);
   seen.add(fallen);
  };
  await a.run(`(async()=>{
   let seed=48271;Math.random=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646;};
   reduce.matches=${reduced};
   await chapterInteract('movementRoad');
   const oldPause=pause;
   pause=async()=>{await oldPause();
    const rush=PoliticalMovement.nativeStage().gateRush;
    if(!rush||!dialog)return;
    check(!showFieldMarker(point('gateDisturbance')),'no diamond in the rush');
    Port.render();
    observeGate(!!rush.fallen,NATIVE_ART.partyRows.jamal,CORE.indexOf('jamal'),hp.jamal);
   };
   await chapterInteract('gateDisturbance');
   check(battle.kind==='ovinnik'&&hp.jamal===0,'incapacitated at initiative');
   await chapterFight('ovinnik');
   check(!PoliticalMovement.gateActive()&&quest.ovinnikSubdued&&hp.jamal>0,'returns to his feet');
  })()`);
  assert.deepEqual([...seen],[false,true]);
 }
});
