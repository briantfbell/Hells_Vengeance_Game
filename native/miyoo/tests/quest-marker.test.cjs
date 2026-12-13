'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),acorn=require('acorn');
const {createSession}=require('../test-node.cjs');
const helper=fs.readFileSync(path.join(__dirname,'../quest-marker.js'),'utf8');
const engine=fs.readFileSync(path.join(__dirname,'../../../art-test/chapter-engine.js'),'utf8');
let sourceLoop;
function walk(n){if(!n||typeof n!=='object')return;if(n.type==='ForOfStatement'&&n.left.declarations?.[0]?.id.name==='rawTarget')sourceLoop=n;for(const value of Object.values(n))if(Array.isArray(value))value.forEach(walk);else if(value&&typeof value==='object')walk(value);}
walk(acorn.parse(engine,{ecmaVersion:'latest'}));assert.ok(sourceLoop,'original desktop quest diamond loop');
const ids=a=>Array.from(a.evaluate('NativeQuestMarker.current().targets.map(p=>p.id)'));
function session(primary){const a=createSession(primary?{primary}:{});if(primary)a.evaluate('resume()');if(!a.evaluate('typeof NativeQuestMarker!==\'undefined\''))vm.runInContext(helper,a.context,{filename:'quest-marker.js'});return a;}
function saved(name){return session(fs.readFileSync(path.join(__dirname,'fixtures',name),'utf8'));}
async function opening(){const a=session();await a.run("(async()=>{initialize('freya');await dismiss();})()");return a;}
function record(){
 let state={alpha:1,fill:null,stroke:null,width:1},stack=[],shape=[];const commands=[];
 const g={save(){stack.push({...state});},restore(){state=stack.pop();},beginPath(){shape=[];},moveTo(x,y){shape.push(['move',x,y]);},lineTo(x,y){shape.push(['line',x,y]);},closePath(){shape.push(['close']);},fill(){commands.push({paint:'fill',color:state.fill,alpha:state.alpha,shape:shape.map(p=>[...p])});},stroke(){commands.push({paint:'stroke',color:state.stroke,alpha:state.alpha,width:state.width,shape:shape.map(p=>[...p])});}};
 for(const [key,field]of [['globalAlpha','alpha'],['fillStyle','fill'],['strokeStyle','stroke'],['lineWidth','width']])Object.defineProperty(g,key,{get:()=>state[field],set:v=>{state[field]=v;}});
 return {g,commands};
}
function sourceParity(a,time=0){
 const before=a.evaluate('JSON.stringify(capture())'),actual=record(),expected=record(),guide=a.evaluate('QuestGuide.current()');
 const sourceActors=a.evaluate("quest.chapter2?[...(campaignNPCs()||[]),...townsfolk()]:scene==='temple'?[{id:'viggo',x:312,y:136}]:scene==='tavern'?[{id:'cultist',x:264,y:120}]:[{id:'guard',x:472,y:184}]");
 const reference=a.evaluate('(function(ctx,guide,npcs,t){'+engine.slice(sourceLoop.start,sourceLoop.end)+'})');reference(expected.g,guide,sourceActors,time);
 a.context.questMarkerTestCanvas=actual.g;a.evaluate('NativeQuestMarker.draw(questMarkerTestCanvas,'+time+')');
 assert.deepEqual(actual.commands,expected.commands,'native diamond paint/shape/position exactly follows original desktop loop');
 assert.equal(a.evaluate('JSON.stringify(capture())'),before,'marker selection and drawing do not alter campaign/save state');
 return actual.commands;
}

test('the church challenges stay on the aisle and altar after the defenders fall',async()=>{
 const a=saved('checkpoint-chapter6-v8.json');
 const route=async(...ids)=>{for(const id of ids)await a.run("chapterInteract('"+id+"')");};
 function marked(action,word){
  const read=a.evaluate;
  assert.deepEqual(ids(a),[action]);
  assert.equal(read('fieldMarkerPosition(NativeQuestMarker.current().target,worldActorFootprints()).x'),328);
  assert.match(read('objective()'),word);
  sourceParity(a);
 }
 await route('churchArcRoad','missingRemains','followChurchTracks','breachChurch','entryFight');
 await a.run("chapterFight('church_entry')");
 await route('hallRoad','hallFight');
 await a.run("chapterFight('church_hall')");
 await route('sanctuaryRoad','kantariaWindow','interruptRitual','sanctuaryFight');
 await a.run("chapterFight('church_sanctuary')");
 marked('allamarFight',/aisle/);
 assert.equal(a.evaluate('nearPoint(408,216)?.id'),undefined);
 assert.equal(a.evaluate('nearPoint(328,216)?.id'),'allamarFight');
 await route('allamarFight');
 await a.run("chapterFight('church_allamar')");
 await route('destroyGhast','altarRoad','breakAltar');
 marked('assassinBoon',/altar/);
 assert.equal(a.evaluate('nearPoint(376,216)?.id'),undefined);
 assert.equal(a.evaluate('nearPoint(328,184)?.id'),'assassinBoon');
 await route('assassinBoon');
 assert.deepEqual(ids(a),['trainingRoad']);
});

test('the jail and square rides clear stale markers and button text only during staging',async()=>{
 for(const [chapter,file,point,when]of [
  [4,'checkpoint-chapter3-v6.json','bolgartStocks','LastStand.mountedFinish()'],
  [6,'checkpoint-chapter5-v7.json','executionStart','PoliticalMovement.mountedCharge()']
 ]){
  const a=saved(file);
  let free=false,active=false;
  a.context.observeRide=(riding,visible,dialogue)=>{
   if(!riding){if(visible)free=true;return;}
   assert.equal(visible,false);
   if(!dialogue){
    assert.ok(!a.drawing().some(d=>d.op==='text'&&[443,460].includes(d.args[1])),'no idle footer during the ride');
    active=true;
   }
  };
  await a.run(`(async()=>{
   const oldPause=pause;
   pause=async()=>{await oldPause();
    const target=NativeQuestMarker.current().targets.find(p=>p.id==='${point}');
    if(target&&!battle&&!journey){Port.render();observeRide(${when},showFieldMarker(target),!!dialog);}
   };
   await runChapter${chapter===4?'Four':'Six'}Checks();
  })()`);
  assert.ok(free&&active,'the approach and ride were both sampled');
  assert.equal(a.evaluate(when),false);
 }
});

test('opening marker follows the actual Silver Star objective even beside the locked docks',async()=>{
 const a=await opening();assert.deepEqual(ids(a),['silver']);assert.equal(a.evaluate('NativeQuestMarker.current().text'),'Find the Silver Star.');
 assert.equal(a.evaluate("visiblePoints().some(p=>p.id==='ship')&&visiblePoints().some(p=>p.id==='guard')"),true,'other nearby actions remain separate from quest guidance');
 await a.run("walkNear('ship')");assert.equal(a.evaluate('nearPoint().id'),'ship');assert.deepEqual(ids(a),['silver'],'nearest optional/locked action cannot replace current quest');
 const paint=sourceParity(a,.6);assert.equal(paint.length,3);assert.deepEqual(paint.map(p=>[p.paint,p.color,p.alpha]),[['fill','#f2cf7e',.8],['stroke','#31202a',.8],['fill','#492a2a',1]]);assert.equal(paint[1].width,2);
 assert.deepEqual(paint[0].shape,[['move',142,72],['line',151,81],['line',142,91],['line',133,81],['close']]);assert.deepEqual(paint[2].shape,[['move',142,76],['line',146,81],['line',142,86],['line',138,81],['close']]);
});

test('leave the Silver Star rope, reload, then use the stairs or reconsider',async()=>{
 const a=await opening();
 await a.run("(async()=>{await chapterInteract('silver');await chapterInteract('rope',()=>1);})()");
 assert.deepEqual(ids(a),['stairs']);sourceParity(a);
 assert.equal(a.evaluate('nearPoint().id'),'rope');
 assert.match(a.evaluate('objective()'),/stairs/);
 const checkpoint=a.files().primary;
 assert.equal(JSON.parse(checkpoint).quest.stairsKnown,true);
 for(const cut of [false,true]){
  const b=session(checkpoint);
  assert.deepEqual(ids(b),['stairs']);
  if(cut)await b.run("chapterInteract('rope')");
  assert.equal(b.evaluate('!!quest.ropeCut'),cut);
  assert.equal(b.evaluate('!!quest.bell'),false);
  await b.run("(async()=>{await chapterInteract('stairs');await chapterInteract('altar');})()");
  assert.equal(b.evaluate('battle.enemies.length'),cut?2:3);
 }
});

test('finding the cellar keeps the rope optional after an inquiry or a return before combat',async()=>{
 for(const branch of ["await chapterInteract('barkeep',()=>1)","await chapterInteract('stairs');await chapterInteract('upstairs')"]){
  const a=await opening();
  await a.run("(async()=>{await chapterInteract('silver');"+branch+";})()");
  assert.equal(a.evaluate('quest.stairsKnown'),true);
  assert.deepEqual(ids(a),['stairs']);
  await a.run("chapterInteract('rope')");
  assert.equal(a.evaluate('quest.ropeCut'),true);
  assert.deepEqual(ids(a),['stairs']);
 }
});

test('the victorious altar shows the remaining task after equipping and backtracking',async()=>{
 const a=await opening();
 await a.run("(async()=>{await chapterInteract('silver');await chapterInteract('stairs');let seed=48278;Math.random=()=>((seed=seed*16807%2147483647)-1)/2147483646;await chapterInteract('altar');await key(4);for(let i=0;i<50&&battle;i++)await chooseAction('attack');await chapterDismiss();check(quest.victory,'altar secured');await chapterInteract('aftermath');await equipInventoryWeapon('scimitar');})()");
 assert.match(a.evaluate('objective()'),/^Plant.*rapier/);
 await a.run("chapterInteract('upstairs')");
 assert.deepEqual(ids(a),['stairs']);
 await a.run("(async()=>{await chapterInteract('stairs');})()");
 assert.equal(a.evaluate("quest.victory&&!quest.ropeCut&&!quest.bell&&!quest.planted&&inventory.equipped.freya==='scimitar'"),true);
 assert.match(a.evaluate('objective()'),/^Plant.*rapier/);
 await a.run("chapterInteract('aftermath')");
 assert.equal(a.evaluate('quest.planted'),true);
 assert.deepEqual(ids(a),['aftermath']);
});

test('the shop stays inspectable without re-opening the alarm after victory',async()=>{
 for(const status of ['intact','cut','rung']){
  const a=await opening();
  await a.run("chapterInteract('silver')");
  a.evaluate("quest.victory=true;quest.ropeCut="+(status==='cut')+";quest.bell="+(status==='rung')+";Math.random=()=>{throw Error('late intimidation roll');}");
  const before=a.evaluate('JSON.stringify(quest)');
  await a.run("(async()=>{await walkNear('rope');await key(4);await until(()=>!!dialog,'rope still inspectable');await chapterDismiss(()=>{throw Error('late bell choice');});await chapterInteract('barkeep',()=>2);})()");
  assert.equal(a.evaluate('JSON.stringify(quest)'),before);
  assert.equal(a.evaluate('errors.length'),0);
 }
});

test('controller progress moves the marker from shop rope to stairs and Viggo rather than every map point',async()=>{
 const a=await opening();await a.run("(async()=>{await walkNear('silver');await key(4);await dismiss();})()");assert.deepEqual(ids(a),['rope']);sourceParity(a);
 await a.run("(async()=>{await walkNear('rope');await key(4);await chapterDismiss();})()");assert.equal(a.evaluate('quest.ropeCut'),true);assert.deepEqual(ids(a),['stairs']);sourceParity(a);
 await a.run("(async()=>{await walkNear('stairs');await key(4);await chapterDismiss();})()");assert.deepEqual(ids(a),['altar']);const paint=sourceParity(a);
 assert.deepEqual(paint[0].shape[0],['move',312,60],'Viggo diamond is above his actual feet/body, not on the altar floor');
 a.evaluate("Native.scope('world');NativeQuestMarker.draw(nativeCanvas(),0)");const lines=a.drawing().filter(d=>d.op==='line');assert.ok(lines.some(d=>d.args[4]==='#f2cf7e'&&d.args[6]===204));assert.ok(lines.some(d=>d.args[4]==='#31202a'&&d.args[5]===2&&d.args[6]===204));assert.ok(lines.some(d=>d.args[4]==='#492a2a'&&d.args[6]===255));assert.equal(a.evaluate('errors.length'),0);
 a.evaluate('reduce.matches=true');assert.deepEqual(sourceParity(a,0),sourceParity(a,1.2),'reduced motion keeps original diamond still');
});

test('both renderers set aside only the current speaker marker until the dialogue closes',async()=>{
 const a=saved('checkpoint-chapter48-v50.json');
 await a.run("(async()=>{await chapterInteract('hinjiTavernDepart');await chapterInteract('hinjiTavernToast',()=>0);await walkNear('hinjiTavernArrest');})()");
 const before=sourceParity(a);
 assert.equal(before.length,3);
 a.evaluate("faceFieldSpeaker(nearPoint());say('guard','Name?')");
 assert.deepEqual(ids(a),['hinjiTavernArrest'],'dialogue never changes the underlying objective');
 assert.deepEqual(sourceParity(a),[]);
 await a.run('key(4)');
 assert.deepEqual(sourceParity(a),before,'same position immediately after dismissal');
 a.evaluate("say('titus_vel','Titus Vel.')");
 assert.deepEqual(sourceParity(a),[],'the watch diamond does not reappear over a reply from the bar');
 await a.run('key(4)');
 assert.deepEqual(sourceParity(a),before);

 const street=await opening();
 const silver=sourceParity(street);
 await street.run("(async()=>{await walkNear('guard');await key(4);await until(()=>!!dialog,'guard');})()");
 assert.deepEqual(sourceParity(street),silver,'the next destination stays visible during an optional conversation');
});

test('the council marks the mayor, Loredana and Razelago in order on a legacy approach',async()=>{
 const a=saved('checkpoint-chapter15-v17.json');
 await a.run("chapterInteract('kantariaAftermathRoad')");
 for(const [id,x,y,name] of [
  ['kantariaMayor',328,133,'Linton Demeer'],
  ['uskwoodDeed',232,141,'Loredana Viorica'],
  ['kantariaGifts',424,141,'Razelago']
 ]){
  assert.deepEqual(ids(a),[id]);
  assert.deepEqual(sourceParity(a)[0].shape[0],['move',x,y-9]);
  await a.run("(async()=>{await walkNear('"+id+"');await key(4);await until(()=>!!dialog,'council');})()");
  assert.equal(a.evaluate('dialog.speaker'),name);
  assert.deepEqual(sourceParity(a),[],'addressed speaker stays visible');
  await a.run('chapterDismiss()');
 }
 assert.equal(a.evaluate("quest.kantariaGiftsReceived&&inventory.equipped.reese==='silent_sentry'"),true);
 assert.deepEqual(ids(a),['capitalOrders']);
 assert.deepEqual(sourceParity(a)[0].shape[0],['move',328,282],'the transport marker stays at the exit');
});

test('Westcrown marks Brado, then only unfinished parallel favors, then his report',async()=>{
 const a=saved('checkpoint-chapter39-v41.json');await a.run("chapterInteract('westcrownDepart')");assert.deepEqual(ids(a),['westcrownMeetBrado']);sourceParity(a,.3);
 await a.run("chapterInteract('westcrownMeetBrado')");assert.deepEqual(ids(a),['westcrownCheckManifest','westcrownDeliverNote','westcrownCheckBerth']);sourceParity(a);
 await a.run("chapterInteract('westcrownDeliverNote')");assert.deepEqual(ids(a),['westcrownCheckManifest','westcrownCheckBerth']);
 await a.run("(async()=>{await chapterInteract('westcrownCheckBerth');await chapterInteract('westcrownCheckManifest');})()");assert.deepEqual(ids(a),['westcrownReport']);sourceParity(a);assert.equal(a.evaluate('errors.length'),0);
});

test('evidence gates mark both remaining records without revealing the locked submission or loan route',async()=>{
 const a=saved('checkpoint-chapter44-v46.json');await a.run("chapterInteract('ledgersLeaveSalon')");assert.deepEqual(ids(a),['ledgersFindPayments','ledgersMatchRegister']);sourceParity(a);
 await a.run("chapterInteract('ledgersFindPayments')");assert.deepEqual(ids(a),['ledgersMatchRegister']);sourceParity(a);
 await a.run("chapterInteract('ledgersMatchRegister')");assert.deepEqual(ids(a),['ledgersFileEvidence']);assert.equal(a.evaluate('errors.length'),0);
});

test('original explicit marker coordinates and completed campaign suppression survive fresh saves',()=>{
 const pending=saved('checkpoint-chapter65-v67.json');assert.deepEqual(ids(pending),['barleybridgeCutaway']);const paint=sourceParity(pending);assert.deepEqual(paint[0].shape[0],['move',328,368],'source marker override is not shifted a second time');
 const completed=saved('checkpoint-chapter66-v68.json'),before=completed.evaluate('JSON.stringify(capture())'),g=record();assert.deepEqual(ids(completed),[]);completed.context.questMarkerTestCanvas=g.g;assert.equal(completed.evaluate('NativeQuestMarker.draw(questMarkerTestCanvas,0)'),0);assert.deepEqual(g.commands,[]);assert.equal(completed.evaluate('JSON.stringify(capture())'),before);assert.equal(completed.evaluate('errors.length'),0);
 const guide=fs.readFileSync(path.join(__dirname,'../../../art-test/quest-guide.js'),'utf8');assert.ok(fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8').includes(guide),'original quest priority logic remains embedded unchanged');
});

test('Jaquen’s quest diamond stays clear of the header at both ends of the idle motion',async()=>{
 const a=saved('checkpoint-chapter18-v20.json');
 await a.run("(async()=>{for(const id of ['nightLeave','nightSvetlana','nightFollowLead','nightInspect'])await chapterInteract(id);})()");
 assert.deepEqual(ids(a),['nightContract']);
 for(const t of [0,.63,1.89]){
  const edge=sourceParity(a,t)[0].shape.filter(p=>p.length===3);
  assert.ok(edge.every(([,x,y])=>x===344||x===335||x===353));
  assert.ok(edge.every(([,x,y])=>y>=1&&y<399));
 }
});

test('Corrine’s debrief turns the listening party without changing their approach or travel direction',async()=>{
 const a=saved('checkpoint-chapter41-v43.json');
 await a.run("(async()=>{await chapterInteract('stingGoToCorrine');await walkNear('stingBriefing');})()");
 const formation=()=>a.evaluate('JSON.stringify(units.map(u=>[u.id,u.x,u.y,u.dir]))');
 const poses=()=>{
  a.evaluate('Port.render()');
  const walking=a.drawing().filter(d=>d.op==='blit'&&d.args[0]==='walking');
  return ['freya','guapo','reese'].map(id=>{
   const row=a.evaluate("NATIVE_ART.partyRows['"+id+"']");
   const actor=walking.find(d=>d.args[4]===row*64);
   assert.ok(actor,id+' on the field');
   return ['up','down','left','right'][actor.args[3]/(4*64)];
  });
 };
 const before=formation(),approach=poses();
 assert.deepEqual(approach,['up','up','right']);
 await a.run('key(4)');
 assert.equal(a.evaluate('dialog.speakerId'),'corrine');
 assert.deepEqual(poses(),['left','left','up']);
 assert.equal(formation(),before);
 await a.run('chapterDismiss()');
 assert.deepEqual(poses(),approach);
 assert.equal(formation(),before);
});

function guideFrame(a){
 a.evaluate('Port.render()');
 const calls=a.drawing();
 assert.equal(calls.filter(c=>c.op==='fieldMap').length,1);
 return calls.filter(c=>c.op==='text').map(c=>c.args);
}
const guideTap=(a,b)=>a.evaluate('Port.press('+b+');Port.release('+b+')');

test('SELECT honors old checkpoints and closing the field guide never moves the party or writes a save',()=>{
 for(const file of fs.readdirSync(path.join(__dirname,'fixtures')).filter(f=>/^checkpoint.*[.]json$/.test(f))){
  const a=saved(file),save=a.files().primary;
  const player=()=>a.evaluate('JSON.stringify([capture(),units])'),before=player();
  guideTap(a,9);
  const rows=guideFrame(a);
  assert.ok(rows.every(([x,y,label])=>x>=0&&y>=0&&x+label.length*11<=630&&y<450),file);
  assert.ok(rows.some(row=>row[2]===a.evaluate('ascii(objective())')),file);
  assert.equal(rows.some(row=>row[2]==='No active marker'),!!a.evaluate('quest.guapoBanquetComplete'),file);
  assert.equal(a.evaluate('NativeStorageMenu.chapterInfo(quest).chapter'),a.evaluate('NativeStorageMenu.preview(Native.readSave(0)).chapter'));
  guideTap(a,9);
  assert.equal(a.evaluate('overlay'),null,file);
  assert.equal(player(),before,file);
  assert.equal(a.files().primary,save,file);
 }
});

test('the quay numbers three active favors, then drops the visited berth',async()=>{
 const a=saved('checkpoint-chapter39-v41.json');
 await a.run("(async()=>{await chapterInteract('westcrownDepart');await chapterInteract('westcrownMeetBrado');})()");
 function guide(){
  guideTap(a,9);
  const rows=guideFrame(a);
  guideTap(a,5);
  return [rows.filter(([x,y,t])=>x>=365&&y>=160&&/^[123]$/.test(t)).map(row=>row[2]),
    rows.filter(([x,y])=>x===400&&y>=160).map(row=>row[2]).join(' ')];
 }
 assert.deepEqual(guide(),[['1','2','3'],'Check the freight ledger Deliver the sealed note Check the canal berth']);
 await a.run("chapterInteract('westcrownCheckBerth')");
 assert.deepEqual(guide(),[['1','2'],'Check the freight ledger Deliver the sealed note']);
});

test('the guide preserves the completed boat, Tathlum journal, planning map and exit routes',()=>{
 const a=saved('checkpoint-ui-v76.json'),before=a.evaluate('JSON.stringify(capture())'),file=a.files().primary;
 guideTap(a,9);
 assert.ok(guideFrame(a).some(row=>row[2]==='A: Planning maps and Tathlum journal'));
 for(const [b,kind] of [[4,'planning'],[4,'planjournal'],[5,'planning'],[1,'planning'],[4,'planmap'],[5,'planning'],[5,'details']]){
  guideTap(a,b);
  assert.equal(a.evaluate('overlay?.kind'),kind);
  a.evaluate('Port.render()');
 }
 guideFrame(a);
 guideTap(a,5);
 assert.equal(a.evaluate('overlay'),null);
 assert.equal(a.evaluate('JSON.stringify(capture())'),before);
 assert.equal(a.files().primary,file);
});

test('the tailor exit compass leads out of the crowd even one tile before the wall',async()=>{
 const a=saved('checkpoint-chapter36-v38.json');
 await a.run(`(async()=>{
  for(const id of ['egorianFountainVision','egorianFountainMeeting','egorianScoutTailor','egorianObserveShop',
   'egorianObserveHome','egorianObserveSchools','egorianTailorReport','egorianCarryOutOrders','egorianSeeTailorAftermath'])
    await chapterInteract(id);
  for(const b of [2,2,2,0,0,3,3])await key(b);
 })()`);
 assert.deepEqual(ids(a),['egorianDepartForRemesiana']);
 const bearing=()=>{
  guideTap(a,9);
  const text=guideFrame(a).filter(([x])=>x===461).map(row=>row[2]);
  guideTap(a,5);
  return text;
 };
 assert.equal(a.evaluate("units[0].x+','+units[0].y"),'184,312');
 assert.deepEqual(bearing(),['Start with','Left']);
 await a.run('key(2)');
 const before=a.evaluate('JSON.stringify(capture())');
 assert.deepEqual(bearing(),['Start with','Left > Down']);
 assert.equal(a.evaluate('JSON.stringify(capture())'),before);
 await a.run('key(2)');await a.run('key(1)');
 assert.deepEqual(bearing(),['Start with','Down > Right']);
 await a.run("(async()=>{await key(1);for(let i=0;i<26&&!nearPoint();i++)await key(3);})()");
 assert.equal(a.evaluate('nearPoint()?.id'),'egorianDepartForRemesiana');
 assert.deepEqual(bearing(),['In reach','Close, then A']);
});

test('the compass routes around the blocked grove entrance, then confirms the interaction',async()=>{
 const a=saved('checkpoint-chapter56-v58.json');
 const s=JSON.parse(a.files().primary);
 Object.assign(s.quest,{barrowRoadReached:true,barrowStones:6,barrowScoutsDefeated:true});
 s.scene='barrow_road';
 s.position={x:328,y:152};
 a.context.s=s;
 a.evaluate('applyCheckpoint(s)');
 const before=a.evaluate('JSON.stringify(capture())');
 assert.deepEqual(ids(a),['barrowEnterGrove']);
 guideTap(a,9);
 const bearing=()=>guideFrame(a).filter(([x])=>x===461).map(row=>row[2]);
 assert.deepEqual(bearing(),['Start with','Right > Up']);
 const cached=a.evaluate('overlay.detour');
 assert.deepEqual(bearing(),['Start with','Right > Up']);
 assert.strictEqual(a.evaluate('overlay.detour'),cached);
 guideTap(a,5);
 assert.equal(a.evaluate('JSON.stringify(capture())'),before);
 await a.run('key(3)');
 await a.run('key(0)');
 assert.equal(a.evaluate('nearPoint()?.id'),'barrowEnterGrove');
 guideTap(a,9);
 assert.deepEqual(bearing(),['In reach','Close, then A']);
});

test('all ten maps and the original three journal notes fit their own panels',()=>{
 const a=saved('checkpoint-ui-v76.json');
 const before=a.evaluate('JSON.stringify(capture())'),file=a.files().primary;
 const frame=()=>{
  a.evaluate('Native.scope();drawNativePlanning()');
  const rows=a.drawing().filter(c=>c.op==='text').map(c=>c.args);
  for(const [i,[x,y,t]] of rows.entries()){
   assert.ok(x>=20&&x+11*t.length<=620&&y>=20&&y+16<=464,t+' fits inside the panel');
   for(const [left,top,prior] of rows.slice(0,i))
    assert.ok(Math.abs(top-y)>=19||left+prior.length*11<x||x+t.length*11<left,t+' clears '+prior);
  }
  return rows;
 };
 guideTap(a,9);guideTap(a,4);
 const maps=JSON.parse(a.evaluate('JSON.stringify(NATIVE_ART.planningMaps.map(m=>ascii(m.label)))'));
 assert.equal(maps.length,10);
 const checkList=()=>{
  const menu=frame().filter(([,y])=>y>=60&&y<405);
  assert.deepEqual(menu.map(([, ,label])=>label.slice(2)),['Tathlum journal',...maps]);
  assert.equal(menu.filter(([, ,label])=>label.startsWith('> ')).length,1);
 };
 checkList();
 guideTap(a,4);
 const journal=frame();
 const body=journal.filter(([,y])=>y>=60).map(([, ,t])=>t).join(' ');
 const source=a.evaluate("ascii(BarleybridgeScout.planNotes.flat().join(' '))");
 assert.equal(body,source.replace(/\s+/g,' '),'complete notes and map directions, including the Egorian ending');
 for(const b of [0,1,2,3]){guideTap(a,b);assert.deepEqual(frame(),journal);}
 guideTap(a,5);guideTap(a,0);checkList();
 assert.equal(a.evaluate('overlay.index'),10);
 guideTap(a,4);assert.equal(a.evaluate('overlay.kind'),'planmap');
 guideTap(a,5);checkList();assert.equal(a.evaluate('overlay.index'),10);
 guideTap(a,5);guideTap(a,5);
 assert.equal(a.evaluate('JSON.stringify(capture())'),before);
 assert.equal(a.files().primary,file);
});
