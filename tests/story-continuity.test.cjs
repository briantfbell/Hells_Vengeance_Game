const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,'art-test',name),'utf8');
test('the shopkeeper has room for his warning without moving the interaction tile or changing the party',()=>{
 const w=world(),s=read('chapter-engine.js');
 let time=0;
 Object.assign(w,{performance:{now:()=>time},scene:'tavern',epoch:2,dialogOpen:true,reduce:{matches:false}});
 vm.runInContext(s.slice(s.indexOf('const FIELD_SPEAKERS='),s.indexOf('async function interact(')),w);
 for(const x of [264,280,312]){
  w.units=[{id:'freya',x,y:120,dir:'up'},{id:'jamal',x:x+32,y:136,dir:'up'},{id:'jason',x:264,y:168,dir:'up'}];
  const before=JSON.stringify(w.units);
  w.shopkeeperCel.cue={token:2,views:w.shopkeeperListeners(),cel:2,prev:1,start:0};
  const [front,second,back]=w.units.map(u=>w.listeningPose(u));
  assert.equal(front.x,Math.max(300,x));
  assert.ok(second.x-front.x>=30);assert.equal(back.y,175);
  if(x===312)assert.equal(front,w.units[0]);
  time=0;assert.equal(w.shopkeeperCel(),1);
  time=110;assert.equal(w.shopkeeperCel(),2);
  time=0;w.reduce.matches=true;assert.equal(w.shopkeeperCel(),2);
  w.reduce.matches=false;w.epoch++;
  assert.equal(w.shopkeeperCel(),undefined);assert.equal(w.listeningPose(w.units[0]),w.units[0]);
  w.epoch--;w.shopkeeperCel.cue=null;assert.equal(w.shopkeeperCel(),undefined);
  assert.equal(JSON.stringify(w.units),before);
 }
});

test('the altar reply stages the wounded man for all five leads without moving the tap target',()=>{
 const w=world(),s=read('chapter-engine.js');
 let time=0;
 const altar={id:'aftermath',x:312,y:120};
 Object.assign(w,{performance:{now:()=>time},scene:'temple',dialogOpen:false,epoch:1,reduce:{matches:false},
  quest:{victory:true,templeWound:true},hp:{jamal:0},finished:()=>false,QuestGuide:{current:()=>({target:altar})}});
 vm.runInContext(s.slice(s.indexOf('const FIELD_SPEAKERS='),s.indexOf('async function interact(')),w);
 vm.runInContext(s.slice(s.indexOf('function fieldMarkerPosition('),s.indexOf('function approachPoint(')),w);
 w.visiblePoints=()=>[altar];w.worldActorFootprints=()=>[];
 for(const lead of w.OPENING_ROSTER)for(const [x,y] of [[296,152],[328,104],[344,136]]){
  w.units=[lead,...w.OPENING_ROSTER.filter(id=>id!==lead)].map((id,i)=>({id,x,y:y+i*16,dir:'up'}));
  w.trail=[[x,y]];w.dialogOpen=false;w.quest.burned=false;
  const u=w.units[0],patient=w.units.find(u=>u.id==='jamal'),before=JSON.stringify(w.units);
  const marker=w.fieldMarkerPosition(altar,[]);
  assert.equal(w.pointerObject(marker.x,marker.y-2),altar);
  if(Math.abs(x-312)<30)assert.ok(marker.y<=y-72);
  const place=()=>w.units.map(u=>{const p=w.listeningPose(u);return [p.x,p.y];});
  const stage=place();
  assert.deepEqual(stage[0],[x,y]);
  assert.equal(new Set(stage.map(String)).size,5);
  assert.equal(w.listeningPose(patient).templeCel,0);
  w.dialogOpen=true;w.quest.burned=true;
  w.reduce.matches=false;time=0;w.faceDialogueSpeaker('jamal');
  for(const [t,expected] of [[0,1],[100,2],[220,3],[839,3],[840,2],[970,1]]){
   time=t;assert.equal(w.listeningPose(patient).templeCel,expected);
   assert.deepEqual(place(),stage);
  }
  w.reduce.matches=true;
  assert.equal(w.listeningPose(patient).templeCel,3);
  w.faceDialogueSpeaker('freya');assert.equal(w.listeningPose(patient).templeCel,1);
  assert.equal(JSON.stringify(w.units),before);
  w.dialogOpen=false;w.trail.unshift([x,y+16]);
  assert.equal(w.listeningPose(u),u);
  w.hp.jamal=1;w.dialogOpen=true;assert.equal(w.listeningPose(patient),patient);w.hp.jamal=0;
 }
});

test('the dusk checkpoint resumes combat without repeating Bo’s execution',async()=>{
 const w=world();
 w.scene='execution_square';
 w.quest={chapter6:true,chapter5Complete:true,boCaptured:true,executionPrepared:true,boExecuted:true};
 w.units=w.CORE.map(id=>({id}));
 w.startBattle=(_count,_shaken,config)=>w.battle=config;
 w.log=()=>{};
 assert(!w.PoliticalMovement.npcs().some(actor=>actor.id==='bo_gramel'));
 assert(w.PoliticalMovement.mountedVisible());
 assert.equal(w.PoliticalMovement.target().id,'executionStart');
 await w.PoliticalMovement.interact('executionStart');
 assert.equal(w.battle.kind,'execution');
 assert(w.transcript.some(line=>line.text.includes('already been executed')));
 assert(!w.transcript.some(line=>line.text.includes('pulls the lever')));
 assert(!w.units.some(unit=>unit.id==='freya'));
 assert(w.units.some(unit=>unit.id==='reese'));
});
test('the execution order leaves the choice to the party and Bo’s arrest commits at the dusk transition',async()=>{
 const w=world();
 w.scene='escape_jail';
 w.quest={chapter6:true,chapter5Complete:true,bolgartReleased:true};
 w.epoch=1;
 w.reduce={matches:false};
 w.delay=async()=>{};
 await w.PoliticalMovement.interact('ordersRoad');
 await w.PoliticalMovement.interact('executionOrders');
 assert(w.quest.executionOrdered);
 assert(w.transcript.some(line=>line.name==='fex'&&line.text.includes('leave the choice')));
 assert(w.transcript.some(line=>line.name==='freya'&&line.text.includes('arrest Bo')));
 await w.PoliticalMovement.interact('gramelRoad');
 assert.equal(w.scene,'gramel_gate');
 w.setScene=scene=>{w.scene=scene;};
 w.journeyCard=async(title,_summary,commit)=>{
  assert.match(title,/Dusk in the Square/);
  assert(!w.quest.boCaptured);
  assert.equal(w.scene,'gramel_gate');
  commit();
  assert(w.quest.boCaptured);
  assert.equal(w.scene,'execution_square');
 };
 await w.PoliticalMovement.interact('arrestBo');
 assert.equal(w.PoliticalMovement.target().id,'prepareExecution');
 assert.equal(await w.PoliticalMovement.interact('arrestBo'),false);
});
test('both jailbreak trails end without confirming a spell and unlock Bolgart’s release',async()=>{
 for(const order of [['trailStreet','trailWoods'],['trailWoods','trailStreet']]){
  const w=world();
  w.scene='escape_jail';
  w.quest={chapter5Complete:true,chapter6:true,jailbreakHeard:true};
  assert.equal(w.PoliticalMovement.npcs().find(actor=>actor.id==='cimri').pose,'prone');
  assert.equal(await w.PoliticalMovement.interact('escapeTrail'),false);
  await w.PoliticalMovement.interact('cimriAccount');
  await w.PoliticalMovement.interact('escapeTrail');
  assert.equal(w.PoliticalMovement.points().length,2);
  await w.PoliticalMovement.interact(order[0]);
  assert.equal(w.PoliticalMovement.target().id,order[1]);
  assert.equal(await w.PoliticalMovement.interact('freeBolgart'),false);
  await w.PoliticalMovement.interact(order[1]);
  assert(w.quest.escapeTrailLost);
  assert(w.transcript.some(line=>line.text.includes('more than missing footprints')));
  await w.PoliticalMovement.interact('freeBolgart');
  assert(w.quest.bolgartReleased);
  assert(!w.PoliticalMovement.npcs().some(actor=>actor.id==='bolgart'));
  assert.equal(w.PoliticalMovement.target().id,'ordersRoad');
 }
});
test('the standoff preserves injuries and the evening watch reveals the deputy before the jailbreak',async()=>{
 const w=world();
 w.scene='church_watch';
 w.quest={chapter6:true,chapter5Complete:true,ovinnikReported:true};
 w.hp.jamal=1;
 w.epoch=1;
 w.reduce={matches:false};
 let time=0;
 w.performance.now=()=>time;
 w.NextChapter.refresh=()=>{w.hp.jamal=20;};
 w.setScene=(scene,x,y,dir)=>{w.scene=scene;w.units=(w.PoliticalMovement.soloWatch()?['jamal']:w.CORE).map(id=>({id,x,y,dir}));};
 await w.PoliticalMovement.interact('churchConfront');
 assert.equal(w.hp.jamal,1);
 assert.equal(w.PoliticalMovement.target().id,'churchRestRoad');
 await w.PoliticalMovement.interact('churchRestRoad');
 await w.PoliticalMovement.interact('watchRoad');
 assert.deepEqual(w.units.map(unit=>unit.id),['jamal']);
 assert.equal(w.units[0].x,168);
 assert.equal(w.hp.jamal,20);
 assert.equal(w.PoliticalMovement.npcs().length,0);
 assert.equal(await w.PoliticalMovement.interact('churchWatch'),false);
 w.delay=async duration=>{const start=w.PoliticalMovement.npcs()[0].x;time+=duration;assert(w.PoliticalMovement.npcs()[0].x<start);};
 await w.PoliticalMovement.interact('watchPost');
 assert.equal(w.PoliticalMovement.target().id,'churchWatch');
 await w.PoliticalMovement.interact('churchWatch');
 assert(w.quest.jailbreakHeard);
 assert.equal(w.scene,'escape_jail');
 assert(w.units.length>1);
 assert.equal(w.PoliticalMovement.target().id,'cimriAccount');
});
test('Bo’s call reveals the guardian and the captured ovinnik reaches Razelago alive',async()=>{
 const w=world();
 w.scene='gate_watch';
 w.quest={chapter6:true,chapter5Complete:true};
 w.epoch=1;
 w.reduce={matches:false};
 let time=0;
 w.performance.now=()=>time;
 const guardian=()=>w.PoliticalMovement.npcs().find(actor=>actor.id==='ovinnik');
 assert.equal(guardian(),undefined);
 w.delay=async duration=>{
  assert.equal(w.transcript.at(-1).name,'bo_gramel');
  const start=guardian().y;
  time+=duration;
  assert(guardian().y>start);
 };
 w.rollDice=async(...args)=>assert.deepEqual(Array.from(args[5]),[1]);
 w.startBattle=(_count,_shaken,config)=>w.battle=config;
 await w.PoliticalMovement.interact('gateDisturbance');
 assert.equal(w.hp.jamal,0);
 assert.equal(w.battle.kind,'ovinnik');
 await w.PoliticalMovement.afterBattle('ovinnik');
 assert.equal(w.hp.jamal,1);
 assert.equal(guardian().pose,'prone');
 assert.equal(w.PoliticalMovement.target().id,'gateReturn');
 await w.PoliticalMovement.interact('gateReturn');
 assert.equal(w.scene,'ash_house');
 assert.equal(guardian().pose,'prone');
 await w.PoliticalMovement.interact('feyReport');
 assert(w.quest.ovinnikReported);
 assert.equal(w.PoliticalMovement.target().id,'churchStandRoad');
});
function world(){const nodes={},w={quest:{},scene:'ash_house',lead:'freya',OPENING_ROSTER:['freya','jamal','jason','draymus','guapo'],CORE:['freya','jamal','jason','draymus','guapo','reese'],NAMES:{},STATS:{},hp:{},uses:{},units:[],potions:2,mendUses:2,inventory:{equipped:{}},transcript:[],journeys:[],travels:[],saved:0,performance:{now:()=>0},structuredClone};w.window=w;w.$=id=>nodes[id]??={textContent:'',replaceChildren:()=>{}};for(const id of w.CORE)w.STATS[id]={hp:20};w.say=async(name,text,choices)=>{w.transcript.push({name,text,choices});return 0;};w.journeyCard=async(title,text,commit)=>{w.journeys.push({title,text});commit?.();};w.travel=async(scene)=>{w.scene=scene;w.travels.push(scene);};w.save=()=>w.saved++;for(const name of ['paintParty','updateObjective','seedParty','applyProgression','awardSermonMilestone'])w[name]=()=>{};w.point=id=>({id,x:0,y:0});w.visiblePoints=()=>[];w.partyRoster=()=>w.quest.activeRoster||w.CORE;w.soloParty=()=>false;w.document={querySelector:()=>null};w.battle=null;w.planEnemyRound=()=>{};vm.createContext(w);vm.runInContext(read('enemy-tactics.js'),w);for(const name of ['next-chapter.js','next-arc.js','political-movement.js'])vm.runInContext(read(name),w);w.NextChapter.syncRoster=()=>{};return w;}
test('party authors the restrictions, and all four notices are counted',async()=>{const w=world();w.quest={chapter3:true,sermonDispersed:true};w.awardSermonMilestone=()=>{assert.match(w.journeys.at(-1).title,/next morning/);assert(!w.quest.decreesIssued);};await w.NextArc.interact('razelago');assert(w.transcript.some(x=>x.text.includes('carte blanche')));assert(w.transcript.some(x=>x.text.includes('six people privately or twelve publicly')));assert(w.transcript.some(x=>x.text.includes('company draws up the new rules')));w.PoliticalMovement.goal=()=>null;w.DebtsRumors={goal:()=>null};w.LastStand={goal:()=>null};vm.runInContext(read('quest-guide.js'),w);w.quest.noticePosted=w.quest.tavernPosted=w.quest.gatePosted=true;w.scene='longacre_jail';assert.equal(w.QuestGuide.current().text,'Post the public notices [3/4].');assert.equal(w.QuestGuide.current().target.id,'jailDecree');await w.NextArc.interact('jailDecree');assert(w.quest.jailPosted);assert(w.quest.rhonaDismissed);assert(w.transcript.some(x=>x.text.includes('fourth copy')));assert(w.transcript.some(x=>x.text.includes('Other deputies remain')));assert.equal(w.QuestGuide.current().text,'Leave the jail courtyard.');});
test('both sermon approaches reveal the helm and disperse the crowd before the report',async()=>{
 for(const choice of [0,1]){
  const w=world();
  w.scene='longacre_square';
  w.quest={chapter3:true};
  w.epoch=1;
  w.reduce={matches:false};
  const helm={},draws=[],citizen={id:'citizen-0',x:224,y:240,crowd:true};
  w.art={'longacre-angel-knight-helm-v1.png':helm};
  const g={save(){},restore(){},drawImage:(image)=>draws.push(image)};
  const say=w.say;
  w.say=async(...args)=>{
   if(args[0]==='allamar'){
    w.NextArc.drawSermonHelm(g);
    assert.equal(draws.length,0);
   }
   if(args[1].includes('display the Angel Knight’s helm')){
    w.NextArc.drawSermonHelm(g);
    assert.deepEqual(draws,[helm]);
   }
   await say(...args);
   return args[2]?choice:0;
  };
  w.delay=async duration=>{
   w.performance.now=()=>duration*.8;
   const leaving=w.NextArc.sermonPose(citizen);
   assert.equal(leaving.dir,'left');
   assert(leaving.x<citizen.x&&leaving.sermonOpacity<1);
   assert.equal(w.quest.sermonDispersed,undefined);
  };
  await w.NextArc.interact('sermon');
  const replies=w.transcript.slice(w.transcript.findIndex(line=>line.choices)+1).filter(line=>['freya','jamal'].includes(line.name));
  assert.deepEqual(replies.map(line=>line.name),choice===0?['freya','jamal']:['jamal','freya']);
  assert.equal(w.quest.sermonApproach,choice===0?'challenge':'whispers');
  assert(w.quest.sermonDispersed);
  assert.equal(w.NextArc.sermonPose(citizen),citizen);
  w.NextArc.drawSermonHelm(g);
  assert.equal(draws.length,1);
  await w.NextArc.interact('ashReturn');
  assert.deepEqual(w.travels,['ash_house']);
 }
});
test('the jail ambush uses all four sap deputies, restores the exit and leaves Cimri on watch',async()=>{
 const w=world();
 w.scene='longacre_jail';
 w.quest={chapter3:true,sermonDispersed:true,decreesIssued:true};
 w.epoch=1;
 w.reduce={matches:false};
 w.$('character').options=[];
 w.units=[{id:'freya',x:328,y:344,dir:'down'}];
 const spawns=[];
 w.seedParty=(...position)=>spawns.push(position);
 w.startBattle=(_count,_shaken,config)=>w.battle=config;
 assert.deepEqual(Array.from(w.NextArc.npcs(),actor=>actor.id),['rhona','deputy1','deputy2','deputy3','deputy4']);
 w.quest.rhonaDismissed=true;
 assert.equal(w.NextArc.npcs().length,0);
 w.delay=async duration=>{
  const left=w.NextArc.npcs()[0].x,right=w.NextArc.npcs()[1].x;
  w.performance.now=()=>duration;
  assert(w.NextArc.npcs()[0].x>left&&w.NextArc.npcs()[1].x<right);
 };
 await w.NextArc.interact('jailReport');
 assert.equal(w.battle.kind,'deputies');
 assert.equal(w.battle.enemies.length,4);
 assert.equal(w.battle.returnPosition.y,344);
 w.hp.freya=20;
 w.EnemyTactics.plan(w.battle.enemies,w.units,w.hp,w.STATS,1);
 assert(w.battle.enemies.every(enemy=>enemy.intent.move==='Sap strike'));
 await w.NextArc.afterBattle(w.battle.returnPosition);
 assert.deepEqual(spawns,[[328,344,'down']]);
 assert(w.quest.deputiesDefeated);
 assert.deepEqual(Array.from(w.NextArc.npcs(),actor=>actor.id),['cimri']);
 await w.NextArc.interact('jailReport');
 assert.equal(w.scene,'longacre_square');
 assert(!w.NextArc.npcs().some(actor=>actor.id==='cimri'));
 await w.NextArc.interact('ashReturn');
 assert(!w.NextArc.npcs().some(actor=>actor.id==='cimri'));
 await w.NextArc.interact('razelago');
 assert(w.quest.deputiesReported);
 assert.match(w.transcript.at(-1).text,/Scarlet Manor first thing in the morning/);
});
test('the party inspects the torn notice and meets the servant before reaching Fex',async()=>{
 const w=world();
 w.scene='longacre_square';
 w.quest={chapter3:true,sermonDispersed:true,decreesIssued:true,deputiesDefeated:true,deputiesReported:true};
 assert.equal(w.NextArc.target().id,'tornDecree');
 assert.equal(await w.NextArc.interact('manorRoad'),false);
 await w.NextArc.interact('tornDecree');
 assert.match(w.transcript[0].text,/event board still stands.*torn to shreds/);
 assert.equal(w.NextArc.target().id,'manorRoad');
 await w.NextArc.interact('manorRoad');
 assert.equal(w.scene,'scarlet_manor_approach');
 assert.equal(w.NextArc.target().id,'manorGreeting');
 assert.equal(await w.NextArc.interact('manorOffice'),false);
 const servant=()=>w.NextArc.npcs().find(actor=>actor.id==='scarlet_servant');
 assert.equal(w.NextArc.npcs().filter(actor=>actor.id==='scarlet_sentry').length,4);
 assert.equal(servant().y,330);
 await w.NextArc.interact('manorGreeting');
 assert(w.quest.manorWelcomed);
 assert.equal(servant().y,142);
 assert.equal(w.NextArc.target().id,'manorOffice');
 await w.NextArc.interact('manorOffice');
 assert.deepEqual(w.travels,['scarlet_manor_approach','scarlet_manor']);
 assert.equal(w.NextArc.target().id,'fexAudience');
});
test('the Compact stages the oath before revealing Razelago and opens the Last Stand once',async()=>{
 for(const alreadySworn of [false,true]){
  const w=world();
  w.scene='scarlet_manor';
  w.quest={chapter3:true,compactSworn:alreadySworn,activeRoster:['freya','jamal','jason','draymus']};
  w.units=w.quest.activeRoster.map(id=>({id,x:328,y:248}));
  w.epoch=1;
  w.reduce={matches:false};
  w.$('character').options=[];
  let time=0;
  w.performance.now=()=>time;
  w.delay=async duration=>{time+=duration;};
  const devilVisible=()=>w.NextArc.npcs().some(actor=>actor.id==='razelago_revealed');
  const say=w.say;
  w.say=async(...args)=>{
   const [,line,choices]=args;
   if(line.includes('backs up to the hellstone')){
    const jason=w.NextArc.compactPose(w.units.find(unit=>unit.id==='jason'));
    assert.equal(jason.dir,'down');
    assert.equal(jason.x,328);
    assert.equal(devilVisible(),false);
   }
   if(line.startsWith('The curtain opens'))assert(devilVisible());
   if(line.startsWith('Riley Kels is singing'))assert(!devilVisible());
   await say(...args);
   return choices?1:0;
  };
  assert(!devilVisible());
  await w.NextArc.interact('fexAudience');
  assert.equal(w.transcript.some(line=>line.text.includes('bare backside')), !alreadySworn);
  assert(w.quest.compactSworn&&w.quest.chapter3Complete&&w.quest.reeseJoined);
  assert.equal(w.quest.activeRoster.filter(id=>id==='reese').length,1);
  assert.equal(await w.NextArc.interact('fexAudience'),false);
 }
});
test('both peaceful approaches expose the payroll once and lead to Ash House',async()=>{
 for(const choice of [0,1]){
  const w=world();
  w.scene='tannery';
  w.quest={scouted:true};
  const drawCalls=[];
  const g={save(){},restore(){},translate(){},fillRect:(...args)=>drawCalls.push(args)};
  w.NextChapter.drawTanneryEffects(g);
  assert.equal(drawCalls.length,0);
  await w.NextChapter.interact('payroll');
  await w.NextChapter.interact('ashRoad');
  assert(!w.quest.payroll);
  assert.deepEqual(w.travels,[]);
  const say=w.say;
  w.say=async(...args)=>{await say(...args);return args[2]?choice:0;};
  await w.NextChapter.interact('owner');
  assert.equal(w.transcript.find(line=>line.choices).name,'Cimri’s crew');
  assert.equal(w.transcript.at(-2).name,choice===0?'jason':'cimri');
  assert.equal(w.NextChapter.target().id,'payroll');
  w.NextChapter.drawTanneryEffects(g);
  assert(drawCalls.length>0);
  drawCalls.length=0;
  await w.NextChapter.interact('payroll');
  await w.NextChapter.interact('payroll');
  assert.equal(w.transcript.filter(x=>x.text.includes('takes the owner’s payroll box')).length,1);
  w.NextChapter.drawTanneryEffects(g);
  assert.equal(drawCalls.length,0);
  assert.equal(w.NextChapter.target().id,'ashRoad');
  await w.NextChapter.interact('ashRoad');
  assert.deepEqual(w.travels,['ash_house']);
 }
});
test('tannery scout stages the delivery, misses and return through the gate',async()=>{
 const w=world();
 w.scene='tannery';
 w.epoch=1;
 w.reduce={matches:false};
 w.$('character').options=[];
 const rolls=[],phases=[],spawns=[];
 let time=0;
 w.performance.now=()=>time;
 w.storyRoll=async(label,face)=>rolls.push([label,face]);
 w.seedParty=(x,y)=>spawns.push([x,y]);
 w.delay=async duration=>{
  time+=duration*.75;
  const actors=w.NextChapter.npcs();
  phases.push({farmer:actors.find(actor=>actor.delivering)?.y,owner:actors.some(actor=>actor.id==='owner'),dog:actors.find(actor=>actor.id==='dog').x});
  time+=duration*.25;
 };
 assert.deepEqual(Array.from(w.NextChapter.npcs(),actor=>actor.id),['dog']);
 await w.NextChapter.interact('scout');
 assert.deepEqual(rolls,[['J’Mal · Stealth',14],['J’Mal · Sap ambush',1],['Tannery owner · Crossbow',1]]);
 const [delivery,dump,escape,sap,bolt]=phases;
 assert(delivery.farmer>dump.farmer&&escape.farmer>delivery.farmer);
 assert([delivery,dump,escape].every(phase=>!phase.owner));
 assert(sap.owner&&bolt.owner&&sap.dog>bolt.dog);
 assert(w.quest.scouted);
 assert.deepEqual(spawns,[[328,280]]);
 assert.deepEqual(Array.from(w.NextChapter.npcs(),actor=>actor.id),['owner','dog','cimri']);
 assert.equal(w.NextChapter.target().id,'owner');
});
test('Ash House stages J’Mal alone until the shout and resumes either rescue checkpoint',async()=>{
 for(const checkpoint of [{},{bathStarted:true},{bathStarted:true,jamalRescued:true}]){
  const w=world();
  const sounds=[];
  w.GameAudio={effect:kind=>sounds.push(kind)};
  w.scene='bathroom';
  w.epoch=1;
  w.quest={chapter2:true,reward:true,rested:true,...checkpoint};
  w.units=[{id:'jamal',x:328,y:216}];
  w.$('character').options=[];
  const rolls=[];
  w.storyRoll=async label=>rolls.push(label);
  w.seedParty=()=>{w.units=w.CORE.map(id=>({id}));};
  const say=w.say;
  w.say=async(...args)=>{
   const [,line,choices]=args;
   if(line.includes('drags J’Mal')||line==='Kendrick Lamar!'){
    assert.equal(w.units.length,1);
    assert.equal(w.NextChapter.npcs()[0].id,'spirit');
   }
   if(line.includes('party rushes in'))assert(w.units.length>1);
   if(line.includes('hands and knees'))assert(w.quest.jamalRescued);
   await say(...args);
   return choices?1:0;
  };
  assert.equal(w.NextChapter.npcs().length,checkpoint.bathStarted?1:0);
  await w.NextChapter.interact('bath');
  assert.deepEqual(sounds,checkpoint.bathStarted?[]:['splash']);
  assert.equal(w.transcript.some(line=>line.text==='Kendrick Lamar!'),!checkpoint.bathStarted);
  assert.deepEqual(rolls,checkpoint.jamalRescued?['Draymus · Control undead']:['Draymus · Necromancy','Draymus · Control undead']);
  assert(w.quest.spiritCalmed);
  assert.equal(w.NextChapter.npcs().length,0);
  assert.equal(w.NextChapter.target().id,'bathExit');
  await w.NextChapter.interact('bathExit');
  assert.equal(w.scene,'ash_house');
  await w.NextChapter.interact('razelago');
  assert(w.quest.chapter2Complete);
  assert(w.transcript.some(line=>line.name==='razelago'&&line.text.includes('preaching in the square')));
 }
});
test('Remesiana purchases and Cimri’s assignment gate the road to the tannery',async()=>{
 const w=world();
 vm.runInContext(read('inventory.js'),w);
 w.inventory=w.Inventory.fresh();
 w.scene='remesiana';
 w.quest={chapter2:true};
 assert.equal(await w.NextChapter.interact('guapoDeparture'),false);
 assert.equal(await w.NextChapter.interact('cimri'),false);
 await w.NextChapter.interact('supplies');
 assert.equal(w.inventory.equipped.jamal,'masterwork_daggers');
 const items=w.Inventory.items(w.quest,2).map(item=>item.id);
 assert(items.includes('remesiana_jason_armor'));
 assert(items.includes('remesiana_arcane_supplies'));
 const base={atk:7,dmg:[1,4,5]};
 assert.equal(w.Inventory.stats(base,w.inventory,'jamal',w.quest).atk,8);
 assert.equal(w.Inventory.validate(w.Inventory.fresh(),w.quest).equipped.jamal,'jamal');
 assert.throws(()=>w.Inventory.validate(w.inventory,{}),/Invalid equipped weapon/);
 await w.NextChapter.interact('cimri');
 assert(w.transcript.some(line=>/Fex wants someone to look into rebel activity in Longacre/.test(line.text)));
 assert.equal(await w.NextChapter.interact('road'),false);
 w.$('character').options=[];
 await w.NextChapter.interact('guapoDeparture');
 const speak=w.say;
 w.say=async(...args)=>{assert.equal(w.scene,'tannery');return speak(...args);};
 await w.NextChapter.interact('road');
 assert.equal(w.travels[0],'tannery');
 assert.match(w.transcript.at(-2).text,/steal the Louslik Tannery payroll/);
 assert.match(w.transcript.at(-1).text,/scout over the palisade/);
});
test('Pezzack and the lookout gate the Western Star boarding',async()=>{
 const w=world();
 w.scene='western_star';
 w.quest={chapter2:true,scimitar:true,voyageSeen:true};
 w.inventory.equipped.freya='scimitar';
 assert.equal(w.NextChapter.target().id,'voyage');
 assert.equal(await w.NextChapter.interact('land'),false);
 await w.NextChapter.interact('voyage');
 assert.equal(w.scene,'western_star_pezzack');
 assert.equal(w.NextChapter.target().id,'voyageSellInstruments');
 assert.equal(await w.NextChapter.interact('voyageDisguiseBlade'),false);
 await w.NextChapter.interact('voyageSellInstruments');
 await w.NextChapter.interact('voyageDisguiseBlade');
 w.setScene=scene=>{w.scene=scene;};
 await w.NextChapter.interact('voyageRest');
 assert.deepEqual([...w.NextChapter.rosterOverride()],['guapo','jamal']);
 w.units=[{x:472,y:248,dir:'left'}];
 w.STATS.western_star_boarder={hp:11};
 w.startBattle=(_count,_shaken,config)=>w.battle=config;
 await w.NextChapter.interact('voyagePezzackAmbush');
 assert.equal(w.battle.enemies.length,3);
 assert.deepEqual([...w.NextChapter.unarmed('guapo',w.battle.kind).dmg],[1,3,2]);
 assert.equal(w.NextChapter.unarmed('jamal',w.battle.kind),null);
 await w.NextChapter.afterPezzackAmbush(w.battle.returnPosition);
 await w.NextChapter.interact('voyageLeavePezzack');
 assert(w.quest.voyagePezzack);
 assert.equal(w.NextChapter.rosterOverride(),null);
 assert.equal(w.NextChapter.target().id,'voyageLookout');
 assert.equal(await w.NextChapter.interact('land'),false);
 await w.NextChapter.interact('voyageLookout');
 assert(w.quest.voyageBoardingReady);
 assert.equal(w.NextChapter.target().id,'land');
 assert.deepEqual(w.transcript.slice(-4).map(line=>line.name),['Lookout','western_star_mildred','guapo','freya']);
 assert.match(w.transcript.at(-3).text,/spyglass/);
 assert.equal(w.scene,'western_star');
 w.units=[{x:520,y:232,dir:'right'}];
 w.STATS.western_star_captain={hp:28};
 w.STATS.western_star_boarder={hp:11};
 w.startBattle=(_count,_shaken,config)=>w.battle=config;
 assert.equal(await w.NextChapter.interact('voyageCorentyn'),false);
 w.epoch=1;
 w.reduce={matches:false};
 let time=0;
 w.performance.now=()=>time;
 const ship={};
 w.art={'western-star-pursuing-sloop-v1.png':ship};
 const draws=[],g={save(){},restore(){},drawImage:(...args)=>draws.push(args)};
 w.NextChapter.drawPursuit(g,0,{reduced:false});
 assert.equal(draws.at(-1)[7],68);
 w.delay=async duration=>{
  time=duration/2;
  w.NextChapter.drawPursuit(g,0,{reduced:false});
  assert(draws.at(-1)[7]>68&&draws.at(-1)[7]<196);
  w.NextChapter.drawPursuit(g,0,{reduced:true});
  assert.equal(draws.at(-1)[7],196);
 };
 await w.NextChapter.interact('land');
 const [first,captain,last]=w.battle.enemies;
 assert.equal(captain.name,'Pirate Captain');
 assert.equal(w.NextChapter.surrenderReady(w.battle),false);
 captain.hp=0;
 assert(first.hp>0&&last.hp>0);
 assert.equal(w.NextChapter.surrenderReady(w.battle),true);
 assert.equal(w.NextChapter.surrenderReady({...w.battle,kind:'temple'}),false);
 await w.NextChapter.afterBoarding(w.battle.returnPosition);
 assert(w.quest.voyageBoardingWon);
 assert.equal(w.NextChapter.target().id,'voyageCorentyn');
 await w.NextChapter.interact('voyageCorentyn');
 assert.deepEqual(w.journeys.map(x=>x.title),['Pezzack · The next morning']);
 assert.equal(w.scene,'western_star_corentyn');
 assert.equal(w.NextChapter.target().id,'voyagePlantBlade');
 assert.equal(await w.NextChapter.interact('voyageHandOverPrize'),false);
 assert.equal(await w.NextChapter.interact('voyageLand'),false);
 await w.NextChapter.interact('voyagePlantBlade');
 assert(w.quest.scimitarDisposed);
 assert.equal(w.inventory.equipped.freya,'freya');
 await w.NextChapter.interact('voyageHandOverPrize');
 assert(w.quest.voyagePrizeTurnedIn);
 assert(!w.NextChapter.npcs().some(u=>u.pose==='prone'));
 w.hp.freya=1;w.potions=0;
 await w.NextChapter.interact('voyageReequip');
 assert(w.quest.voyageCorentynSupplied);
 assert.equal(w.hp.freya,w.STATS.freya.hp);
 assert.equal(w.potions,2);
 await w.NextChapter.interact('voyageLand');
 assert.equal(w.scene,'remesiana');

 const older=world();
 older.scene='western_star';
 older.quest={chapter2:true,scimitarDisposed:true};
 assert.equal(older.NextChapter.target().id,'voyageLand');
 await older.NextChapter.interact('voyageLand');
 assert.equal(older.scene,'remesiana');
 assert.equal(older.journeys.length,0);
});
test('El Guapo returns on 21 Neth and rejoins the active company',async()=>{const w=world();w.quest={chapter5Complete:true,guapoAway:true,activeRoster:w.CORE.slice(0,4)};await w.PoliticalMovement.interact('movementRoad');assert(w.quest.guapoReturned);assert.equal(w.quest.guapoAway,false);assert.deepEqual(Array.from(w.quest.activeRoster),w.CORE);assert.equal(w.journeys[0].title,'Longacre · 21 Neth, 4716');assert.equal(w.scene,'gate_watch');});
test('completed actions and future chapter interactions are hidden',()=>{const w=world(),s=read('chapter-engine.js');vm.runInContext(s.slice(s.indexOf('function storyPointAvailable('),s.indexOf('function visiblePoints(')),w);assert.equal(w.storyPointAvailable({id:'bolgartStocks'}),false);assert.equal(w.storyPointAvailable({id:'manorRoad'}),false);w.quest={payroll:true,decreesIssued:true};assert.equal(w.storyPointAvailable({id:'payroll'}),false);assert.equal(w.storyPointAvailable({id:'gateDecree'}),true);});
test('a confirmation cannot instantly dismiss a newly opened dialogue',()=>{const w=world(),s=read('chapter-engine.js');w.GameAudio={effect:()=>{}};w.keys={clear:()=>{}};w.canvas={focus:()=>{}};vm.runInContext('let dialogOpen=true,dialogOpenedAt=0,dialogResolve=()=>window.resolved=true;'+s.slice(s.indexOf('function finishDialog('),s.indexOf('function run(')),w);w.performance.now=()=>100;w.finishDialog();assert(!w.resolved);w.performance.now=()=>200;w.finishDialog();assert(w.resolved);});

test('Reese joins the actual party at the compact, never the original voyage',async()=>{const w=world();await w.NextChapter.interact('nextChapter');assert.deepEqual(Array.from(w.quest.activeRoster),w.OPENING_ROSTER);w.quest={chapter3:true,compactSworn:true,guapoAway:true,activeRoster:w.OPENING_ROSTER.filter(id=>id!=='guapo')};w.scene='scarlet_manor';w.epoch=1;w.reduce={matches:true};w.delay=async()=>{};await w.NextArc.interact('fexAudience');assert(w.quest.reeseJoined);assert.deepEqual(Array.from(w.quest.activeRoster),['freya','jamal','jason','draymus','reese']);});
test('Bolgart fights include Reese, stage Riley’s capture, and restore Bolgart’s human appearance',async()=>{
 const w=world();
 vm.runInContext(read('last-stand-chapter.js'),w);
 w.scene='last_stand';
 w.quest={chapter4:true,reeseJoined:true,activeRoster:['freya','jamal','jason','draymus','reese']};
 w.epoch=1;
 w.reduce={matches:false};
 w.seedParty=()=>{w.units=w.quest.activeRoster.map(id=>({id}));};
 w.seedParty();
 w.startBattle=(_a,_b,c)=>w.encounter=c;
 const say=w.say;
 const riley=()=>w.LastStand.npcs().find(actor=>actor.id==='riley');
 const startsAtStage=riley().x;
 let time=0;
 w.performance.now=()=>time;
 w.delay=async duration=>{time+=duration;};
 w.say=async(...args)=>{
  const [speaker,line]=args;
  if(line.includes('takes the rear door'))assert.equal(w.LastStand.tavernPose(w.units.find(unit=>unit.id==='jamal')).y,111);
  if(speaker==='riley'){
   assert(riley().x<startsAtStage);
   assert(!w.quest.rileyCaptured);
  }
  return say(...args);
 };
 await w.LastStand.interact('lastDecree');
 assert.equal(w.encounter.kind,'bolgart');
 assert.deepEqual(Array.from(w.units,u=>u.id),['freya','jason','draymus','reese']);
 await w.LastStand.afterBattle('bolgart');
 assert(w.quest.bolgartSubdued&&w.quest.rileyCaptured);
 assert(w.units.some(unit=>unit.id==='jamal'));
 assert.equal(w.LastStand.target().id,'takePrisoners');
 w.scene='longacre_jail';
 w.quest.hillSearched=true;
 assert.equal(w.LastStand.npcs().find(actor=>actor.id==='bolgart').pose,'stocks');
 w.say=async(...args)=>{
  if(args[1].includes('wrenches the pillory apart'))assert(w.LastStand.npcs().some(actor=>actor.id==='bolgart_wereboar'));
  if(args[1].includes('mounted lance charge'))assert(w.LastStand.mountedFinish());
  return say(...args);
 };
 await w.LastStand.interact('bolgartStocks');
 assert.equal(w.encounter.kind,'wereboar');
 assert(w.units.some(unit=>unit.id==='reese'));
 await w.LastStand.afterBattle('wereboar');
 const prisoner=w.LastStand.npcs().find(n=>n.id.startsWith('bolgart'));
 assert.equal(prisoner.id,'bolgart');
 assert.equal(prisoner.pose,undefined);
 assert(w.transcript.some(x=>x.text.includes('returns to human form')));
});
test('Sleipnir keeps the party clear and stops short of Bolgart without moving saved positions',async()=>{
 for(const reduced of [false,true]){
  const w=world();
  for(const name of ['last-stand-chapter.js','movement-frames.js'])vm.runInContext(read(name),w);
  let time=100;
  const frames=[];
  const g={save(){},restore(){},translate(x,y){this.x=x;this.y=y;},scale(x,y){assert.deepEqual([x,y],[-1,1]);}};
  Object.assign(w,{scene:'longacre_jail',quest:{chapter4:true},epoch:1,reduce:{matches:reduced},
   performance:{now:()=>time},art:{mounted:{}},PresentationPolish:{draw(g,im,f){frames.push([g.x,g.y,f.anchorX]);}}});
  const watcher=Object.freeze({id:'jamal',x:296,y:312,dir:'up'});
  w.delay=async ms=>{
   assert.equal(ms,reduced?0:850);
   const staged=w.LastStand.jailPose(watcher);
   assert(staged.x<220&&staged.dir==='right');
   for(const fraction of [0,.625,1]){time=100+ms*fraction;w.LastStand.drawMountedFinish(g);}
  };
  await w.LastStand.afterBattle('wereboar');
  const contact=[314.75,286.5,1086];
  assert.deepEqual(frames,reduced?[contact,contact,contact]:[[406,294,379],contact,[309,282,1795]]);
  assert.equal(w.LastStand.jailPose(watcher),watcher);
  assert.equal(w.quest.bolgartSecured,true);
 }
});
test('Riley’s interrogation yields both facts before the letter unlocks the hospice',async()=>{
 for(const choice of [0,1]){
  const w=world();
  for(const file of ['last-stand-chapter.js','debts-rumors-chapter.js'])vm.runInContext(read(file),w);
  w.scene='last_stand';
  w.quest={chapter4:true,bolgartSubdued:true,rileyCaptured:true};
  const say=w.say;
  w.say=async(...args)=>{await say(...args);return args[2]?choice:0;};
  await w.LastStand.interact('takePrisoners');
  assert.deepEqual(Array.from(w.LastStand.npcs(),actor=>actor.id),['bolgart']);
  assert.equal(w.LastStand.target().id,'jailCells');
  assert.equal(await w.DebtsRumors.interact('hospiceRoad'),false);
  await w.LastStand.interact('jailCells');
  assert.equal(w.scene,'longacre_cells');
  assert.equal(w.LastStand.npcs()[0].id,'riley');
  await w.LastStand.interact('rileyQuestion');
  assert(w.quest.rileyQuestioned);
  assert(w.transcript.some(line=>line.name==='riley'&&line.text.includes('two miles')));
  assert(w.transcript.some(line=>line.name==='riley'&&line.text.includes('seeing an angel')));
  assert.equal(w.LastStand.target().id,'hospiceRoad');
  let opened=false;
  w.PresentationPolish={hospiceLetter:async()=>{assert.equal(w.scene,'longacre_cells');opened=true;}};
  await w.DebtsRumors.interact('hospiceRoad');
  assert(opened);
  assert.deepEqual(w.travels,['longacre_jail','longacre_cells','rohalendi_hospice']);
  assert(w.DebtsRumors.npcs().some(actor=>actor.id==='riley'));
  await w.DebtsRumors.interact('doctorTalk');
  assert(w.quest.doctorAlliance);
  assert(w.transcript.some(line=>line.text.includes('ask the Archbaron to forgive your unpaid taxes')));
  assert.equal(w.DebtsRumors.target().id,'churchRoad');
  await w.DebtsRumors.interact('churchRoad');
  assert.equal(w.scene,'longacre_church_front');
  assert.equal(w.DebtsRumors.target().id,'churchForceDoor');
  assert.equal(await w.DebtsRumors.interact('churchInspect'),false);
  w.epoch=1;
  w.reduce={matches:false};
  const impacts=[];
  let elapsed=0;
  w.performance={now:()=>elapsed};
  w.GameAudio={effect:key=>impacts.push([key,elapsed])};
  w.delay=async ms=>{
   assert.equal(w.DebtsRumors.doorPose({id:'draymus'}).x,352);
   // One slow frame on impact should not extend the original animation.
   elapsed+=ms+(elapsed===0?25:0);
  };
  await w.DebtsRumors.interact('churchForceDoor');
  assert.deepEqual(impacts,[['splinter',450]]);
  assert.equal(elapsed,850);
  assert.equal(w.scene,'longacre_church');
  assert(w.transcript.some(line=>line.text.includes('Acid Splash')));
  assert.equal(await w.DebtsRumors.interact('churchRepair'),false);
  await w.DebtsRumors.interact('churchInspect');
  await w.DebtsRumors.interact('churchRepair');
  assert(w.quest.churchEntered&&w.quest.churchDoorsRepaired);
  assert.equal(w.scene,'longacre_jail');
  assert.equal(w.LastStand.target().id,'hillRoad');
 }
});
test('the hill can be searched in either order and returns older completed saves to jail',async()=>{
 for(const checks of [['hillTree','hillRidge'],['hillRidge','hillTree'],[]]){
  const w=world();
  vm.runInContext(read('last-stand-chapter.js'),w);
  w.scene='angel_hill';
  w.quest={chapter4:true,bolgartSubdued:true,prisonersJailed:true,rileyQuestioned:true,churchDoorsRepaired:true,hillSearched:checks.length===0};
  if(checks.length){
   assert.equal(await w.LastStand.interact(checks[0]),false);
   await w.LastStand.interact('hillSearch');
   assert.equal(w.LastStand.goal(),'Search the hill [0/2].');
   await w.LastStand.interact(checks[0]);
   assert.equal(w.LastStand.goal(),'Search the hill [1/2].');
   assert.equal(await w.LastStand.interact('hillReturn'),false);
   await w.LastStand.interact(checks[1]);
   assert(w.quest.hillSearched);
  }
  assert.equal(w.LastStand.target().id,'hillReturn');
  await w.LastStand.interact('hillReturn');
  assert.equal(w.scene,'longacre_jail');
  assert.equal(w.LastStand.target().id,'bolgartStocks');
 }
});
test('the Angel Knight retains the disguise until the failed fear saving throw',async()=>{const w=world();w.scene='execution_square';w.quest={chapter6:true,executionPrepared:true};w.epoch=1;w.reduce={matches:false};w.delay=async()=>{};w.units=w.CORE.map(id=>({id}));w.startBattle=(_a,_b,c)=>w.encounter=c;w.log=()=>{};await w.PoliticalMovement.interact('executionStart');assert(w.units.some(u=>u.id==='reese'));assert.equal(w.encounter.enemies[0].name,'Angel Knight');assert(!w.transcript.some(x=>x.text.includes('apparent')));w.rollDice=async(...args)=>w.fearRoll=args;await w.PoliticalMovement.afterBattle('execution');assert.equal(w.fearRoll[0],'Angel Knight · Resist Cause Fear');assert.equal(w.fearRoll[4],'Failed save · Frightened · Story roll');assert.equal(w.fearRoll[5][0],1);});

test('six-character battles start safely and stay within the fixed combat field',()=>{const w=world(),s=read('chapter-engine.js');w.units=w.CORE.map(id=>({id}));w.showCombatMessage=w.paintBattle=()=>{};vm.runInContext(s.slice(s.indexOf('function startBattle('),s.indexOf('function showCombatMessage(')),w);w.startBattle(0,false,{kind:'ovinnik',enemies:[{id:'ovinnik',name:'Ovinnik',hp:38,max:38}]});assert.equal(w.units.length,6);assert(w.units.some(u=>u.id==='reese'));w.battlefieldHeight=()=>368;w.activeUnit=()=>w.units[0];vm.runInContext(s.slice(s.indexOf('function battlePosition('),s.indexOf('function healthBadge(')),w);const places=w.units.map(u=>w.battlePosition(u));assert.equal(new Set(places.map(p=>p.x)).size,6);assert(places.every(p=>p.x-34>=0&&p.x+34<=640&&p.y+34<368));});

test('temple injury refuses a potion without spending stock or the actor’s turn',async()=>{const w=world(),s=read('chapter-engine.js');w.Handheld={isOpen:()=>false};w.epoch=1;w.dialogOpen=w.taskBusy=false;w.quest.templeWound=true;w.hp.jamal=0;w.units=[{id:'freya'},{id:'jamal'}];w.activeUnit=()=>w.units[0];w.battle={kind:'temple',busy:false,turn:0,ally:'jamal',target:0,enemies:[{id:'viggo',hp:34}],control:{mode:'ally',action:'potion'}};w.log=text=>w.refusal=text;w.paintBattle=()=>{};w.damage=async()=>{throw Error('A refused potion must never roll healing.');};vm.runInContext(s.slice(s.indexOf('function potionRefusal('),s.indexOf('async function enemyStrike(')),w);await w.performActionImpl('potion');assert.equal(w.potions,2);assert.equal(w.hp.jamal,0);assert.equal(w.battle.turn,0);assert.equal(w.battle.busy,false);assert.equal(w.battle.control.mode,'commands');assert(w.refusal.includes('too badly injured'));w.battle.kind='ovinnik';assert.equal(w.potionRefusal('jamal'),'');w.battle.kind='temple';assert.equal(w.potionRefusal('freya'),'');w.quest.templeWound=false;assert.equal(w.potionRefusal('jamal'),'');});
test('combat lineup spans the bottom evenly and enemy labels stay right of the dice overlay',()=>{const w=world(),s=read('chapter-engine.js');w.battlefieldHeight=()=>368;w.activeUnit=()=>w.units[0];vm.runInContext(s.slice(s.indexOf('function battlePosition('),s.indexOf('function healthBadge(')),w);for(const size of [3,4,5,6]){w.units=w.CORE.slice(0,size).map(id=>({id}));const ps=w.units.map(u=>w.battlePosition(u));assert.equal(ps[0].x,50);assert.equal(ps.at(-1).x,590);assert(ps.every(p=>p.y===322&&p.height>=108&&p.y+34<368));const gap=ps[1].x-ps[0].x;assert(ps.slice(1).every((p,i)=>Math.abs(p.x-ps[i].x-gap)<.001));}for(const count of [1,2,3,4,5]){w.battle={enemies:Array.from({length:count},()=>({id:'cultist'}))};for(const e of w.battle.enemies){const p=w.battlePosition(e),badgeHalf=count===5?36:44;assert(p.height>=(count===5?82:96));assert(p.x-badgeHalf>640*(.015+.34));assert(p.x+badgeHalf<640);assert(p.y-p.height-35>=0);assert(p.y<322-116);}}});

test('combat intentions use compact names while retaining full target details',()=>{
 const w=world(),s=read('chapter-engine.js'),children=[];
 const nodes={append:node=>children.push(node),replaceChildren:()=>{children.length=0;}};
 const enemies=[
  {name:'Reclamation Paladin',shortName:'Paladin',hp:26,intent:{target:'freya',move:'Sword cut',round:1}},
  {name:'Reclamation Guard',shortName:'Guard',hp:24,intent:{target:'freya',move:'Sword strike',round:1}}
 ];
 const order=enemies.map(({name},index)=>({name,index,side:'enemy'}));
 Object.assign(w,{$:()=>nodes,NAMES:{freya:'Freya'},Initiative:{next:()=>order[1]},battle:{round:1,turn:0,enemies,order},
  document:{createElement:()=>({})}});
 vm.runInContext(s.slice(s.indexOf('function fitCombatLine('),s.indexOf('function startBattle(')),w);
 w.paintEnemyIntent();
 assert.deepEqual(children.map(node=>node.textContent),[
  'R1 · NOW Paladin','NEXT Guard','Paladin · Sword cut → Freya','Guard · Sword strike → Freya'
 ]);
 assert.equal(children[3].title,'Reclamation Guard · Sword strike → Freya');
 vm.runInContext(read('initiative.js'),w);
 w.battle.turn=order.length;
 w.battle.animation={title:'Flank strike',performer:'Cimri'};
 w.paintEnemyIntent();
 assert.deepEqual(children.slice(0,2).map(n=>n.textContent),['R1 · NOW Cimri','NEXT Paladin']);
 assert.equal(w.battle.turn,order.length);
 assert.equal(w.battle.round,1);
 // The first eligible actor can change during the opening spell.
 w.battle.turn=0;
 w.battle.animation={title:'Fatal spell',performer:'Malix',opening:true};
 w.paintEnemyIntent();
 assert.equal(children[0].textContent,'R1 · NOW Malix');
 assert.ok(!children.some(row=>row.textContent.startsWith('NEXT ')));
 assert.equal(w.battle.turn,0);
});

test('target navigation wraps, skips defeated enemies, and includes downed healing recipients',()=>{const w=world(),s=read('chapter-engine.js');w.battle={target:0,ally:'freya',enemies:[{hp:10},{hp:0},{hp:10}]};w.units=[{id:'freya'},{id:'jamal'},{id:'reese'}];w.hp.jamal=0;vm.runInContext(s.slice(s.indexOf('function cycleCombatTarget('),s.indexOf('function handleCombatKey(')),w);w.cycleCombatTarget('enemy',1);assert.equal(w.battle.target,2);w.cycleCombatTarget('enemy',1);assert.equal(w.battle.target,0);w.cycleCombatTarget('enemy',-1);assert.equal(w.battle.target,2);w.cycleCombatTarget('ally',1);assert.equal(w.battle.ally,'jamal');w.cycleCombatTarget('ally',-1);assert.equal(w.battle.ally,'freya');});
test('action impact happens once at contact and stale animations cannot change HP',async()=>{const w=world(),s=read('chapter-engine.js');w.epoch=1;w.reduce={matches:false};w.GameAudio={effect:()=>{}};w.CANCEL=Symbol('cancel');w.battle={};w.fx=[];const times=[];let elapsed=0,impacts=0;w.delay=async ms=>{elapsed+=ms;times.push(ms);};vm.runInContext(s.slice(s.indexOf('async function animateAction('),s.indexOf('function actionPose(')),w);await w.animateAction({id:'reese'},{id:'enemy'},'attack',true,()=>{impacts++;assert.equal(elapsed,760*.62);});assert.equal(impacts,1);assert.equal(w.battle.animation,null);assert.equal(times.length,2);w.delay=async()=>{w.epoch++;};await assert.rejects(w.animateAction({id:'freya'},{id:'enemy'},'attack',true,()=>impacts++),e=>e===w.CANCEL);assert.equal(impacts,1);});

test('a confirm during the last step acts once on the requested point when the leader arrives',async()=>{
 const w=world(),s=read('chapter-engine.js'),leader={id:'freya',x:312,y:248,anim:0};
 const target={id:'rileyBanter',x:360,y:248};
 let points=[target],interactions=0;
 w.document.documentElement={classList:{contains:()=>false}};
 vm.runInContext(read('game-input.js'),w);
 Object.assign(w,{ready:true,campaignLoading:false,introOpen:false,journeyOpen:false,levelOpen:false,briefingOpen:false,
  dialogOpen:false,taskBusy:false,battle:null,finished:()=>false,Handheld:{isOpen:()=>false},INTERACTION_RADIUS:56,
  shownPrompt:target,units:[leader],path:[[21,15]],trail:[],keys:new Set(),fx:[],cell:(x,y)=>[Math.floor(x/16),Math.floor(y/16)],
  visiblePoints:()=>points,updateCitizens:()=>{},run:fn=>fn(),PresentationPolish:{banter:()=>interactions++}});
 vm.runInContext(s.slice(s.indexOf('function nearPoint('),s.indexOf('async function finishTempleEscape(')),w);
 vm.runInContext(s.slice(s.indexOf('function advance('),s.indexOf('function drawActor(')),w);
 leader.step={sx:312,sy:248,tx:328,ty:248,p:0};
 await w.interact();
 assert.equal(leader.step.interaction,target.id);
 assert.equal(w.path.length,0);
 w.update(.1);
 assert.equal(interactions,0);
 w.update(.1);
 w.update(.1);
 assert.equal(interactions,1);
 leader.step={sx:328,sy:248,tx:344,ty:248,p:0};
 await w.interact(target.id);
 points=[{...target,id:'different'}];
 w.update(.2);
 assert.equal(interactions,1);
 assert.equal(leader.step,null);
});

test('brief direction taps start a step immediately and respect movement locks',()=>{const w=world(),s=read('chapter-engine.js');Object.assign(w,{ready:true,introOpen:false,journeyOpen:false,levelOpen:false,dialogOpen:false,taskBusy:false,battle:null,finished:()=>false,DIR:{up:[0,-1]},units:[{id:'freya',x:312,y:248,step:null}],path:[1],cell:(x,y)=>[Math.floor(x/16),Math.floor(y/16)],stepUnit:(u,x,y)=>{u.step={x,y};return true;}});vm.runInContext(s.slice(s.indexOf('function beginWalkTap('),s.indexOf('function update(')),w);assert(w.beginWalkTap('up'));assert.equal(w.units[0].step.y,14);assert.equal(w.path.length,0);assert.equal(w.beginWalkTap('up'),false);w.units[0].step=null;w.taskBusy=true;assert.equal(w.beginWalkTap('up'),false);assert.equal(w.units[0].step,null);});
test('the custody report and Ingoe agreement survive each travel boundary',async()=>{
 const w=world();
 for(const file of ['last-stand-chapter.js','debts-rumors-chapter.js'])vm.runInContext(read(file),w);
 w.scene='longacre_jail';
 w.quest={chapter4:true,bolgartSubdued:true,prisonersJailed:true,rileyQuestioned:true,churchEntered:true,doctorAlliance:true,churchDoorsRepaired:true,hillSearched:true,bolgartSecured:true};
 assert.equal(await w.DebtsRumors.interact('debtsRoad'),false);
 await w.LastStand.interact('lastReport');
 assert(w.quest.chapter4Complete);
 assert.equal(w.scene,'ash_house');
 assert.match(w.transcript.at(-1).text,/Ingoe Zoags/);
 w.quest.chapter5=true;
 assert.equal(w.DebtsRumors.target().id,'debtsRoad');
 await w.DebtsRumors.interact('debtsRoad');
 assert.equal(w.scene,'longacre_north_docks');
 assert.equal(await w.DebtsRumors.interact('docksReport'),false);
 await w.DebtsRumors.interact('ingoeTalk');
 assert(w.quest.ingoeAgreement);
 assert(w.transcript.some(line=>line.name==='ingoe'&&line.text.includes('Ten gold a week')));
 await w.DebtsRumors.interact('docksReport');
 assert.equal(w.scene,'ash_house');
 assert.equal(w.DebtsRumors.target().id,'razelago');
 assert(!w.quest.chapter5Complete);
 await w.DebtsRumors.interact('razelago');
 assert(w.quest.chapter5Complete);
 assert.equal(w.PoliticalMovement.target().id,'movementRoad');
});

test('field listeners turn only for a present speaker during dialogue',()=>{
 const w=world(),s=read('chapter-engine.js');
 vm.runInContext(s.slice(s.indexOf('const FIELD_SPEAKERS='),s.indexOf('async function interact(')),w);
 const point={id:'stingBriefing',speaker:'corrine'},actor={id:'corrine',x:280,y:248};
 const leader={id:'freya',x:328,y:264,dir:'up'};
 const walker={...leader,id:'jason',step:{p:.6}},distant={...leader,id:'jamal',x:480};
 Object.assign(w,{dialogOpen:false,units:[leader,walker,distant],worldActorFootprints:()=>[actor]});
 w.faceFieldSpeaker(point);
 assert.equal(w.listeningPose(leader),leader);
 w.dialogOpen=true;
 assert.equal(w.listeningPose(leader).dir,'left');
 assert.equal(leader.dir,'up');
 const paused=w.listeningPose(walker);
 assert.equal(paused.step,null);
 assert.equal(paused.dir,walker.dir);
 assert.equal(paused.x,walker.x);
 assert.equal(paused.y,walker.y);
 assert.equal(walker.step.p,.6);
 const scripted={...walker};
 assert.equal(w.listeningPose(scripted),scripted);
 w.dialogOpen=false;
 assert.equal(w.listeningPose(walker),walker);
 w.dialogOpen=true;
 assert.equal(w.listeningPose(distant),distant);
 const staged={...leader,dir:'right'};
 assert.equal(w.listeningPose(staged),staged);
 w.faceFieldSpeaker({id:'door'});
 assert.equal(w.listeningPose(leader),leader);
 actor.pose='prone';
 w.faceFieldSpeaker(point);
 assert.equal(w.listeningPose(leader),leader);
});

test('the company turns toward the toast without changing the party’s heading or position',()=>{
 const w=world(),s=read('chapter-engine.js');
 vm.runInContext(s.slice(s.indexOf('const FIELD_SPEAKERS='),s.indexOf('async function interact(')),w);
 const p={id:'guapoBanquet'};
 const units=[['freya',328,232],['guapo',296,248],['jamal',360,264],
  ['jason',264,232],['draymus',392,232],['reese',312,200]]
  .map(([id,x,y])=>Object.freeze({id,x,y,dir:'up'}));
 Object.assign(w,{units,dialogOpen:true,battle:null,quest:{chapter2:true},hp:{}});
 w.faceFieldSpeaker(p);
 w.faceDialogueSpeaker('guapo');
 assert.equal(w.showFieldMarker(p),false);
 assert.equal(w.showFieldMarker({id:'other'}),true);
 const poses=units.map(u=>w.listeningPose(u));
 assert.deepEqual(poses.map(u=>u.dir),['left','right','left','right','left','down']);
 assert.deepEqual(poses.map(u=>[u.x,u.y]),units.map(u=>[u.x,u.y]));
 w.dialogOpen=false;
 for(const u of units)assert.equal(w.listeningPose(u),u);
 w.taskBusy=true;
 assert.equal(w.showFieldMarker(p),false,'the marker stays off the scripted action between lines');
 w.taskBusy=false;
 assert.equal(w.showFieldMarker(p),true);
});

test('mixed desktop chapter six scripts keep the field, square staging and markers working',()=>{
 const w=world(),s=read('chapter-engine.js'),pm=w.PoliticalMovement;
 vm.runInContext(s.slice(s.indexOf('const FIELD_SPEAKERS='),s.indexOf('async function interact(')),w);
 const actor=Object.freeze({id:'jason',x:312,y:248,dir:'up'});
 Object.assign(w,{scene:'street',units:[actor],dialogOpen:true,taskBusy:false,quest:{}});
 assert.equal(pm.executionPose,pm.fieldPose,'old engine with the current chapter');
 assert.equal(pm.executionPose(actor),actor);
 w.scene='execution_square';
 w.quest={chapter6:true,executionPrepared:true};
 const expected=pm.executionPose(actor);
 assert.deepEqual([expected.x,expected.y],[302,224]);
 w.PoliticalMovement={executionPose:pm.executionPose};
 assert.deepEqual(w.politicalPose(actor),expected,'current engine with an older chapter');
 for(const id of ['gateDisturbance','executionStart'])assert.equal(w.showFieldMarker({id}),true);
 w.PoliticalMovement={...pm,gateActive:()=>true,mountedCharge:()=>true};
 for(const id of ['gateDisturbance','executionStart'])assert.equal(w.showFieldMarker({id}),false);
 assert.equal(w.showFieldMarker({id:'other'}),true);
});

test('open-gate staging follows the ambush line for any leader and leaves the saved formation intact',async()=>{
 for(const reduced of [false,true])for(const lead of world().CORE){
  const w=world(),pm=w.PoliticalMovement;
  w.quest={chapter5Complete:true,chapter6:true};
  w.scene='gate_watch';w.epoch=7;w.reduce={matches:reduced};w.hp.jamal=19;
  w.units=[lead,...w.CORE.filter(id=>id!==lead)].map((id,i)=>({id,x:200+i*16,y:208,dir:'up',step:{p:.6}}));
  const original=structuredClone(w.units),jamal=w.units.find(u=>u.id==='jamal');
  const poses=()=>w.units.map(pm.fieldPose);
  const say=w.say;
  let warned=false,fell=false;
  w.say=async(name,text)=>{
   await say(name,text);
   const hero=pm.fieldPose(jamal);
   assert(pm.gateActive());
   assert.equal(w.hp.jamal,19);
   assert(poses().every(u=>!u.step));
   if(name==='draymus'){
    const guardian=pm.npcs().find(u=>u.id==='ovinnik');
    assert.equal(hero.dir,'right');
    assert(guardian.x>hero.x&&guardian.x-hero.x<38&&Math.abs(guardian.y-hero.y)<4);
    assert(poses().filter(u=>u.id!=='jamal').every(u=>u.x-guardian.x>30||Math.abs(u.y-guardian.y)>45));
    warned=true;
   }
   if(text.includes('He collapses')){
    assert(warned);
    assert.deepEqual(poses().filter(u=>u.pose==='prone').map(u=>u.id),['jamal']);
    fell=true;
   }else assert.notEqual(hero.pose,'prone');
  };
  w.delay=async ms=>{assert.equal(ms,reduced?0:640);w.performance.now=()=>ms;};
  w.rollDice=async()=>{};
  const saves=[];
  w.save=()=>{if(!w.battle)saves.push(w.hp.jamal);assert.deepEqual(w.units,original);assert(!pm.gateActive());};
  w.startBattle=(_count,_shaken,config)=>w.battle=config;
  await pm.interact('gateDisturbance');
  assert(fell);
  assert.deepEqual(saves,[19]);
  assert.equal(w.battle.kind,'ovinnik');
  assert.equal(w.hp.jamal,0);
  assert.equal(pm.fieldPose(jamal),jamal);
 }
});

test('leaving the open gate during the warning clears the rush and prevents a stale collapse',async()=>{
 const w=world(),pm=w.PoliticalMovement,u={id:'jamal',x:112,y:112};
 w.quest={chapter6:true};w.scene='gate_watch';w.hp.jamal=17;
 w.epoch=3;w.reduce={matches:true};w.delay=w.rollDice=async()=>{};
 w.say=async name=>{if(name==='draymus')w.epoch++;};
 await pm.interact('gateDisturbance');
 assert(!pm.gateActive());
 assert.equal(pm.fieldPose(u),u);
 assert(!pm.npcs().some(a=>a.id==='ovinnik'));
 assert(!w.quest.gateOpened);
 assert.equal(w.hp.jamal,17);
});
