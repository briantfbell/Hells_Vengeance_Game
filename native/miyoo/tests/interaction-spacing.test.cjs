'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),acorn=require('acorn');
const {createSession}=require('../test-node.cjs');
const fixture=name=>fs.readFileSync(path.join(__dirname,'fixtures',name),'utf8');
async function opening(){const a=createSession();await a.run("(async()=>{initialize('freya');await dismiss();})()");return a;}
async function beneathShop(){const a=await opening();await a.run("(async()=>{for(const id of ['silver','stairs']){await walkNear(id);await key(4);await dismiss();}})()");return a;}
function resumed(raw){const a=createSession({primary:raw});a.evaluate('resume()');return a;}
async function quay(){const a=resumed(fixture('checkpoint-chapter49-v51.json'));await a.run("chapterInteract('ballerinaLeaveHinji')");return a;}

test('D-pad approach starts the real Viggo conversation from48px clear of his rendered feet',async()=>{
 const a=await beneathShop();assert.equal(a.evaluate("scene==='temple'&&units[0].x===312&&units[0].y===312"),true);
 await a.run('(async()=>{for(let i=0;i<7;i++)await key(0);})()');
 assert.equal(a.evaluate('units[0].y'),200);assert.notEqual(a.evaluate('nearPoint()?.id'),'altar','64px from Viggo remains outside source reach');
 await a.run('key(0)');assert.equal(a.evaluate('units[0].y'),184);assert.equal(a.evaluate('nearPoint()?.id'),'altar');a.evaluate('Port.render()');
 const viggo=a.drawing().find(d=>d.op==='blit'&&d.args[0]==='walking'&&d.args[3]===128&&d.args[4]===320);
 assert.ok(viggo,'actual opening world renderer draws Viggo');const feet={x:viggo.args[1]+viggo.args[5]/2,y:viggo.args[2]+viggo.args[6]-40};
 assert.deepEqual(feet,{x:312,y:136});assert.equal(a.evaluate('units[0].y')-feet.y,48);assert.equal(a.evaluate('actorBlocking(units[0].x,units[0].y)'),false);
 await a.run("(async()=>{await key(4);await until(()=>dialog?.speaker.includes('Viggo'),'Viggo from clear approach');})()");
 assert.equal(a.evaluate('battle'),null);assert.equal(a.evaluate('errors.length'),0);
 const source=fs.readFileSync(path.join(__dirname,'../../../art-test/chapter-engine.js'),'utf8'),decl=acorn.parse(source,{ecmaVersion:'latest'}).body.flatMap(n=>n.declarations||[]).find(n=>n.id.name==='scenes');
 const original=vm.runInNewContext('('+source.slice(decl.init.start,decl.init.end)+')').temple;
 assert.equal(a.evaluate('JSON.stringify(scenes.temple.walk)'),JSON.stringify(original.walk));assert.equal(a.evaluate('JSON.stringify(scenes.temple.blocks)'),JSON.stringify(original.blocks));assert.equal(a.evaluate('point(\'altar\').y'),112,'original altar marker and geometry stay intact');
});

test('Viggo feet are solid and an A press during a normal step uses the same clear interaction reach',async()=>{
 const a=await beneathShop();await a.run('(async()=>{for(let i=0;i<7;i++)await key(0);})()');
 assert.equal(a.evaluate('passable(312,136)'),false);assert.equal(a.evaluate('passable(312,152)'),false);
 assert.equal(a.evaluate('passable(312,168)&&passable(296,152)&&passable(328,152)&&INTERACTION_RADIUS===56'),true);
 a.evaluate('Port.press(0);Port.tick(.15);Port.press(4);Port.release(4);Port.release(0)');
 await a.run("until(()=>dialog?.speaker.includes('Viggo'),'queued approach')");assert.equal(a.evaluate('units[0].y'),184);assert.equal(a.evaluate('units[0].step'),null);assert.equal(a.evaluate('errors.length'),0);
});

test('shopkeeper and street guard retain original12px feet and56px interaction reach',async()=>{
 const a=await opening();await a.run("walkNear('guard')");
 assert.equal(a.evaluate('passable(472,184)'),false);assert.equal(a.evaluate('passable(472,200)'),true);assert.equal(a.evaluate('INTERACTION_RADIUS'),56);
 const position=a.evaluate('JSON.stringify(capture().position)');assert.equal(a.evaluate('save(true)'),true);a.evaluate('resume()');assert.equal(a.evaluate('JSON.stringify(capture().position)'),position);
 await a.run("(async()=>{await key(4);await until(()=>!!dialog,'Dottari from beside guard');await dismiss();await walkNear('silver');await key(4);await dismiss();await walkNear('barkeep');})()");
 assert.equal(a.evaluate("scene==='tavern'&&nearPoint().id==='barkeep'"),true);assert.equal(a.evaluate('passable(264,120)'),false);assert.equal(a.evaluate('passable(280,120)'),true);
 assert.equal(a.evaluate('interactionDistance(320,120,point(\'barkeep\'))'),56,'no enlarged global reach');
 await a.run("(async()=>{await key(4);await until(()=>!!dialog,'shopkeeper from clear approach');})()");assert.equal(a.evaluate('errors.length'),0);
});

test('real chapter NPC footprints guide party seeding without turning cargo points or narrow doorways solid',async()=>{
 const a=await quay();assert.equal(a.evaluate('units.every(u=>!actorBlocking(u.x,u.y))'),true);
 assert.equal(a.evaluate('passable(488,184)'),false,'standing quartermaster blocks his feet');assert.equal(a.evaluate('passable(488,200)'),true,'adjacent quay remains walkable');
 await a.run("chapterInteract('ballerinaSignOn')");
 assert.equal(a.evaluate('units.every(u=>!actorBlocking(u.x,u.y))'),true);
 assert.equal(a.evaluate('!passable(456,168)&&passable(440,168)'),true,'source NPC footprint follows the actual quartermaster');
 assert.equal(a.evaluate('!passable(232,152)&&!passable(408,152)&&passable(184,152)&&passable(304,360)&&!passable(328,360)'),true,'original cargo blocks and one-cell gangway');
 const map=a.evaluate('JSON.stringify({walk:scenes[scene].walk,blocks:scenes[scene].blocks})');
 await a.run("chapterInteract('ballerinaInspectCargo')");assert.equal(a.evaluate('quest.ballerinaCargoChecked'),true);
 assert.equal(a.evaluate('JSON.stringify({walk:scenes[scene].walk,blocks:scenes[scene].blocks})'),map);await a.run("walkNear('ballerinaTakeWatch')");
 assert.equal(a.evaluate("nearPoint().id==='ballerinaTakeWatch'&&!actorBlocking(units[0].x,units[0].y)"),true);assert.equal(a.evaluate('errors.length'),0);
});

test('legacy checkpoints on an NPC tile remain valid and the player can walk out but cannot walk back into it',async()=>{
 const before=await quay(),saved=JSON.parse(before.files().primary);saved.position.x=488;saved.position.y=184;
 const a=resumed(JSON.stringify(saved));assert.equal(a.evaluate('validateSave(Native.readSave(0))'),true,'old native geometry-valid save remains compatible');assert.equal(a.evaluate('actorBlocking(units[0].x,units[0].y)'),true);
 await a.run('key(1)');assert.equal(a.evaluate('units[0].y'),200);await a.run('key(0)');assert.equal(a.evaluate('units[0].y'),200,'solid feet prevent re-entry');
 assert.equal(a.evaluate('nearPoint().id'), 'ballerinaSignOn');assert.equal(a.evaluate('save(true)'),true);const fresh=resumed(a.files().primary);assert.equal(fresh.evaluate('units[0].y===200&&nearPoint().id===\'ballerinaSignOn\''),true);assert.equal(fresh.evaluate('errors.length'),0);
});

test('evidence objects remain reachable at their source offset without inventing NPC collision',async()=>{
 const a=resumed(fixture('checkpoint-chapter44-v46.json'));await a.run("chapterInteract('ledgersLeaveSalon')");
 await a.run("walkNear('ledgersFindPayments')");assert.equal(a.evaluate('nearPoint().id'),'ledgersFindPayments');assert.equal(a.evaluate('actorBlocking(units[0].x,units[0].y)'),false);
 await a.run("chapterInteract('ledgersFindPayments')");assert.equal(a.evaluate('quest.sethicPaymentsFound'),true);assert.equal(a.evaluate('errors.length'),0);
});

test('moving patrol footprints follow source world feet and freeze with the paused world',async()=>{
 const a=resumed(fixture('checkpoint-chapter59-v61.json'));await a.run("(async()=>{for(const id of ['tathlumReturn','tathlumReceiveOrders','tathlumDepartNidal'])await chapterInteract(id);})()");
 assert.equal(a.evaluate("scene==='gheistano_road'&&units.length===5&&worldActorFootprints().length===2&&worldActorFootprints().every(n=>n.id==='nidal_patrol'&&actorBlocking(n.x,n.y))"),true);
 const first=a.evaluate('JSON.stringify(worldActorFootprints())');a.evaluate('Port.tick(1)');assert.notEqual(a.evaluate('JSON.stringify(worldActorFootprints())'),first);
 a.evaluate("openOverlay('pause')");const paused=a.evaluate('JSON.stringify(worldActorFootprints())');a.evaluate('Port.tick(2)');assert.equal(a.evaluate('JSON.stringify(worldActorFootprints())'),paused);
 assert.equal(a.evaluate('worldActorFootprints().every(n=>actorBlocking(n.x,n.y))'),true);assert.equal(a.evaluate('errors.length'),0);
});

test('a held Down and A reach late speakers from the north, including a resumed stop',async()=>{
 for(const [chapter,route,legs,x,y,point,progress] of [
  [60,['darkrainLeaveNidal'],[[2,1],[0,13],[3,1]],328,152,'darkrainMeetMother','darkrainPact'],
  [61,['skadiCrossFromSkull','skadiScout','skadiCover','skadiApproach'],[[0,7],[2,5]],328,152,'skadiParley','skadiFeastReached'],
  [63,['dinyarSplit'],[[2,1],[0,11],[3,1]],328,168,'nidalConsult','dinyarReached'],
  [64,['ilniusCutaway'],[[0,9],[3,8]],456,216,'ilniusMeetBruce','ilniusBruceMet']
 ]){
  const game=resumed(fixture('checkpoint-chapter'+chapter+'-v'+(chapter+2)+'.json'));
  await game.run('(async()=>{for(const id of '+JSON.stringify(route)+')await chapterInteract(id);})()');
  for(const [button,n] of legs)await game.run('(async()=>{for(let i=0;i<'+n+';i++)await key('+button+');})()');
  game.evaluate('Port.press(1);for(let i=0;i<27;i++)Port.tick(1/30);Port.release(1)');
  assert.equal(game.evaluate('units[0].x'),x,point);assert.equal(game.evaluate('units[0].y'),y,point);
  assert.equal(game.evaluate('nearPoint()?.id'),point);
  const loaded=resumed(game.evaluate('JSON.stringify(capture())'));
  assert.equal(loaded.evaluate('nearPoint()?.id'),point);
  await loaded.run('(async()=>{await key(4);await chapterDismiss();})()');
  assert.equal(loaded.evaluate('quest.'+progress),true,point);
  assert.equal(loaded.evaluate('errors.length'),0);
 }
});

test('walking directly to Viggo stops at his altar and old saves on the reserved step still work',async()=>{
 const a=await beneathShop();
 a.evaluate('Port.press(0);for(let i=0;i<90;i++)Port.tick(1/30)');
 assert.equal(a.evaluate("units[0].x===312&&units[0].y===168&&nearPoint().id==='altar'"),true);
 const saved=JSON.parse(a.evaluate('JSON.stringify(capture())'));
 saved.position={x:312,y:152};
 const old=resumed(JSON.stringify(saved));
 assert.equal(old.evaluate("units[0].x===312&&units[0].y===152&&nearPoint().id==='altar'"),true);
 await old.run('key(1)');
 assert.equal(old.evaluate("units[0].y===168&&nearPoint().id==='altar'"),true);
 old.evaluate('quest.victory=true');assert.equal(old.evaluate('passable(312,152)'),true);
 for(const game of [a,resumed(JSON.stringify(saved))]){
  await game.run('(async()=>{await key(4);Port.release(0);await dismiss();})()');
  assert.equal(game.evaluate("!!battle&&battle.enemies.some(e=>e.id==='viggo')&&quest.templeWound"),true);
  assert.equal(game.evaluate('errors.length'),0);
 }
});
