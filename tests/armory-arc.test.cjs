const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const read=n=>fs.readFileSync(path.join(__dirname,'..','art-test',n),'utf8');
function world(){const w={window:null,sounds:[],GameAudio:{effect:key=>w.sounds.push(key)},structuredClone,CORE:['freya','jamal','jason','draymus','guapo','reese'],scenes:{},MAP_LAYERS:{},JOURNEYS:{},STATS:{},NAMES:{},FUTURE_NPCS:{masked_human:{source:'guard',frame:{}}},COMBAT_IDLES:{},MOVEMENT_FRAMES:{'political-cast-v1.png':[{},{},{},{frames:[{},{},{}]}]},quest:{chapter7Complete:true},scene:'church_asmodeus',art:{},transcript:[],units:[],hp:{},uses:{},mendUses:2,epoch:1,performance:{now:()=>0},reduce:{matches:true},SPECIAL:{draymus:{uses:4}},log:()=>{},save:()=>{},paintParty:()=>{},updateObjective:()=>{},applyProgression:()=>{}};w.window=w;vm.createContext(w);for(const id of ['longacre_north_docks','ash_house','church_asmodeus','longacre_church','escape_jail'])w.scenes[id]={image:'map.png',spawn:[328,312],points:[],walk:[{x:0,y:0,w:640,h:400}],blocks:[],lights:[]};w.say=async(n,t)=>w.transcript.push(t);w.journeyCard=async(n,t)=>w.transcript.push(t);w.storyRoll=async()=>20;w.point=id=>w.scenes[w.scene].points.find(p=>p.id===id);w.travel=async s=>w.scene=s;w.seedParty=()=>w.units=(w.ArmoryArc.roster()||w.CORE).map(id=>({id}));w.startBattle=(_a,_b,c)=>w.battle={...c,enemies:c.enemies};for(const id of w.CORE)w.STATS[id]={hp:40};vm.runInContext(read('armory-jail-chapter.js'),w);w.ArmoryArc.install();return w;}
test('armory arc follows warning, trap, returning Gramels, jail rescue and fort lead',async()=>{const w=world();for(const id of ['armoryArcRoad','smearReport','accuserRoad','visitAccuser','riverRoad','disposeBody','heistChurchRoad','heistWarning','armoryRoad','prepareAmbush','takeCover','hearIntruders','armoryFight'])await w.ArmoryArc.interact(id);assert.equal(w.battle.enemies.length,5);assert.deepEqual(Array.from(w.units,u=>u.id),['freya','jamal','jason','draymus']);assert.equal(w.SPECIAL.draymus.name,'Shocking Grasp');assert(w.transcript.some(t=>t.includes('Cut the line first')));await w.ArmoryArc.afterBattle('armory_heist');await w.ArmoryArc.interact('jailFireRoad');await w.ArmoryArc.interact('porchFight');assert.deepEqual(Array.from(w.units,u=>u.id),['guapo']);await w.ArmoryArc.afterBattle('armory_porch');for(const id of ['watchJailDuel','rescueCimri','douseJail','aftermathRoad','tendCimri','questionPrisoners','armoryArcComplete'])await w.ArmoryArc.interact(id);assert(w.quest.chapter8Complete);assert(w.transcript.some(t=>t.includes('Rhona drops Cimri and escapes')));assert(w.transcript.some(t=>t.includes('Fort Estazano')));assert(!w.transcript.some(t=>t.includes('21 Neth')));assert(w.transcript.some(t=>t.includes('stolen wedding cake')));});
test('new chapter is unavailable until the church conversion arc is complete',async()=>{const w=world();w.quest={};assert.equal(w.ArmoryArc.goal(),null);assert.equal(w.ArmoryArc.points(),null);assert.equal(await w.ArmoryArc.interact('armoryArcRoad'),false);w.quest={chapter7Complete:true};assert.equal(w.ArmoryArc.target().id,'armoryArcRoad');});
test('solo story views restore the broader roster after their checkpoints',()=>{const w=world();w.quest.chapter8=true;for(const s of ['accuser_home','river_disposal']){w.scene=s;assert.deepEqual(Array.from(w.ArmoryArc.roster()),['jamal']);}w.scene='burning_jail';assert.deepEqual(Array.from(w.ArmoryArc.roster()),['guapo']);w.quest.porchCleared=true;assert.deepEqual(Array.from(w.ArmoryArc.roster()),['guapo']);w.quest.cimriRecovered=true;assert.deepEqual(Array.from(w.ArmoryArc.roster()),['freya','jamal','jason','guapo']);w.scene='heist_aftermath';assert.equal(w.ArmoryArc.roster(),null);});
test('five enemy sprites and health labels stay inside the fixed battlefield',()=>{const w=world(),s=read('chapter-engine.js');w.battlefieldHeight=()=>356;w.activeUnit=()=>null;w.battle={enemies:Array.from({length:5},()=>({id:'heist_ranger'}))};vm.runInContext(s.slice(s.indexOf('function battlePosition('),s.indexOf('function healthBadge(')),w);for(const e of w.battle.enemies){const v=w.battlePosition(e);assert(v.x-36>=230&&v.x+36<=640);assert.equal(v.height,82);}});
test('porch victory saves progress and points to Cimri rather than repeating combat',async()=>{const w=world();w.quest.chapter8=true;w.scene='burning_jail';let saves=0;w.save=()=>saves++;w.say=async()=>{assert(saves>0,'victory must be saved before the aftermath dialogue waits');};await w.ArmoryArc.afterBattle('armory_porch');assert(w.quest.porchCleared);assert(saves>0);assert.equal(w.ArmoryArc.points()[0].id,'watchJailDuel');assert.equal(w.COMBAT_IDLES.porch_guard.cycle.length,4);});
test('the accuser falls before the aftermath and the river carries the body away',async()=>{
 const w=world();
 w.quest={chapter7Complete:true,chapter8:true,smearHeard:true};
 w.scene='accuser_home';
 assert.equal(w.ArmoryArc.npcs()[0].pose,undefined);
 const say=w.say;
 w.say=async(name,text)=>{
  if(text.includes('accidentally kills'))assert.equal(w.ArmoryArc.npcs()[0].pose,'prone');
  await say(name,text);
 };
 await w.ArmoryArc.interact('visitAccuser');
 assert.equal(w.ArmoryArc.target().id,'riverRoad');
 await w.ArmoryArc.interact('riverRoad');
 w.units=[{id:'jamal',x:328,y:350}];
 w.epoch=1;
 w.reduce={matches:false};
 w.performance={now:()=>0};
 assert.equal(w.ArmoryArc.npcs()[0].y,354);
 assert.equal(w.ArmoryArc.target().id,'disposeBody');
 assert.equal(await w.ArmoryArc.interact('heistChurchRoad'),false);
 w.delay=async()=>{
  w.performance.now=()=>500;
  const body=w.ArmoryArc.npcs()[0];
  assert.equal(body.opacity,.5);
  assert(body.y>376);
 };
 await w.ArmoryArc.interact('disposeBody');
 assert.equal(w.ArmoryArc.npcs().length,0);
 assert.equal(w.ArmoryArc.target().id,'heistChurchRoad');
 assert.equal(await w.ArmoryArc.interact('disposeBody'),false);
 assert.deepEqual(w.sounds,['ripple']);
 await w.ArmoryArc.interact('heistChurchRoad');
 assert.equal(w.scene,'heist_church');
});
test('armory setup gates the fight behind a rigged trap, cover, and J’Mal’s return',async()=>{
 const w=world();
 w.quest={chapter7Complete:true,chapter8:true,bodyDisposed:true,heistTip:true};
 w.scene='longacre_armory';
 const target=()=>w.ArmoryArc.target().id;
 assert.equal(target(),'prepareAmbush');
 assert.equal(await w.ArmoryArc.interact('armoryFight'),false);
 await w.ArmoryArc.interact('prepareAmbush');
 assert(w.quest.armoryBallistaRigged);
 assert.equal(target(),'takeCover');
 await w.ArmoryArc.interact('takeCover');
 assert.equal(target(),'hearIntruders');
 delete w.quest.armoryBallistaRigged; // Older prepared saves resume from the wait.
 assert.equal(target(),'hearIntruders');
 await w.ArmoryArc.interact('hearIntruders');
 assert.deepEqual(Array.from(w.units,u=>u.id),['jamal']);
 assert.equal(target(),'armoryFight');
 w.hp.freya=40;
 await w.ArmoryArc.interact('armoryFight');
 assert.deepEqual(Array.from(w.units,u=>u.id),['freya','jamal','jason','draymus']);
 assert.equal(w.hp.freya,36);
 assert.equal(w.battle.enemies.length,5);
});
test('the surviving porch guard flees and the jail rescue gates the return to Ash House',async()=>{
 const w=world(),arc=w.ArmoryArc;
 w.scene='burning_jail';
 w.quest={chapter7Complete:true,chapter8:true,jailReached:true};
 const fight={kind:'armory_porch',enemies:[{hp:12},{hp:8}]};
 arc.resolvePorchFlight(fight);
 assert.equal(fight.enemies[1].hp,8);
 fight.enemies[0].hp=0;
 arc.resolvePorchFlight(fight);
 assert.equal(fight.enemies[1].hp,0);
 await arc.afterBattle(fight.kind);
 assert.equal(arc.target().id,'watchJailDuel');
 const watch=arc.target();
 assert.deepEqual([watch.x,watch.y],[440,184]);
 assert(watch.marker.y+12<Math.min(...arc.npcs().map(n=>n.y))-58);
 assert.equal(await arc.interact('rescueCimri'),false);
 await arc.interact('watchJailDuel');
 assert.deepEqual(Array.from(w.units,u=>u.id),['freya','jamal','jason','guapo']);
 assert.equal(arc.target().id,'rescueCimri');
 const rescue=arc.target();
 assert.deepEqual([rescue.x,rescue.y],[424,232]);
 assert(rescue.marker.x+12<arc.npcs().find(n=>n.id==='rhona').x-16);
 assert(rescue.marker.y+12<arc.npcs().find(n=>n.id==='cimri').y);
 assert.equal(arc.npcs().find(u=>u.id==='cimri').pose,'prone');
 await arc.interact('rescueCimri');
 assert(!arc.npcs().some(u=>u.id==='rhona'));
 assert.equal(arc.target().id,'douseJail');
 assert.equal(await arc.interact('aftermathRoad'),false);
 await arc.interact('douseJail');
 assert(w.quest.cimriRecovered);
 assert.equal(arc.target().id,'aftermathRoad');
 await arc.interact('aftermathRoad');
 assert.equal(w.scene,'heist_aftermath');
 assert.equal(arc.target().id,'tendCimri');
 assert.equal(await arc.interact('questionPrisoners'),false);
 assert.equal(arc.npcs().find(u=>u.id==='cimri').pose,'prone');
 await arc.interact('tendCimri');
 assert.equal(arc.npcs().find(u=>u.id==='cimri').pose,undefined);
 assert.equal(arc.target().id,'questionPrisoners');
 await arc.interact('questionPrisoners');
 assert.deepEqual(Array.from(arc.npcs(),u=>u.id),['cimri']);
 assert.equal(arc.target().id,'armoryArcComplete');
 await arc.interact('armoryArcComplete');
 assert(w.quest.chapter8Complete);
});

test('the river sound follows the first ring and never a cancelled animation',async()=>{
 for(const mode of ['active','reduced','cancelled']){
  const w=world(),timers=new Map();
  w.quest={chapter7Complete:true,chapter8:true,accuserSilenced:true};
  w.scene='river_disposal';
  w.reduce.matches=mode==='reduced';
  w.CANCEL=Symbol('cancel');
  w.delay=ms=>new Promise(resolve=>timers.set(ms,resolve));
  const run=w.ArmoryArc.interact('disposeBody');
  if(w.reduce.matches){
   assert.equal(timers.size,0);
   assert.deepEqual(w.sounds,['ripple']);
  }else{
   assert.deepEqual(w.sounds,[]);
   if(mode==='cancelled')w.epoch++;
   timers.get(450)();
   if(mode==='cancelled'){
    await assert.rejects(run,err=>err===w.CANCEL);
    timers.get(1000)();
    assert.deepEqual(w.sounds,[]);
    assert(!w.quest.bodyDisposed);
    continue;
   }
   await new Promise(resolve=>setImmediate(resolve));
   assert.deepEqual(w.sounds,['ripple']);
   assert(!w.quest.bodyDisposed);
   timers.get(1000)();
  }
  assert.equal(await run,true);
  assert(w.quest.bodyDisposed);
  assert.deepEqual(w.sounds,['ripple']);
 }
});
test('Spectral Hand stays on the Armory target and holds one reduced pose',()=>{
 const w=world(),arc=w.ArmoryArc;
 w.battle={kind:'armory_heist'};
 w.battlePosition=u=>u;
 const a={type:'special',actor:{id:'draymus'},hit:true};
 const points=[];
 let phase;
 w.CombatArt={phase:()=>w.reduce.matches?.55:phase};
 const g={
  beginPath(){},save(){},restore(){},stroke(){},
  moveTo(x,y){points.push([x,y,this.strokeStyle]);},
  lineTo(x,y){this.moveTo(x,y);},
  fillRect(x,y,width,height){points.push([x,y,this.fillStyle],[x+width-1,y+height-1,this.fillStyle]);}
 };
 function draw(p){
  phase=p;points.length=0;assert(arc.effect(g,a));
  return JSON.stringify(points);
 }
 w.reduce.matches=false;
 for(const x of [275,355,435,515,595]){
  a.target={x,y:180,height:82};
  assert.equal(draw(.27),'[]');
  for(let n=29;n<100;n++){
   draw(n/100);
   assert(points.some(pt=>pt[2]==='#ffffed'));
   assert(points.some(pt=>pt[2]==='#ecffff'));
   assert(points.every(([px,py])=>Math.abs(px-x)<=39&&px<638&&py>111&&py<190));
  }
  assert.notEqual(draw(.45),draw(.77));
 }
 w.reduce.matches=true;
 const pose=draw(.1);
 assert.notEqual(pose,'[]');
 assert.equal(pose,draw(.95));
 a.hit=false;
 assert.equal(draw(.55),'[]');
 w.battle.kind='church_entry';
 a.hit=true;
 assert.equal(arc.effect(g,a),false);
});

test('the Longacre duel uses distinct poses with fixed interaction tiles before Cimri falls',async()=>{
 for(const low of [false,true]){
  const w=world(),arc=w.ArmoryArc;
  w.scene='burning_jail';
  Object.assign(w.quest,{chapter8:true,jailReached:true,porchCleared:true});
  let ms=0;
  w.performance.now=()=>ms;
  w.reduce.matches=low;
  const cels=()=>Array.from(arc.npcs(),u=>u.jailCel);
  assert.deepEqual(cels(),[2,6]);
  assert.equal(arc.target().id,'watchJailDuel');
  const lines=[];
  w.say=async who=>{
   lines.push(who);
   if(lines.length===1){
    for(const [t,left,right] of [[0,0,4],[275,0,5],[560,0,6],[760,0,7],[895,1,7],[1130,2,7],[1300,2,4],[1790,0,4]]){
     ms=t;
     assert.deepEqual(cels(),low?[0,4]:[left,right]);
     assert.deepEqual(Array.from(arc.npcs(),u=>[u.id,u.x,u.y,u.jailShift]),[['rhona',435,176,-7],['cimri',463,183,7]]);
    }
   }else if(who==='guapo'){
    assert.deepEqual(cels(),[2,7]);
    ms+=900;
    assert.deepEqual(cels(),[2,7]);
   }
  };
  await arc.interact('watchJailDuel');
  assert.deepEqual(lines,['Chronicle','guapo','Chronicle']);
  assert.equal(arc.target().id,'rescueCimri');
  assert.deepEqual(cels(),[3,undefined]);
  assert.equal(arc.npcs()[1].pose,'prone');
  w.quest.rhonaFledJail=true;
  assert.deepEqual(Array.from(arc.npcs(),u=>[u.id,u.pose,u.jailCel]),[['cimri','prone',undefined]]);
 }
});

test('Rhona carries Cimri in a single cel before the original rescue pose lands below the door',()=>{
 const w=world(),s=read('chapter-engine.js');
 w.scene='burning_jail';
 Object.assign(w.quest,{chapter8:true,porchCleared:true,jailDuelSeen:true});
 const part=(from,to)=>s.slice(s.indexOf(from),s.indexOf(to,s.indexOf(from)+1));
 vm.runInContext(part('function rhonaPoses()','// Build each little pose')+
  part('function stitch(','// The field lineup')+part('function drawNPC(','const reduce=matchMedia('),w);
 const drawn=[];
 w.ctx={save(){},restore(){},globalAlpha:1};
 w.FALLEN_COMPANY={frames:{cimri:true}};
 w.drawFallenPose=(ctx,id,x,y)=>drawn.push({id,x,y});
 w.drawStoryCel=(ctx,rows,x,y,left)=>drawn.push({rows,x,y,left});
 const pair=w.ArmoryArc.npcs();
 assert.deepEqual(Array.from(pair,p=>[p.x,p.y]),[[444,214],[438,210]]);
 pair.forEach(w.drawNPC);
 assert.equal(drawn.length,1);
 assert.equal(w.rhonaPoses().length,4);
 assert.equal(drawn[0].rows,w.rhonaPoses()[3]);
 assert.deepEqual([drawn[0].x,drawn[0].y,drawn[0].left],[444,214,true]);
 w.quest.rhonaFledJail=true;
 const [fallen]=w.ArmoryArc.npcs();
 assert.deepEqual([fallen.id,fallen.pose,fallen.x,fallen.y,fallen.jailShift],['cimri','prone',444,220,29]);
 w.drawNPC(fallen);
 assert.deepEqual(drawn[1],{id:'cimri',x:473,y:220});
 assert.equal(fallen.x,444);
 assert.equal(w.ArmoryArc.target().id,'douseJail');
});

test('listeners beside the door leave the carry and landing clear without changing walk positions',()=>{
 const w=world(),source=read('chapter-engine.js');
 vm.runInContext(source.slice(source.indexOf('function listeningPose('),source.indexOf('async function interact(')),w);
 w.lineTurns=new Map();w.fieldTurns=new Map();
 w.scene='burning_jail';w.quest.jailDuelSeen=true;
 for(const points of [
  [[424,232],[376,232],[392,264],[344,248]],
  [[456,216],[440,264],[488,248],[408,264]],
  [[440,184],[408,200],[424,232],[360,200]],
  [[456,232],[488,232],[472,184],[408,232]]
 ]){
  w.units=points.map(([x,y],i)=>({id:['freya','jamal','jason','guapo'][i],x,y,dir:'down'}));
  const before=structuredClone(w.units);
  w.dialogOpen=true;
  for(const fled of [false,true]){
   w.quest.rhonaFledJail=fled;
   const listeners=w.units.map(u=>w.listeningPose(u));
   for(const p of listeners)assert.ok(p.x<=406||p.x>=490||p.y>=284);
   assert.equal(new Set(listeners.map(p=>p.x+','+p.y)).size,4);
   assert.deepEqual(w.units,before);
  }
  w.dialogOpen=false;
  for(const u of w.units)assert.equal(w.listeningPose(u),u);
 }
});
