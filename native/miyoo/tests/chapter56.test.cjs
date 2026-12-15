'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter55-v57.json'),'utf8');
function start(primary=fixture){const a=createSession({primary});a.evaluate('resume()');return a;}
function valid(a,s){return a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')');}
async function grant(a){await a.run("(async()=>{await chapterInteract('vyreWishDepart');await chapterInteract('vyreWishRequest');check(save(true),'granted Wish');})()");}
async function beginWish(a){await a.run("(async()=>{await walkNear('vyreWishUse');await key(4);for(let i=0;i<100&&VyreWish.nativeStage().cast?.epoch!==epoch;i++){if(dialog)await key(4);else await pause();}check(VyreWish.nativeStage().cast?.epoch===epoch,'source Wish casting begins');})()");}

test('original Vyre Wish source, solo visit, gradual recovery and final conversation pass the button audit',async()=>{
 const file=path.join(__dirname,'../../../art-test/vyre-wish.js'),source=fs.readFileSync(file,'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source.replace('return {install,load,mapImage','return {nativeStage:()=>({cast,castDuration,cot,bobStanding}),install,load,mapImage')));
 const provenance=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/provenance.json'),'utf8'));assert.equal(provenance.inputs['art-test/vyre-wish.js'],crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'));
 const a=start();a.evaluate('globalThis.NativeAuditStart=56');await a.run('runChecks()');assert.equal(a.evaluate('quest.vyreWishComplete&&quest.vyreBobHealed'),true);assert.equal(a.evaluate('errors.length'),0);
 const saved=JSON.parse(a.files().primary);for(const key of ['sethicMansionComplete','vyreWishReached','vyreWishGranted','vyreBobHealed']){const s=structuredClone(saved);s.quest[key]=false;assert.equal(valid(a,s),false,key);}
 for(const key of ['vyreWishReached','vyreWishGranted','vyreBobHealed','vyreWishComplete'])for(const bad of [1,'true',null,[]]){const s=structuredClone(saved);s.quest[key]=bad;assert.equal(valid(a,s),false,'typed '+key);}
 const oldLocation=structuredClone(saved);oldLocation.scene='egorian_sethic_mansion';assert.equal(valid(a,oldLocation),false,'company cannot resume in the mansion after departing for Vyre');
 const assets=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/assets.json'),'utf8')),bob=assets.extraAtlases.find(a=>a.name==='chapter-56-bob-rise'),manticce=assets.extraAtlases.flatMap(a=>a.entries).find(e=>e.src==='vyre-manticce-v1.png');assert.ok(bob);assert.deepEqual([...new Set(bob.entries.filter(e=>e.dy<17*64).map(e=>e.height))],Array.from({length:17},(_,i)=>30+i));assert.ok(bob.entries.some(e=>e.dy===17*64&&e.src==='fallen-defenders-v1.png'&&e.height===46&&e.centered&&!e.rotate));assert.equal(manticce.height,59);
 assert.notEqual(a.evaluate('NATIVE_ART.npcScenes.vyre_wish_room.bob.atlas'),a.evaluate('NATIVE_ART.npcs.bob.atlas'),'Vyre rise poses do not replace earlier Bob art');
});

test('real granted and healed checkpoints restore solo El Guapo while source sparks and Bob rise stay synchronized',async()=>{
 let a=start();const resources=a.evaluate('JSON.stringify({hp,uses,potions,mendUses,inventory})');assert.equal(await a.run("VyreWish.interact('vyreWishUse')"),false);await a.run("chapterInteract('vyreWishDepart')");assert.equal(await a.run("VyreWish.interact('vyreWishUse')"),false);await a.run("chapterInteract('vyreWishRequest')");assert.equal(await a.run("VyreWish.interact('vyreWishHearBob')"),false);
 assert.equal(a.evaluate('save(true)'),true);const raw=a.evaluate('JSON.stringify(capture())');a=start(a.files().primary);assert.equal(a.evaluate('JSON.stringify(capture())'),raw);assert.equal(a.evaluate("units.length===1&&units[0].id==='guapo'&&VyreWish.target().id==='vyreWishUse'"),true);
 await beginWish(a);assert.equal(a.evaluate('VyreWish.nativeStage().castDuration'),1380);assert.equal(a.evaluate('save()'),false);a.evaluate('Port.tick(.95);Port.render()');
 const elapsed=a.evaluate('performance.now()-VyreWish.nativeStage().cast.at'),progress=Math.max(0,Math.min(1,(elapsed/1380-.55)/.45)),bob=a.evaluate("VyreWish.npcs().find(n=>n.id==='bob')");assert.ok(progress>0&&progress<1);assert.equal(bob.pose,null);assert.equal(bob.height,Math.round(30+16*progress));assert.ok(Math.abs(bob.x-(562-20*progress))<.000001);assert.ok(Math.abs(bob.y-(170+30*progress))<.000001);
 const model=a.evaluate('NATIVE_ART.npcScenes.vyre_wish_room.bob');assert.ok(a.drawing().some(d=>d.op==='blit'&&d.args[0]===model.atlas&&d.args[4]===model.heightRows[bob.height]*64));assert.equal(a.drawing().filter(d=>d.op==='box'&&['#e5cd8a','#fff1c5'].includes(d.args[4])).length,24);
 await a.run('chapterDismiss()');assert.equal(a.evaluate('quest.vyreBobHealed&&!quest.vyreWishComplete'),true);assert.equal(a.evaluate('save(true)'),true);a=start(a.files().primary);assert.equal(a.evaluate("VyreWish.target().id==='vyreWishHearBob'&&units.length===1&&units[0].id==='guapo'"),true);assert.equal(a.evaluate("VyreWish.npcs().find(n=>n.id==='bob').height"),46);await a.run("chapterInteract('vyreWishHearBob')");assert.equal(a.evaluate('quest.vyreWishComplete'),true);assert.equal(a.evaluate('JSON.stringify({hp,uses,potions,mendUses,inventory})'),resources);assert.equal(a.evaluate('errors.length'),0);
});

test('cancelled Wish epochs restore the original prone pose and reduced motion heals only after its source delay',async()=>{
 const a=start();await grant(a);const granted=a.files().primary;await beginWish(a);a.evaluate('Port.tick(.4);resume();Port.render()');assert.equal(a.evaluate("!quest.vyreBobHealed&&VyreWish.npcs().find(n=>n.id==='bob').pose==='prone'"),true);assert.equal(a.drawing().filter(d=>d.op==='box'&&['#e5cd8a','#fff1c5'].includes(d.args[4])).length,0);
 const model=a.evaluate('NATIVE_ART.npcScenes.vyre_wish_room.bob'),prone=a.drawing().find(d=>d.op==='blit'&&d.args[0]===model.atlas&&d.args[4]===model.proneRow*64);assert.ok(prone);assert.equal(prone.args[1],Math.round(562-32-23));assert.equal(prone.args[2],170+40-32);
 const b=start(granted);b.evaluate('reduce.matches=true');const resources=b.evaluate('JSON.stringify({hp,uses,potions,mendUses,inventory})');await beginWish(b);b.evaluate('Port.tick(.3);Port.render()');assert.equal(b.evaluate("!quest.vyreBobHealed&&VyreWish.npcs().find(n=>n.id==='bob').pose==='prone'"),true);assert.equal(b.drawing().filter(d=>d.op==='box'&&['#e5cd8a','#fff1c5'].includes(d.args[4])).length,24);await b.run('chapterDismiss()');assert.equal(b.evaluate("quest.vyreBobHealed&&!quest.vyreWishComplete&&VyreWish.npcs().find(n=>n.id==='bob').x===542"),true);assert.equal(b.evaluate('JSON.stringify({hp,uses,potions,mendUses,inventory})'),resources);assert.equal(b.evaluate('errors.length'),0);
 const wrong=JSON.parse(granted);for(const key of ['vyreWishReached','vyreWishGranted','vyreBobHealed','vyreWishComplete'])delete wrong.quest[key];assert.equal(valid(b,wrong),false,'Vyre location requires the actual journey');
});

test('Wish travels behind the actors, covers the pose change and stays still with reduced motion',async()=>{
 const a=start(),e=a.evaluate;
 await grant(a);
 e("setScene('vyre_wish_room',568,216)");
 assert.equal(e('save(true)'),true);
 const granted=a.files().primary;
 await beginWish(a);
 const pose=e("VyreWish.stagePose(units[0])");
 assert.ok(pose.step&&pose.x>520&&pose.x<568,'Guapo steps away from the cot');
 const draw=s=>{s.evaluate('Native.scope();VyreWish.effects(nativeCanvas())');return s.drawing();};
 for(let n=0;n<39;n++){
  const fx=draw(a);
  assert.ok(fx.length<=280&&fx.filter(d=>d.op==='radial').length<=24,'bounded drawing cost');
  if(n===10){
   assert.equal(e('VyreWish.stagePose(units[0])'),null);
   e('Port.render()');
   const frame=a.drawing(),bob=e('NATIVE_ART.npcScenes.vyre_wish_room.bob.atlas');
   const lastLight=frame.findLastIndex(d=>d.op==='radial'&&d.args[4]==='#52e7df');
   assert.ok(lastLight>=0&&lastLight<frame.findIndex(d=>d.op==='blit'&&d.args[0]===bob));
  }
  if(n===22)assert.ok(e("VyreWish.npcs().find(n=>n.id==='bob').opacity")<.4);
  e('Port.tick(1/30)');
 }
 await a.run('chapterDismiss()');
 assert.equal(draw(a).length,0);
 assert.equal(e("VyreWish.npcs().find(n=>n.id==='bob').opacity"),1);
 assert.equal(e("nearPoint().id"),'vyreWishHearBob');
 const b=start(granted);
 b.evaluate('reduce.matches=true');
 await beginWish(b);
 const fixed=draw(b);
 assert.ok(fixed.length>0);
 assert.equal(b.evaluate('VyreWish.stagePose(units[0])'),null);
 b.evaluate('Port.tick(.45)');
 assert.deepEqual(draw(b),fixed);
 await b.run('chapterDismiss()');
 assert.equal(draw(b).length,0);
 assert.equal(b.evaluate('errors.length'),0);
});
