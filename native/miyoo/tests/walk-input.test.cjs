'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createSession}=require('../test-node.cjs');

async function opening(){
 const a=createSession();
 await a.run("(async()=>{initialize('freya');await dismiss();})()");
 return a;
}
const pose=a=>JSON.parse(a.evaluate('JSON.stringify([units[0].x,units[0].y])'));
const walk=a=>a.evaluate('Port.tick(.2)');
function tap(a,button){a.evaluate('Port.press('+button+');Port.release('+button+')');}

test('a quick corner tap is remembered for one tile even when released before the first step lands',async()=>{
 const a=await opening();
 tap(a,0);a.evaluate('Port.tick(.07)');tap(a,2);
 a.evaluate('Port.tick(.13)');assert.deepEqual(pose(a),[312,232]);
 walk(a);walk(a);
 assert.deepEqual(pose(a),[296,232]);assert.equal(a.evaluate('units[0].step'),null);
 assert.equal(a.evaluate('save(true)'),true);
 a.evaluate('resume()');assert.deepEqual(pose(a),[296,232]);
});

test('the last direction wins on diagonals and a blocked direction slides along the wall',async()=>{
 const a=await opening();
 a.evaluate('Port.press(0);Port.press(3);Port.tick(.4)');
 assert.deepEqual(pose(a),[328,232]);
 walk(a);assert.deepEqual(pose(a),[328,216]);
 a.evaluate('Port.release(0);Port.release(3)');walk(a);
 assert.deepEqual(pose(a),[328,216]);
});

test('pause cancels a buffered turn and held menu directions do not spill into the world',async()=>{
 const a=await opening();
 tap(a,0);tap(a,3);tap(a,8);
 a.evaluate('Port.press(2)');tap(a,5);walk(a);walk(a);
 assert.deepEqual(pose(a),[312,232]);
 a.evaluate('Port.release(2)');
 assert.equal(a.evaluate('held'),0);
});

test('A can queue an interaction as a step starts and takes priority over a buffered turn',async()=>{
 const a=await opening();
 await a.run("(async()=>{for(const id of ['silver','stairs']){await walkNear(id);await key(4);await dismiss();}for(let n=0;n<7;n++)await key(0);})()");
 assert.deepEqual(pose(a),[312,200]);
 assert.notEqual(a.evaluate('nearPoint()?.id'),'altar');
 tap(a,0);tap(a,2);tap(a,4);
 assert.equal(a.evaluate('units[0].step.interaction'),'altar');
 await a.run("until(()=>dialog?.speaker.includes('Viggo'),'queued altar approach')");
 assert.deepEqual(pose(a),[312,184]);
 assert.equal(a.evaluate('units[0].step'),null);
 assert.equal(a.evaluate('errors.length'),0);
});


test('turning between Riley and the locked doors cannot confirm an unseen change of prompt',async()=>{
 const primary=JSON.stringify(require('./fixtures/checkpoint-chapter3-v6.json'));
 const a=createSession({primary});
 a.evaluate('resume();Math.random=(()=>{let seed=48278;return()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646;};})()');
 await a.run("(async()=>{await chapterInteract('lastStandRoad');await chapterInteract('lastDecree');await chapterFight('bolgart');for(const id of ['takePrisoners','jailCells','rileyQuestion','hospiceRoad','doctorTalk','churchRoad'])await chapterInteract(id);})()");
 for(let i=0;i<5;i++){tap(a,0);walk(a);}
 function frame(label){
  a.evaluate('Port.render()');
  assert.ok(a.drawing().some(d=>d.op==='text'&&d.args.includes(label)),label);
 }
 frame('Try the church doors');
 tap(a,3);tap(a,4);
 assert.equal(a.evaluate('units[0].step.interaction'),undefined);
 a.evaluate('Port.tick(.05)');
 tap(a,4);
 assert.equal(a.evaluate('units[0].step.interaction'),undefined,'tick alone cannot display the change');
 walk(a);frame('Talk to Riley');
 tap(a,0);tap(a,4);
 assert.equal(a.evaluate('units[0].step.interaction'),undefined,'turning toward the door cannot start the story');
 a.evaluate('Port.tick(.04)');frame('Try the church doors');
 tap(a,4);
 assert.equal(a.evaluate('units[0].step.interaction'),'churchForceDoor','confirm on the first visible frame');
 await a.run("until(()=>!!dialog,'door dialogue')");
 assert.deepEqual(pose(a),[344,200]);
 assert.match(a.evaluate("dialog.lines.join(' ')"),/doors.*locked/);
});

test('pause cannot force a checkpoint during an unfinished scripted delay or from a stale main menu',async()=>{
 const a=await opening(),original=a.files().primary;
 a.evaluate("run(async()=>{potions=1;await delay(500);potions=2;})");
 await a.run("until(()=>taskBusy&&potions===1,'scripted intermediate state')");
 tap(a,8);tap(a,1);tap(a,4);
 assert.equal(a.files().primary,original);
 assert.match(a.evaluate('noticeText()'),/Finish the scene/);
 await a.run("until(()=>!taskBusy,'scripted delay finishes')");
 a.evaluate("mode='menu';potions=1");
 tap(a,8);tap(a,1);tap(a,4);
 assert.equal(a.files().primary,original);
});


test('a blocked follower target does not trigger a full path search every frame',async()=>{
 const a=await opening();
 const visits=a.evaluate('(()=>{let count=0;const original=passable;passable=(...args)=>{count++;return original(...args);};try{followerStep({x:312,y:184},[472,184]);}finally{passable=original;}return count;})()');
 assert.equal(visits,1);
});

test('companions spread at the Silver Star, pass the tables and double back without sharing feet',async()=>{
 const a=await opening();
 await a.run("(async()=>{await walkNear('silver');await key(4);await dismiss();})()");
 const state=()=>JSON.parse(a.evaluate('JSON.stringify(units.map(u=>[u.x,u.y]))'));
 const first=state();
 assert.equal(first.length,5);
 for(let i=1;i<first.length;i++)for(let j=0;j<i;j++){
  assert.ok(Math.abs(first[i][0]-first[j][0])>=32||Math.abs(first[i][1]-first[j][1])>=56);
 }
 const steps=[...Array(9).fill(0),...Array(16).fill(3),...Array(16).fill(2),...Array(9).fill(1)];
 for(const button of steps){
  const previous=state();tap(a,button);walk(a);
  const next=state();
  assert.equal(new Set(next.map(p=>p.join())).size,5);
  for(let i=0;i<next.length;i++){
   const [x,y]=next[i];
   assert.ok(Math.abs(x-previous[i][0])+Math.abs(y-previous[i][1])<=16);
   assert.equal(a.evaluate('passable('+x+','+y+')'),true);
  }
 }
 assert.deepEqual(pose(a),first[0]);
 a.evaluate('for(let n=0;n<30;n++)Port.tick(.04)');
 const idle=state();
 const visits=a.evaluate('(()=>{const old=actorBlocking;let calls=0;actorBlocking=(...args)=>{calls++;return old(...args);};try{for(let n=0;n<120;n++)Port.tick(.04);}finally{actorBlocking=old;}return calls;})()');
 assert.equal(visits,0,'no repeated path search at rest');
 assert.deepEqual(state(),idle);
});

test('six companions recover around walls after sustained travel and quick reversals',()=>{
 const cases=[
  ['checkpoint-chapter30-v32',360,344,'U'.repeat(10)+'RRRRUUUU'+'R'.repeat(8)+'UURR',true],
  ['checkpoint-chapter37-v39',472,216,'UU'+'L'.repeat(5)+'UU'+'L'.repeat(19),false],
 ];
 for(const [file,x,y,path,reverse] of cases){
  const data=structuredClone(require('./fixtures/'+file+'.json'));
  data.position={x,y};
  if(reverse)delete data.quest.senaraLockdownObserved;
  const primary=JSON.stringify(data),a=createSession({primary});
  a.evaluate('resume()');
  assert.deepEqual(pose(a),[x,y]);
  const state=()=>JSON.parse(a.evaluate('JSON.stringify(units.map(u=>[u.x,u.y]))'));
  const move=(direction,dt=.2)=>{
   const previous=state();
   if(direction){
    tap(a,'UDLR'.indexOf(direction));
    assert.ok(a.evaluate('!!units[0].step'),file+' leader stopped');
   }
   a.evaluate('Port.tick('+dt+')');
   const next=state();
   assert.equal(new Set(next.map(p=>p.join())).size,6,file+' shared tile');
   assert.ok(a.evaluate('units.every(u=>passable(u.x,u.y))'),file+' blocked tile');
   for(const [i,[px,py]] of next.entries()){
    assert.ok(Math.abs(px-previous[i][0])+Math.abs(py-previous[i][1])<=16,file+' skipped tile');
   }
  };
  for(const d of path)move(d);
  if(reverse){
   a.evaluate('Port.press(5)');
   for(const d of [...path].reverse())move(d==='U'?'D':'L',.125);
   for(const d of 'UD'.repeat(7))move(d,.125);
   a.evaluate('Port.release(5)');
  }
  for(let i=0;i<14;i++)move();
  assert.deepEqual(pose(a),reverse?[x,y]:[88,152]);
  assert.ok(a.evaluate('units.every(u=>!u.step&&Math.hypot(u.x-units[0].x,u.y-units[0].y)<=128)'),file);
  const settled=state();
  const calls=a.evaluate('(()=>{const original=actorBlocking;let n=0;actorBlocking=(...args)=>{n++;return original(...args);};try{for(let i=0;i<120;i++)Port.tick(.0333);}finally{actorBlocking=original;}return n;})()');
  assert.equal(calls,0,'idle recovery finishes');
  assert.deepEqual(state(),settled);
  assert.equal(a.files().primary,primary);
 }
});

test('one actor lookup per formation search still allows a new blocker to stop a step',async()=>{
 const a=await opening();
 const stats=a.evaluate('('+function(){
  const original=worldActorFootprints;
  let calls=0,visitors=[];
  worldActorFootprints=()=>{calls++;return original().concat(visitors);};
  try{
   const plan=walkingFormation(passable,p=>p),placement=calls;
   beginWalkDirection(0);
   calls=0;
   const next=plan(1),planning=calls;
   visitors=[{id:'visitor',x:next[0],y:next[1]}];
   const blocked=!beginStep(units[1],...next);
   visitors=[];
   return [placement,planning,blocked,beginStep(units[1],...next)];
  }finally{worldActorFootprints=original;}
 }+')()');
 assert.deepEqual([...stats],[1,1,true,true]);
});

test('J’Mal keeps clear of El Guapo when they turn back after the Pezzack ambush',async()=>{
 const a=createSession({primary:JSON.stringify(require('./fixtures/checkpoint-v2.json'))});
 a.evaluate('resume()');
 await a.run("chapterInteract('nextChapter')");
 for(const button of [7,3,4,5])tap(a,button);
 assert.equal(a.evaluate('lead'),'jamal');
 for(const id of ['voyage','voyageSellInstruments','voyageDisguiseBlade','voyageRest','voyagePezzackAmbush']){
  await a.run("chapterInteract('"+id+"')");
 }
 await a.run("chapterFight('western_star_pezzack_ambush')");
 const save=a.files().primary;
 assert.deepEqual(pose(a),[520,232]);
 assert.equal(a.evaluate("units.map(u=>u.id).join(',')"),'guapo,jamal');
 assert.equal(a.evaluate("NativePlayerMenu.leadAllowed('jamal')"),false);
 for(const y of [216,200]){
  tap(a,0);walk(a);
  assert.deepEqual(pose(a),[520,y]);
  assert.equal(a.evaluate('Math.abs(units[0].x-units[1].x)>=24&&units.every(u=>!u.step&&passable(u.x,u.y))'),true);
 }
 assert.equal(a.evaluate('nearPoint().id'),'voyageLeavePezzack');
 assert.equal(a.files().primary,save);
 await a.run("chapterInteract('voyageLeavePezzack')");
 assert.equal(a.evaluate("units.length===5&&lead==='jamal'&&units[0].id===lead"),true);
});

test('six companions leave faces visible on the church, market and Belde approaches',async()=>{
 for(const [checkpoint,events,point,leader] of [
  ['6-v8',['churchArcRoad','missingRemains','followChurchTracks','breachChurch','entryFight','hallRoad'],'hallFight',[328,264]],
  ['12-v14',['covertRoad','covertBrief','marketRoad'],'marketSurvey',[248,216]],
  ['48-v50',[],'hinjiTavernDepart',[344,344]]
 ]){
  const a=createSession({primary:JSON.stringify(require('./fixtures/checkpoint-chapter'+checkpoint+'.json'))});
  a.evaluate('resume()');
  for(const id of events){
   await a.run("chapterInteract('"+id+"')");
   if(id==='entryFight')await a.run("chapterFight('church_entry')");
  }
  const before=a.files().primary;
  await a.run("walkNear('"+point+"')");
  const party=JSON.parse(a.evaluate('JSON.stringify(units.map(u=>[u.x,u.y]))'));
  assert.equal(party.length,6);
  assert.deepEqual(party[0],leader);
  assert.equal(a.files().primary,before);
  for(const [i,[x,y]] of party.entries())for(const [tx,ty] of party.slice(i+1)){
   const dx=Math.abs(x-tx),dy=Math.abs(y-ty);
   assert.ok(dx>=16||dy>=48,point+' stacked faces');
   assert.ok(dx>=32||dy>=16,point+' touching shoulders');
  }
 }
});
