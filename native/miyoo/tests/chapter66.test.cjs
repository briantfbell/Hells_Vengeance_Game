'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter65-v67.json'),'utf8');
function start(primary=fixture){const a=createSession({primary});a.evaluate('resume()');return a;}
function valid(a,s){return a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')');}
async function plans(a){await a.run("(async()=>{for(const id of ['barleybridgeCutaway','barleybridgeBridge','barleybridgeGate','barleybridgeReport','barleybridgePlan'])await chapterInteract(id);})()");}
test('unchanged final source completes scouting, three plan cards, interactive maps, banquet and durable native main menu through buttons',async()=>{
 const a=start();a.evaluate('globalThis.NativeAuditStart=66');await a.run('runChecks()');assert.equal(a.evaluate("quest.guapoBanquetComplete&&scene==='guapo_party_boat'&&units.length===6&&mode==='game'&&visiblePoints().length===0"),true);assert.equal(a.evaluate('errors.length'),0);
 const compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8'),provenance=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/provenance.json'),'utf8'));
 for(const name of ['barleybridge-scout.js','chapter-map-preview.js']){const source=fs.readFileSync(path.join(__dirname,'../../../art-test',name),'utf8');assert.ok(compiled.includes(source));assert.equal(provenance.inputs['art-test/'+name],crypto.createHash('sha256').update(source).digest('hex'));}
});
test('the banquet leaves for Main menu only after a successful final checkpoint',async()=>{
 const route=start();
 await plans(route);
 await route.run("chapterInteract('guapoInvite')");
 const before=route.files(),stock=route.evaluate('JSON.stringify({inventory,hp,potions,uses,mendUses})');
 for(const fault of ['first write','full','unreadable']){
  const a=createSession(before),host=a.context.Native;
  a.evaluate('resume()');
  const write=host.writeSave,read=host.readSave;
  let attempts=0;
  host.writeSave=raw=>{
   attempts++;
   return fault==='first write'&&attempts===2&&write(raw);
  };
  if(fault==='unreadable'){
   host.readSave=()=>null;
   a.evaluate('retryReadBlocked=true;setCheckpointError("Read failed. Autosave paused. START then Y for slots.")');
  }
  await a.run("chapterInteract('guapoBanquet')");
  assert.equal(a.evaluate('errors.length'),0);
  assert.equal(a.evaluate('JSON.stringify({inventory,hp,potions,uses,mendUses})'),stock);
  assert.equal(a.evaluate('quest.guapoBanquetComplete'),true);
  assert.equal(attempts,fault==='unreadable'?0:2);
  if(fault!=='first write'){
   assert.deepEqual(a.files(),before);
   assert.equal(a.evaluate('mode'),'game');
   assert.match(a.evaluate('noticeText()'),fault==='full'?/Save failed/:/Read failed/);
   await a.run('(async()=>{for(const b of [8,0,0,4])await key(b);})()');
   assert.equal(a.evaluate('overlay.kind'),'unsaved-confirm');
   assert.equal(a.evaluate('overlay.index'),0);
   await a.run('key(5)');
   host.writeSave=write;host.readSave=read;
   await a.run('key(4)');
  }
  assert.equal(a.evaluate('mode'),'menu');
  assert.equal(a.evaluate('checkpointError'),'');
  assert.doesNotMatch(a.evaluate('noticeText()'),/Scene error/);
  assert.equal(JSON.parse(a.files().primary).quest.guapoBanquetComplete,true);
  assert.equal(a.files().backup,before.primary);
  await a.run('key(4)');
  assert.equal(a.evaluate("mode==='game'&&scene==='guapo_party_boat'&&quest.guapoBanquetComplete"),true);
 }
});

test('typed source flags and locations preserve partial scouting, plan-review and final checkpoints',async()=>{
 let a=start();assert.equal(await a.run("BarleybridgeScout.interact('guapoBanquet')"),false);await plans(a);assert.equal(a.evaluate('save(true)'),true);a=start(a.files().primary);assert.equal(a.evaluate("BarleybridgeScout.target().id==='guapoInvite'&&units.length===1"),true);
 await a.run("chapterInteract('guapoInvite')");assert.equal(a.evaluate('save(true)'),true);const before=a.files().primary,b=start(before);assert.equal(b.evaluate("scene==='guapo_party_boat'&&units.length===6&&BarleybridgeScout.target().id==='guapoBanquet'"),true);await b.run("chapterInteract('guapoBanquet')");assert.equal(b.evaluate("mode==='menu'&&readSave().quest.guapoBanquetComplete"),true);const complete=JSON.parse(b.files().primary);
 for(const flag of ['ilniusTempleComplete','barleybridgeReached','barleybridgeCrossingSeen','barleybridgeGateSeen','barleybridgeScoutComplete','barleybridgePlanReviewed']){const s=structuredClone(complete);s.quest[flag]=false;assert.equal(valid(b,s),false,flag);}
 for(const flag of ['barleybridgeReached','barleybridgeCrossingSeen','barleybridgeGateSeen','barleybridgeScoutComplete','barleybridgePlanReviewed','guapoBanquetComplete'])for(const bad of [null,1,'true',[]]){const s=structuredClone(complete);s.quest[flag]=bad;assert.equal(valid(b,s),false,'typed '+flag);}
 for(const scene of ['ilnius_inner_temple','barleybridge_approach']){const s=structuredClone(complete);s.scene=scene;assert.equal(valid(b,s),false,scene);}
 const fresh=start(b.files().primary);assert.equal(fresh.evaluate('quest.guapoBanquetComplete&&visiblePoints().length===0&&!nearPoint()'),true);
});
test('final outro preserves approved illustration and return-to-menu hint while cancelled cards cannot complete the banquet',async()=>{
 const a=start();await plans(a);await a.run("chapterInteract('guapoInvite')");a.evaluate('save(true)');const saved=a.files().primary;await a.run("(async()=>{await walkNear('guapoBanquet');await key(4);while(dialog)await key(4);await until(()=>journey?.title==='To be continued…','recorded end card');})()");assert.equal(a.evaluate('!!quest.guapoBanquetComplete'),false);assert.equal(a.evaluate('save(true)'),false);a.evaluate('resume()');assert.equal(a.evaluate("!quest.guapoBanquetComplete&&BarleybridgeScout.target().id==='guapoBanquet'"),true);
 const b=start(saved);await b.run("(async()=>{await walkNear('guapoBanquet');await key(4);while(dialog)await key(4);await until(()=>journey?.title==='To be continued…','end card');while(journey?.title==='To be continued…')await key(4);await until(()=>journey?.outro,'outro');})()");assert.equal(b.evaluate("journey.illustration==='guapo-banquet-outro-v1.png'&&!quest.guapoBanquetComplete"),true);b.evaluate('Port.render()');assert.ok(b.drawing().some(d=>d.op==='background'&&d.args[0]==='journey-guapo-outro'));assert.ok(b.drawing().some(d=>d.op==='text'&&d.args[2]==='A: Return to main menu'));await b.run('chapterDismiss()');assert.equal(b.evaluate("mode==='menu'&&readSave().quest.guapoBanquetComplete"),true);assert.equal(b.evaluate('errors.length'),0);
});
test('reference maps and original marker/path/passages run inside the native overlay without altering campaign state',async()=>{
 const a=start();await plans(a);const state=a.evaluate('JSON.stringify(capture())'),assets=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/assets.json'),'utf8'));
 assert.equal(a.evaluate('NATIVE_ART.planningMaps.length'),10);await a.run('(async()=>{await key(9);await key(4);await key(1);await key(4);})()');assert.equal(a.evaluate("overlay.kind==='planmap'&&overlay.id==='barleybridge-approach-v1'"),true);
 a.evaluate('Port.render()');assert.deepEqual(a.drawing().filter(d=>d.op==='background').map(d=>d.args[0]),['plan-barleybridge-approach-v1'],'one planning background avoids per-frame world/plan cache thrash');await a.run("walkNativePlanStop('barleybridge-approach-v1','Trace the crossing')");await a.run('key(4)');assert.equal(a.evaluate("overlay.id==='barleybridge-town-v1'"),true);assert.equal(a.evaluate('JSON.stringify(capture())'),state);
 for(const entry of a.evaluate('NATIVE_ART.planningMaps')){assert.equal(assets.maps[entry.scene],entry.id+'.png');assert.equal(assets.mapLayers[entry.scene].contain,true);}
 assert.equal(a.evaluate('errors.length'),0);
});

test('the closing pages hold all six guests in the same poses until the banquet illustration',async()=>{
 const a=start();await plans(a);await a.run("chapterInteract('guapoInvite')");
 const deck=()=>{
  a.evaluate('Port.render()');
  return a.drawing().filter(c=>c.op==='blit'&&/walking|jason-world/.test(c.args[0])).map(c=>c.args);
 };
 for(const leader of ['freya','guapo']){
  a.evaluate("lead='"+leader+"';seedParty(328,344);save(true);resume()");
  const saved=a.files().primary;
  await a.run("walkNear('guapoBanquet')");
  const before=a.evaluate('JSON.stringify(capture())');
  await a.run("key(4)");
  assert.equal(a.evaluate("dialog?.speakerId"),'guapo');
  assert.equal(a.evaluate("showFieldMarker(nearPoint())"),false);
  const toast=deck();
  assert.equal(toast.length,6);
  await a.run("(async()=>{while(dialog)await key(4);await until(()=>!!journey,'recorded end');})()");
  for(const page of [0,1]){
   if(page)await a.run('key(4)');
   assert.equal(a.evaluate('journey.page'),page);
   assert.deepEqual(deck(),toast);
   const rows=a.drawing().filter(c=>c.op==='text'&&[370,390,410].includes(c.args[1])).map(c=>c.args[2]);
   assert.equal(rows.length,2);
   assert.equal(rows.join(' '),page?
    "The rest of the Tathlum plan is still in your journal and planning maps. Tonight, El Guapo is buying.":
    "You've reached the end of the recorded campaign for now.");
   assert.equal(a.evaluate('JSON.stringify(capture())'),before);
   assert.equal(a.files().primary,saved);
  }
  await a.run('key(4)');
  assert.equal(a.evaluate('journey.outro'),true);
  assert.equal(deck().length,0);
  a.evaluate('resume()');
  assert.equal(a.evaluate("BarleybridgeScout.target().id"),'guapoBanquet');
 }
});

test('the Covenant theme runs from the three Tathlum cards through maps and invitation, then the boat takes over',async()=>{
 const a=start();
 await a.run("(async()=>{for(const id of ['barleybridgeCutaway','barleybridgeBridge','barleybridgeGate','barleybridgeReport'])await chapterInteract(id);})()");
 assert.equal(a.evaluate('nativeMusicCue()'),'ambient');
 const review=async app=>app.run("(async()=>{await walkNear('barleybridgePlan');await key(4);await until(()=>!!journey,'plan card');})()");
 await review(a);
 assert.equal(a.evaluate('nativeMusicCue()'),'covenant');
 a.evaluate('resume()');
 assert.equal(a.evaluate('nativeMusicCue()'),'ambient','interrupted review returns to scouting');
 const b=start(a.files().primary);
 await review(b);
 for(const place of ['Barleybridge','Warlock Island','Egorian']){
  const title='Tathlum Plan · '+place;
  assert.equal(b.evaluate('journey.title'),title);
  for(let page=0;page<5&&b.evaluate('journey?.title')===title;page++){
   assert.equal(b.evaluate('nativeMusicCue()'),'covenant');
   await b.run('key(4)');
  }
  assert.notEqual(b.evaluate('journey?.title'),title);
 }
 await b.run('chapterDismiss()');
 assert.equal(b.evaluate('quest.barleybridgePlanReviewed'),true);
 const c=start(b.files().primary);
 assert.equal(c.evaluate('nativeMusicCue()'),'covenant');
 await c.run('(async()=>{await key(9);await key(4);await key(1);await key(4);})()');
 assert.equal(c.evaluate('overlay.kind'),'planmap');
 assert.equal(c.evaluate('nativeMusicCue()'),'covenant');
 await c.run("(async()=>{await key(5);await key(5);await key(5);await walkNear('guapoInvite');await key(4);await until(()=>!!dialog,'invitation');})()");
 assert.equal(c.evaluate('nativeMusicCue()'),'covenant');
 await c.run("(async()=>{await key(4);await until(()=>scene==='guapo_party_boat','party boards');})()");
 assert.equal(c.evaluate('nativeMusicCue()'),'guapo_party_boat');
 await c.run("chapterDismiss()");
 await c.run("chapterInteract('guapoBanquet')");
 assert.equal(c.evaluate('nativeMusicCue()'),'title');
 await c.run('key(4)');
 assert.equal(c.evaluate('nativeMusicCue()'),'guapo_party_boat');
});
