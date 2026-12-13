'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter62-v64.json'),'utf8');function start(primary=fixture){const a=createSession({primary});a.evaluate('resume()');return a;}function valid(a,s){return a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')');}
async function lifted(a){await a.run("(async()=>{for(const id of ['molthuneDepart','molthuneScout','molthuneBait','molthuneLift'])await chapterInteract(id);})()");}
async function begin(a,id,field){
 // The previous visit's animation object may still exist after a restore.
 await a.run(`(async()=>{
  await walkNear(${JSON.stringify(id)});await key(4);
  const active=()=>MolthuneCoffin.nativeStage()[${JSON.stringify(field)}]?.epoch===epoch;
  for(let i=0;i<180&&!active();i++){if(dialog)await key(4);else await pause();}
  check(active(),'source beat starts');
 })()`);
}
test('original Molthune source and button audit preserve fixed scout failure, living remorhaz and Violetta rescue',async()=>{const source=fs.readFileSync(path.join(__dirname,'../../../art-test/molthune-coffin.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source.replace('return {install,load,mapImage','return {nativeStage:()=>({scout,chase,breach,flight,scoutDuration,breachDuration,flightDuration,portals,scoutCover,droppedCoffin,hutCover}),install,load,mapImage')));const provenance=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/provenance.json'),'utf8'));assert.equal(provenance.inputs['art-test/molthune-coffin.js'],crypto.createHash('sha256').update(source).digest('hex'));const a=start();a.evaluate('globalThis.NativeAuditStart=63');await a.run('runChecks()');assert.equal(a.evaluate('quest.molthuneComplete&&quest.molthuneIntroduced&&quest.molthuneEscaped'),true);assert.equal(a.evaluate('errors.length'),0);});
test('source scout retreat, variable remorhaz lunge and animated bear use actual poses and source crops',async()=>{const a=start();await a.run("chapterInteract('molthuneDepart')");assert.equal(a.evaluate("units.length===1&&units[0].id==='reese'"),true);const resources=a.evaluate('JSON.stringify({hp,uses,potions,mendUses,inventory})');await begin(a,'molthuneScout','scout');a.evaluate('Port.tick(.4);Port.render()');const pose=a.evaluate('MolthuneCoffin.scoutPose(units[0])');assert.ok(pose&&pose.step&&pose.y>248&&pose.y<313);assert.ok(a.drawing().some(d=>d.op==='blit'&&d.args[0]==='walking'&&d.args[1]===Math.round(pose.x-32)&&d.args[2]===Math.round(pose.y+40-64)));const beast=a.drawing().find(d=>d.op==='blit'&&d.args[0]==='chapter-63-remorhaz-world');assert.ok(beast);assert.ok(beast.args[3]!==0||beast.args[4]!==0,'lunge selects a larger source image size');await a.run('chapterDismiss()');assert.equal(a.evaluate('units.length'),5);await begin(a,'molthuneBait','chase');a.evaluate('Port.tick(.6);Port.render()');assert.ok(a.drawing().some(d=>d.op==='blit'&&d.args[0]==='chapter-63-animated-bear-world'));await a.run('chapterDismiss()');assert.equal(a.evaluate('quest.molthuneBaitSet&&!battle'),true);assert.equal(a.evaluate('JSON.stringify({hp,uses,potions,mendUses,inventory})'),resources);});
test('opening portals preserve middle stop and elliptical axes while source wights grow and woman slips out',async()=>{const a=start();await lifted(a);await begin(a,'molthuneBreach','breach');a.evaluate('Port.tick(.18);Port.render()');const opening=a.drawing().filter(d=>d.op==='radial'&&d.args[4]==='#d4b8f2');assert.equal(opening.length,2);assert.ok(opening.every(d=>d.args[13]===600&&d.args[14]==='#4c2e68'&&d.args[16]>0&&d.args[16]<1000&&d.args[17]===1000));a.evaluate('Port.tick(.55);Port.render()');const actors=JSON.parse(a.evaluate('JSON.stringify(MolthuneCoffin.npcs())')),wights=actors.filter(n=>n.id==='molthune_wight');assert.equal(wights.length,2);assert.ok(wights.some(n=>!Number.isInteger(n.height)));const model=a.evaluate('NATIVE_ART.npcScenes.molthune_remorhaz_slope.molthune_wight');assert.equal(a.drawing().filter(d=>d.op==='blit'&&d.args[0]===model.atlas).length,2);for(const npc of wights)assert.ok(a.drawing().some(d=>d.op==='blit'&&d.args[0]===model.atlas&&d.args[4]===model.heightRows[Math.round(npc.height)]*96));a.evaluate('Port.tick(.7);Port.render()');assert.ok(a.evaluate("MolthuneCoffin.npcs().some(n=>n.id==='pavel_unknown'&&n.x>347&&n.x<456)"));await a.run('chapterDismiss()');assert.equal(a.evaluate('quest.molthuneBreach'),true);assert.deepEqual(Array.from(a.evaluate("MolthuneCoffin.npcs().filter(n=>n.id==='molthune_wight').map(n=>n.height)")),[83,91]);});
test('flight moves and fades actual party objects plus unknown woman, and cancellation restores saved flight point',async()=>{const a=start();await lifted(a);await a.run("(async()=>{await chapterInteract('molthuneBreach');await chapterInteract('molthuneEscape');check(save(true),'flight point');})()");await begin(a,'molthuneFlyOut','flight');a.evaluate('Port.tick(.65);Port.render()');const source=a.evaluate('MolthuneCoffin.flightPose(units[0])');assert.ok(source.x>0&&source.y<0&&source.opacity<1);const sprites=a.drawing().filter(d=>d.op==='blit'&&d.args[0]==='walking');assert.ok(sprites.some(d=>d.args[7]===Math.round(source.opacity*255)),'real active party identities receive source flight opacity');const woman=a.evaluate('NATIVE_ART.npcScenes.molthune_remorhaz_slope.pavel_unknown');assert.ok(a.drawing().some(d=>d.op==='blit'&&d.args[0]===woman.atlas&&d.args[7]===Math.round(source.opacity*255)));a.evaluate('resume();Port.render()');assert.equal(a.evaluate('!!quest.molthuneEscaped'),false);assert.equal(a.evaluate('MolthuneCoffin.flightPose(units[0])'),null);assert.equal(a.evaluate("MolthuneCoffin.target().id==='molthuneFlyOut'&&units.length===5"),true);await a.run("chapterInteract('molthuneFlyOut')");assert.equal(a.evaluate("quest.molthuneEscaped&&scene==='molthune_waystation'"),true);});
test('real lifted, breached and unknown-woman checkpoints resume all source phases without healing or new combat',async()=>{let a=start();const resources=a.evaluate('JSON.stringify({hp,uses,potions,mendUses,inventory})');await lifted(a);for(const next of ['molthuneBreach','molthuneEscape','molthuneFlyOut','molthuneMeetVioletta','molthunePapers']){assert.equal(a.evaluate('save(true)'),true);const raw=a.evaluate('JSON.stringify(capture())');a=start(a.files().primary);assert.equal(a.evaluate('JSON.stringify(capture())'),raw);assert.equal(a.evaluate('MolthuneCoffin.target().id'),next);await a.run('chapterInteract('+JSON.stringify(next)+')');}assert.equal(a.evaluate('quest.molthuneComplete&&units.length===5&&!battle'),true);assert.equal(a.evaluate('JSON.stringify({hp,uses,potions,mendUses,inventory})'),resources);const complete=JSON.parse(a.files().primary);for(const flag of ['skadiComplete','molthuneReached','molthuneScouted','molthuneBaitSet','molthuneCoffinLifted','molthuneBreach','molthuneEscaped','molthuneIntroduced']){const s=structuredClone(complete);s.quest[flag]=false;assert.equal(valid(a,s),false,flag);}const wrong=structuredClone(complete);wrong.scene='molthune_remorhaz_slope';assert.equal(valid(a,wrong),false);const nonboolean=structuredClone(complete);nonboolean.quest.molthuneFlightReady=1;assert.equal(valid(a,nonboolean),false);});
test('reduced-motion source skips scout/flight animation and still leaves remorhaz alive and woman safe',async()=>{const a=start();a.evaluate('reduce.matches=true');const resources=a.evaluate('JSON.stringify({hp,uses,potions,mendUses,inventory})');await lifted(a);assert.equal(a.evaluate('MolthuneCoffin.nativeStage().scout'),null);await a.run("(async()=>{for(const id of ['molthuneBreach','molthuneEscape','molthuneFlyOut','molthuneMeetVioletta','molthunePapers'])await chapterInteract(id);})()");assert.equal(a.evaluate('quest.molthuneComplete&&!battle&&MolthuneCoffin.nativeStage().flight===null'),true);assert.equal(a.evaluate('JSON.stringify({hp,uses,potions,mendUses,inventory})'),resources);assert.equal(a.evaluate('errors.length'),0);});

test('the flight cargo clears the carrier and the formation parts for the woman without moving the party',async()=>{
 const a=start();await lifted(a);
 const layer=(above)=>{
  a.evaluate('Port.render()');
  const art=a.drawing().filter(d=>d.op==='blit').map(d=>d.args[0]);
  const coffin='chapter-63-coffin-world';
  assert.equal(art.filter(id=>id===coffin).length,1);
  assert(art.includes('walking'));
  assert(above?art.indexOf(coffin)>art.lastIndexOf('walking'):art.indexOf(coffin)<art.indexOf('walking'));
 };
 layer(true);
 await begin(a,'molthuneBreach','breach');
 const before=a.evaluate('JSON.stringify(units)');
 const advance=ms=>a.evaluate('MolthuneCoffin.nativeStage().breach.at=performance.now()-'+ms);
 advance(700);layer(true);
 for(const ms of [980,1160,1420,1580,1700,1920,2040]){
  advance(ms);layer(false);
  const crowd=JSON.parse(a.evaluate('JSON.stringify(units.map(u=>MolthuneCoffin.scoutPose(u)||u))'));
  const woman=a.evaluate("MolthuneCoffin.npcs().find(n=>n.id==='pavel_unknown')");
  assert(crowd.every(u=>Math.hypot(u.x-woman.x,u.y-woman.y)>28),'escape corridor at '+ms);
  if(ms===1420){
   const reese=crowd.find(u=>u.id==='reese');
   assert(a.drawing().some(d=>d.op==='blit'&&d.args[0]==='walking'&&d.args[1]===Math.round(reese.x-32)));
  }
 }
 assert.equal(a.evaluate('JSON.stringify(units)'),before);
 await a.run('chapterDismiss()');
 assert(a.evaluate('units.every(u=>MolthuneCoffin.scoutPose(u)===null)'));
 await a.run("chapterInteract('molthuneEscape')");
 await begin(a,'molthuneFlyOut','flight');
 for(const ms of [190,450,690]){
  a.evaluate('MolthuneCoffin.nativeStage().flight.at=performance.now()-'+ms+';Port.render()');
  const who=a.evaluate("MolthuneCoffin.npcs().find(n=>n.id==='pavel_unknown')");
  const pose=a.evaluate("MolthuneCoffin.flightPose(MolthuneCoffin.npcs().find(n=>n.id==='pavel_unknown'))");
  const lead=a.evaluate('units[0]'),air=a.evaluate('MolthuneCoffin.flightPose(units[0])');
  assert(Math.abs(who.x+pose.x-lead.x-air.x)>32);
  assert.equal(pose.y,air.y);assert.equal(pose.opacity,air.opacity);
  assert(a.drawing().some(d=>d.op==='blit'&&d.args[0]==='chapter-63-violetta-world'&&d.args[1]===who.x+pose.x-32));
 }
});

test('the staggered portals recede independently and no longer cover fully arrived wights',async()=>{
 const a=start();await lifted(a);await begin(a,'molthuneBreach','breach');
 function sample(ms){
  a.evaluate("MolthuneCoffin.nativeStage().breach.at=performance.now()-"+ms+";Port.render()");
  return a.drawing();
 }
 const cores=draw=>draw.filter(d=>d.op==='box'&&d.args[4]==='#352343'&&d.args[5]>0);
 const rims=draw=>draw.filter(d=>d.op==='radial'&&d.args[4]==='#d4b8f2');
 const early=cores(sample(700));
 assert.equal(early.length,2);assert(early[0].args[5]<early[1].args[5]);
 assert.equal(cores(sample(900)).length,1);
 assert.deepEqual(rims(sample(1320)).map(d=>d.args[0]),[544]);
 const atlas=a.evaluate('NATIVE_ART.npcScenes.molthune_remorhaz_slope.molthune_wight.atlas');
 for(const reduced of [false,true]){
  a.evaluate('reduce.matches='+reduced);
  const done=sample(reduced?200:1600);
  assert.equal(cores(done).length,0);assert.equal(rims(done).length,0);
  assert.equal(done.filter(d=>d.op==='blit'&&d.args[0]===atlas).length,2);
 }
});

test('Reese leaves alternating tracks in the snow and a reload starts with a clean formation',async()=>{
 const a=start();
 await a.run("chapterInteract('molthuneDepart')");
 const path=()=>a.evaluate('snowTracks.get(units[0])');
 assert.equal(path(),undefined);
 for(let n=0;n<4;n++)await a.run('key(0)');
 const prints=path();
 assert.equal(prints.length,4);
 assert.deepEqual([...prints.map(p=>p.y)],[344,328,312,296]);
 assert.deepEqual([...prints.map(p=>Math.abs(p.x-328))],[3,3,3,3]);
 assert.ok(prints.every((p,i)=>i===0||p.x!==prints[i-1].x));
 const record=a.evaluate('t=>{const rows=[];winterField((...row)=>rows.push(row),t,40);return rows;}');
 assert.notDeepEqual(record(0),record(1));
 a.evaluate('reduce.matches=true');
 assert.deepEqual(record(0),record(1));
 assert.equal(record(1).length,12);
 assert.ok(record(1).every(([x,y,w,h])=>x>=0&&x+w<=640&&y>=40&&y+h<=440));
 const before=a.evaluate('JSON.stringify(capture())');
 assert.equal(a.evaluate('save(true)'),true);
 a.evaluate('resume()');
 assert.equal(a.evaluate('JSON.stringify(capture())'),before);
 assert.equal(path(),undefined);
});


const slopeSounds=a=>a.soundEffects.filter(k=>['growl','gate-draw','coffin'].includes(k));

test('the travel coffin has one short, matched mono sample for both editions',()=>{
 const {kinds,pcm}=require('../generate-audio.cjs');
 const {effectPlan}=require('../../../art-test/game-audio.js');
 const wav=fs.readFileSync(path.join(__dirname,'../dist/App/HellsVengeance/assets/sfx/coffin.wav'));
 assert.ok(kinds.includes('coffin'));
 assert.deepEqual(wav,pcm(effectPlan('coffin')));
 assert.equal(wav.readInt16LE(44),0);
 assert.equal(wav.readInt16LE(wav.length-2),0);
 assert.ok(wav.length<18000);
});

for(const reduced of [false,true])test('only the failed scout and the breach sound on the slope, '+(reduced?'reduced':'full')+' motion',async()=>{
 const a=start();
 a.context.reduced=reduced;
 a.evaluate(`reduce.matches=reduced;
  globalThis.heard=[];
  const play=Native.effect;
  Native.effect=k=>{
   const state=MolthuneCoffin.nativeStage();
   const beat=k==='growl'?state.scout:state.breach;
   if(['growl','gate-draw','coffin'].includes(k))heard.push([k,Math.round(performance.now()-beat.at)]);
   return play(k);
  }`);
 await a.run("chapterInteract('molthuneDepart')");
 assert.equal(await a.run("MolthuneCoffin.interact('molthuneLift')"),false);
 assert.deepEqual(slopeSounds(a),[]);
 await a.run("chapterInteract('molthuneScout')");
 assert.equal(a.evaluate('rollFx.values[0]'),2);
 assert.deepEqual(slopeSounds(a),['growl']);
 await a.run("chapterInteract('molthuneBait')");
 assert.equal(a.evaluate("quest.molthuneBaitSet&&!battle&&!Inventory.items(quest,potions).some(i=>i.id==='polar_bear_carcass')"),true);
 await a.run("chapterInteract('molthuneLift')");
 assert.deepEqual(slopeSounds(a),['growl']);
 await a.run("chapterInteract('molthuneBreach')");
 const expected=reduced?['growl','coffin']:['growl','gate-draw','coffin'];
 assert.deepEqual(slopeSounds(a),expected);
 const timing=JSON.parse(a.evaluate('JSON.stringify(heard)'));
 for(const [kind,t]of timing){
  const at=reduced?0:{growl:230,'gate-draw':0,coffin:880}[kind];
  assert.ok(t>=at&&t<=at+34,kind+' at '+t+' ms');
 }
 a.evaluate('resume();Port.tick(3);Port.render()');
 assert.equal(await a.run("MolthuneCoffin.interact('molthuneBreach')"),false);
 await a.run("(async()=>{await chapterInteract('molthuneEscape');await chapterInteract('molthuneFlyOut')})()");
 assert.equal(a.evaluate('quest.molthuneEscaped&&!battle'),true);
 assert.deepEqual(slopeSounds(a),expected);
});

test('restoring a checkpoint cancels pending sound and pausing holds the drop',async()=>{
 const a=start();
 await a.run("chapterInteract('molthuneDepart')");
 await begin(a,'molthuneScout','scout');
 a.evaluate('resume();Port.tick(2)');
 await a.run('pause()');
 assert.deepEqual(slopeSounds(a),[]);
 await a.run("(async()=>{for(const id of ['molthuneScout','molthuneBait','molthuneLift'])await chapterInteract(id);})()");
 await begin(a,'molthuneBreach','breach');
 a.evaluate('resume();Port.tick(3)');
 await a.run('pause()');
 assert.deepEqual(slopeSounds(a),['growl','gate-draw']);
 assert.equal(a.evaluate('!!quest.molthuneBreach'),false);
 await begin(a,'molthuneBreach','breach');
 a.evaluate('Port.tick(.5);Port.focusLost();Port.tick(4)');
 await a.run('pause()');
 assert.equal(a.evaluate('overlay.kind'),'pause');
 assert.deepEqual(slopeSounds(a),['growl','gate-draw','gate-draw']);
 a.evaluate('Port.press(5);Port.release(5)');
 await a.run('chapterDismiss()');
 assert.deepEqual(slopeSounds(a),['growl','gate-draw','gate-draw','coffin']);
 assert.equal(a.evaluate('quest.molthuneBreach&&errors.length===0'),true);
});
