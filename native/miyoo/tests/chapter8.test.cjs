'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter7-v9.json'),'utf8');function start(){const a=createSession({primary:fixture});a.evaluate('resume()');return a;}
test('complete ArmoryArc source and targeted input audit preserve split parties and jail rescue',async()=>{
 const source=fs.readFileSync(path.join(__dirname,'../../../art-test/armory-jail-chapter.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source.replace('return {install,load,mapImage','return {nativeStage:()=>({release,joiningFight,jailBeat,riverEdge,releaseDuration}),install,load,mapImage')));
 const a=start();a.evaluate('globalThis.NativeAuditStart=8');await a.run('runChecks()');assert.equal(a.evaluate('quest.chapter8Complete'),true);assert.equal(a.evaluate('errors.length'),0);
});
test('disposed scimitar cannot be equipped through inventory and defeat menu retains checkpoint',async()=>{
 const a=start(),saved=a.files().primary;a.evaluate('openOverlay("inventory");Port.press(4);Port.release(4)');assert.equal(a.evaluate('inventory.equipped.freya'),'naginata');a.evaluate('overlay=null');
 await a.run(`(async()=>{
  run(()=>fail('The party falls.'));
  for(let i=0;i<120&&!dialog?.choosing;i++){if(dialog)await key(4);else await pause();}
  check(dialog?.choosing&&dialog.choices.some(s=>s==='Return to main menu'),'original defeat menu follows every body page');
  const current=dialog,index=current.choices.indexOf('Return to main menu');
  while(current.choice!==index)await key(1);
  while(dialog===current)await key(4);
  await until(()=>mode==='menu'&&!taskBusy,'defeat returns to menu');
 })()`);assert.equal(a.files().primary,saved);a.evaluate('resume()');assert.equal(a.evaluate('quest.chapter7Complete'),true);
});
test('river ripple and jail fire use native alpha gradients; extinguished jail changes map',()=>{
 const a=start();a.evaluate(`quest.chapter8=true;quest.jailReached=true;setScene('burning_jail',328,312);Port.render()`);assert.ok(a.drawing().some(d=>d.op==='radial'&&d.args[5]>0&&d.args[7]===0));a.evaluate('quest.cimriRecovered=true;Port.render()');assert.ok(a.drawing().some(d=>d.op==='background'&&d.args[0]==='escape_jail'));assert.ok(!a.drawing().some(d=>d.op==='radial'));
 a.evaluate(`Native.scope('world');const ripple=nativeCanvas();ripple.strokeStyle='#a2c4cc80';ripple.globalAlpha=.5;ripple.beginPath();ripple.ellipse(328,390,22,4,0,0,Math.PI*2);ripple.stroke();`);const lines=a.drawing().filter(d=>d.op==='line');assert.ok(lines.length>20);assert.ok(lines.every(d=>d.args[6]>=63&&d.args[6]<=65));
});
test('unsupported targeted audit chapter is rejected before a false pass',async()=>{
 const a=start();a.evaluate('globalThis.NativeAuditStart=99');await assert.rejects(a.run('runChecks()'),/Unsupported native audit chapter/);assert.equal(a.evaluate('TestDone'),false);
});

test('the river uses the browser water cue and fits the native effect bank',()=>{
 const {kinds,pcm}=require('../generate-audio.cjs');
 const {effectPlan}=require('../../../art-test/game-audio.js');
 const wav=fs.readFileSync(path.join(__dirname,'../dist/App/HellsVengeance/assets/sfx/ripple.wav'));
 assert.ok(kinds.includes('ripple'));
 assert.deepEqual(wav,pcm(effectPlan('ripple')));
 assert.ok(wav.length<22*1024&&wav.subarray(44,44+4096).some(Boolean));
 assert.equal(wav.readInt16LE(44),0);
 assert.equal(wav.readInt16LE(wav.length-2),0);
});

test('river contact pauses, cancels on reload and plays once when the first ring spreads',async()=>{
 const a=start();
 await a.run(`(async()=>{
  for(const id of ['armoryArcRoad','smearReport','accuserRoad','visitAccuser','riverRoad'])await chapterInteract(id);
  check(scene==='river_disposal'&&save(true),'river checkpoint');
  globalThis.riverTimes=[];
  const play=GameAudio.effect;
  GameAudio.effect=key=>{
   if(key==='ripple')riverTimes.push(performance.now()-(ArmoryArc.nativeStage().release?.at??performance.now()));
   return play(key);
  };
 })()`);
 const begin=()=>a.run(`(async()=>{
  await walkNear('disposeBody');await key(4);
  await until(()=>ArmoryArc.nativeStage().release?.epoch===epoch,'river release');
 })()`);
 const times=()=>JSON.parse(a.evaluate('JSON.stringify(riverTimes)'));
 const original=a.files().primary;
 await begin();
 a.evaluate('Port.press(8);Port.release(8);Port.tick(2);Port.render()');
 assert.equal(a.evaluate('overlay?.kind'),'pause');
 await a.run('pause()');
 assert.deepEqual(times(),[]);
 a.evaluate('resume();Port.tick(2);Port.render()');
 await a.run('pause()');
 assert.deepEqual(times(),[]);
 assert.equal(a.files().primary,original);
 await begin();
 await a.run('key(8)');
 a.evaluate('Port.tick(2)');
 await a.run('pause()');
 assert.deepEqual(times(),[]);
 await a.run('key(8)');
 await a.run('chapterDismiss()');
 const [when]=times();
 assert.ok(when>=450&&when<485);
 a.evaluate('resume();Port.tick(2);Port.render()');
 assert.equal(a.evaluate('quest.bodyDisposed&&ArmoryArc.target().id'),'heistChurchRoad');
 assert.deepEqual(times(),[when]);
 assert.equal(a.evaluate('errors.length'),0);
 const reduced=start();
 reduced.evaluate('reduce.matches=true');
 await reduced.run(`(async()=>{
  for(const id of ['armoryArcRoad','smearReport','accuserRoad','visitAccuser','riverRoad','disposeBody'])await chapterInteract(id);
  resume();Port.render();
 })()`);
 assert.equal(reduced.soundEffects.filter(k=>k==='ripple').length,1);
 assert.equal(reduced.evaluate('quest.bodyDisposed&&ArmoryArc.target().id'),'heistChurchRoad');
 assert.equal(reduced.evaluate('errors.length'),0);
});

test('jail cels clear the witness while his walk tile and the rescue pose stay intact',()=>{
 const a=start();
 a.evaluate(`Object.assign(quest,{chapter8:true,jailReached:true,porchCleared:true});
  setScene('burning_jail',408,216);
  Native.scope('world');for(const u of ArmoryArc.npcs())drawChapterNPC(u);`);
 const duel=()=>a.drawing().filter(d=>d.op==='blit'&&d.args[0]==='longacre-duel').map(d=>d.args.slice(1,7));
 assert.deepEqual(duel(),[[396,152,128,0,64,64],[438,159,128,64,64,64]]);
 assert.ok(a.evaluate('listeningPose(units[0])===units[0]'));
 a.evaluate('dialogOpen=true');
 assert.ok(a.evaluate("listeningPose({id:'guapo',x:408,y:232,dir:'right'}).y===232"),'the earlier porch line stays put');
 const legal=a.evaluate(`(()=>{
  let n=0;
  for(let y=136;y<=232;y+=16)for(let x=392;x<=488;x+=16){
   if(!passable(x,y)||interactionDistance(x,y,point('watchJailDuel'))>=INTERACTION_RADIUS)continue;
   const u={id:'guapo',x,y,dir:'left'},pose=listeningPose(u);
   check(pose.y>=240&&pose.x===x&&pose.dir==='up'&&u.y===y&&u.dir==='left','watching from '+x+','+y);
   n++;
  }
  return n;
 })()`);
 assert.ok(legal>0);
 a.evaluate(`quest.jailDuelSeen=true;Native.scope('world');for(const u of ArmoryArc.npcs())drawChapterNPC(u);`);
 assert.deepEqual(duel(),[[412,190,192,0,64,64]]);
 assert.ok(a.evaluate('ArmoryArc.npcs()[1].pose==="prone"&&listeningPose(units[0])===units[0]'));
 a.evaluate(`quest.rhonaFledJail=true;Native.scope('world');for(const u of ArmoryArc.npcs())drawChapterNPC(u);`);
 assert.deepEqual(duel(),[]);
});

test('the carry cel draws once, then the two layers land together beneath the doorway',()=>{
 const a=start();
 a.evaluate(`Object.assign(quest,{chapter8:true,jailReached:true,porchCleared:true,jailDuelSeen:true});
  setScene('burning_jail',344,264,'right');`);
 for(const low of [false,true])for(const fled of [false,true]){
  a.evaluate('reduce.matches='+low+';quest.rhonaFledJail='+fled);
  const before=a.evaluate('JSON.stringify(capture())');
  a.evaluate("Native.scope('world');for(const u of ArmoryArc.npcs())drawChapterNPC(u)");
  const calls=a.drawing().filter(d=>d.op==='blit').map(d=>d.args.slice(0,7));
  assert.equal(a.evaluate('JSON.stringify(capture())'),before);
  if(!fled)assert.deepEqual(calls,[['longacre-duel',412,190,192,0,64,64]]);
  else{
   assert.deepEqual(calls.map(c=>c.slice(0,3)),[['chapter-6-world',414,228],['cimri-rescue',414,228]]);
   assert.equal(a.evaluate('ArmoryArc.npcs()[0].x'),444);
  }
 }
});

test('the four rescue witnesses have a clear view from either approach',()=>{
 const a=start();
 a.evaluate(`Object.assign(quest,{chapter8:true,jailReached:true,porchCleared:true,jailDuelSeen:true});
  setScene('burning_jail',344,264,'right');`);
 for(const low of [false,true])for(const path of ['0033333330','3333333000']){
  a.evaluate("reduce.matches="+low+";dialogOpen=false;setScene('burning_jail',344,264,'right')");
  a.evaluate('for(const d of "'+path+'"){Port.press(+d);Port.tick(.2);Port.release(+d)}');
  assert.equal(a.evaluate("nearPoint()?.id"),"rescueCimri");
  assert.equal(a.evaluate("units.length"),4);
  assert.ok(a.evaluate("units.some(u=>u.x>410&&u.x<488&&u.y<284)"));
  const before=a.evaluate("JSON.stringify(units)");
  a.evaluate('dialogOpen=true');
  assert.ok(a.evaluate(`units.every(u=>{
   const p=listeningPose(u);
   return p.x<=406||p.x>=490||p.y>=284;
  })`));
  assert.equal(a.evaluate('JSON.stringify(units)'),before);
  a.evaluate('dialogOpen=false');
  assert.ok(a.evaluate('units.every(u=>listeningPose(u)===u)'));
 }
});
