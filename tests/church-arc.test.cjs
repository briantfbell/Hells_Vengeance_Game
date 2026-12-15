const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=n=>fs.readFileSync(path.join(root,'art-test',n),'utf8');
function world(){const w={window:null,structuredClone,CORE:['freya','jamal','jason','draymus','guapo','reese'],OPENING_ROSTER:['freya','jamal','jason','draymus','guapo'],document:{getElementById:()=>({})},localStorage:{getItem:()=>null},scenes:{},STATS:{},CHAPTER_NPCS:{dog:{x:0,y:0,w:20,h:20}},NEXT_NPCS:{dog:{x:0,y:0,w:20,h:20}},FUTURE_NPCS:{},MAP_LAYERS:{},JOURNEYS:{},NAMES:{},art:{},quest:{},scene:'execution_square',units:[],hp:{freya:44,jamal:35,jason:37,draymus:30,guapo:34,reese:30},transcript:[],battles:[],NextChapter:{refresh:()=>{}},performance:{now:()=>0},epoch:1,reduce:{matches:false},delay:async()=>{}};w.window=w;vm.createContext(w);for(const n of ['inventory.js','progression.js','save-files.js','church-assault.js'])vm.runInContext(read(n),w);for(const id of ['escape_jail','church_watch','longacre_church','execution_square'])w.scenes[id]={image:'map.png',spawn:[328,312],points:[],walk:[{x:0,y:0,w:640,h:400}],blocks:[],lights:[]};w.ChurchArc.install();w.point=id=>w.scenes[w.scene].points.find(p=>p.id===id);w.say=async(name,text)=>w.transcript.push({name,text});w.journeyCard=async(t,s)=>w.transcript.push({name:t,text:s});w.travel=async id=>w.scene=id;w.storyRoll=async()=>20;w.seedParty=()=>w.units=w.CORE.map(id=>({id}));w.paintBattle=w.planEnemyRound=w.paintParty=w.save=w.updateObjective=w.applyProgression=w.log=()=>{};w.startBattle=(_a,_b,c)=>{w.battle={...c,round:1};w.battles.push(c);};w.inventory=w.Inventory.fresh();vm.runInContext(read('chapter-engine.js').slice(read('chapter-engine.js').indexOf('function replaySections(){'),read('chapter-engine.js').indexOf('function replayAllowed(){')),w);const list=w.replaySections();for(const s of list)w.scenes[s.scene]??={walk:[{x:0,y:0,w:640,h:400}],blocks:[]};w.SaveFiles.install({core:w.CORE,scenes:w.scenes,names:w.NAMES,stats:Object.fromEntries(w.CORE.map(id=>[id,{hp:40,atk:4,dmg:[1,6,2]}])),special:Object.fromEntries(w.CORE.map(id=>[id,{uses:3,dmg:[1,6,0]}])),key:'test'});return w;}
function checkpoint(w,s){const q=structuredClone(s.quest),p=w.Progression.migrate(q);return {version:2,scene:s.scene,lead:'freya',quest:q,progression:p,position:{x:s.position[0],y:s.position[1]},hp:Object.fromEntries(w.CORE.map(id=>[id,40])),uses:Object.fromEntries(w.CORE.map(id=>[id,0])),potions:2,mendUses:2};}

test('Fastness checkpoints preserve battle retry and completed breach while rejecting skipped stages', () => {
 const w=world(), sections=w.replaySections();
 const start=checkpoint(w,sections.find(section=>section.id==='fastness-start'));
 const retry=checkpoint(w,sections.find(section=>section.id==='fastness-charge'));
 const finished=checkpoint(w,sections.find(section=>section.id==='fastness-threshold'));
 finished.quest.fastnessGateComplete=true;
 finished.hp.jamal=9;
 finished.potions=0;
 const roundTrip=save=>w.SaveFiles.decode(w.SaveFiles.encode(w.SaveFiles.validate(save)));
 assert.equal(roundTrip(start).scene,'supply_report');
 assert.equal(roundTrip(retry).quest.fastnessMustered,true);
 assert.notEqual(roundTrip(retry).quest.fastnessGateCleared,true);
 const restored=roundTrip(finished);
 assert.equal(restored.quest.fastnessGateComplete,true);
 assert.equal(restored.hp.jamal,9);
 assert.equal(restored.potions,0);
 for (const flag of ['chapter14Complete','chapter15','fastnessMustered','fastnessGateCleared']) {
  const forged=structuredClone(finished);
  forged.quest[flag]=false;
  assert.throws(()=>w.SaveFiles.validate(forged),/Valor’s Fastness/);
 }
 start.scene='fastness_gate';
 assert.throws(()=>w.SaveFiles.validate(start),/Valor’s Fastness state/);
});

test('Fastness interior saves preserve injuries and reject access to uncleared rooms', () => {
 const w=world(), sections=w.replaySections();
 const saveAt=id=>checkpoint(w,sections.find(section=>section.id===id));
 const hall=saveAt('fastness-hall');
 const stairs=saveAt('fastness-stairs');
 stairs.quest.fastnessInteriorComplete=true;
 stairs.hp.jamal=9;
 stairs.mendUses=0;
 const restored=w.SaveFiles.decode(w.SaveFiles.encode(w.SaveFiles.validate(stairs)));
 assert.equal(restored.quest.fastnessInteriorComplete,true);
 assert.equal(restored.hp.jamal,9);
 assert.equal(restored.mendUses,0);
 hall.scene='fastness_chapel';
 assert.throws(()=>w.SaveFiles.validate(hall),/Premature Valor’s Fastness location/);
 for(const flag of ['fastnessGateComplete','fastnessHallCleared','fastnessChapelCleared']){
  const forged=structuredClone(stairs);
  forged.quest[flag]=false;
  assert.throws(()=>w.SaveFiles.validate(forged),/Invalid Valor’s Fastness sequence/);
 }
});

test('Fastness ascent saves preserve Lencia’s defeat and reject skipped defenders', () => {
 const w=world(), sections=w.replaySections();
 const saveAt=id=>checkpoint(w,sections.find(section=>section.id===id));
 const study=saveAt('fastness-study');
 study.scene='fastness_gallery';
 assert.throws(()=>w.SaveFiles.validate(study),/Premature Valor’s Fastness location/);
 const last=saveAt('fastness-last-stair');
 last.quest.fastnessAscentComplete=true;
 last.uses.jamal=2;
 const restored=w.SaveFiles.decode(w.SaveFiles.encode(w.SaveFiles.validate(last)));
 assert.equal(restored.quest.fastnessLenciaSlain,true);
 assert.equal(restored.quest.fastnessAscentComplete,true);
 assert.equal(restored.uses.jamal,2);
 for(const flag of ['fastnessInteriorComplete','fastnessMageCleared','fastnessWarpriestCleared','fastnessLenciaSlain']){
  const forged=structuredClone(last);
  forged.quest[flag]=false;
  assert.throws(()=>w.SaveFiles.validate(forged),/Invalid Valor’s Fastness sequence/);
 }
});

test('Oppian’s custody survives export and requires the summit victory and rescue', () => {
 const w=world(), sections=w.replaySections();
 const saveAt=id=>checkpoint(w,sections.find(section=>section.id===id));
 const retry=saveAt('fastness-summit');
 assert.equal(w.SaveFiles.validate(retry).quest.fastnessAscentComplete,true);
 assert.notEqual(w.SaveFiles.validate(retry).quest.fastnessSummitWon,true);
 retry.scene='fastness_tower_base';
 assert.throws(()=>w.SaveFiles.validate(retry),/Premature Valor’s Fastness location/);
 const end=saveAt('fastness-report');
 end.quest.chapter15Complete=true;
 end.hp.jamal=7;
 end.potions=0;
 const restored=w.SaveFiles.decode(w.SaveFiles.encode(w.SaveFiles.validate(end)));
 assert.equal(restored.quest.fastnessOppianCaptured,true);
 assert.equal(restored.quest.chapter15Complete,true);
 assert.equal(restored.hp.jamal,7);
 assert.equal(restored.potions,0);
 for (const flag of ['fastnessAscentComplete','fastnessSummitWon','fastnessOppianRescued','fastnessOppianCaptured']) {
  const bad=structuredClone(end);
  bad.quest[flag]=false;
  assert.throws(()=>w.SaveFiles.validate(bad),/Invalid Valor’s Fastness sequence/);
 }
});

test('Kantaria rewards validate in sequence and preserve equipped gear and spent charges',()=>{
 const w=world(),sections=w.replaySections();
 const saveAt=id=>checkpoint(w,sections.find(section=>section.id===id));
 const before=saveAt('kantaria-gifts');
 before.quest.mosswaterSpent=1;
 assert.throws(()=>w.SaveFiles.validate(before),/gear has not been awarded/);
 const end=saveAt('kantaria-departure');
 end.quest.kantariaDepartureReady=true;
 end.quest.mosswaterSpent=4;
 end.quest.dragonHelmSpent=2;
 end.uses.draymus=7;
 const back=w.SaveFiles.decode(w.SaveFiles.encode(w.SaveFiles.validate(end)));
 assert.equal(back.inventory.equipped.reese,'silent_sentry');
 assert.equal(back.uses.draymus,7);
 assert.equal(w.Inventory.giftCharges(back.quest,'jamal'),1);
 assert.equal(w.Inventory.giftCharges(back.quest,'jason'),1);
 end.quest.dragonHelmSpent=4;
 assert.throws(()=>w.SaveFiles.validate(end),/Invalid dragonHelmSpent/);
 end.quest.dragonHelmSpent=2;
 end.quest.uskwoodDeedSigned=false;
 assert.throws(()=>w.SaveFiles.validate(end),/Invalid Kantaria aftermath sequence/);
});
test('story section headers follow replay progress from Kintargo to Barleybridge',()=>{
 const w=world(),source=read('chapter-engine.js');
 vm.runInContext(source.slice(source.indexOf('function storySectionLabel('),source.indexOf('function updateObjective(')),w);
 const sections=w.replaySections();
 const label=id=>{
  const section=sections.find(entry=>entry.id===id);
  return w.storySectionLabel(section.quest,section.scene);
 };
 assert.equal(label('mission'),'Prologue · Kintargo');
 assert.equal(label('fort-start'),'Chapter Eight · Rumors and the Armory');
 assert.equal(label('egorian-approach'),'The South Road');
 assert.equal(w.storySectionLabel({},'egorian_bridge'),'The Egorian proceedings');
 assert.equal(label('arego-barato'),'Return to Egorian');
 assert.equal(label('barrow-road-rest'),'The Barrowood pilgrimage');
 assert.equal(label('ilnius-statues'),'The Tathlum · St. Ilnius');
 assert.equal(label('barleybridge-plan'),'The Tathlum · Barleybridge');
 for(const section of sections.filter(entry=>entry.quest.chapter2)){
  assert.notEqual(w.storySectionLabel(section.quest,section.scene),'Prologue · Kintargo',section.id);
 }
});

test('replay search matches section numbers, punctuated names and location names',()=>{
 const w=world(),sections=w.replaySections(),find=query=>Array.from(w.matchingReplaySections(sections,query),s=>s.id);
 w.scenes.ilnius_inner_temple.points=[];
 vm.runInContext(read('barleybridge-scout.js'),w);
 w.BarleybridgeScout.install();
 assert.equal(new Set(sections.map(section=>section.id)).size,sections.length);
 assert.deepEqual(find('0464'),['barleybridge-plan']);
 assert.deepEqual(find('409'),['tathlum-nidal-road']);
 assert.deepEqual(find('409A'),['tathlum-patrol']);
 assert(find("J'Mal").includes('tannery'));
 assert(find('st ilnius').includes('ilnius-statues'));
 assert(find('barleybridge river approach').includes('barleybridge-plan'));
 assert.deepEqual(find('no-such-checkpoint'),[]);
 assert.equal(find('').length,sections.length);
});

test('all 496 replay checkpoints validate and survive export/import, including new equipment',()=>{
 const w=world(),list=w.replaySections();
 assert.equal(list.length,496);
 for(const section of list){
  const c=w.SaveFiles.validate(checkpoint(w,section)),back=w.SaveFiles.decode(w.SaveFiles.encode(c));
  assert.equal(back.scene,section.scene);
  assert.equal(back.progression.levels.jamal,section.quest.decreesIssued?2:1);
  // The church loadout lasts until Freya draws her sword at the Pale Ball.
  const naginata=section.quest.churchLoadout&&!section.quest.paleArmorSummoned;
  assert.equal(back.inventory.equipped.freya,naginata?'naginata':'freya',section.id);
 }
 const final=w.SaveFiles.validate(checkpoint(w,list.at(-1)));
 assert.equal(final.inventory.equipped.jamal,'mantis_blades');
 assert.equal(final.inventory.equipped.jason,'lucerne');
 assert.equal(final.inventory.equipped.freya,'freya');
});
test('church saves reject skipped evidence, forged training and premature chapter locations',()=>{const w=world(),c=w.SaveFiles.validate(checkpoint(w,w.replaySections().at(-1)));for(const flag of w.ChurchArc.chain.slice(0,-2)){const bad=structuredClone(c);bad.quest[flag]=false;assert.throws(()=>w.SaveFiles.validate(bad));}const early=checkpoint(w,w.replaySections()[0]);early.scene='church_hall';assert.throws(()=>w.SaveFiles.validate(early));assert.throws(()=>w.Inventory.equip(w.Inventory.fresh(),{},'jamal','mantis_blades'));});
test('church flow follows missing bodies through all four encounters and recorded aftermath',async()=>{
 const w=world(),sounds=[];
 w.GameAudio={effect:key=>sounds.push(key)};
 w.quest={chapter6Complete:true};
 for(const id of ['churchArcRoad','missingRemains','followChurchTracks','breachChurch','entryFight'])await w.ChurchArc.interact(id);
 assert.equal(w.battles[0].enemies.length,4);
 assert.equal(w.inventory.equipped.jason,'lucerne');
 await w.ChurchArc.afterBattle('church_entry');
 await w.ChurchArc.interact('hallRoad');
 await w.ChurchArc.interact('hallFight');
 assert(!w.units.some(u=>u.id==='jamal'));
 await w.ChurchArc.afterBattle('church_hall');
 await w.ChurchArc.interact('sanctuaryRoad');
 assert.equal(w.scene,'church_flank');
 assert(w.ChurchArc.soloFlank());
 assert.equal(w.ChurchArc.npcs().length,4);
 await w.ChurchArc.interact('kantariaWindow');
 assert.deepEqual(sounds,['glass','fire','splinter','glass']);
 assert.equal(w.scene,'church_sanctuary');
 await w.ChurchArc.interact('interruptRitual');
 await w.ChurchArc.interact('sanctuaryFight');
 assert.equal(w.battle.paralyzed,'jamal');
 await w.ChurchArc.afterBattle('church_sanctuary');
 await w.ChurchArc.interact('allamarFight');
 assert(!w.units.some(u=>u.id==='draymus'));
 assert(w.units.some(u=>u.id==='reese'));
 await w.ChurchArc.afterBattle('church_allamar');
 for(const id of ['destroyGhast','altarRoad','breakAltar','assassinBoon','trainingRoad','mantisLesson','mantisDrill','mantisFinish','conversionRoad','dedicateChurch','rededicateChurch','churchArcComplete'])await w.ChurchArc.interact(id);
 assert(w.quest.chapter7Complete);
 assert.equal(w.inventory.equipped.jamal,'mantis_blades');
 assert(w.transcript.some(x=>/twenty-four/i.test(x.text)));
 assert(w.transcript.some(x=>x.text.includes('head pastor')));
 assert.equal(w.units.length,6);
});
test('Cimri support cannot bypass the normal last-enemy victory path',async()=>{
 const w=world(),enemy={id:'church_acolyte',name:'Acolyte',hp:2},sounds=[];
 w.battle={kind:'church_entry'};
 w.GameAudio={effect:id=>sounds.push(id)};
 w.livingEnemy=()=>enemy;
 w.animateAction=async(a,t,k,h,impact)=>impact();
 w.flash=()=>{};
 await w.ChurchArc.support();
 assert.equal(enemy.hp,1);
 assert.deepEqual(sounds,['hit']);
 await w.ChurchArc.support();
 assert.equal(enemy.hp,1);
 assert.deepEqual(sounds,['hit'],'no second impact when the last HP is protected');
});
test('the archer stays unidentified in the hall and support reports only actual HP changes',async()=>{
 const w=world(),log=[],casts=[],hits=[],enemy={id:'church_acolyte',name:'Hall Acolyte 1',hp:2};
 Object.assign(w,{battle:{kind:'church_hall',round:1},hp:{freya:2},units:[{id:'freya'}],
  livingEnemy:()=>enemy,GameAudio:{effect:()=>{}},flash:(u,n)=>hits.push([u.id,n]),log:s=>log.push(s),
  animateAction:async(actor,target,type,hit,impact,caption)=>{
   assert.ok(caption.title&&caption.start);
   assert.doesNotMatch(caption.start,/−\d|\+\d|Full HP|holds at/);
   impact?.();
   casts.push([actor.name,caption.title,caption.result]);
  }});
 await w.ChurchArc.support();
 assert.equal(w.hp.freya,1);
 assert.equal(enemy.hp,1);
 assert.deepEqual(casts.map(c=>c.slice(0,2)),[['Winged archer','Shot from cover'],['Cimri','Flank strike']]);
 assert.doesNotMatch(log.join(' '),/Kuribu/);
 await w.ChurchArc.support();
 assert.match(log.at(-1),/holds at 1 HP/);
 w.battle.kind='church_sanctuary';
 await w.ChurchArc.support();
 assert.match(log.at(-1),/Kuribu pins Cimri/);
 const abbess={id:'allamar',name:'Allamar',hp:63,max:65};
 w.battle.kind='church_allamar';
 await w.ChurchArc.enemyPreparation(abbess);
 assert.equal(abbess.hp,63);
 w.battle.round++;
 await w.ChurchArc.enemyPreparation(abbess);
 assert.equal(abbess.hp,65);
 assert.match(log.at(-1),/\+2 HP/);
 await w.ChurchArc.enemyPreparation(abbess);
 assert.match(log.at(-1),/Full HP/);
 assert.deepEqual(hits,[['freya','−1'],['church_acolyte','−1'],['allamar','+2']]);
 assert.deepEqual(casts.map(c=>c[2]),log);
});
test('Allamar’s wolf remains until she falls and cannot keep her battle open',()=>{
 const w=world();
 const allamar={id:'allamar',hp:1},wolf={id:'celestial_wolf',hp:18};
 const encounter={kind:'church_allamar',enemies:[allamar,wolf]};
 w.ChurchArc.dismissSummons(encounter);
 assert.equal(wolf.hp,18);
 allamar.hp=0;
 w.ChurchArc.dismissSummons(encounter);
 assert.equal(wolf.hp,0);
});
test('the assassin emerges only after the altar collapse and grants the training route',async()=>{
 const w=world();
 w.scene='church_ruins';
 w.quest={chapter6Complete:true,chapter7:true,ghastDestroyed:true};
 let time=0,delays=0;
 w.performance.now=()=>time;
 w.delay=async duration=>{
  if(delays++===0)assert.equal(w.ChurchArc.npcs().length,0);
  else{
   const x=w.ChurchArc.npcs()[0].x;
   time+=duration;
   assert(w.ChurchArc.npcs()[0].x>x);
   return;
  }
  time+=duration;
 };
 assert.equal(await w.ChurchArc.interact('assassinBoon'),false);
 await w.ChurchArc.interact('breakAltar');
 assert(w.quest.altarBroken);
 assert.equal(w.ChurchArc.npcs()[0].id,'mantis_master');
 await w.ChurchArc.interact('assassinBoon');
 assert(w.quest.assassinKnowledge);
 assert.equal(w.ChurchArc.target().id,'trainingRoad');
});
test('Riley transforms on the map before Draymus completes the interrupted ritual checkpoint',async()=>{
 const w=world();
 w.scene='church_sanctuary';
 w.quest={chapter7:true,chapter6Complete:true,hallCleared:true};
 const cast=()=>Array.from(w.ChurchArc.npcs(),actor=>actor.id);
 const stages=[];
 w.storyRoll=async label=>{
  stages.push(label);
  assert(!w.quest.resurrectionBroken);
  assert(cast().includes(label.startsWith('Draymus')?'ghast_riley':'riley'));
 };
 await w.ChurchArc.interact('interruptRitual');
 assert.equal(stages.length,2);
 assert(w.quest.resurrectionBroken);
 assert(cast().includes('ghast_riley'));
 assert(!cast().includes('allamar'));
 assert.equal(w.hp.jamal,29);
 assert.equal(w.ChurchArc.target().id,'sanctuaryFight');
});

test('Allamar’s positive energy heals only on the telegraphed even-round pattern',async()=>{const w=world(),enemy={id:'allamar',hp:63,max:65};w.battle={kind:'church_allamar',round:2};w.animateAction=async(a,t,k,h,impact)=>impact();w.flash=()=>{};await w.ChurchArc.enemyPreparation(enemy);assert.equal(enemy.hp,65);enemy.hp=40;w.battle.round=3;await w.ChurchArc.enemyPreparation(enemy);assert.equal(enemy.hp,40);});

test('armory saves reject missing prerequisites and preserve previous chapter saves',()=>{const w=world(),final=checkpoint(w,w.replaySections().at(-1));assert(w.SaveFiles.validate(final).quest.cimriRecovered);for(const flag of ['chapter7Complete','chapter8','smearHeard','accuserSilenced','bodyDisposed','heistTip','ambushPrepared','armoryCleared','jailReached','porchCleared']){const bad=structuredClone(final);bad.quest[flag]=false;assert.throws(()=>w.SaveFiles.validate(bad));}const old=checkpoint(w,w.replaySections().find(s=>s.id==='church-conversion'));assert.equal(w.SaveFiles.validate(old).scene,'church_asmodeus');const bad=structuredClone(old);bad.scene='burning_jail';assert.throws(()=>w.SaveFiles.validate(bad));});

test('fort saves reject skipped scouting, forged victories and premature map access',()=>{const w=world(),final=checkpoint(w,w.replaySections().at(-1));for(const flag of ['chapter8Complete','chapter9','fortScouted','scoutRetreated','fortPrepared','archerAmbushed','manticoreDefeated','fortSearched','forestMarked']){const bad=structuredClone(final);bad.quest[flag]=false;assert.throws(()=>w.SaveFiles.validate(bad));}const earlier=checkpoint(w,w.replaySections().find(s=>s.id==='fort-lead'));assert.equal(w.SaveFiles.validate(earlier).scene,'heist_aftermath');earlier.scene='fort_assault';assert.throws(()=>w.SaveFiles.validate(earlier));});

test('Court save imports reject skipped battles, forged escape and premature locations',()=>{const w=world(),final=checkpoint(w,w.replaySections().at(-1));for(const flag of ['chapter9Complete','chapter10','courtBriefed','lowerCleared','rhonaDefeated','upperReached','lenciaDefeated','lenciaEscaped','courtSecured']){const bad=structuredClone(final);bad.quest[flag]=false;assert.throws(()=>w.SaveFiles.validate(bad));}const old=checkpoint(w,w.replaySections().find(s=>s.id==='fort-end'));assert.equal(w.SaveFiles.validate(old).scene,'fort_patrol');old.scene='court_upper';assert.throws(()=>w.SaveFiles.validate(old));});

test('Kantaria portable saves reject skipped rescue prerequisites and premature locations',()=>{const w=world(),list=w.replaySections();const s=list.find(s=>s.id==='zara-release');const c=checkpoint(w,s);assert.equal(w.SaveFiles.validate(c).quest.zaraGearRecovered,true);delete c.quest.zaraGearRecovered;c.quest.zaraFreed=true;assert.throws(()=>w.SaveFiles.validate(c),/Kantaria opening/);const early=checkpoint(w,list.find(s=>s.id==='court-furlough'));early.scene='hardship_hall';assert.throws(()=>w.SaveFiles.validate(early),/Chapter Eleven/);});

test('dock operation saves retain partial fires and reject skipped escape or premature towers',()=>{const w=world(),list=w.replaySections(),before=checkpoint(w,list.find(s=>s.id==='dock-fires'));before.quest.dockOfficeBurned=true;const back=w.SaveFiles.decode(w.SaveFiles.encode(before));assert(back.quest.dockOfficeBurned);assert.equal(back.quest.docksBurned,undefined);const incomplete=structuredClone(before);incomplete.quest.docksBurned=true;assert.throws(()=>w.SaveFiles.validate(incomplete),/Incomplete dock fires/);const early=structuredClone(before);early.scene='kantaria_west_tower';assert.throws(()=>w.SaveFiles.validate(early),/Premature Chapter Twelve/);const skipped=checkpoint(w,list.find(s=>s.id==='north-assault'));skipped.quest.jonasEscaped=false;assert.throws(()=>w.SaveFiles.validate(skipped),/disruption sequence/);});

test('covert saves reject skipped operations, retain pre-fight fire and preserve previous chapter progress',()=>{const w=world(),list=w.replaySections(),final=checkpoint(w,list.find(s=>s.id==='covert-end'));final.quest.chapter13Complete=true;assert.equal(w.SaveFiles.decode(w.SaveFiles.encode(final)).quest.corrineAssigned,true);for(const flag of ['chapter12Complete','chapter13','covertBriefed','marketSurveyed','marketRiot','patrolAmbushed','falseBlame','guildEntered','guildRecordsTampered','manorObserved','manorArtifactsTaken','uskwoodReturned','uskwoodBurned','escapeOpened','cavesReached','caveRested','corrineAssigned']){const bad=structuredClone(final);bad.quest[flag]=false;assert.throws(()=>w.SaveFiles.validate(bad),/covert sequence/);}const before=checkpoint(w,list.find(s=>s.id==='uskwood-fire'));before.hp.jamal=4;before.potions=0;const saved=w.SaveFiles.decode(w.SaveFiles.encode(before));assert(saved.quest.uskwoodBurned);assert(!saved.quest.escapeOpened);assert.equal(saved.hp.jamal,4);assert.equal(saved.potions,0);assert.equal(saved.progression.levels.jamal,2);const early=checkpoint(w,list.find(s=>s.id==='covert-plan'));early.scene='fungus_shelter';assert.throws(()=>w.SaveFiles.validate(early),/Premature Chapter Thirteen/);const old=checkpoint(w,list.find(s=>s.id==='covert-start'));assert(w.SaveFiles.validate(old).quest.chapter12Complete);assert(!w.SaveFiles.validate(old).quest.chapter13);});
test('the sanctuary stays ruined through payment and Jason’s ritual, then Cimri takes office',async()=>{
 const w=world(),section=w.replaySections().find(s=>s.id==='church-conversion');
 w.quest=structuredClone(section.quest);
 w.scene=section.scene;
 w.art.churchBroken={id:'ruins'};
 w.art.church_asmodeus={id:'restored'};
 assert.notEqual(w.scenes.church_entry.image,w.scenes.church_hall.image);
 assert.notEqual(w.scenes.church_hall.image,w.scenes.church_sanctuary.image);
 assert.equal(w.ChurchArc.target().id,'dedicateChurch');
 assert.equal(await w.ChurchArc.interact('rededicateChurch'),false);
 await w.ChurchArc.interact('dedicateChurch');
 assert(w.quest.churchRenovationPaid);
 assert.equal(w.ChurchArc.mapImage(),w.art.churchBroken);
 assert.equal(w.ChurchArc.target().id,'rededicateChurch');
 const mid=checkpoint(w,section);
 mid.quest=w.quest;
 w.quest=w.SaveFiles.decode(w.SaveFiles.encode(w.SaveFiles.validate(mid))).quest;
 assert(w.quest.churchRenovationPaid);
 let sawJason=false;
 w.say=async(name,text)=>{
  if(name==='jason'){
   sawJason=true;
   assert.equal(w.ChurchArc.mapImage(),w.art.churchBroken);
   assert(!w.quest.churchConverted);
  }
  if(name==='Chronicle'&&text.startsWith('The last of the blood'))assert.equal(w.ChurchArc.mapImage(),w.art.church_asmodeus);
 };
 await w.ChurchArc.interact('rededicateChurch');
 assert(sawJason);
 assert(w.quest.churchConverted);
 assert.equal(w.ChurchArc.target().id,'churchArcComplete');
 assert.equal(w.ChurchArc.npcs()[0].id,'cimri');
 await w.ChurchArc.interact('churchArcComplete');
 assert(w.quest.chapter7Complete);
});

test('imports cannot jump into later rooms while earlier chapter encounters are unfinished',()=>{const w=world(),list=w.replaySections();for(const[from,to]of [['church-breach','church_sanctuary'],['accuser','burning_jail'],['fort-scout','fort_assault'],['court-approach','court_upper'],['uskwood-briefing','hardship_hall']]){const c=checkpoint(w,list.find(s=>s.id===from));c.scene=to;c.position={x:328,y:312};assert.throws(()=>w.SaveFiles.validate(c),/Premature campaign location/);}});

test('Stranglehold saves reject skipped operations and premature locations without changing older saves',()=>{const w=world(),list=w.replaySections(),end=checkpoint(w,list.find(s=>s.id==='supply-end'));end.quest.chapter14Complete=true;assert(w.SaveFiles.decode(w.SaveFiles.encode(end)).quest.chapter14Complete);for(const flag of ['chapter13Complete','chapter14','supplyBriefed','mineObserved','mineDefendersCleared','minesSecured','cultLocated','cultDefeated','cultDestroyed','tradeObserved','merchantStruck','captainStruck','fortObserved','fortIsolated','perimeterCleared','supplyReported']){const c=structuredClone(end);c.quest[flag]=false;assert.throws(()=>w.SaveFiles.validate(c),/Stranglehold sequence/);}const early=checkpoint(w,list.find(s=>s.id==='supply-plan'));early.scene='supply_report';assert.throws(()=>w.SaveFiles.validate(early),/Premature Chapter Fourteen/);const old=checkpoint(w,list.find(s=>s.id==='covert-end'));assert.equal(w.SaveFiles.validate(old).quest.chapter14,undefined);const before=checkpoint(w,list.find(s=>s.id==='cult-battle'));before.hp.jamal=7;before.potions=0;assert.equal(w.SaveFiles.decode(w.SaveFiles.encode(before)).hp.jamal,7);});

test('Egorian arrival hands over Oppian before supplies and keeps the refill one-time', async()=>{
 const w=world(),start=w.replaySections().find(s=>s.id==='egorian-approach');
 w.scenes.south_road_camp.points=[];
 w.QUESTGIVER_MODELS={};
 vm.runInContext(read('egorian-arrival.js'),w);
 w.EgorianArrival.install();
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.potions=0;
 assert.equal(await w.EgorianArrival.interact('egorianSupply'),false);
 for(const id of ['egorianApproach','egorianSalute','egorianCross','egorianHandover','egorianEnterTemple','egorianSupply']){
  assert.equal(await w.EgorianArrival.interact(id),true,id);
 }
 assert.equal(w.potions,2);
 w.potions=1;
 assert.equal(await w.EgorianArrival.interact('egorianSupply'),false);
 for(const id of ['egorianLeaveTemple','egorianThorntown','egorianWelcome','egorianRooms']){
  assert.equal(await w.EgorianArrival.interact(id),true,id);
 }
 assert.equal(w.potions,1);
 assert.equal(w.scene,'egorian_manor');
 assert.equal(w.quest.egorianArrivalComplete,true);
 assert.equal(w.EgorianArrival.target(),null);
 const finished={...checkpoint(w,{scene:w.scene,quest:w.quest,position:[552,144]}),potions:w.potions};
 assert.equal(w.SaveFiles.decode(w.SaveFiles.encode(finished)).quest.oppianDelivered,true);
 finished.quest.oppianDelivered=false;
 assert.throws(()=>w.SaveFiles.validate(finished),/Egorian arrival sequence/);
});

test('Egorian night saves preserve the two-person investigation and the pending contract',async()=>{
 const w=world(),start=w.replaySections().find(s=>s.id==='egorian-night-out');
 w.scenes.egorian_manor.points=[];
 w.DIALOGUE_FACE_CROPS={};
 w.journeyCard=async(name,text,commit)=>{w.transcript.push({name,text});commit?.();};
 w.setScene=id=>w.scene=id;
 w.reduce={matches:true};
 vm.runInContext(read('egorian-night.js'),w);
 w.EgorianNight.install();
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.potions=1;
 const step=async id=>assert.equal(await w.EgorianNight.interact(id),true,id);
 assert.equal(w.EgorianNight.roster(),null);
 await step('nightLeave');
 assert.deepEqual(Array.from(w.EgorianNight.roster()),['jamal','guapo']);
 assert.equal(await w.EgorianNight.interact('nightFollowLead'),false);
 await step('nightSvetlana');
 await step('nightFollowLead');
 assert.equal(await w.EgorianNight.interact('nightContract'),false);
 await step('nightInspect');
 await step('nightContract');
 assert.equal(w.quest.egorianContractAccepted,true);
 assert(w.Progression.history(w.quest,w.Progression.migrate(w.quest)).some(row=>row.includes('5,000 gp and the guard')));
 assert(w.transcript.some(row=>row.name==='jaquen'&&row.text.includes('Two days')));
 await step('nightReturn');
 assert.equal(w.potions,1);
 assert.equal(w.scene,'egorian_manor');
 assert.equal(w.EgorianNight.roster(),null);
 assert.equal(w.quest.egorianNightReturned,true);
 assert.equal(await w.EgorianNight.interact('nightLeave'),false);
 const finished=checkpoint(w,{scene:w.scene,quest:w.quest,position:[328,312]});
 assert.equal(w.SaveFiles.decode(w.SaveFiles.encode(finished)).quest.egorianContractAccepted,true);
 const skipped=structuredClone(finished);
 skipped.quest.egorianGuardLeadChecked=false;
 assert.throws(()=>w.SaveFiles.validate(skipped),/Invalid Egorian night sequence/);
 finished.scene='egorian_guard_lane';
 assert.throws(()=>w.SaveFiles.validate(finished),/Egorian night progress/);
});


test('Egorian trial awards Freya’s plate after both witnesses and persists the fitted gear',async()=>{
 const w=world(),start=w.replaySections().find(s=>s.id==='egorian-summons');
 w.scenes.egorian_manor.points=[];
 w.DIALOGUE_FACE_CROPS={};
 w.journeyCard=async(name,text,commit)=>{w.transcript.push({name,text});commit?.();};
 w.setScene=id=>w.scene=id;
 let recalculations=0;
 w.applyProgression=()=>recalculations++;
 vm.runInContext(read('egorian-trial.js'),w);
 w.EgorianTrial.install();
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.potions=1;
 const step=async id=>assert.equal(await w.EgorianTrial.interact(id),true,id);
 const gear=()=>w.Inventory.items(w.quest,w.potions).map(item=>item.id);
 assert(gear().includes('egorian_commission'));
 assert(!gear().includes('zara_geitta'));
 await step('trialSummons');
 assert.deepEqual(Array.from(w.EgorianTrial.roster()),['freya','jason']);
 assert.equal(await w.EgorianTrial.interact('trialVerdict'),false);
 for(const id of ['trialMeetZara','trialFreya','trialJason','trialVerdict','trialRide'])await step(id);
 assert.deepEqual(Array.from(w.EgorianTrial.roster()),['freya']);
 assert.equal(await w.EgorianTrial.interact('trialPlate'),false);
 await step('trialSmith');
 await step('trialPlate');
 assert.equal(recalculations,1);
 assert(gear().includes('zara_geitta'));
 assert(!gear().includes('egorian_commission'));
 const base={ac:17,atk:7,dmg:[1,8,4]},inventory=w.Inventory.fresh(w.quest);
 const stats=w.Inventory.stats(base,inventory,'freya',w.quest);
 assert.equal(stats.ac,19);
 assert.equal(stats.physicalDR,3);
 assert.equal(w.Inventory.stats(base,inventory,'jason',w.quest).physicalDR,undefined);
 assert.equal(await w.EgorianTrial.interact('trialPlate'),false);
 await step('trialReturn');
 assert.equal(w.scene,'egorian_manor');
 assert.equal(w.potions,1);
 const finished=checkpoint(w,{scene:w.scene,quest:w.quest,position:[328,312]});
 const restored=w.SaveFiles.decode(w.SaveFiles.encode(finished));
 assert.equal(restored.quest.zaraGeitta,true);
 assert.equal(restored.quest.egorianPlateReturned,true);
 finished.quest.egorianVerdict=false;
 assert.throws(()=>w.SaveFiles.validate(finished),/Invalid Egorian trial sequence/);
});

test('Draymus’s Lower Lane outing gates the disguise behind the two spells and chair purchase',async()=>{
 const w=world(),start=w.replaySections().find(s=>s.id==='egorian-draymus-out');
 w.scenes.egorian_manor.points=[];
 w.DIALOGUE_FACE_CROPS={};
 w.journeyCard=async(name,text,commit)=>{w.transcript.push({name,text});commit?.();};
 w.setScene=id=>w.scene=id;
 w.reduce={matches:false};
 w.epoch=1;
 w.CANCEL=Symbol('cancel');
 w.delay=async()=>{};
 w.GameAudio={effect:()=>{}};
 const rolls=[];
 w.storyRoll=async(...args)=>rolls.push(args);
 vm.runInContext(read('egorian-mort.js'),w);
 w.EgorianMort.install();
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.potions=1;
 const step=async id=>assert.equal(await w.EgorianMort.interact(id),true,id);
 await step('mortLeave');
 assert.deepEqual(Array.from(w.EgorianMort.roster()),['draymus']);
 assert.equal(await w.EgorianMort.interact('mortPuppet'),false);
 await step('mortAmbush');
 assert.deepEqual(rolls.map(row=>row[1]),[18,3]);
 assert.equal(w.EgorianMort.npcs()[0].hp,0);
 assert.equal(await w.EgorianMort.interact('mortChair'),false);
 await step('mortPuppet');
 assert(w.EgorianMort.npcs().some(actor=>actor.id==='joe_kek'));
 await step('mortChair');
 assert(w.Inventory.items(w.quest,w.potions).some(item=>item.id==='antique_wheelchair'));
 await step('mortDisguise');
 assert.equal(w.EgorianMort.npcs().length,0);
 await step('mortDawn');
 assert.equal(w.scene,'egorian_manor');
 assert.equal(w.EgorianMort.roster(),null);
 assert.equal(w.potions,1);
 assert.equal(await w.EgorianMort.interact('mortLeave'),false);
 const finished=checkpoint(w,{scene:w.scene,quest:w.quest,position:[328,312]});
 const restored=w.SaveFiles.decode(w.SaveFiles.encode(finished));
 assert.equal(restored.quest.egorianDraymusReturned,true);
 assert.equal(restored.quest.egorianDisguiseReady,true);
 finished.quest.egorianJoeRaised=false;
 assert.throws(()=>w.SaveFiles.validate(finished),/Invalid Draymus outing sequence/);
});

test('Egorian excruciation stages J’Mal’s injury, Freya’s duel, the rescue and the resumed ceremony',async()=>{
 const w=world(),start=w.replaySections().find(s=>s.id==='egorian-excruciation-start');
 w.scenes.egorian_manor.points=[];
 w.COMBAT_IDLES={};
 w.reduce={matches:false};
 w.epoch=1;
 w.CANCEL=Symbol('cancel');
 w.delay=async()=>{};
 w.GameAudio={effect:()=>{}};
 w.damage=async()=>11;
 w.STATS.jamal={hp:35};
 w.journeyCard=async(name,text,commit)=>{w.transcript.push({name,text});commit?.();};
 w.seedParty=(x,y,dir)=>{w.units=[{id:'freya',x,y,dir}];};
 w.NextChapter.syncRoster=()=>{};
 const rolls=[];
 w.storyRoll=async(...args)=>rolls.push(args);
 vm.runInContext(read('egorian-excruciation.js'),w);
 w.EgorianExecution.install();
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.units=[{id:'freya',x:328,y:344,dir:'up'}];
 const step=async id=>assert.equal(await w.EgorianExecution.interact(id),true,id);
 assert.equal(w.EgorianExecution.roster(),null);
 await step('excruciationLeave');
 await step('excruciationCharges');
 assert.deepEqual(Array.from(w.EgorianExecution.roster()),['freya']);
 assert.equal(await w.EgorianExecution.interact('excruciationNoble'),false);
 await step('excruciationFollow');
 await step('excruciationNoble');
 assert.equal(w.hp.jamal,0);
 assert.deepEqual(rolls.map(r=>r[1]),[19,17,18,19]);
 await step('excruciationFight');
 assert.equal(w.battles[0].kind,'egorian_bodyguards');
 assert.equal(w.battles[0].enemies.length,2);
 assert.equal(await w.EgorianExecution.interact('excruciationHold'),false);
 await w.EgorianExecution.afterBattle([448,232,'right']);
 await step('excruciationHold');
 await step('excruciationHeal');
 assert.equal(w.hp.jamal,11);
 assert.equal(w.quest.mosswaterSpent,1);
 assert(!w.EgorianExecution.npcs().some(actor=>actor.id==='jamal'));
 assert.equal(await w.EgorianExecution.interact('excruciationResume'),false);
 await step('excruciationInquiry');
 assert(w.transcript.some(row=>row.name==='Dottari Guard'&&row.text.includes('Duke Fellatio')));
 await step('excruciationResume');
 const finished=checkpoint(w,{scene:w.scene,quest:w.quest,position:[328,216]});
 const restored=w.SaveFiles.decode(w.SaveFiles.encode(finished));
 assert.equal(restored.quest.egorianExcruciated,true);
 assert.equal(restored.quest.mosswaterSpent,1);
 finished.quest.egorianDuelWon=false;
 assert.throws(()=>w.SaveFiles.validate(finished),/Invalid Egorian excruciation sequence/);
});

test('Senara arrival preserves the inquiry ruling, the mission list, and J’Mal’s absence',async()=>{
 const w=world(),start=w.replaySections().find(s=>s.id==='egorian-inquiry');
 w.scenes.egorian_excruciation.points=[];
 w.MAP_LAYERS.egorian_court={foreground:'egorian-court-v1.png'};
 vm.runInContext(read('senara-arrival.js'),w);
 w.SenaraArrival.install();
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.hp.jamal=11;
 w.potions=1;
 const step=async id=>assert.equal(await w.SenaraArrival.interact(id),true,id);
 await step('senaraInquiry');
 assert.equal(await w.SenaraArrival.interact('senaraBriefing'),false);
 await step('senaraRuling');
 assert(w.transcript.some(row=>row.name==='egorian_magistrate'&&row.text.includes('denies')));
 await step('senaraBriefing');
 assert(w.Inventory.items(w.quest,w.potions).some(item=>item.id==='senara_ritual_list'));
 await step('senaraRoad');
 assert.deepEqual(Array.from(w.SenaraArrival.roster()),['freya','jason','draymus','guapo','reese']);
 assert.equal(await w.SenaraArrival.interact('senaraVilla'),false);
 await step('senaraPatrols');
 await step('senaraVilla');
 await step('senaraCoffer');
 assert.equal(w.hp.jamal,11);
 assert.equal(w.potions,1);
 const finished=checkpoint(w,{scene:w.scene,quest:w.quest,position:[536,216]});
 const restored=w.SaveFiles.decode(w.SaveFiles.encode(finished));
 assert.equal(restored.quest.egorianChargesDropped,true);
 assert.equal(restored.quest.senaraTalismanMissing,true);
 finished.quest.senaraGarrisonSeen=false;
 assert.throws(()=>w.SaveFiles.validate(finished),/Invalid Senara arrival sequence/);
});

test('Senara reconnaissance allows both entrances and preserves the sewer lead',async()=>{
 const w=world(),start=w.replaySections().find(s=>s.id==='senara-party');
 w.scenes.senara_fex_villa.points=[];
 w.MAP_LAYERS.senara_fex_villa={foreground:'senara-fex-villa-v1.png'};
 w.DIALOGUE_FACE_CROPS={};
 const journeys=[],rolls=[];
 w.travel=async (id,x,y,dir)=>{journeys.push({id,x,y,dir});w.scene=id;};
 w.setScene=id=>w.scene=id;
 w.storyRoll=async(...args)=>rolls.push(args);
 w.journeyCard=async(name,text,commit)=>{w.transcript.push({name,text});commit?.();};
 w.say=async(name,text,choices)=>{w.transcript.push({name,text});return choices?1:undefined;};
 vm.runInContext(read('senara-cover.js'),w);
 w.SenaraCover.install();
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.potions=1;
 const step=async id=>assert.equal(await w.SenaraCover.interact(id),true,id);
 await step('senaraHost');
 assert.deepEqual(Array.from(w.SenaraCover.roster()),['guapo']);
 assert.equal(await w.SenaraCover.interact('senaraSlipOut'),false);
 await step('senaraToast');
 await step('senaraSlipOut');
 assert.deepEqual(Array.from(w.SenaraCover.roster()),['draymus','jason']);
 const yard={scene:w.scene,quest:structuredClone(w.quest)};
 assert.deepEqual(Array.from(w.SenaraCover.points(),p=>p.id),['orphanFront','orphanSide']);
 await step('orphanFront');
 assert.equal(journeys.at(-1).x,328);
 assert.equal(rolls.at(-1)[1],14);
 w.scene=yard.scene;
 w.quest=yard.quest;
 await step('orphanSide');
 assert.equal(journeys.at(-1).x,568);
 assert.equal(rolls.at(-1)[1],16);
 assert.equal(await w.SenaraCover.interact('orphanWithdraw'),false);
 await step('orphanSearch');
 assert.equal(w.SenaraCover.npcs().length,3);
 await step('orphanWitnesses');
 assert.equal(w.SenaraCover.npcs().length,3);
 await step('orphanWithdraw');
 assert.equal(w.scene,'senara_fex_villa');
 assert.equal(w.SenaraCover.roster(),null);
 assert.equal(w.potions,1);
 const finished=checkpoint(w,{scene:w.scene,quest:w.quest,position:[328,312]});
 assert.equal(w.SaveFiles.decode(w.SaveFiles.encode(finished)).quest.senaraOrphanageComplete,true);
 finished.quest.senaraWitnessesSeen=false;
 assert.throws(()=>w.SaveFiles.validate(finished),/Invalid Senara reconnaissance sequence/);
});

test('Black Daggers route preserves the recorded spell order, surrender and talisman through portable saves',async()=>{
 const w=world();
 const section=w.replaySections().find(s=>s.id==='senara-sewer-lead');
 Object.assign(w,{scene:section.scene,quest:structuredClone(section.quest),DIALOGUE_FACE_CROPS:{},
  reduce:{matches:true},canvas:{focus(){}},$:()=>({}),delay:async()=>{},
  setScene:(id)=>{w.scene=id;},journeyCard:async(_title,_summary,commit)=>commit(),
  run:async fn=>fn(),livingEnemy:()=>w.battle.enemies[0]});
 w.scenes[section.scene].points=[];
 vm.runInContext(read('senara-daggers.js'),w);
 w.SenaraDaggers.install();
 const step=async id=>assert.equal(await w.SenaraDaggers.interact(id),true,id);
 await step('senaraSewers');
 assert.deepEqual(Array.from(w.SenaraDaggers.roster()),['draymus']);
 assert.equal(await w.SenaraDaggers.interact('sewerGuild'),false);
 await step('sewerRendezvous');
 assert.deepEqual(Array.from(w.SenaraDaggers.roster()),['draymus','jamal']);
 await step('sewerGuild');
 assert.equal(await w.SenaraDaggers.interact('daggersStrike'),false);
 await step('daggersScout');
 await step('daggersStrike');
 assert.equal(w.battle.scripted,true);
 const events=[];
 w.animateAction=async(actor,target,type,hit,impact,caption)=>{
  const name=w.SenaraDaggers.command().name,binding=name==='Black Tentacles';
  events.push(name);
  assert.equal(caption.title,name);
  assert.equal(w.battle.script.enemyStatus(),binding?'BLINDED':'ON WATCH');
  impact();
  assert.equal(w.battle.script.enemyStatus(),binding?'BOUND':'BLINDED');
 };
 w.storyRoll=async(label,face)=>events.push(label+' '+face);
 w.log=msg=>events.push(msg.split('\n')[1]);
 await w.SenaraDaggers.castSpell('attack',{id:'draymus'});
 assert.deepEqual(events,[]);
 await w.SenaraDaggers.castSpell('special',{id:'draymus'});
 assert.equal(w.quest.senaraGuildSurrendered,undefined);
 assert.equal(w.SenaraDaggers.command().name,'Black Tentacles');
 await w.SenaraDaggers.castSpell('special',{id:'draymus'});
 assert.deepEqual(events,['Glitterdust','Golden dust blinds the guild.','Draymus · Initiative 17','Black Tentacles','The guild drops its weapons.']);
 assert.equal(w.battle,null);
 assert.equal(w.quest.senaraGuildSurrendered,true);
 assert.equal(w.SenaraDaggers.target().id,'daggersTerms');
 await step('daggersTerms');
 assert.equal(w.scene,section.scene);
 assert.equal(w.SenaraDaggers.points().length,0);
 const finished=checkpoint(w,{...section,quest:w.quest});
 const restored=w.SaveFiles.decode(w.SaveFiles.encode(finished));
 assert.equal(restored.quest.senaraTalismanRecovered,true);
 const forged=structuredClone(finished);forged.quest.senaraGuildSurrendered=false;
 assert.throws(()=>w.SaveFiles.validate(forged),/Invalid Black Daggers sequence/);
});

test('citadel spell study and patrol reports precede the carriage trip and survive portable saves',async()=>{
 const w=world(),sections=w.replaySections();
 const start=sections.find(s=>s.id==='senara-citadel-visit');
 const road=sections.find(s=>s.id==='whisperwood-road');
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),DIALOGUE_FACE_CROPS:{}});
 w.scenes[start.scene].points=[];
 vm.runInContext(read('senara-citadel.js'),w);
 w.SenaraCitadel.install();
 const step=async id=>assert.equal(await w.SenaraCitadel.interact(id),true,id);
 assert.equal(await w.SenaraCitadel.interact('citadelDepart'),false);
 await step('senaraCitadel');
 assert.equal(w.SenaraCitadel.target().id,'citadelRespect');
 assert.equal(await w.SenaraCitadel.interact('citadelStudy'),false);
 await step('citadelRespect');
 const say=w.say;
 w.say=async(name,text,options)=>{
  await say(name,text);
  return options?0:undefined;
 };
 await step('citadelStudy');
 assert(w.transcript.some(line=>line.text.includes('Now that I’ve written it out')));
 w.quest.senaraDraymusTrained=false;
 w.say=async(name,text,options)=>{
  await say(name,text);
  return options?1:undefined;
 };
 await step('citadelStudy');
 assert(w.transcript.some(line=>line.text.includes('The casting holds')));
 assert.equal(w.quest.senaraDraymusTrained,true);
 assert.equal(await w.SenaraCitadel.interact('citadelDepart'),false);
 await step('citadelTrail');
 await step('citadelDepart');
 assert.equal(w.scene,road.scene);
 assert.equal(w.SenaraCitadel.npcs()[0].id,'bob');
 await step('whisperwoodBob');
 assert.equal(w.SenaraCitadel.target(),null);
 assert.equal(w.SenaraCitadel.goal(),'Ready to enter the Whisperwood.');
 assert.equal(await w.SenaraCitadel.interact('whisperwoodBob'),false);
 const saved=checkpoint(w,{...road,quest:w.quest});
 const back=w.SaveFiles.decode(w.SaveFiles.encode(saved));
 assert.equal(back.quest.senaraWhisperwoodReady,true);
 assert.equal(back.progression.levels.draymus,w.Progression.migrate(start.quest).levels.draymus);
 for(const flag of ['senaraTalismanRecovered','senaraDraymusTrained','senaraForestIntel','senaraCarriageDeparted']){
  const forged=structuredClone(saved);forged.quest[flag]=false;
  assert.throws(()=>w.SaveFiles.validate(forged),/Invalid Hellknight citadel sequence/);
 }
 const stale=structuredClone(saved);stale.scene='senara_hellknight_citadel';
 assert.throws(()=>w.SaveFiles.validate(stale),/Progress does not match the Hellknight citadel/);
});

test('Whisperwood watch, battles, and Bob’s rescue keep their checkpoints in story order',async()=>{
 const w=world(),list=w.replaySections(),start=list.find(s=>s.id==='whisperwood-camp-road');
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),units:[{x:328,y:280,dir:'up'}],
  SouthRoad:{recover:fraction=>w.rest=fraction},storyRoll:async(label,face)=>w.rolls.push([label,face]),rolls:[]});
 w.scenes[start.scene].points=[];
 vm.runInContext(read('whisperwood-camp.js'),w);
 w.WhisperwoodCamp.install();
 const step=async id=>assert.equal(await w.WhisperwoodCamp.interact(id),true,id);
 const victory=async(kind,ids)=>{
  assert.equal(w.battle.kind,kind);
  assert.deepEqual(Array.from(w.battle.enemies,e=>e.id),ids);
  const position=w.battle.returnPosition;
  w.battle=null;
  await w.WhisperwoodCamp.afterBattle(kind,position);
 };
 await step('whisperwoodMakeCamp');
 await step('whisperwoodWatch');
 assert.equal(w.rest,.5);
 assert.equal(await w.WhisperwoodCamp.interact('whisperwoodBear'),false);
 await step('whisperwoodWebs');
 assert.deepEqual(Array.from(w.battle.enemies,e=>e.name),['Giant Spider 1','Giant Spider 2','Ettercap']);
 await victory('whisperwood_webs',['whisper_spider','whisper_spider','whisper_ettercap']);
 await step('whisperwoodGiant');
 await victory('whisperwood_giant',['whisper_giant']);
 await step('whisperwoodBear');
 assert.equal(w.WhisperwoodCamp.npcs().find(u=>u.id==='bob').pose,'prone');
 const retry=checkpoint(w,{scene:w.scene,position:[328,280],quest:w.quest});
 assert.equal(w.SaveFiles.decode(w.SaveFiles.encode(retry)).quest.whisperwoodBobMauled,true);
 await step('whisperwoodBear');
 assert.deepEqual(w.rolls,[['Bob · Evade the bear',3]]);
 await victory('whisperwood_bear',['whisper_bear']);
 assert.equal(await w.WhisperwoodCamp.interact('whisperwoodDawn'),false);
 await step('whisperwoodRescue');
 await step('whisperwoodDawn');
 assert.deepEqual(w.rolls,[['Bob · Evade the bear',3],['J’Mal and El Guapo · Pull Bob clear',18]]);
 const complete=checkpoint(w,{scene:w.scene,position:[328,280],quest:w.quest});
 assert.equal(w.SaveFiles.decode(w.SaveFiles.encode(complete)).quest.whisperwoodNightComplete,true);
 const forged=structuredClone(complete);forged.quest.whisperwoodBobRescued=false;
 assert.throws(()=>w.SaveFiles.validate(forged),/Invalid Whisperwood camp sequence/);
});

test('the Unicorn Glade preserves the first three horns and awards the fourth only after the playable retreat',async()=>{
 const w=world(),list=w.replaySections(),start=list.find(s=>s.id==='whisperwood-glade-trail');
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),units:[{x:328,y:224,dir:'up'}],
  SouthRoad:{recover:()=>{}},reduce:{matches:true},$:()=>({}),canvas:{focus(){}},delay:async()=>{},
  animateAction:async(_actor,_target,_type,_hit,impact)=>impact?.(),
  setScene:id=>{w.scene=id;},journeyCard:async(_title,_summary,commit)=>commit(),run:fn=>fn(),
  storyRoll:async(label,face)=>w.rolls.push([label,face]),rolls:[]});
 w.scenes[start.scene].points=[];
 w.STATS.whisper_giant={hp:38};
 vm.runInContext(read('whisperwood-glade.js'),w);
 w.WhisperwoodGlade.install();
 const step=async id=>assert.equal(await w.WhisperwoodGlade.interact(id),true,id);
 const horns=()=>w.Inventory.items(w.quest,2).find(i=>i.id==='whisperwood_unicorn_horns')?.name;
 await step('gladeTrail');
 await step('gladeAssault');
 assert.equal(w.battle.kind,'whisperwood_unicorn_assault');
 assert.deepEqual(Array.from(w.battle.enemies,e=>e.id),Array(3).fill('whisper_unicorn'));
 assert.equal(await w.WhisperwoodGlade.interact('gladeCollect'),false);
 const position=w.battle.returnPosition;
 w.battle=null;
 await w.WhisperwoodGlade.afterBattle(position);
 await step('gladeCollect');
 assert.equal(horns(),'Unicorn horns [3/4]');
 await step('gladeCamp');
 await step('gladeCounterattack');
 const battle=w.battle,script=battle.script;
 assert.deepEqual(Array.from(battle.enemies,e=>e.id),['whisper_unicorn','whisper_stone_giant','whisper_unicorn','whisper_owlbear','whisper_swan']);
 assert.equal(battle.scriptActor,'freya');
 assert.equal(script.command().name,'Hold the line');
 await script.act('special',{id:'freya'});
 assert.equal(battle.enemies[2].hp,0);
 assert.equal(battle.scriptActor,'jamal');
 assert.equal(script.command().name,'Take the horn');
 await script.act('special',{id:'jamal'});
 assert.equal(horns(),'Unicorn horns [3/4]');
 assert.deepEqual(w.rolls,[['J’Mal · Reach the fallen unicorn',17]]);
 assert.equal(script.command().name,'Leave the glade');
 await script.act('special',{id:'jamal'});
 assert.equal(w.scene,start.scene);
 assert.equal(horns(),'Unicorn horns [4/4]');
 const save=checkpoint(w,{...start,quest:w.quest});
 assert.equal(w.SaveFiles.decode(w.SaveFiles.encode(save)).quest.whisperwoodGladeComplete,true);
 const forged=structuredClone(save);forged.quest.whisperwoodThreeHorns=false;
 assert.throws(()=>w.SaveFiles.validate(forged),/Invalid unicorn glade sequence/);
});

test('the Senara prison wagon sends the archon away before initiative and saves Orn’s recruitment',async()=>{
 const w=world(),sections=w.replaySections(),start=sections.find(s=>s.id==='senara-wagon-depart');
 w.$=()=>({});
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),units:[{x:328,y:224,dir:'up'}],
  DIALOGUE_FACE_CROPS:{},animateAction:async(actor,target,type)=>w.events.push([actor.id,target.id,type]),
  storyRoll:async(label,face,_mod,outcome)=>w.events.push([label,face,outcome]),
  planEnemyRound:()=>w.events.push('plan'),
  beginInitiative:()=>w.events.push(['initiative',w.battle.enemies.length]),events:[]});
 w.scenes[start.scene].points=[];
 w.scenes.senara_waterfront={points:[],walk:[{x:0,y:0,w:640,h:400}],blocks:[]};
 w.STATS.fastness_paladin={hp:26};
 vm.runInContext(read('senara-wagon.js'),w);
 w.SenaraWagon.install();
 const step=async id=>assert.equal(await w.SenaraWagon.interact(id),true,id);
 await step('senaraWagonRoad');
 assert.equal(await w.SenaraWagon.interact('senaraWagonFree'),false);
 await step('senaraWagonStop');
 await step('senaraWagonFight');
 assert.equal(w.battle.scriptActor,'jason');
 assert.equal(w.battle.script.command().name,'Dismissal');
 await w.battle.script.act('special',{id:'jason'});
 assert.deepEqual(w.events,[['jason','senara_hound_archon','dismissal'],['Dismissal · Destination',5,'Spell misfires · Abaddon'],'plan',['initiative',3]]);
 assert(w.battle.enemies.every(e=>e.id==='fastness_paladin'));
 assert.equal(w.battle.scripted,false);
 assert.equal(w.quest.senaraEscortDefeated,undefined);
 const position=w.battle.returnPosition;
 w.battle=null;
 await w.SenaraWagon.afterBattle(position);
 await step('senaraWagonFree');
 assert.equal(w.SenaraWagon.npcs()[0].id,'orn');
 assert.equal(await w.SenaraWagon.interact('senaraWagonQuay'),false);
 await step('senaraOrnRecruit');
 await step('senaraWagonQuay');
 await step('senaraMorePatrols');
 const arrival=sections.find(s=>s.id==='senara-return-patrols');
 const saved=checkpoint(w,{...arrival,quest:w.quest});
 const restored=w.SaveFiles.decode(w.SaveFiles.encode(saved));
 assert.equal(restored.quest.senaraOrnRecruited,true);
 assert.equal(restored.quest.senaraReturnPatrolsSeen,true);
 assert.equal(restored.quest.whisperwoodFourthHorn,true);
 const forged=structuredClone(saved);forged.quest.senaraPrisonerFreed=false;
 assert.throws(()=>w.SaveFiles.validate(forged),/Invalid Senara prison wagon sequence/);
});

test('the Black Daggers’ lead unlocks the graveyard, and only the fallen angel yields a heart and lockdown',async()=>{
 const w=world(),sections=w.replaySections(),start=sections.find(s=>s.id==='senara-grave-slip');
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),units:[{x:328,y:224,dir:'up'}],
  DIALOGUE_FACE_CROPS:{},setScene:id=>{w.scene=id;},journeyCard:async(_title,_summary,commit)=>commit(),
  storyRoll:async(label,face)=>w.rolls.push([label,face]),rolls:[]});
 w.scenes[start.scene].points=[];
 w.scenes.senara_daggers_hideout={points:[],walk:[{x:0,y:0,w:640,h:400}],blocks:[]};
 vm.runInContext(read('senara-graveyard.js'),w);
 const wind=[];
 w.GameAudio={effect:id=>wind.push([id,w.SenaraGraveyard.hush()])};
 w.SenaraGraveyard.install();
 const step=async id=>assert.equal(await w.SenaraGraveyard.interact(id),true,id);
 assert.equal(await w.SenaraGraveyard.interact('senaraGraveRoad'),false);
 await step('senaraSlipToGuild');
 assert.equal(w.SenaraGraveyard.npcs()[0].id,'senara_dagger_speaker');
 await step('senaraGuildBrief');
 await step('senaraGraveRoad');
 assert.equal(await w.SenaraGraveyard.interact('senaraAngelHeart'),false);
 await step('senaraAngelFight');
 assert.equal(w.battle.kind,'senara_graveyard_angel');
 assert.equal(w.battle.enemies.length,1);
 assert.equal(w.battle.enemies[0].id,'senara_balisse');
 const position=w.battle.returnPosition;
 w.battle=null;
 assert.deepEqual(wind,[]);
 await w.SenaraGraveyard.afterBattle(position);
 assert.deepEqual(wind,[['leaves',true]]);
 assert.equal(w.SenaraGraveyard.hush(),false);
 assert.equal(w.SenaraGraveyard.npcs()[0].pose,'prone');
 assert(!w.Inventory.items(w.quest,2).some(i=>i.id==='senara_angel_heart'));
 await step('senaraAngelHeart');
 assert(w.Inventory.items(w.quest,2).some(i=>i.id==='senara_angel_heart'));
 assert.equal(w.scene,'senara_locked_quay');
 await step('senaraConfirmLockdown');
 assert.equal(w.SenaraGraveyard.target(),null);
 assert.deepEqual(w.rolls,[['The company · Slip past the patrol',15]]);
 const arrival=sections.find(s=>s.id==='senara-grave-lockdown');
 const save=checkpoint(w,{...arrival,quest:w.quest});
 assert.equal(w.SaveFiles.decode(w.SaveFiles.encode(save)).quest.senaraLockdownObserved,true);
 const forged=structuredClone(save);forged.quest.senaraBalisseDefeated=false;
 assert.throws(()=>w.SaveFiles.validate(forged),/Invalid Senara graveyard sequence/);
});

test('Fort Arego reveals Fex’s betrayal before the two champions and locks the dungeon threshold until both fall',async()=>{
 const w=world(),sections=w.replaySections(),start=sections.find(s=>s.id==='arego-depart');
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),units:[{x:328,y:216,dir:'up'}],
  DIALOGUE_FACE_CROPS:{},SouthRoad:{recover:fraction=>w.recovery=fraction}});
 w.scenes[start.scene].points=[];
 w.STATS.fastness_paladin={hp:26};
 vm.runInContext(read('fort-arego.js'),w);
 w.FortArego.install();
 const step=async id=>assert.equal(await w.FortArego.interact(id),true,id);
 const victory=async(kind,id)=>{
  assert.equal(w.battle.kind,kind);
  assert.equal(w.battle.enemies[0].id,id);
  const position=w.battle.returnPosition;
  w.battle=null;
  await w.FortArego.afterBattle(kind,position);
 };
 await step('aregoDepart');
 assert.equal(await w.FortArego.interact('aregoCross'),false);
 await step('aregoDevils');
 assert(w.transcript.some(line=>line.text.includes('promised him your souls')));
 await step('aregoDecision');
 assert.equal(w.recovery,.55);
 await step('aregoCross');
 assert.equal(await w.FortArego.interact('aregoSecondLine'),false);
 await step('aregoFirstLine');
 await victory('arego_viona_line','arego_viona');
 assert.equal(await w.FortArego.interact('aregoSecureYard'),false);
 await step('aregoSecondLine');
 await victory('arego_prison_door','arego_champion');
 await step('aregoSecureYard');
 const arrival=sections.find(s=>s.id==='arego-secure-yard');
 const saved=checkpoint(w,{...arrival,quest:w.quest});
 const back=w.SaveFiles.decode(w.SaveFiles.encode(saved));
 assert.equal(back.quest.aregoExteriorSecured,true);
 assert.equal(back.quest.senaraAngelHeart,true);
 const forged=structuredClone(saved);forged.quest.aregoVionaFell=false;
 assert.throws(()=>w.SaveFiles.validate(forged),/Invalid Fort Arego exterior sequence/);
});

test('Fort Arego’s cellblock and parley lead to Visperthul’s first pact without handing over the talisman',async()=>{
 const w=world(),sections=w.replaySections(),start=sections.find(s=>s.id==='arego-dungeon-entry');
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),units:[{x:328,y:240,dir:'up'}],DIALOGUE_FACE_CROPS:{},reduce:{matches:true}});
 w.scenes[start.scene].points=[];
 vm.runInContext(read('inferno-gate.js'),w);
 w.InfernoGate.install();
 const step=async id=>assert.equal(await w.InfernoGate.interact(id),true,id);
 const talisman=()=>w.Inventory.items(w.quest,2).find(i=>i.id==='senara_infernal_talisman')?.name;
 await step('aregoDescend');
 assert.equal(await w.InfernoGate.interact('aregoLowerStair'),false);
 await step('aregoCellFight');
 assert.equal(w.battle.kind,'arego_cell_devils');
 assert.deepEqual(Array.from(w.battle.enemies,e=>e.id),['arego_bearded_devil','arego_bearded_devil']);
 const position=w.battle.returnPosition;
 w.battle=null;
 await w.InfernoGate.afterBattle(position);
 assert.equal(w.InfernoGate.npcs()[0].id,'arego_stair_devil');
 await step('aregoDevilParley');
 await step('aregoLowerStair');
 assert.equal(await w.InfernoGate.interact('aregoWarnVisperthul'),false);
 await step('aregoSurveyGate');
 assert.equal(w.InfernoGate.npcs()[0].id,'visperthul');
 assert.equal(talisman(),'Infernal Talisman');
 await step('aregoWarnVisperthul');
 await step('aregoAcceptPact');
 assert(w.transcript.some(line=>line.text.includes('this century')));
 assert.equal(talisman(),'Phlegmatic Talisman');
 assert.equal(w.InfernoGate.target(),null);
 const arrival=sections.find(s=>s.id==='arego-first-pact');
 const save=checkpoint(w,{...arrival,quest:w.quest});
 const back=w.SaveFiles.decode(w.SaveFiles.encode(save));
 assert.equal(back.quest.aregoFirstPact,true);
 assert.equal(back.quest.senaraTalismanRecovered,true);
 const forged=structuredClone(save);forged.quest.aregoStairParley=false;
 assert.throws(()=>w.SaveFiles.validate(forged),/Invalid Inferno Gate sequence/);
});

test('Fex’s scripted ambush exposes both casters, downs Jason and Draymus, and saves wounded Reese in Hell',async()=>{
 const w=world(),sections=w.replaySections(),start=sections.find(s=>s.id==='arego-fex-arrival');
 const sounds=[],captions=[];
 w.GameAudio={effect:id=>sounds.push([w.moves.at(-1),id])};
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),LORE_CAST:{fex:{},razelago_revealed:{}},
  units:w.CORE.map(id=>({id})),canvas:{focus(){}},$:()=>({}),flash:()=>{},
  animateAction:async(actor,target,type,_hit,impact,caption)=>{
   assert(actor&&target);w.moves.push(type);
   assert.ok(caption.start&&!/Miss|unconscious|−[0-9]+ HP|confused|turns against|revealed/.test(caption.start));
   impact?.();captions.push([caption.start,caption.result]);
  },
  setScene:id=>{w.scene=id;},journeyCard:async(_title,_summary,commit)=>commit(),run:fn=>fn(),moves:[]});
 w.scenes[start.scene].points=[];
 vm.runInContext(read('arego-ambush.js'),w);
 w.AregoAmbush.install();
 const step=async id=>assert.equal(await w.AregoAmbush.interact(id),true,id);
 await step('aregoFexAmbush');
 const battle=w.battle,script=battle.script;
 assert.equal(battle.scriptActor,'jason');
 assert.equal(script.enemyStatus(battle.enemies[0]),'HIDDEN');
 assert.equal(script.enemyStatus(battle.enemies[1]),'HIDDEN');
 await script.act('special',{id:'jason'});
 assert.equal(script.enemyStatus(battle.enemies[0]),'');
 assert.equal(script.enemyStatus(battle.enemies[1]),'');
 assert.equal(battle.scriptActor,'reese');
 await script.act('special',{id:'reese'});
 assert.equal(script.partyStatus({id:'freya'}),'IN THE CLOUD');
 await script.act('special',{id:'draymus'});
 assert.equal(script.partyStatus({id:'guapo'}),'DOMINATED');
 assert.equal(script.partyStatus({id:'jamal'}),'CONFUSED');
 assert.equal(w.hp.jason,0);
 assert.equal(w.hp.draymus,0);
 assert.equal(w.hp.reese,18);
 assert.deepEqual(sounds,[['arego_chain','spark-hit'],['attack','hit']],'one group contact and one wound');
 await script.act('special',{id:'reese'});
 assert.equal(w.quest.aregoReeseCrossed,undefined);
 await script.act('special',{id:'reese'});
 assert.deepEqual(Array.from(w.AregoAmbush.roster()),['reese']);
 assert.deepEqual(w.moves,['purge','attack','arego_cloud','arego_domination','arego_confusion','arego_chain','attack','arego_crossing']);
 assert.deepEqual(captions.map(c=>c[0].split('\n')[0]),[
  'Jason casts Invisibility Purge','Reese · Covering shot','Fex casts Stinking Cloud','Fex · Domination',
  'Razelago · Confusion','Fex casts Chain Lightning','Bearded Devil · Strike','Reese jumps through the Inferno Gate'
 ]);
 assert.match(captions[1][1],/Miss$/);
 assert.match(captions[6][1],/Reese −12 HP$/);
 await step('aregoReeseShelter');
 const arrival=sections.find(s=>s.id==='arego-malebolge-landing');
 const save={...checkpoint(w,{...arrival,quest:w.quest}),hp:w.hp};
 const back=w.SaveFiles.decode(w.SaveFiles.encode(save));
 assert.equal(back.quest.aregoReeseSheltered,true);
 assert.equal(back.quest.senaraTalismanRecovered,true);
 assert.equal(back.hp.jason,0);
 assert.equal(back.hp.draymus,0);
 assert.equal(back.hp.reese,18);
 const forged=structuredClone(save);forged.quest.aregoFexArrived=false;
 assert.throws(()=>w.SaveFiles.validate(forged),/Invalid Fort Arego ambush sequence/);
});

test('Reese’s pact transfers the talisman and restores the company before the supported Fex rematch',async()=>{
 const w=world(),sections=w.replaySections(),start=sections.find(s=>s.id==='arego-reese-bargain');
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),units:[{id:'reese',x:328,y:344,dir:'up'}],
  setScene:id=>{w.scene=id;},journeyCard:async(_title,_summary,commit)=>commit(),
  flash:()=>{},reduce:{matches:true}});
 w.NextChapter.syncRoster=()=>{};
 Object.assign(w.hp,{reese:18,jason:0,draymus:0,jamal:4});
 w.scenes[start.scene].points=[];
 w.scenes.arego_inferno_gate.points=[];
 for(const id of w.CORE)w.STATS[id]={hp:40};
 w.STATS.arego_bearded_devil={hp:35};
 vm.runInContext(read('arego-return.js'),w);
 w.AregoReturn.install();
 const step=async id=>assert.equal(await w.AregoReturn.interact(id),true,id);
 const hasTalisman=()=>w.Inventory.items(w.quest,2).some(i=>i.id==='senara_infernal_talisman');
 assert.equal(hasTalisman(),true);
 assert.equal(await w.AregoReturn.interact('aregoReturnThroughGate'),false);
 await step('aregoReeseBargain');
 assert.equal(hasTalisman(),false);
 await step('aregoRaiseBoneDevils');
 assert.equal(w.hp.reese,40);
 assert.equal(w.AregoReturn.npcs().filter(u=>u.id==='arego_bone_devil').length,2);
 await step('aregoReturnThroughGate');
 assert.deepEqual(Array.from(w.AregoReturn.roster()),['reese']);
 assert.equal(await w.AregoReturn.interact('aregoFexRematch'),false);
 await step('aregoFreeCompany');
 for(const id of ['jason','draymus','jamal'])assert.equal(w.hp[id],24);
 assert.equal(w.AregoReturn.roster().includes('guapo'),false);
 await step('aregoFexRematch');
 assert.equal(w.battle.kind,'arego_fex_rematch');
 assert.equal(w.battle.enemies[0].id,'fex');
 w.battle.enemies[0].hp=4;
 w.AregoReturn.support();
 assert.equal(w.battle.enemies[0].hp,1);
 const position=w.battle.returnPosition;
 w.battle=null;
 await w.AregoReturn.afterBattle(position);
 assert.equal(w.AregoReturn.roster(),null);
 w.hp.jason=0;
 await step('aregoConsiderContract');
 assert.equal(w.hp.jason,1);
 const arrival=sections.find(s=>s.id==='arego-fex-aftermath');
 const saved=checkpoint(w,{...arrival,quest:w.quest});
 const back=w.SaveFiles.decode(w.SaveFiles.encode(saved));
 assert.equal(back.quest.aregoReeseContract,true);
 assert.equal(back.quest.aregoFexAftermath,true);
 const forged=structuredClone(saved);forged.quest.aregoCompanyFreed=false;
 assert.throws(()=>w.SaveFiles.validate(forged),/Invalid Fort Arego rematch sequence/);
});

test('Corrine and Contessa negotiate before sealing the gate, then evacuate to Hotel Barato',async()=>{
 const w=world(),sections=w.replaySections(),start=sections.find(s=>s.id==='arego-corrine');
 const audio=[];
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),units:[{id:'freya',x:328,y:192,dir:'up'}],
  setScene:id=>{w.scene=id;},journeyCard:async(_title,_summary,commit)=>commit(),
  AregoReturn:{npcs:()=>[{id:'visperthul'}]},GameAudio:{effect:id=>audio.push(id)},delay:async()=>{},
  reduce:{matches:true},epoch:0,CANCEL:Symbol('cancel'),DIALOGUE_FACE_CROPS:{}});
 w.scenes[start.scene].points=[];
 w.art['arego-inferno-gate-sealed-v1.png']={sealed:true};
 vm.runInContext(read('arego-exit.js'),w);
 w.AregoExit.install();
 const step=async id=>assert.equal(await w.AregoExit.interact(id),true,id);
 assert.equal(await w.AregoExit.interact('aregoSealPortal'),false);
 await step('aregoIntervention');
 assert.deepEqual(Array.from(w.AregoExit.npcs(),u=>u.id),['visperthul','corrine','contessa']);
 assert(w.transcript.some(line=>line.text.includes('whole battalion')));
 await step('aregoNegotiateExit');
 assert(w.transcript.some(line=>line.text.includes('The contract stands.')));
 assert.equal(await w.AregoExit.interact('aregoEscape'),false);
 w.delay=async()=>{w.epoch++;};
 await assert.rejects(w.AregoExit.interact('aregoSealPortal'),error=>error===w.CANCEL);
 assert.equal(w.quest.aregoGateSealed,undefined);
 w.delay=async()=>{};
 await step('aregoSealPortal');
 assert.equal(w.AregoExit.mapImage().sealed,true);
 await step('aregoEscape');
 assert.equal(w.scene,'egorian_hotel_barato');
 assert.deepEqual(audio,['gate-seal','fold'],'reduced motion keeps the final seal and escape without a wind-up or cancelled latch');
 await step('aregoHotelReports');
 assert.deepEqual(Array.from(w.AregoExit.roster()),['jamal','draymus','guapo','reese']);
 const arrival=sections.find(s=>s.id==='arego-barato');
 const saved=checkpoint(w,{...arrival,quest:w.quest});
 const back=w.SaveFiles.decode(w.SaveFiles.encode(saved));
 assert.equal(back.quest.aregoReportsSent,true);
 assert.equal(back.quest.aregoReeseContract,true);
 const forged=structuredClone(saved);forged.quest.aregoGateSealed=false;
 assert.throws(()=>w.SaveFiles.validate(forged),/Invalid Fort Arego evacuation sequence/);
});

test('Egorian discharge persists Jason’s loss of powers and Freya’s loss of plate after the crowd scene',async()=>{
 const w=world(),sections=w.replaySections(),start=sections.find(s=>s.id==='egorian-jason-return');
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),units:[{id:'freya',x:328,y:280,dir:'up'}],
  uses:{jason:2},mendUses:2,setScene:id=>{w.scene=id;},journeyCard:async(_title,_summary,commit)=>commit(),
  epoch:0,reduce:{matches:true},delay:async()=>{},GameAudio:{effect:()=>{}},SouthRoad:{recover:()=>{}},
  LORE_CAST:{accuser:{}},DIALOGUE_FACE_CROPS:{}});
 w.scenes[start.scene].points=[];
 vm.runInContext(read('egorian-discharge.js'),w);
 w.EgorianDischarge.install();
 const step=async id=>assert.equal(await w.EgorianDischarge.interact(id),true,id);
 assert.equal(await w.EgorianDischarge.interact('egorianGoToKeep'),false);
 await step('egorianJasonReturns');
 assert.equal(w.uses.jason,0);
 assert.equal(w.mendUses,0);
 assert.equal(w.Inventory.skill({uses:4},'jason',w.quest).uses,0);
 await step('egorianHearDischarge');
 await step('egorianGoToKeep');
 assert.deepEqual(Array.from(w.EgorianDischarge.roster()),['freya']);
 assert(!w.Inventory.items(w.quest,2).some(i=>i.id==='zara_geitta'));
 assert.equal(w.Inventory.stats({ac:17,atk:4,dmg:[1,6,0]},w.Inventory.fresh(),'freya',w.quest).ac,17);
 await step('egorianWalkShame');
 await step('egorianZaraIntervenes');
 assert(w.EgorianDischarge.npcs().some(u=>u.id==='citizen-discharge-thrower'&&u.pose==='prone'));
 await step('egorianLeaveKeep');
 await step('egorianAfterDischarge');
 const arrival=sections.find(s=>s.id==='egorian-discharge-meal');
 const back=w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...arrival,quest:w.quest})));
 assert.equal(back.quest.egorianDischargeComplete,true);
 assert.equal(back.mendUses,0);
 const forged=structuredClone(back);forged.quest.egorianZaraStoppedCrowd=false;
 assert.throws(()=>w.SaveFiles.validate(forged),/Invalid Egorian discharge sequence/);
});


test('the fountain assignment uses the documented pairs and preserves the scouting route in saves',async()=>{
 const w=world(),sections=w.replaySections(),start=sections.find(s=>s.id==='egorian-fountain-vision');
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),
  setScene:id=>{w.scene=id;},journeyCard:async(_title,_summary,commit)=>commit(),DIALOGUE_FACE_CROPS:{}});
 w.scenes[start.scene].points=[];
 vm.runInContext(read('egorian-fountain.js'),w);
 w.EgorianFountain.install();
 const step=async id=>assert.equal(await w.EgorianFountain.interact(id),true,id);
 const roundTrip=id=>{
  const replay=sections.find(s=>s.id===id);
  const input=checkpoint(w,{...replay,scene:w.scene,quest:w.quest});
  return w.SaveFiles.decode(w.SaveFiles.encode(input));
 };
 w.quest.egorianDischargeComplete=false;
 assert.equal(w.EgorianFountain.target(),null);
 w.quest.egorianDischargeComplete=true;
 await step('egorianFountainVision');
 assert.deepEqual(Array.from(w.EgorianFountain.roster()),['reese','jamal']);
 assert(w.EgorianFountain.npcs().some(u=>u.id==='fountain_stranger'));
 assert.equal(await w.EgorianFountain.interact('egorianScoutTailor'),false);
 await step('egorianFountainMeeting');
 assert(w.transcript.some(l=>l.name==='fountain_stranger'&&l.text.includes('Thursday')&&l.text.includes('Florio Cento')));
 assert(!w.EgorianFountain.npcs().length);
 await step('egorianScoutTailor');
 assert.deepEqual(Array.from(w.EgorianFountain.roster()),['jamal','guapo']);
 assert.equal(await w.EgorianFountain.interact('egorianObserveSchools'),false);
 await step('egorianObserveShop');
 assert.equal(roundTrip('egorian-tailor-home').quest.egorianTailorShopSeen,true);
 await step('egorianObserveHome');
 await step('egorianObserveSchools');
 await step('egorianTailorReport');
 assert.equal(w.scene,start.scene);
 assert.equal(w.EgorianFountain.roster(),null);
 assert.equal(w.EgorianFountain.target().id,'egorianCarryOutOrders');
 const saved=roundTrip('egorian-fountain-vision');
 assert.equal(saved.quest.egorianTailorScouted,true);
 const forged=structuredClone(saved);forged.quest.egorianTailorHomeSeen=false;
 assert.throws(()=>w.SaveFiles.validate(forged),/Invalid Egorian fountain sequence/);
});


test('Dapper Street and the return to Remesiana have distinct, ordered checkpoints',async()=>{
 const w=world(),sections=w.replaySections(),start=sections.find(s=>s.id==='egorian-tailor-orders');
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),
  setScene:id=>{w.scene=id;},journeyCard:async(title,summary,commit)=>{
   w.transcript.push({name:title,text:summary});
   commit();
  },DIALOGUE_FACE_CROPS:{}});
 w.scenes[start.scene].points=[];
 w.MAP_LAYERS.remesiana={background:{type:'ocean'}};
 vm.runInContext(read('egorian-fountain.js'),w);
 w.EgorianFountain.install();
 const step=async id=>assert.equal(await w.EgorianFountain.interact(id),true,id);
 assert.equal(await w.EgorianFountain.interact('egorianDepartForRemesiana'),false);
 await step('egorianCarryOutOrders');
 assert.equal(w.scene,'egorian_tailor_street');
 assert.equal(w.EgorianFountain.roster(),null);
 assert(w.EgorianFountain.npcs().every(u=>u.dir==='up'));
 assert(w.transcript.some(l=>l.text.includes('Wilfordshire Tailors')));
 await step('egorianSeeTailorAftermath');
 assert(w.transcript.some(l=>l.text.includes('No suspect')));
 await step('egorianDepartForRemesiana');
 assert.equal(w.scene,'remesiana_return');
 assert.equal(w.MAP_LAYERS.remesiana_return.background.type,'ocean');
 assert(!w.scenes.remesiana_return.points.some(p=>p.id==='cimri'));
 await step('remesianaFindContact');
 const save=checkpoint(w,{...sections.find(s=>s.id==='remesiana-return'),quest:w.quest});
 assert.equal(w.SaveFiles.decode(w.SaveFiles.encode(save)).quest.remesianaFlorioLead,true);
 const forged=structuredClone(save);
 forged.quest.egorianTailorAftermathSeen=false;
 assert.throws(()=>w.SaveFiles.validate(forged),/Invalid Egorian fountain sequence/);
});


test('the Remesiana market clears captives before destruction and saves the return to Florio',async()=>{
 const w=world(),sections=w.replaySections(),start=sections.find(s=>s.id==='remesiana-florio');
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),
  setScene:id=>{w.scene=id;},journeyCard:async(_title,_summary,commit)=>commit(),
  DIALOGUE_FACE_CROPS:{},epoch:0,reduce:{matches:true}});
 w.scenes.egorian_hotel_barato.points=[];
 vm.runInContext(read('egorian-fountain.js'),w);
 w.EgorianFountain.install();
 vm.runInContext(read('remesiana-market.js'),w);
 w.RemesianaMarket.install();
 const step=async id=>assert.equal(await w.RemesianaMarket.interact(id),true,id);
 assert(w.RemesianaMarket.npcs().some(u=>u.id==='florio'));
 assert.equal(await w.RemesianaMarket.interact('remesianaMarketRoad'),false);
 await step('remesianaMeetFlorio');
 await step('remesianaMarketRoad');
 assert.equal(w.scene,'remesiana_rival_market');
 assert.equal(await w.RemesianaMarket.interact('remesianaBreakMarket'),false);
 await step('remesianaOpenBays');
 assert(w.RemesianaMarket.npcs().length>0);
 assert.equal(await w.RemesianaMarket.interact('remesianaBreakMarket'),false);
 await step('remesianaClearExit');
 assert.equal(w.RemesianaMarket.npcs().length,0);
 await step('remesianaBreakMarket');
 await step('remesianaWithdrawMarket');
 assert.equal(w.scene,'remesiana_return');
 await step('remesianaReportMarket');
 assert.equal(w.RemesianaMarket.points().length,0);
 const saved=w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...sections.find(s=>s.id==='remesiana-florio-report'),quest:w.quest})));
 assert.equal(saved.quest.remesianaFlorioReported,true);
 const forged=structuredClone(saved);
 forged.quest.remesianaMarketEvacuated=false;
 assert.throws(()=>w.SaveFiles.validate(forged),/Invalid Remesiana market sequence/);
});


test('Brado’s favors can be completed in any order and preserve partial progress',async()=>{
 const w=world(),sections=w.replaySections(),start=sections.find(s=>s.id==='westcrown-road');
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),DIALOGUE_FACE_CROPS:{}});
 w.scenes[start.scene].points=[];
 vm.runInContext(read('westcrown.js'),w);
 w.Westcrown.install();
 const step=async id=>assert.equal(await w.Westcrown.interact(id),true,id);
 await step('westcrownDepart');
 assert.equal(w.scene,'westcrown_quay');
 assert.equal(await w.Westcrown.interact('westcrownDeliverNote'),false);
 await step('westcrownMeetBrado');
 assert.equal(w.Westcrown.points().length,3);
 await step('westcrownCheckBerth');
 assert.equal(w.Westcrown.points().length,2);
 assert.match(w.Westcrown.goal(),/\[1\/3\]/);
 assert.equal(await w.Westcrown.interact('westcrownReport'),false);
 const capture=()=>w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...sections.find(s=>s.id==='westcrown-brado'),quest:w.quest})));
 assert.equal(capture().quest.westcrownBerthChecked,true);
 await step('westcrownDeliverNote');
 await step('westcrownCheckManifest');
 await step('westcrownReport');
 assert.equal(w.Westcrown.points().length,0);
 const saved=capture();
 assert.equal(saved.quest.westcrownComplete,true);
 saved.quest.westcrownNoteDelivered=false;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid Westcrown sequence/);
});


test('Efisio’s guards fight without Reese and Freya alone follows Efisio into the street',async()=>{
 const w=world(),sections=w.replaySections(),start=sections.find(s=>s.id==='efisio-road');
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),units:[{x:328,y:216,dir:'up'}],
  setScene:id=>{w.scene=id;},journeyCard:async(_title,_summary,commit)=>commit(),
  COMBAT_IDLES:{},DIALOGUE_FACE_CROPS:{}});
 w.scenes[start.scene].points=[];
 w.STATS.egorian_bodyguard={hp:15};
 w.NextChapter.syncRoster=()=>{};
 vm.runInContext(read('efisio-arc.js'),w);
 w.EfisioArc.install();
 const step=async id=>assert.equal(await w.EfisioArc.interact(id),true,id);
 await step('efisioLeaveWestcrown');
 assert.equal(await w.EfisioArc.interact('efisioFightGuards'),false);
 await step('efisioArrest');
 assert(!w.EfisioArc.roster().includes('reese'));
 await step('efisioRestrainReese');
 assert(w.EfisioArc.npcs().some(u=>u.id==='reese'&&u.pose==='prone'));
 await step('efisioFightGuards');
 assert.equal(w.battle.kind,'efisio_guards');
 assert.equal(w.battle.enemies.length,2);
 assert.equal(await w.EfisioArc.interact('efisioFollowWindow'),false);
 await w.EfisioArc.afterBattle('efisio_guards',[328,200,'up']);
 w.hp.freya=0;
 await step('efisioFollowWindow');
 assert.equal(w.hp.freya,18);
 assert.deepEqual(Array.from(w.EfisioArc.roster()),['freya']);
 w.units=[{x:328,y:264,dir:'down'}];
 await step('efisioStreetFight');
 assert.equal(w.battle.enemies[0].id,'efisio');
 await w.EfisioArc.afterBattle('efisio_duel',[328,264,'down']);
 assert.equal(w.EfisioArc.roster(),null);
 assert.equal(w.hp.reese,30);
 const saved=w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...sections.find(s=>s.id==='efisio-duel'),quest:w.quest})));
 assert.equal(saved.quest.efisioDefeated,true);
 saved.quest.efisioReeseRestrained=false;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid Efisio sequence/);
});


test('Hinji sits between Remesiana and Westcrown while legacy Westcrown saves remain valid',async()=>{
 const w=world(),sections=w.replaySections(),replay=id=>sections.find(s=>s.id===id);
 const start=replay('hinji-road');
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),DIALOGUE_FACE_CROPS:{}});
 w.scenes[start.scene].points=[];
 for(const [file,module] of [['hinji.js','Hinji'],['westcrown.js','Westcrown']]){
  vm.runInContext(read(file),w);
  w[module].install();
 }
 const step=async id=>assert.equal(await w.Hinji.interact(id),true,id);
 await step('hinjiDepart');
 assert.equal(w.scene,'hinji_shipyard');
 assert.equal(await w.Westcrown.interact('westcrownDepart'),false);
 assert.equal(await w.Hinji.interact('hinjiHearAppointment'),false);
 await step('hinjiSpeakToBarksdale');
 const partial=checkpoint(w,{...replay('hinji-docket'),quest:w.quest});
 assert.equal(w.SaveFiles.decode(w.SaveFiles.encode(partial)).quest.hinjiDeclined,true);
 await step('hinjiFileRefusal');
 await step('hinjiHearAppointment');
 assert(w.transcript.some(l=>l.name==='lebeau'&&l.text.includes('appointment')));
 assert.equal(await w.Westcrown.interact('westcrownDepart'),true);
 assert.equal(w.scene,'westcrown_quay');
 const modern=checkpoint(w,{...replay('westcrown-brado'),quest:w.quest});
 assert.equal(w.SaveFiles.decode(w.SaveFiles.encode(modern)).quest.hinjiComplete,true);
 const legacy=structuredClone(modern);
 for(const flag of Object.keys(legacy.quest).filter(key=>key.startsWith('hinji')))delete legacy.quest[flag];
 assert.equal(w.SaveFiles.decode(w.SaveFiles.encode(legacy)).scene,'westcrown_quay');
 const forged=structuredClone(modern);
 forged.quest.hinjiComplete=false;
 assert.throws(()=>w.SaveFiles.validate(forged),/Hinji is still in progress/);
});


test('Corrine’s reports precede reinstatement and the next orders while clerical restrictions persist',async()=>{
 const w=world(),sections=w.replaySections(),replay=id=>sections.find(s=>s.id===id);
 const start=replay('sting-road');
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),
  journeyCard:async(name,text,commit)=>{w.transcript.push({name,text});commit();}});
 w.scenes[start.scene].points=[];
 w.scenes.egorian_court={image:'court.png',spawn:[328,344],walk:[{x:144,y:176,w:352,h:176}],blocks:[],lights:[],points:[]};
 vm.runInContext(read('egorian-sting.js'),w);
 w.EgorianSting.install();
 const step=async id=>assert.equal(await w.EgorianSting.interact(id),true,id);
 await step('stingGoToCorrine');
 assert.equal(w.scene,'egorian_sting_hall');
 assert.equal(await w.EgorianSting.interact('stingStanding'),false);
 await step('stingBriefing');
 await step('stingReports');
 assert(w.transcript.some(l=>l.text.includes('four leading agents')));
 await step('stingStanding');
 assert(w.quest.egorianStandingRestored);
 assert.equal(w.Inventory.skill({uses:4},'jason',w.quest).uses,0);
 assert(!w.Inventory.items(w.quest,2).some(i=>i.id==='zara_geitta'));
 await step('stingNewOrders');
 assert.equal(w.EgorianSting.points().length,0);
 const saved=w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('sting-orders'),quest:w.quest})));
 assert.equal(saved.quest.egorianStingDebriefed,true);
 assert.equal(saved.mendUses,0);
 saved.quest.egorianStingComplete=false;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid Egorian sting sequence/);
});


test('the noble feud accepts both offers in either order before committing to Vasvion',async()=>{
 const w=world(),sections=w.replaySections(),replay=id=>sections.find(s=>s.id===id);
 const start=replay('feud-road');
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),DIALOGUE_FACE_CROPS:{}});
 w.scenes[start.scene].points=[];
 vm.runInContext(read('egorian-feud.js'),w);
 w.EgorianFeud.install();
 const step=async id=>assert.equal(await w.EgorianFeud.interact(id),true,id);
 await step('feudAttendReception');
 assert.equal(w.EgorianFeud.points().length,2);
 assert.match(w.EgorianFeud.goal(),/\[0\/2\]/);
 await step('feudHearVasvion');
 assert.equal(await w.EgorianFeud.interact('feudChooseVasvion'),false);
 assert.match(w.EgorianFeud.goal(),/\[1\/2\]/);
 const capture=()=>w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('feud-sethic'),quest:w.quest})));
 assert.equal(capture().quest.egorianVasvionHeard,true);
 await step('feudHearSethic');
 assert.equal(await w.EgorianFeud.interact('feudChooseVasvion'),false);
 await step('feudHearPressure');
 await step('feudChooseVasvion');
 assert.equal(w.EgorianFeud.points().length,0);
 assert(w.transcript.some(l=>l.text.includes('Sethic’s bribe')));
 assert(w.transcript.some(l=>l.text.includes('Vasvion’s bribe')));
 const saved=capture();
 assert.equal(saved.quest.egorianVasvionChosen,true);
 saved.quest.egorianSethicHeard=false;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid Egorian feud sequence/);
});


test('Sethic’s farm requires the hog encounter before the ruined map and return checkpoint',async()=>{
 const w=world(),sections=w.replaySections(),replay=id=>sections.find(s=>s.id===id);
 const start=replay('sethic-farm-road');
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),units:[{x:328,y:224,dir:'up'}],
  setScene:id=>{w.scene=id;},journeyCard:async(_title,_summary,commit)=>commit(),
  COMBAT_IDLES:{},GameAudio:{effect:()=>{}},epoch:0,reduce:{matches:true}});
 w.scenes[start.scene].points=[];
 vm.runInContext(read('sethic-farm.js'),w);
 w.SethicFarm.install();
 w.art.sethic_devil_hog_farm={intact:true};
 w.art['sethic-farm-ruins-v1.png']={ruined:true};
 const step=async id=>assert.equal(await w.SethicFarm.interact(id),true,id);
 await step('farmLeaveSalon');
 assert(w.SethicFarm.mapImage().intact);
 assert.equal(await w.SethicFarm.interact('farmDestroy'),false);
 await step('farmSurveyPens');
 assert.equal(w.SethicFarm.npcs().length,3);
 await step('farmHogsFight');
 assert.equal(w.battle.kind,'sethic_hogs');
 assert(w.battle.enemies.every(enemy=>enemy.id==='devil_hog'));
 await w.SethicFarm.afterBattle([328,224,'up']);
 assert.equal(w.SethicFarm.npcs().length,0);
 await step('farmDestroy');
 assert(w.SethicFarm.mapImage().ruined);
 const inRuins=checkpoint(w,{...replay('sethic-farm-withdraw'),quest:w.quest});
 assert.equal(w.SaveFiles.decode(w.SaveFiles.encode(inRuins)).quest.sethicFarmDestroyed,true);
 await step('farmLeaveRuins');
 const done=w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...start,quest:w.quest})));
 assert.equal(done.quest.sethicFarmComplete,true);
 done.quest.sethicHogsDriven=false;
 assert.throws(()=>w.SaveFiles.validate(done),/Invalid Sethic farm sequence/);
});


test('Sethic’s indictments need both records and the failed loan attempt cannot award gold',async()=>{
 const w=world(),sections=w.replaySections(),replay=id=>sections.find(s=>s.id===id);
 const start=replay('sethic-records-road'),rolls=[];
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),
  setScene:id=>{w.scene=id;},journeyCard:async(_title,_summary,commit)=>commit(),
  storyRoll:async(...args)=>{rolls.push(args);return args[1];}});
 w.scenes[start.scene].points=[];
 vm.runInContext(read('sethic-ledgers.js'),w);
 w.SethicLedgers.install();
 const step=async id=>assert.equal(await w.SethicLedgers.interact(id),true,id);
 await step('ledgersLeaveSalon');
 assert.equal(w.SethicLedgers.points().length,2);
 await step('ledgersMatchRegister');
 assert.equal(await w.SethicLedgers.interact('ledgersFileEvidence'),false);
 await step('ledgersFindPayments');
 await step('ledgersFileEvidence');
 await step('ledgersFollowLoan');
 assert.equal(await w.SethicLedgers.interact('ledgersTryVault'),false);
 await step('ledgersReadDispatch');
 await step('ledgersTryVault');
 assert.equal(rolls[0][1],3);
 assert.equal(rolls[0][3],'The attempt fails');
 assert.equal(w.quest.goldReward,start.quest.goldReward);
 const mid=w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('sethic-loan-withdraw'),quest:w.quest})));
 assert.equal(mid.quest.sethicLoanFailed,true);
 await step('ledgersWithdraw');
 const done=w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...start,quest:w.quest})));
 assert.equal(done.quest.sethicFinanceComplete,true);
 done.quest.sethicRegisterMatched=false;
 assert.throws(()=>w.SaveFiles.validate(done),/Invalid Sethic finance sequence/);
});


test('Nicolo opens the ambush, supports the party in combat, and survives the saved rescue',async()=>{
 const w=world(),sections=w.replaySections(),replay=id=>sections.find(s=>s.id===id);
 const start=replay('nicolo-road'),rolls=[];
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),units:[{x:328,y:216,dir:'up'}],
  setScene:id=>{w.scene=id;},journeyCard:async(_title,_summary,commit)=>commit(),
  epoch:0,storyRoll:async(...args)=>{
   assert.equal(w.NicoloArc.npcs().filter(actor=>actor.id==='gray_man').length,3);
   rolls.push(args);
   return args[1];
  },COMBAT_IDLES:{},
  DIALOGUE_FACE_CROPS:{},flash:()=>{},GameAudio:{effect:()=>{}}});
 w.scenes[start.scene].points=[];
 vm.runInContext(read('nicolo-arc.js'),w);
 w.NicoloArc.install();
 const step=async id=>assert.equal(await w.NicoloArc.interact(id),true,id);
 await step('nicoloLeaveSalon');
 assert.equal(await w.NicoloArc.interact('nicoloFight'),false);
 await step('nicoloMeet');
 assert.equal(rolls[0][1],17);
 await step('nicoloFight');
 assert.equal(w.battle.kind,'nicolo_gray_men');
 assert.equal(w.battle.enemies[0].hp,w.battle.enemies[0].max-7);
 w.NicoloArc.support();
 assert.equal(w.battle.enemies[0].hp,9);
 w.battle.enemies[0].hp=2;
 w.NicoloArc.support();
 assert.equal(w.battle.enemies[0].hp,1);
 await w.NicoloArc.afterBattle([328,216,'up']);
 assert(w.NicoloArc.npcs().every(u=>u.id==='nicolo'));
 await step('nicoloAftermath');
 await step('nicoloLeaveLane');
 const saved=w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...start,quest:w.quest})));
 assert.equal(saved.quest.nicoloRescueComplete,true);
 saved.quest.nicoloGrayMenDriven=false;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid Nicolo rescue sequence/);
});


test('the Pale Ball summons Freya’s plate only after the challenge and leaves Bruce as a guest',async()=>{
 const w=world(),sections=w.replaySections(),replay=id=>sections.find(s=>s.id===id);
 const start=replay('pale-road');
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),units:[{x:328,y:272,dir:'up'}],
  setScene:id=>{w.scene=id;},journeyCard:async(_title,_summary,commit)=>commit(),
  COMBAT_IDLES:{},DIALOGUE_FACE_CROPS:{},GameAudio:{effect:()=>{}},
  SouthRoad:{recover:()=>{}},epoch:0,mendUses:0});
 w.scenes[start.scene].points=[];
 vm.runInContext(read('pale-ball.js'),w);
 w.PaleBall.install();
 const step=async id=>assert.equal(await w.PaleBall.interact(id),true,id);
 await step('paleLeaveSalon');
 assert(w.PaleBall.npcs().some(u=>u.id==='bruce'));
 assert.deepEqual(Array.from(w.PaleBall.roster()),['freya']);
 assert.equal(w.Inventory.hasFreyaPlate(w.quest),false);
 assert.equal(await w.PaleBall.interact('paleSummonArmor'),false);
 await step('paleMeetGuests');
 await step('paleMysterio');
 await step('paleMeetQueen');
 await step('paleChallenge');
 await step('paleSummonArmor');
 assert(w.Inventory.hasFreyaPlate(w.quest));
 assert.equal(w.Inventory.stats({ac:17,atk:4,dmg:[1,6,0]},w.inventory,'freya',w.quest).physicalDR,3);
 await step('paleDuel');
 assert.equal(w.battle.enemies[0].id,'vokadus');
 await w.PaleBall.afterBattle([328,272,'up']);
 await step('paleAftermath');
 assert(w.transcript.some(l=>l.name==='abrogail'&&l.text==='Goblins Be Lootin!'));
 await step('paleClose');
 const saved=w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...start,quest:w.quest})));
 assert.equal(saved.quest.paleBallComplete,true);
 assert(w.Inventory.items(saved.quest,2).some(item=>item.id==='zara_geitta'));
 saved.quest.paleArmorSummoned=false;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid Night of the Pale sequence/);
});


test('J’Mal reaches for the fallen knight only during the Pale aftermath and reacts to the Queen',async()=>{
 for(const low of [false,true]){
  const w=world(),scene='egorian_pale_graveyard';
  Object.assign(w,{scene,epoch:4,reduce:{matches:low},COMBAT_IDLES:{},DIALOGUE_FACE_CROPS:{}});
  w.scenes.egorian_feud_salon={points:[]};
  w.quest={nicoloRescueComplete:true,paleGuestsMet:true,paleShowSeen:true,paleQueenMet:true,paleChallenged:true,paleArmorSummoned:true,paleDuelWon:true};
  let ms=0,line=0;
  w.performance={now:()=>ms};
  vm.runInContext(read('pale-ball.js'),w);
  const arc=w.PaleBall,actor=()=>arc.npcs().find(u=>u.id==='jamal');
  arc.install();
  const lead={id:'freya',x:344,y:296,dir:'up'};
  assert.equal(actor().paleCel,undefined);
  assert.equal(arc.witness(lead),undefined);
  w.say=async who=>{
   if(++line===1){
    for(const [time,frame] of [[0,0],[135,1],[270,2],[510,1],[690,2],[3300,2]]){
     ms=time;
     const u=actor();
     assert.deepEqual([u.x,u.y,u.paleCel],[359,270,low?2:frame]);
    }
    assert.equal(arc.witness(lead).x,388);
    assert.equal(lead.x,344);
   }else{
    if(line===2)assert.equal(who,'abrogail');
    assert.equal(actor().paleCel,3);
   }
  };
  await arc.interact('paleAftermath');
  assert.equal(line,3);
  assert.equal(actor().paleCel,undefined);
  assert.equal(arc.witness(lead),undefined);
  w.quest.paleLootSeen=false;
  w.say=async()=>{
   w.epoch++;
   assert.equal(actor().paleCel,undefined);
   throw Error('left the event');
  };
  await assert.rejects(arc.interact('paleAftermath'),/left the event/);
  assert.equal(actor().paleCel,undefined);
  assert.equal(w.quest.paleLootSeen,false);
 }
});

test('the Great Mysterio presents, bows and takes his original mark without moving guest footprints',async()=>{
 for(const low of [false,true]){
  const w=world(),sounds=[];
  Object.assign(w,{scene:'egorian_pale_graveyard',epoch:7,reduce:{matches:low},COMBAT_IDLES:{},DIALOGUE_FACE_CROPS:{},
   quest:{nicoloRescueComplete:true,paleGuestsMet:true},GameAudio:{effect:id=>sounds.push(id)}});
  w.scenes.egorian_feud_salon={points:[]};
  let ms=0;
  w.performance={now:()=>ms};
  vm.runInContext(read('pale-ball.js'),w);
  const arc=w.PaleBall,host=()=>arc.npcs().find(u=>u.id==='draymus');
  const feet=()=>Array.from(arc.npcs(),u=>[u.id,u.x,u.y]);
  const claps=()=>Array.from(arc.npcs(),u=>u.paleStep?.clap).filter(Number.isInteger);
  arc.install();
  const original=feet(),lead={id:'freya',x:328,y:152};
  assert.equal(host().paleCel,undefined);
  w.say=async who=>{
   if(who==='draymus'){
    assert.equal(host().paleCel,4);
    assert.deepEqual(sounds,[]);
    assert.equal(arc.witness(lead).y,196);
    assert.equal(lead.y,152);
    ms=1900;
   }else{
    assert.deepEqual(sounds,['spell']);
    for(const [age,cel] of [[0,5],[450,5],[820,6],[1310,4],[2200,4]]){
     ms=1900+age;
     assert.equal(host().paleCel,low?5:cel);
     assert.deepEqual(feet(),original);
     assert.equal(claps().length,low||age===0||age===2200?0:2);
    }
   }
  };
  await arc.interact('paleMysterio');
  assert.ok(w.quest.paleShowSeen);
  assert.equal(host().paleCel,undefined);
  assert.equal(arc.witness(lead),undefined);
  assert.equal(claps().length,0);
 }
});

test('Belde opens Yunero’s contest after liberation and lets the player retry incorrect answers',async()=>{
 const w=world(),sections=w.replaySections(),replay=id=>sections.find(s=>s.id===id);
 const start=replay('belde-road'),answers=[0,1,0,2];
 Object.assign(w,{scene:start.scene,quest:structuredClone(start.quest),units:[{x:328,y:216,dir:'up'}],
  say:async(name,text,choices)=>{w.transcript.push({name,text});return choices?answers.shift():null;},
  DIALOGUE_FACE_CROPS:{}});
 w.STATS.kantaria_guard={hp:24};
 w.scenes[start.scene].points=[];
 vm.runInContext(read('belde.js'),w);
 w.Belde.install();
 const step=async id=>assert.equal(await w.Belde.interact(id),true,id);
 await step('beldeLeaveEgorian');
 assert.equal(await w.Belde.interact('beldeMeetYunero'),false);
 await step('beldeSurveyWatch');
 await step('beldeFightWatch');
 assert.equal(w.battle.kind,'belde_watch');
 await w.Belde.afterBattle([328,216,'up']);
 assert(w.Belde.npcs().some(u=>u.id==='yunero'));
 await step('beldeMeetYunero');
 await step('beldeQuestionOne');
 assert.equal(w.Belde.target().id,'beldeQuestionOne');
 assert(w.transcript.some(l=>l.text.includes('Try again')));
 await step('beldeQuestionOne');
 const capture=()=>w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('belde-trivia-one'),quest:w.quest})));
 assert.equal(capture().quest.beldeTriviaFirst,true);
 await step('beldeQuestionTwo');
 await step('beldeQuestionThree');
 await step('beldeHearResult');
 const saved=capture();
 assert.equal(saved.quest.beldeComplete,true);
 assert(w.transcript.some(l=>l.text==='Three correct. You win, Freya.'));
 saved.quest.beldeLiberated=false;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid Belde sequence/);
});

test('Titus and the watch clear the party and leave through separate sides of the Hinji doorway',async()=>{
 const w=world();
 w.scene='hinji_tavern';
 w.scenes.belde_square.points=[];
 w.DIALOGUE_FACE_CROPS={};
 vm.runInContext(read('hinji-tavern.js'),w);
 w.HinjiTavern.install();
 let t=0;
 w.performance.now=()=>t;
 const watch=w.replaySections().find(s=>s.id==='hinji-tavern-watch');
 for(const formation of [
  [[328,248],[296,216],[360,216],[264,248],[392,248]],
  [[328,248],[296,264],[360,232],[264,280],[392,280]],
  [[376,296],[328,312],[344,296],[360,328],[312,280]],
  [[344,328],[312,328],[328,280],[312,376],[312,296]]
 ]){
  t=0;
  w.quest=structuredClone(watch.quest);
  w.units=formation.map(([x,y])=>({x,y}));
  assert.equal(w.HinjiTavern.target().id,'hinjiTavernArrest');
  w.delay=async ms=>{
   assert.equal(ms,1250);
   assert.equal(w.HinjiTavern.points().length,0);
   assert.equal(w.HinjiTavern.goal(),'Guard  "On your feet."');
   assert.equal(w.HinjiTavern.target(),null,'the diamond stays off the moving watchman');
   for(t=0;t<=ms;t+=10){
    const [guest,guard]=w.HinjiTavern.npcs().slice(2);
    assert.ok(guard.x-guest.x>=32);
    for(const n of [guest,guard])for(const [x,y] of formation){
     assert.ok(Math.hypot(n.x-x,n.y-y)>=12,n.id+' blocked at '+t+' ms');
    }
    if(t===0)assert.deepEqual([guest.x,guest.y,guard.x,guard.y],[328,154,360,280]);
    if(t===ms)assert.deepEqual([guest.x,guest.y,guard.x,guard.y],[312,408,360,408]);
   }
  };
  assert.equal(await w.HinjiTavern.interact('hinjiTavernArrest'),true);
  assert.equal(w.quest.hinjiTavernArrested,true);
  assert.equal(w.HinjiTavern.npcs().length,2);
  assert.deepEqual(w.units.map(u=>[u.x,u.y]),formation);
 }
});

test('Hinji keeps El Guapo in disguise and preserves the recorded arrest across dialogue choices',async()=>{
 for(const choice of [0,1]){
  const w=world(),replay=id=>w.replaySections().find(s=>s.id===id);
  const start=replay('hinji-tavern-road');
  w.scene=start.scene;
  w.quest=structuredClone(start.quest);
  w.scenes.belde_square.points=[];
  w.DIALOGUE_FACE_CROPS={};
  w.say=async(name,text,choices)=>{w.transcript.push({name,text});if(choices)return choice;};
  w.epoch=0;
  w.reduce={matches:true};
  vm.runInContext(read('hinji-tavern.js'),w);
  w.HinjiTavern.install();
  const step=async id=>assert.equal(await w.HinjiTavern.interact(id),true,id);
  await step('hinjiTavernDepart');
  assert(!w.HinjiTavern.roster().includes('guapo'));
  assert(w.HinjiTavern.npcs().some(n=>n.id==='titus_vel'));
  assert.equal(await w.HinjiTavern.interact('hinjiTavernArrest'),false);
  await step('hinjiTavernToast');
  assert(w.HinjiTavern.npcs().some(n=>n.id==='guard'));
  const capture=()=>w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('hinji-tavern-watch'),quest:w.quest})));
  w.quest=capture().quest;
  assert.equal(w.HinjiTavern.target().id,'hinjiTavernArrest');
  await step('hinjiTavernArrest');
  assert(w.transcript.some(line=>line.text.includes('Public drunkenness')));
  assert(!w.HinjiTavern.npcs().some(n=>n.id==='titus_vel'||n.id==='guard'));
  const saved=capture();
  assert.equal(saved.quest.hinjiTavernArrested,true);
  saved.quest.hinjiTavernToast=false;
  assert.throws(()=>w.SaveFiles.validate(saved),/Invalid Hinji tavern sequence/);
 }
});

test('the Ballerina requires sign-on and a deck check before the coastal watch',async()=>{
 const w=world(),replay=id=>w.replaySections().find(s=>s.id===id);
 const start=replay('corentyn-road');
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.scenes.hinji_tavern.points=[];
 w.DIALOGUE_FACE_CROPS={};
 vm.runInContext(read('ballerina.js'),w);
 w.Ballerina.install();
 const step=async id=>assert.equal(await w.Ballerina.interact(id),true,id);
 await step('ballerinaLeaveHinji');
 assert.equal(w.scene,'corentyn_quay');
 assert(!w.Ballerina.roster().includes('guapo'));
 assert.equal(await w.Ballerina.interact('ballerinaInspectCargo'),false);
 await step('ballerinaSignOn');
 assert.equal(w.scene,'ballerina_deck');
 assert.equal(w.MAP_LAYERS[w.scene].background.type,'ocean');
 assert.equal(await w.Ballerina.interact('ballerinaTakeWatch'),false);
 await step('ballerinaInspectCargo');
 const capture=()=>w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('ballerina-watch'),quest:w.quest})));
 w.quest=capture().quest;
 assert.equal(w.Ballerina.target().id,'ballerinaTakeWatch');
 await step('ballerinaTakeWatch');
 const saved=capture();
 assert.equal(saved.quest.ballerinaWatchTaken,true);
 saved.quest.ballerinaCargoChecked=false;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid Ballerina sequence/);
});

test('Rachikan requires scouting and victory before Draymus stays behind',async()=>{
 const w=world(),replay=id=>w.replaySections().find(s=>s.id===id);
 const start=replay('rachikan-road');
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.scenes.ballerina_deck.points=[];
 w.COMBAT_IDLES={};
 w.seedParty=(x,y,dir)=>w.units=w.Rachikan.roster().map(id=>({id,x,y,dir}));
 w.journeyCard=async(title,text,commit)=>{w.transcript.push({name:title,text});commit();};
 vm.runInContext(read('rachikan.js'),w);
 w.Rachikan.install();
 const step=async id=>assert.equal(await w.Rachikan.interact(id),true,id);
 await step('rachikanLand');
 assert.equal(w.scene,'rachikan_ruins');
 assert.equal(await w.Rachikan.interact('rachikanRaid'),false);
 await step('rachikanSurvey');
 w.seedParty(328,216,'up');
 await step('rachikanRaid');
 assert.equal(w.battle.kind,'rachikan_raid');
 assert.equal(w.battle.enemies.length,4);
 assert.equal(await w.Rachikan.interact('rachikanCount'),false);
 await w.Rachikan.afterBattle(w.battle.returnPosition);
 assert(w.Rachikan.npcs().every(n=>n.pose==='prone'));
 await step('rachikanCount');
 assert.deepEqual([...w.Rachikan.roster()],['draymus']);
 const saved=w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('rachikan-dead'),quest:w.quest})));
 assert.equal(saved.quest.rachikanComplete,true);
 saved.quest.rachikanRaidWon=false;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid Rachikan sequence/);
});

test('Bruce’s breath tracks his jaw, lights the manse and leaves the holding wing clear',async()=>{
 const w=world();
 w.scene='pezzack_manse';
 w.quest={pezzackReached:true};
 w.scenes.rachikan_ruins.points=[];
 w.scenes.egorian_hotel_barato={points:[]};
 w.epoch=7;w.reduce={matches:false};
 let now=0;w.performance.now=()=>now;
 w.journeyCard=async(_title,_text,commit)=>commit();
 vm.runInContext(read('pezzack.js'),w);
 w.Pezzack.install();
 await w.Pezzack.load(async()=>({width:192,height:128}));
 function sample(ms){
  now=ms;
  const marks=[],g={
   save(){},restore(){},rotate(){},drawImage(){},
   translate(x,y){this.center=[x,y];},
   fillRect(x,y,w,h){marks.push([this.fillStyle,x,y,w,h]);}
  };
  w.Pezzack.effects(g,now/1000);
  return {marks,center:g.center};
 }
 const sounds=[];
 w.GameAudio={effect:kind=>sounds.push(kind)};
 w.delay=async duration=>{
  if(duration===380)return;
  assert.equal(duration,1850);
  assert.equal(sample(480).marks.length,0);
  for(const ms of [550,630,810,930]){
   const {center:[x,y],marks}=sample(ms);
   assert.deepEqual(marks.find(([c])=>c==='#b9edff'),['#b9edff',x+70,y+2,4,2]);
   assert.ok(marks.every(([,x,y,w,h])=>x+w<480&&y+h<160));
  }
  const burning=sample(1420).marks;
  assert.ok(burning.some(([c])=>c==='#ffda4e'));
  assert.ok(!burning.some(([c])=>c==='#b9edff'));
  w.reduce.matches=true;
  assert.deepEqual(sample(610),sample(890));
 };
 assert.equal(await w.Pezzack.interact('pezzackWatchDragon'),true);
 assert.deepEqual(sounds,['breath']);
 assert.ok(!sample(2200).marks.some(([c])=>c==='#ffda4e'||c==='#b9edff'));
 assert.equal(w.Pezzack.npcs().length,3);
});

test('Pezzack restores the burned manse and requires the prisoners and Strix beats before the return',async()=>{
 const w=world(),replay=id=>w.replaySections().find(s=>s.id===id);
 const start=replay('pezzack-road');
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.scenes.rachikan_ruins.points=[];
 w.scenes.egorian_hotel_barato={spawn:[328,328],points:[],walk:[{x:64,y:176,w:448,h:160}],blocks:[]};
 w.MAP_LAYERS.egorian_hotel_barato={foreground:'hotel.png'};
 w.epoch=1;
 w.reduce={matches:true};
 w.delay=async()=>{};
 w.setScene=id=>w.scene=id;
 w.journeyCard=async(title,text,commit)=>{w.transcript.push({name:title,text});commit();};
 const sounds=[];
 w.GameAudio={effect:kind=>sounds.push(kind)};
 vm.runInContext(read('pezzack.js'),w);
 w.Pezzack.install();
 await w.Pezzack.load(async source=>source);
 const step=async id=>assert.equal(await w.Pezzack.interact(id),true,id);
 await step('pezzackDepartRachikan');
 assert.equal(w.Pezzack.mapImage(),'pezzack-manse-v1.png');
 assert.equal(await w.Pezzack.interact('pezzackFreePrisoners'),false);
 await step('pezzackWatchDragon');
 assert.deepEqual(sounds,['breath']);
 const capture=()=>w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('pezzack-escape'),scene:w.scene,quest:w.quest})));
 w.quest=capture().quest;
 assert.equal(w.Pezzack.mapImage(),'pezzack-manse-ruined-v1.png');
 assert.equal(w.Pezzack.npcs().length,3);
 await step('pezzackFreePrisoners');
 assert.equal(w.Pezzack.npcs().length,0);
 assert.equal(await w.Pezzack.interact('pezzackTeleport'),false);
 await step('pezzackWatchStrix');
 await step('pezzackTeleport');
 const saved=capture();
 assert.equal(saved.scene,'pezzack_egorian');
 assert.equal(saved.quest.pezzackComplete,true);
 saved.quest.pezzackPrisonersFreed=false;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid Pezzack sequence/);
});

test('the Bellflower barge starts with Draymus wounded and ends with Jason’s recall',async()=>{
 const w=world(),replay=id=>w.replaySections().find(s=>s.id===id);
 const start=replay('bellflower-brief');
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.scenes.pezzack_egorian.points=[];
 w.COMBAT_IDLES={};
 w.setScene=id=>w.scene=id;
 w.journeyCard=async(title,text,commit)=>{w.transcript.push({name:title,text});commit();};
 w.epoch=1;
 w.reduce={matches:false};
 let now=0;
 w.performance.now=()=>now;
 const sounds=[];
 w.GameAudio={effect:kind=>sounds.push(kind)};
 vm.runInContext(read('bellflower-barge.js'),w);
 w.BellflowerBarge.install();
 const step=async id=>assert.equal(await w.BellflowerBarge.interact(id),true,id);
 await step('bellflowerBrief');
 assert.equal(w.scene,'egorian_bellflower_barge');
 assert(w.BellflowerBarge.roster().includes('draymus'));
 assert.equal(await w.BellflowerBarge.interact('bellflowerBoarders'),false);
 await step('bellflowerPrepare');
 await step('bellflowerHost');
 w.units=[{id:'freya',x:248,y:248,dir:'up'}];
 let savedHealth;
 w.save=()=>savedHealth=w.hp.draymus;
 await step('bellflowerBoarders');
 assert.equal(savedHealth,30);
 assert.equal(w.hp.draymus,5);
 assert.equal(w.battle.enemies.length,4);
 assert.equal(w.BellflowerBarge.retreatReady(w.battle),true);
 assert.equal(w.BellflowerBarge.retreatReady({kind:'rachikan_raid',round:1}),false);
 assert.equal(await w.BellflowerBarge.interact('bellflowerRecall'),false);
 w.delay=async duration=>{
  now+=duration*.8;
  const escaping=w.BellflowerBarge.npcs();
  assert(escaping.every(captive=>captive.x===316&&captive.y>270));
  assert.equal(escaping.length,2);
 };
 await w.BellflowerBarge.afterBattle(w.battle.returnPosition);
 assert.equal(w.BellflowerBarge.npcs().length,0);
 const capture=()=>w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('bellflower-recall'),scene:w.scene,quest:w.quest})));
 w.quest=capture().quest;
 assert.equal(w.BellflowerBarge.target().id,'bellflowerRecall');
 w.delay=async()=>assert.equal(w.scene,'egorian_bellflower_barge');
 assert.deepEqual(sounds,[]);
 await step('bellflowerRecall');
 assert.deepEqual(sounds,['recall']);
 assert(w.transcript.some(line=>line.name==='jason'&&line.text==='Kendrick Lamar!'));
 const saved=capture();
 assert.equal(saved.scene,'egorian_migos_hideaway');
 saved.quest.bellflowerHeld=false;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid Bellflower barge sequence/);
});

test('the Bellflower barn can only be leveled after scouting and reloads as ruins',async()=>{
 const w=world(),replay=id=>w.replaySections().find(s=>s.id===id);
 const start=replay('bellflower-barn-lead');
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.scenes.egorian_migos_hideaway.points=[];
 w.epoch=1;
 w.reduce={matches:true};
 w.delay=async()=>{};
 const sounds=[];
 w.GameAudio={effect:kind=>sounds.push(kind)};
 vm.runInContext(read('bellflower-barn.js'),w);
 w.BellflowerBarn.install();
 await w.BellflowerBarn.load(async source=>source);
 const step=async id=>assert.equal(await w.BellflowerBarn.interact(id),true,id);
 await step('bellflowerBarnLead');
 assert.equal(w.BellflowerBarn.mapImage(),'bellflower-barn-v1.png');
 assert.equal(await w.BellflowerBarn.interact('bellflowerBarnSummon'),false);
 await step('bellflowerBarnScout');
 await step('bellflowerBarnSummon');
 assert.deepEqual(sounds,['heave']);
 const capture=()=>w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('bellflower-barn-ruins'),quest:w.quest})));
 w.quest=capture().quest;
 assert.equal(w.BellflowerBarn.mapImage(),'bellflower-barn-ruined-v1.png');
 assert.equal(w.BellflowerBarn.npcs().length,0);
 await step('bellflowerBarnAftermath');
 assert.match(w.BellflowerBarn.goal(),/Most Bellflower agents escaped/);
 const saved=capture();
 saved.quest.bellflowerBarnLeveled=false;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid Bellflower barn sequence/);
});

test('Sethic’s mansion gates the capture behind Bob’s rescue and keeps the paracount alive',async()=>{
 const w=world(),replay=id=>w.replaySections().find(s=>s.id===id);
 const start=replay('sethic-mansion-orders');
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.scenes.egorian_bellflower_barn.points=[];
 w.COMBAT_IDLES={};
 w.STATS.egorian_bodyguard={hp:20};
 w.setScene=id=>w.scene=id;
 w.journeyCard=async(title,text,commit=()=>{})=>{w.transcript.push({name:title,text});commit();};
 vm.runInContext(read('sethic-mansion.js'),w);
 w.SethicMansion.install();
 const step=async id=>assert.equal(await w.SethicMansion.interact(id),true,id);
 await step('sethicMansionOrders');
 assert.equal(await w.SethicMansion.interact('sethicMansionCellar'),false);
 w.units=[{id:'freya',x:328,y:248,dir:'up'}];
 await step('sethicMansionGuards');
 assert.equal(w.battle.enemies.length,2);
 await w.SethicMansion.afterBattle(w.battle.kind,w.battle.returnPosition);
 await step('sethicMansionCellar');
 assert.equal(w.SethicMansion.npcs()[0].pose,'prone');
 await step('sethicMansionFindBob');
 assert.equal(w.SethicMansion.npcs().length,0);
 await step('sethicMansionWait');
 w.units=[{id:'freya',x:328,y:216,dir:'up'}];
 await step('sethicMansionDuel');
 assert.equal(w.battle.enemies[0].resolve,true);
 await w.SethicMansion.afterBattle(w.battle.kind,w.battle.returnPosition);
 w.hp.jason=0;
 await step('sethicMansionBind');
 assert.equal(w.hp.jason,1);
 assert(w.transcript.some(line=>line.text.includes('Feeblemind')));
 await step('sethicMansionPack');
 const saved=w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('sethic-mansion-pack'),quest:w.quest})));
 assert.equal(saved.quest.sethicMansionComplete,true);
 saved.quest.sethicMansionBobFreed=false;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid Sethic mansion sequence/);
});

test('Vyre puts El Guapo in control and restores Bob only after Manticce grants the Wish',async()=>{
 const w=world(),replay=id=>w.replaySections().find(s=>s.id===id);
 const start=replay('vyre-wish-road');
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.scenes.egorian_sethic_mansion.points=[];
 w.DIALOGUE_FACE_CROPS={};
 w.epoch=1;
 w.reduce={matches:true};
 w.delay=async()=>{};
 vm.runInContext(read('vyre-wish.js'),w);
 w.VyreWish.install();
 const step=async id=>assert.equal(await w.VyreWish.interact(id),true,id);
 await step('vyreWishDepart');
 assert.deepEqual([...w.VyreWish.roster()],['guapo']);
 assert.equal(w.VyreWish.npcs().find(n=>n.id==='bob').pose,'prone');
 assert.equal(await w.VyreWish.interact('vyreWishUse'),false);
 await step('vyreWishRequest');
 await step('vyreWishUse');
 const capture=()=>w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('vyre-wish-bob'),quest:w.quest})));
 w.quest=capture().quest;
 assert.equal(w.VyreWish.npcs().find(n=>n.id==='bob').pose,null);
 await step('vyreWishHearBob');
 const saved=capture();
 assert.equal(saved.quest.vyreWishComplete,true);
 assert(w.transcript.some(line=>line.name==='bob'));
 saved.quest.vyreWishGranted=false;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid Vyre Wish sequence/);
});

test('Barrowood counts thirteen individual stones in order and gates the trail behind both battles',async()=>{
 const w=world(),replay=id=>w.replaySections().find(s=>s.id===id);
 const start=replay('barrow-road');
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.scenes.vyre_wish_room.points=[];
 w.SouthRoad={recover:()=>{}};
 w.DIALOGUE_FACE_CROPS={};
 w.COMBAT_IDLES={};
 w.STATS.kantaria_guard={hp:24};
 w.STATS.fastness_paladin={hp:26};
 w.units=[{id:'freya',x:328,y:224,dir:'up'}];
 vm.runInContext(read('barrow-trail.js'),w);
 w.BarrowTrail.install();
 const step=async id=>assert.equal(await w.BarrowTrail.interact(id),true,id);
 const mark=async(first,last)=>{
  for(let i=first;i<=last;i++){
   await step('barrowStone'+i);
   assert.equal(w.quest.barrowStones,i);
  }
 };
 const battle=async id=>{
  await step(id);
  assert(w.BarrowTrail.isTrailBattle(w.battle.kind));
  await w.BarrowTrail.afterBattle(w.battle.kind,w.battle.returnPosition);
 };
 await step('barrowDepart');
 assert.equal(await w.BarrowTrail.interact('barrowStone2'),false);
 await mark(1,3);
 assert.equal(await w.BarrowTrail.interact('barrowStone4'),false);
 await battle('barrowScoutFight');
 await mark(4,6);
 await step('barrowEnterGrove');
 await mark(7,9);
 assert.equal(await w.BarrowTrail.interact('barrowStone10'),false);
 await battle('barrowGuardianFight');
 const capture=()=>w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('barrow-final-stones'),quest:w.quest})));
 w.quest=capture().quest;
 assert.match(w.BarrowTrail.goal(),/Mark standing stone 10 \[9\/14\]/);
 await mark(10,13);
 await step('barrowFinalApproach');
 const saved=capture();
 assert.equal(saved.quest.barrowTrailComplete,true);
 saved.quest.barrowStones=12;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid Barrowood pilgrimage sequence/);
});

test('the fourteenth stone preserves Jason’s death until Gorthoklekk raises him and awards the ring once',async()=>{
 const w=world(),replay=id=>w.replaySections().find(s=>s.id===id);
 const start=replay('covenant-road');
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.scenes.barrow_grove.points=[];
 w.COMBAT_IDLES={};
 w.DIALOGUE_FACE_CROPS={};
 w.STATS.fastness_cleric={hp:20};
 w.STATS.jason={hp:40};
 w.epoch=1;
 w.reduce={matches:false};
 w.CANCEL=Symbol('cancel');
 const sounds=[];
 w.GameAudio={effect:id=>sounds.push(id)};
 w.animateAction=async(_a,_t,_type,_hit,impact)=>impact();
 w.flash=()=>{};
 const rolls=[];
 w.storyRoll=async(...args)=>rolls.push(args);
 vm.runInContext(read('barrow-covenant.js'),w);
 w.BarrowCovenant.install();
 const step=async id=>assert.equal(await w.BarrowCovenant.interact(id),true,id);
 await step('covenantArrive');
 assert.equal(await w.BarrowCovenant.interact('covenantBattle'),false);
 await step('covenantParley');
 w.units=[{id:'freya',x:328,y:224,dir:'up'},{id:'jason'}];
 await step('covenantBattle');
 assert(w.BarrowCovenant.isCovenantBattle(w.battle.kind));
 await w.BarrowCovenant.openingStrike(w.battle);
 assert.deepEqual(sounds,['spark-hit']);
 assert.equal(w.hp.jason,0);
 assert.equal(rolls[0][1],20);
 assert.equal(w.battle.covenantJasonKilled,true);
 await w.BarrowCovenant.afterBattle(w.battle.returnPosition);
 const capture=()=>w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('covenant-sacrifice'),quest:w.quest})));
 const dead=capture();
 assert.equal(dead.hp.jason,0);
 w.quest=dead.quest;
 assert(!w.BarrowCovenant.roster().includes('jason'));
 await step('covenantSacrifice');
 assert.equal(w.quest.barrowStones,14);
 const transformation=[];
 w.delay=async()=>transformation.push(!!w.quest.covenantTrueForm);
 await step('covenantFiend');
 assert.deepEqual(transformation,[false,true]);
 await step('covenantAudience');
 w.delay=async()=>{w.epoch++;};
 await assert.rejects(w.BarrowCovenant.interact('covenantRaiseJason'),error=>error===w.CANCEL);
 assert.equal(w.hp.jason,0);
 assert.equal(w.quest.covenantJasonRaised,undefined);
 const resurrection=[];
 w.delay=async()=>resurrection.push(w.hp.jason);
 await step('covenantRaiseJason');
 assert.deepEqual(resurrection,[0,20]);
 assert.equal(w.hp.jason,20);
 assert(w.BarrowCovenant.roster().includes('jason'));
 await step('covenantPromotion');
 assert.equal(await w.BarrowCovenant.interact('covenantPromotion'),false);
 const saved=capture();
 assert.equal(w.Inventory.items(saved.quest,2).filter(item=>item.id==='abbies_ring').length,1);
 saved.quest.barrowStones=13;
 assert.throws(()=>w.SaveFiles.validate(saved),/final stone does not match/);
});

test('Menador follows Corrine’s briefing and records only the dated meeting',async()=>{
 const w=world(),replay=id=>w.replaySections().find(s=>s.id===id);
 const start=replay('menador-brief');
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.scenes.barrow_covenant.points=[];
 w.journeyCard=async(title,text,commit=()=>{},illustration)=>{
  if(illustration)assert(!w.quest.menadorComplete);
  w.transcript.push(illustration?{name:title,text,illustration}:{name:title,text});
  commit();
 };
 vm.runInContext(read('menador.js'),w);
 w.Menador.install();
 const step=async id=>assert.equal(await w.Menador.interact(id),true,id);
 assert.equal(await w.Menador.interact('menadorDepart'),false);
 await step('menadorBrief');
 assert(w.transcript.some(line=>line.name==='corrine'&&line.text.includes('Silver Ravens')));
 await step('menadorDepart');
 assert.equal(w.scene,'menador_pass');
 assert.equal(w.Menador.npcs().length,0);
 assert.equal(w.Menador.target().id,'menadorMeeting');
 await step('menadorKeep');
 assert.match(w.transcript.at(-1).text,/Silver Ravens brought down Menador Keep/);
 const ruins=w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('menador-meeting'),quest:w.quest})));
 assert(ruins.quest.menadorKeepSeen);
 assert.equal(await w.Menador.interact('menadorKeep'),false);
 assert(w.Progression.history(ruins.quest,ruins.progression).some(line=>line.includes('Menador Keep')));
 delete w.quest.menadorKeepSeen;
 await step('menadorMeeting');
 const backstory=w.transcript.at(-2);
 assert.equal(backstory.name,'Freya and Boudicca');
 assert.equal(backstory.illustration,'menador-twins-v1.png');
 assert.match(backstory.text,/Solei.*Noyuda.*\nShe took Boudicca and left Freya behind/);
 assert.deepEqual(w.transcript.at(-1),{name:'Meeting of the Twins',text:'3 Gozran, 4717. Menador.'});
 const saved=w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('menador-meeting'),quest:w.quest})));
 assert.equal(saved.quest.menadorComplete,true);
 saved.quest.menadorBriefed=false;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid Menador sequence/);
});

test('the cave giants emerge separately during the original bait run and settle in duel order',async()=>{
 const w=world();
 w.scene='nidal_giant_lair';
 w.quest={tathlumLairReached:true};
 w.scenes.menador_pass.points=[];
 w.scenes.egorian_court.points=[];
 w.COMBAT_IDLES={};
 w.DIALOGUE_FACE_CROPS={};
 w.units=[{id:'freya',x:328,y:216,dir:'up'}];
 let t=0;
 w.performance.now=()=>t;
 vm.runInContext(read('tathlum-hunt.js'),w);
 w.TathlumHunt.install();
 const visible=()=>[...w.TathlumHunt.npcs()].filter(g=>g.id==='tathlum_cave_giant'&&(g.opacity??1)>=.5);
 const src=read('chapter-engine.js'),alpha=[];
 vm.runInContext(src.slice(src.indexOf('function drawNPC(u)'),src.indexOf('const reduce=matchMedia(')),w);
 w.ctx={globalAlpha:1,save(){this.prev=this.globalAlpha;},restore(){this.globalAlpha=this.prev;}};
 w.PoliticalMovement={drawNPC:()=>false};
 w.NextArc={drawNPC:g=>{alpha.push(w.ctx.globalAlpha);return true;}};
 const samples=[];
 w.delay=async ms=>{
  assert.equal(ms,1200);
  assert.equal(w.TathlumHunt.target(),null);
  assert.equal(w.TathlumHunt.goal(),'The thrall draws the cave giants out.');
  for(t=0;t<ms;t+=10){
   const group=visible();
   if(t<576)assert.equal(group.length,0);
   if(t===700){
    for(const g of w.TathlumHunt.npcs().slice(1))w.drawNPC(g);
    assert.equal(w.ctx.globalAlpha,1);
   }
   if([650,800,950].includes(t))samples.push(group.map(g=>g.fallenSlot));
   for(const [i,g] of group.entries())for(const other of group.slice(i+1)){
    assert.ok(Math.abs(g.x-other.x)>=28,'two visible giants share a silhouette at '+t+' ms');
   }
  }
 };
 assert.equal(await w.TathlumHunt.interact('tathlumBait'),true);
 assert.equal(alpha[0],1);
 assert.equal(alpha[1],0);
 assert.ok(alpha[2]>0&&alpha[2]<1);
 assert.deepEqual(samples,[[0],[0,2],[0,1,2]]);
 assert.deepEqual(visible().map(g=>[g.x,g.y,g.fallenSlot]),[[270,168,0],[328,151,1],[385,173,2]]);
 assert.deepEqual([...w.TathlumHunt.roster()],['freya']);
});

test('the Nidal hunt counts three separate Freya duels and records the belt rune once',async()=>{
 const w=world(),replay=id=>w.replaySections().find(s=>s.id===id);
 const start=replay('tathlum-return');
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.scenes.menador_pass.points=[];
 w.scenes.egorian_court.points=[];
 w.COMBAT_IDLES={};
 w.DIALOGUE_FACE_CROPS={};
 w.SouthRoad={recover:()=>{}};
 w.units=[{id:'freya',x:328,y:216,dir:'up'}];
 w.epoch=0;
 w.reduce={matches:true};
 vm.runInContext(read('tathlum-hunt.js'),w);
 w.TathlumHunt.install();
 const step=async id=>assert.equal(await w.TathlumHunt.interact(id),true,id);
 await step('tathlumReturn');
 await step('tathlumReceiveOrders');
 await step('tathlumDepartNidal');
 assert.equal(w.scene,'gheistano_road');
 assert.equal(await w.TathlumHunt.interact('tathlumTrack'),false);
 assert.equal(await w.TathlumHunt.interact('tathlumSkirtPatrol'),false);
 await step('tathlumSpotPatrol');
 const border=checkpoint(w,{...replay('tathlum-cover'),quest:w.quest});
 w.quest=w.SaveFiles.decode(w.SaveFiles.encode(border)).quest;
 assert.equal(w.TathlumHunt.goal(),'Slip past the patrol under cover');
 await step('tathlumSkirtPatrol');
 assert.equal(w.scene,'nidal_hunt_village');
 const arrival=checkpoint(w,{...replay('tathlum-village'),quest:w.quest});
 const missingSighting=structuredClone(arrival);
 delete missingSighting.quest.tathlumPatrolSpotted;
 assert.throws(()=>w.SaveFiles.validate(missingSighting),/has not passed the Nidalese patrol/);
 delete missingSighting.quest.tathlumBorderReached;
 assert.equal(w.SaveFiles.validate(missingSighting).scene,'nidal_hunt_village');
 await step('tathlumThrall');
 await step('tathlumFollowThrall');
 assert.equal(w.scene,'nidal_giant_attack_site');
 assert.equal(await w.TathlumHunt.interact('tathlumTrack'),false);
 await step('tathlumExamineAttack');
 const trail=checkpoint(w,{...replay('tathlum-trail-found'),quest:w.quest});
 w.quest=w.SaveFiles.decode(w.SaveFiles.encode(trail)).quest;
 assert.equal(w.TathlumHunt.goal(),'Follow the tracks uphill');
 await step('tathlumTrack');
 const lair=checkpoint(w,{...replay('tathlum-bait'),quest:w.quest});
 delete lair.quest.tathlumAttackExamined;
 assert.throws(()=>w.SaveFiles.validate(lair),/has not picked up the cave-giant trail/);
 delete lair.quest.tathlumAttackReached;
 assert.equal(w.SaveFiles.validate(lair).scene,'nidal_giant_lair');
 await step('tathlumBait');
 assert.deepEqual([...w.TathlumHunt.roster()],['freya']);
 const capture=()=>w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('tathlum-duels'),quest:w.quest})));
 for(let i=1;i<=3;i++){
  await step('tathlumDuel');
  assert(w.TathlumHunt.isHuntBattle(w.battle.kind));
  assert.equal(w.battle.enemies.length,1);
  assert.equal(w.battle.enemies[0].name,'Cave Giant '+i);
  await w.TathlumHunt.afterBattle(w.battle.returnPosition);
  w.quest=capture().quest;
  assert.equal(w.quest.tathlumDuels,i);
 }
 assert.equal(await w.TathlumHunt.interact('tathlumDuel'),false);
 assert.equal(w.Inventory.items(w.quest,2).filter(item=>item.id==='championship_belt').length,1);
 await step('tathlumRunes');
 const saved=capture();
 assert.equal(saved.quest.tathlumHuntComplete,true);
 saved.quest.tathlumDuels=2;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid cave-giant duel progress/);
});

test('Dark Rain gates the skull behind the bargain and Reese’s solo hunt',async()=>{
 const w=world(),replay=id=>w.replaySections().find(s=>s.id===id);
 const start=replay('darkrain-road');
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.scenes.nidal_giant_lair.points=[];
 w.DIALOGUE_FACE_CROPS={};
 w.COMBAT_IDLES={};
 w.units=[{id:'reese',x:440,y:240,dir:'up'}];
 vm.runInContext(read('darkrain.js'),w);
 w.DarkRain.install();
 const step=async id=>assert.equal(await w.DarkRain.interact(id),true,id);
 await step('darkrainLeaveNidal');
 assert.equal(await w.DarkRain.interact('darkrainClimb'),false);
 await step('darkrainMeetMother');
 await step('darkrainClimb');
 await step('darkrainCold');
 assert.deepEqual([...w.DarkRain.roster()],['reese']);
 await step('darkrainHunt');
 assert(w.DarkRain.isBearBattle(w.battle.kind));
 assert.equal(await w.DarkRain.interact('darkrainReadSkull'),false);
 await w.DarkRain.afterBattle(w.battle.returnPosition);
 await step('darkrainMakeClothing');
 const capture=()=>w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('darkrain-jaws'),quest:w.quest})));
 w.quest=capture().quest;
 assert(w.Inventory.items(w.quest,2).some(item=>item.id==='polar_bear_carcass'));
 assert(w.Inventory.items(w.quest,2).some(item=>item.id==='polar_bear_winter_clothing'));
 assert.equal(w.DarkRain.goal(),'Inspect the frozen undead [0/2]');
 assert.equal(await w.DarkRain.interact('darkrainReadSkull'),false);
 await step('darkrainReadWights');
 w.quest=capture().quest;
 assert.equal(w.DarkRain.goal(),'Inspect the frozen undead [1/2]');
 assert.equal(await w.DarkRain.interact('darkrainReadWights'),false);
 await step('darkrainReadGiant');
 assert.equal(w.DarkRain.target().id,'darkrainReadSkull');
 await step('darkrainReadSkull');
 await step('darkrainThroughSkull');
 assert.equal(w.scene,'darkrain_skull_passage');
 const saved=w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('skadi-road'),quest:w.quest})));
 assert.equal(saved.quest.darkrainInsideSkull,true);
 assert.equal(saved.quest.darkrainComplete,undefined);
 const legacy={...saved,scene:'darkrain_skull_slope',position:{x:328,y:152},quest:{...saved.quest,darkrainComplete:true}};
 delete legacy.quest.darkrainInsideSkull;
 delete legacy.quest.darkrainGiantInspected;
 delete legacy.quest.darkrainWightsInspected;
 assert.equal(w.SaveFiles.validate(legacy).scene,'darkrain_skull_slope');
 saved.quest.darkrainPact=false;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid Dark Rain sequence/);
});

test('Skadi grants passage only after Freya completes all three arguments',async()=>{
 const w=world(),replay=id=>w.replaySections().find(s=>s.id===id);
 const start=replay('skadi-road'),answers=[0,1,0,2];
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.scenes.darkrain_skull_slope.points=[];
 w.scenes.darkrain_skull_passage.points=[];
 w.DIALOGUE_FACE_CROPS={};
 w.units=[{id:'freya',x:328,y:288,dir:'up'}];
 w.say=async(name,text,choices)=>{w.transcript.push({name,text});return choices?answers.shift():undefined;};
 const rolls=[];
 w.storyRoll=async(...args)=>rolls.push(args);
 vm.runInContext(read('skadi-parley.js'),w);
 w.SkadiParley.install();
 const step=async id=>assert.equal(await w.SkadiParley.interact(id),true,id);
 await step('skadiCrossFromSkull');
 assert.equal(w.scene,'frost_giant_yard');
 assert.equal(w.quest.darkrainComplete,true);
 assert.equal(await w.SkadiParley.interact('skadiParley'),false);
 await step('skadiScout');
 await step('skadiCover');
 assert.deepEqual([...w.SkadiParley.roster()],['freya','jamal','reese']);
 assert.equal(await w.SkadiParley.interact('skadiParley'),false);
 assert.equal(w.SkadiParley.target().id,'skadiApproach');
 const afterCover=checkpoint(w,{...replay('skadi-meet'),quest:w.quest});
 w.quest=w.SaveFiles.decode(w.SaveFiles.encode(afterCover)).quest;
 await step('skadiApproach');
 await step('skadiParley');
 await step('skadiArgument1');
 assert.equal(w.SkadiParley.target().id,'skadiArgument1');
 await step('skadiArgument1');
 const capture=()=>w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('skadi-feast'),quest:w.quest})));
 w.quest=capture().quest;
 assert.equal(w.quest.skadiArguments,1);
 assert.equal(w.SkadiParley.npcs()[1].id,'skadi_guest_one');
 await step('skadiArgument2');
 w.quest=capture().quest;
 assert.equal(w.quest.skadiArguments,2);
 assert.equal(w.SkadiParley.npcs()[1].id,'skadi_guest_one_late');
 assert.equal(w.SkadiParley.npcs()[2].id,'skadi_guest_two_late');
 w.reduce={matches:false};
 assert.notEqual(w.SkadiParley.feastPose({id:'jamal'},.5).tilt,0);
 assert.equal(w.SkadiParley.feastPose({id:'freya'},.5),null);
 w.reduce.matches=true;
 assert.equal(w.SkadiParley.feastPose({id:'jamal'},.5),null);
 await step('skadiArgument3');
 assert.equal(rolls[0][1],20);
 await step('skadiTerms');
 const saved=capture();
 assert(saved.quest.skadiComplete);
 assert(saved.quest.skadiApproached);
 assert(w.Inventory.items(saved.quest,2).some(item=>item.id==='skadi_cultural_items'));
 delete saved.quest.skadiApproached;
 assert.equal(w.SaveFiles.validate(saved).scene,'frost_giant_hall');
 saved.quest.skadiArguments=2;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid Skadi negotiation progress/);
});

test('Molthune consumes the bear distraction and gates Violetta’s rescue behind the escape',async()=>{
 const w=world(),replay=id=>w.replaySections().find(s=>s.id===id);
 const start=replay('molthune-road');
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.scenes.frost_giant_hall.points=[];
 w.DIALOGUE_FACE_CROPS={};
 w.epoch=1;
 w.reduce={matches:true};
 w.delay=async()=>{};
 w.units=[{id:'reese',x:408,y:248,dir:'up'}];
 const rolls=[];
 w.storyRoll=async(...args)=>rolls.push(args);
 const sounds=[];
 w.GameAudio={effect:kind=>sounds.push(kind)};
 vm.runInContext(read('molthune-coffin.js'),w);
 w.MolthuneCoffin.install();
 const step=async id=>assert.equal(await w.MolthuneCoffin.interact(id),true,id);
 await step('molthuneDepart');
 assert.deepEqual([...w.MolthuneCoffin.roster()],['reese']);
 assert.equal(await w.MolthuneCoffin.interact('molthuneLift'),false);
 let scoutClock=0;
 w.reduce.matches=false;
 w.performance.now=()=>scoutClock;
 w.art['molthune-remorhaz-v1.png']={width:175,height:100};
 w.delay=async duration=>{
  if(duration===230)return;
  assert.equal(duration,1050);
  scoutClock+=duration/2;
  const reese=w.units[0];
  const pose=w.MolthuneCoffin.scoutPose(reese);
  assert(pose.x<reese.x&&pose.y>reese.y&&pose.step);
  const draws=[];
  w.MolthuneCoffin.effects({drawImage:(...args)=>draws.push(args)},0);
  assert(draws[0][2]+draws[0][4]>176);
  w.reduce.matches=true;
  assert.equal(w.MolthuneCoffin.scoutPose(reese).step,false);
  draws.length=0;
  w.MolthuneCoffin.effects({drawImage:(...args)=>draws.push(args)},0);
  assert.equal(draws[0][2]+draws[0][4],176);
 };
 const formations=[];
 const seed=w.seedParty;
 w.seedParty=(...args)=>{formations.push({args,roster:[...w.MolthuneCoffin.roster()]});seed(...args);};
 await step('molthuneScout');
 assert.deepEqual(sounds,['growl']);
 assert.equal(rolls[0][1],2);
 assert.deepEqual(formations.map(f=>f.args),[[328,312,'up'],[328,312,'up']]);
 assert.deepEqual(formations[0].roster,['reese']);
 assert(formations[1].roster.includes('draymus'));
 assert.equal(w.MolthuneCoffin.scoutPose({id:'reese'}),null);
 const rejoined=checkpoint(w,{...replay('molthune-bait'),quest:w.quest});
 assert.deepEqual({...w.SaveFiles.decode(w.SaveFiles.encode(rejoined)).position},{x:328,y:312});
 w.delay=async()=>{};
 await step('molthuneBait');
 const items=()=>w.Inventory.items(w.quest,2).map(item=>item.id);
 assert(!items().includes('polar_bear_carcass'));
 await step('molthuneLift');
 assert(items().includes('nidal_travel_coffin'));
 const cast=[['freya',376,312],['jamal',360,264],['jason',344,328],['draymus',328,280],['reese',392,264]]
  .map(([id,x,y])=>({id,x,y,dir:'left'}));
 w.units=structuredClone(cast);
 w.art['molthune-coffin-v1.png']={width:54,height:40};
 const cargo=[],g={drawImage:(...args)=>cargo.push(args)};
 w.MolthuneCoffin.effects(g,0);
 assert.equal(cargo.length,0,'the lifted coffin no longer draws behind the company');
 w.MolthuneCoffin.drawCarry(g);
 assert.equal(cargo.length,1);
 assert(cargo[0][1]<cast[0].x&&cargo[0][1]+cargo[0][3]>cast[0].x);
 assert.equal(cargo[0][2]+cargo[0][4],cast[0].y-2);
 w.reduce.matches=false;
 let breachClock=0;
 w.performance.now=()=>breachClock;
 w.delay=async duration=>{
  if(duration===880){
   w.reduce.matches=false;
   breachClock=duration;
   return;
  }
  assert.equal(duration,2200);
  breachClock=duration*.25;
  const emerging=w.MolthuneCoffin.npcs();
  assert.equal(emerging.length,1);
  assert.equal(emerging[0].id,'molthune_wight');
  assert(emerging[0].height<83);
  assert(!w.quest.molthuneBreach);
  breachClock=duration*.65;
  const escaping=w.MolthuneCoffin.npcs().find(n=>n.id==='pavel_unknown');
  assert(escaping.x>347&&escaping.x<456&&escaping.y>200&&escaping.y<305);
  const posed=w.units.map(u=>w.MolthuneCoffin.scoutPose(u)||u);
  assert(posed.every(u=>Math.hypot(u.x-escaping.x,u.y-escaping.y)>30));
  assert(posed[2].x>=288&&posed[2].y<400,'Jason steps within the narrow pass');
  cargo.length=0;
  w.MolthuneCoffin.drawCarry(g);
  assert.equal(cargo.length,0,'the dropped coffin has returned to the snow layer');
  w.reduce.matches=true;
  const still=w.MolthuneCoffin.npcs().find(n=>n.id==='pavel_unknown');
  assert.deepEqual([still.x,still.y],[456,200]);
  assert(w.units.every(u=>w.MolthuneCoffin.scoutPose(u)===null));
  assert.deepEqual(w.units,cast);
 };
 await step('molthuneBreach');
 assert.deepEqual(sounds,['growl','gate-draw','coffin']);
 w.delay=async()=>{};
 assert(!items().includes('nidal_travel_coffin'));
 const escapedCoffin=w.MolthuneCoffin.npcs().find(n=>n.id==='pavel_unknown');
 assert.deepEqual([escapedCoffin.x,escapedCoffin.y],[456,200]);
 assert.equal(await w.MolthuneCoffin.interact('molthuneFlyOut'),false);
 await step('molthuneEscape');
 assert.equal(w.scene,'molthune_remorhaz_slope');
 const takeoff=checkpoint(w,{...replay('molthune-fly-out'),quest:w.quest});
 const legacyPosition={...takeoff,position:{x:488,y:168}};
 assert.deepEqual({...w.SaveFiles.validate(legacyPosition).position},{x:456,y:168});
 w.quest=w.SaveFiles.decode(w.SaveFiles.encode(takeoff)).quest;
 assert.equal(w.MolthuneCoffin.target().id,'molthuneFlyOut');
 assert.equal(w.MolthuneCoffin.flightPose(w.units[0]),null);
 w.reduce.matches=false;
 let now=0;
 w.performance.now=()=>now;
 w.delay=async duration=>{
  now=duration/2;
  assert(w.MolthuneCoffin.flightPose(w.units[0]).y<0);
  const woman=w.MolthuneCoffin.npcs().find(n=>n.id==='pavel_unknown');
  assert.deepEqual([woman.x,woman.y],[352,355]);
  const takeoff=w.MolthuneCoffin.flightPose(woman);
  assert(takeoff.y<0);
  assert(takeoff.x>w.MolthuneCoffin.flightPose(w.units[0]).x,'bank right when Jason occupies the left side');
  assert.deepEqual(w.units,cast);
  assert.equal(w.MolthuneCoffin.flightPose({id:'molthune_wight'}),null);
  w.reduce.matches=true;
  assert.equal(w.MolthuneCoffin.flightPose(w.units[0]),null);
 };
 await step('molthuneFlyOut');
 const capture=()=>w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('molthune-violetta'),quest:w.quest})));
 w.quest=capture().quest;
 await step('molthuneMeetVioletta');
 assert(w.MolthuneCoffin.npcs().some(n=>n.id==='violetta'));
 await step('molthunePapers');
 const saved=capture();
 assert.equal(saved.quest.molthuneComplete,true);
 assert.equal(saved.quest.molthuneFlightReady,true);
 delete saved.quest.molthuneFlightReady;
 assert.equal(w.SaveFiles.validate(saved).scene,'molthune_waystation');
 saved.quest.molthuneBaitSet=false;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid Molthune sequence/);
});

test('the Nidal cutaway and Dinyar scouting keep the two rosters separate across checkpoints',async()=>{
 const w=world(),replay=id=>w.replaySections().find(section=>section.id===id);
 const start=replay('dinyar-split');
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.scenes[start.scene].points=[];
 w.COMBAT_IDLES={};
 vm.runInContext(read('dinyar-recon.js'),w);
 w.DinyarRecon.install();
 const step=async id=>assert.equal(await w.DinyarRecon.interact(id),true,id);
 const capture=id=>w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay(id),quest:w.quest})));
 assert.equal(w.DinyarRecon.target().id,'dinyarSplit');
 w.reduce={matches:false};
 w.epoch=1;
 let clock=0;
 w.performance.now=()=>clock;
 const effects=[];
 w.GameAudio={effect:sound=>effects.push(sound)};
 w.delay=async duration=>{
  clock+=duration*.65;
  assert.equal(w.scene,'molthune_waystation');
  assert(!w.quest.nidalOperationSought);
  assert(w.DinyarRecon.departurePose({id:'draymus'}).opacity<1);
  assert(w.DinyarRecon.departurePose({id:'violetta'}).opacity<1);
  assert(w.DinyarRecon.departurePose({id:'corrine'}).opacity<1);
  assert.equal(w.DinyarRecon.departurePose({id:'freya'}),null);
 };
 await step('dinyarSplit');
 assert.deepEqual(effects,['spell']);
 assert.equal(w.DinyarRecon.departurePose({id:'draymus'}),null);
 assert.deepEqual([...w.DinyarRecon.roster()],['draymus']);
 assert.deepEqual(w.DinyarRecon.npcs().map(n=>n.id).join(','),'violetta,corrine');
 w.quest=capture('dinyar-nidal').quest;
 const history=()=>w.Progression.history(w.quest,w.Progression.migrate(w.quest));
 assert.match(w.DinyarRecon.parallelObjective(),/Freya.*Dinyar/);
 assert(history().some(row=>row.includes('Draymus’s brain')));
 assert(!history().some(row=>row.includes('operation remains pending')));
 await step('nidalConsult');
 w.quest=capture('dinyar-view').quest;
 assert.deepEqual([...w.DinyarRecon.roster()],['freya','jamal','reese','jason']);
 assert.match(w.DinyarRecon.parallelObjective(),/Nidal.*find a physician/);
 assert(history().some(row=>row.includes('operation remains pending')));
 assert.equal(await w.DinyarRecon.interact('dinyarPostern'),false);
 await step('dinyarView');
 const rolls=[];
 w.storyRoll=async(...args)=>rolls.push(args);
 w.units=[{id:'freya',x:232,y:248,dir:'left'}];
 assert.equal(w.DinyarRecon.canSensePostern(),false);
 w.units[0].x=216;
 assert.equal(w.DinyarRecon.canSensePostern(),true);
 await w.DinyarRecon.sensePostern();
 w.quest=capture('dinyar-postern').quest;
 assert(w.quest.dinyarBeltHintSeen);
 assert(!w.quest.dinyarEntranceFound);
 assert.equal(w.DinyarRecon.canSensePostern(),false);
 assert.equal(rolls[0][2],5);
 await step('dinyarPostern');
 assert.equal(rolls.length,1);
 w.quest=capture('dinyar-plan').quest;
 await step('dinyarPlan');
 const saved=capture('dinyar-plan');
 assert(saved.quest.dinyarReconComplete);
 assert.equal(w.DinyarRecon.target().id,'dinyarOpenPostern');
 saved.quest.dinyarEntranceFound=false;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid Dinyar scouting sequence/);
});

test('Dinyar’s fights gate the search, crossing, and gold dragon trophy',async()=>{
 const w=world(),replay=id=>w.replaySections().find(section=>section.id===id);
 const start=replay('dinyar-descent');
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.scenes.molthune_waystation.points=[];
 w.COMBAT_IDLES={};
 w.STATS.fastness_paladin={hp:26};
 w.STATS.kantaria_guard={hp:14};
 w.units=[{id:'freya',x:328,y:248,dir:'up'}];
 vm.runInContext(read('dinyar-recon.js'),w);
 vm.runInContext(read('enemy-tactics.js'),w);
 w.DinyarRecon.install();
 const step=async id=>assert.equal(await w.DinyarRecon.interact(id),true,id);
 const items=()=>w.Inventory.items(w.quest,2).map(item=>item.id);
 const capture=id=>w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay(id),quest:w.quest})));
 w.epoch=1;
 w.reduce={matches:false};
 w.delay=async()=>assert(!w.quest.dinyarPosternOpen);
 assert.equal(await w.DinyarRecon.interact('dinyarDescend'),false);
 await step('dinyarOpenPostern');
 const opened=capture('dinyar-open-postern');
 w.quest=opened.quest;
 assert(opened.quest.dinyarPosternOpen);
 assert.equal(w.DinyarRecon.target().id,'dinyarDescend');
 await step('dinyarDescend');
 const legacy=capture('dinyar-watch');
 delete legacy.quest.dinyarPosternOpen;
 assert.equal(w.SaveFiles.validate(legacy).scene,'dinyar_lower_works');
 assert.equal(await w.DinyarRecon.interact('dinyarCells'),false);
 await step('dinyarWatch');
 assert.deepEqual([...w.battle.enemies].map(enemy=>enemy.id),['fastness_paladin','kantaria_guard']);
 assert.deepEqual([...w.battle.enemies].map(enemy=>enemy.shortName),['Paladin','Guard']);
 assert.equal(capture('dinyar-watch').quest.dinyarWatchCleared,undefined);
 await w.DinyarRecon.afterBattle(w.battle.kind,w.battle.returnPosition);
 assert.deepEqual(Array.from(w.DinyarRecon.points(),p=>p.id),['dinyarCells','dinyarCellsEast']);
 w.units=[{id:'freya',x:456,y:184,dir:'up'}];
 assert(w.DinyarRecon.visibleCellDoors().includes(588));
 assert(!w.DinyarRecon.visibleCellDoors().includes(48));
 w.hp.freya=0;
 assert.equal(w.DinyarRecon.visibleCellDoors().length,0);
 w.hp.freya=44;
 await step('dinyarCellsEast');
 assert(w.transcript.some(line=>line.name==='freya'&&line.text.includes('past the bars')));
 await step('dinyarClimb');
 w.units=[{id:'freya',x:328,y:256,dir:'up'}];
 await step('dinyarDragon');
 const dragon=w.battle.enemies[0];
 assert.equal(dragon.id,'parnoneryx');
 w.EnemyTactics.plan([dragon],w.units,w.hp,w.STATS,2);
 assert.equal(dragon.intent.move,'Fire breath');
 assert.equal(dragon.intent.physical,false);
 assert(!items().includes('parnoneryx_head'));
 assert.equal(w.DinyarRecon.npcs()[0].id,'parnoneryx');
 await w.DinyarRecon.afterBattle(w.battle.kind,w.battle.returnPosition);
 w.quest=capture('dinyar-trophy').quest;
 assert(!items().includes('parnoneryx_head'));
 const fallen=w.DinyarRecon.npcs()[0];
 assert.equal(w.FUTURE_NPCS[fallen.id].source,'parnoneryx-fallen-intact-v1.png');
 await step('dinyarTrophy');
 w.quest=capture('dinyar-trophy').quest;
 assert(w.quest.dinyarCleared);
 const recovered=w.DinyarRecon.npcs()[0];
 assert.equal(w.FUTURE_NPCS[recovered.id].source,'parnoneryx-fallen-after-recovery-v2.png');
 assert.deepEqual([recovered.x,recovered.y,recovered.height],[fallen.x,fallen.y,fallen.height]);
 assert.equal(items().filter(id=>id==='parnoneryx_head').length,1);
 assert.equal(await w.DinyarRecon.interact('dinyarTrophy'),false);
 await step('dinyarReturn');
 assert.deepEqual([...w.DinyarRecon.roster()],['freya']);
 assert.equal(await w.DinyarRecon.interact('westcrownDeployment'),false);
 assert.equal(await w.DinyarRecon.interact('dinyarDispatch'),false);
 await step('westcrownCommission');
 assert(items().includes('westcrown_orders'));
 w.quest=capture('dinyar-dispatch').quest;
 assert.equal(w.DinyarRecon.target().id,'westcrownDeployment');
 const skipDispatch=structuredClone(w.quest);
 w.journeyCard=async(name,text,commit)=>{w.transcript.push({name,text});commit();};
 await step('dinyarDispatch');
 assert.match(w.transcript.at(-1).text,/Scipio.*resurrection remains unresolved/);
 w.quest=capture('dinyar-dispatch').quest;
 assert.equal(w.quest.dinyarDispatchRead,true);
 assert.equal(await w.DinyarRecon.interact('dinyarDispatch'),false);
 w.quest=skipDispatch;
 await step('westcrownDeployment');
 const deployment=capture('westcrown-deployment');
 assert(deployment.quest.westcrownDeployed);
 deployment.quest.freyaFieldMarshal=false;
 assert.throws(()=>w.SaveFiles.validate(deployment),/Invalid Westcrown orders sequence/);
});

test('Bruce leaves the impact ring empty in the desktop opening, including reduced motion',()=>{
 const attacker={},blink={at:0,duration:1000,attacker},w=world();
 w.battle={blink};
 w.battlePosition=unit=>{assert.equal(unit,attacker);return {x:515,y:180};};
 vm.runInContext(read('ilnius-fountain.js'),w);
 function sample(t,reduced=false){
  w.performance.now=()=>t;
  w.reduce.matches=reduced;
  const result={};
  w.drawActor=(g,actor,height)=>{
   assert.equal(actor.id,'bruce');assert.equal(height,65);
   result.figure=[actor.x,actor.y,g.globalAlpha];
  };
  const g={save(){},restore(){},fillRect(){},beginPath(){},stroke(){},
   moveTo(x,y){result.from=[x,y];},
   quadraticCurveTo(cx,cy,x,y){result.to=[x,y];},
   ellipse(x,y){result.ring=[x,y];}};
  w.IlniusFountain.drawSupport(g);
  result.pose=w.IlniusFountain.openingPose(attacker);
  return result;
 }
 for(const reduced of [false,true]){
  const fading=sample(480,reduced),clear=sample(580,reduced),hit=sample(620,reduced);
  assert.deepEqual(fading.figure,[472,287,reduced?1:.35]);
  assert.deepEqual(clear.figure,[520,287,1]);
  assert.deepEqual(hit.figure,clear.figure);
  assert.equal(fading.ring,undefined);assert.equal(clear.ring,undefined);
  assert.deepEqual(hit.ring,[fading.figure[0],285]);
  assert.deepEqual([hit.pose.dx,hit.pose.dy],reduced?[0,0]:[-24,46]);
  assert.deepEqual(hit.from,reduced?undefined:[457,166]);
  assert.deepEqual(hit.to,reduced?undefined:[472,283]);
 }
});

test('St. Ilnius stages Bruce’s Blink and gates the inner entrance on all five statues',async()=>{
 const w=world(),replay=id=>w.replaySections().find(section=>section.id===id);
 const start=replay('ilnius-cutaway');
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.scenes[start.scene].points=[];
 w.COMBAT_IDLES={};
 w.DIALOGUE_FACE_CROPS={};
 w.units=[{id:'jamal',x:328,y:240,dir:'up'}];
 w.reduce={matches:true};
 w.epoch=1;
 w.delay=async()=>{};
 vm.runInContext(read('ilnius-fountain.js'),w);
 w.IlniusFountain.install();
 const step=async id=>assert.equal(await w.IlniusFountain.interact(id),true,id);
 const capture=id=>w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay(id),quest:w.quest})));
 await step('ilniusCutaway');
 assert.deepEqual([...w.IlniusFountain.roster()],['jamal','jason','reese','draymus']);
 assert(w.IlniusFountain.npcs().some(npc=>npc.id==='bruce'));
 await step('ilniusMeetBruce');
 await step('ilniusCross');
 assert.equal(await w.IlniusFountain.interact('ilniusWard'),false);
 await step('ilniusWake');
 assert.equal(w.battle.enemies.length,5);
 assert(w.battle.enemies.every(enemy=>enemy.id==='ilnius_archon_statue'));
 assert.deepEqual(Array.from(w.battle.enemies,enemy=>enemy.shortName),['Statue 1','Statue 2','Statue 3','Statue 4','Statue 5']);
 const opening=w.battle,originalHp={...w.hp};
 w.battlePosition=()=>({x:515,y:180});
 const openingSounds=[];
 w.GameAudio={effect:sound=>openingSounds.push(sound)};
 let beat=0;
 w.delay=async()=>{
  if(beat++===0){
   assert.equal(w.IlniusFountain.openingPose(opening.enemies[3]).frame,1);
   assert.equal(w.IlniusFountain.openingPose(opening.enemies[1]),null);
  }
 };
 await w.IlniusFountain.openingStrike(opening);
 assert(w.transcript.some(line=>/Bruce casts Blink/.test(line.text)));
 assert.deepEqual(openingSounds,['hit']);
 assert.deepEqual(w.hp,originalHp);
 assert(!opening.blink);
 await w.IlniusFountain.afterBattle(w.battle.kind,w.battle.returnPosition);
 w.quest=capture('ilnius-ward').quest;
 await step('ilniusWard');
 const saved=capture('ilnius-ward');
 assert(saved.quest.ilniusWardChecked);
 saved.quest.ilniusStatuesCleared=false;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid St. Ilnius sequence/);
 w.SouthRoad={recover:()=>{}};
 const sounds=[];
 w.GameAudio={effect:sound=>sounds.push(sound)};
 await step('ilniusEnterTemple');
 assert.equal(await w.IlniusFountain.interact('ilniusRite'),false);
 await step('ilniusPaladin');
 assert.equal(w.battle.enemies[0].id,'ilnius_sylvestra');
 assert.equal(w.battle.enemies[0].resolve,true);
 let now=0,midpoint;
 w.performance.now=()=>now;
 w.seedParty=()=>w.units=[{id:'jamal',x:328,y:248,dir:'up'},{id:'jason',x:328,y:280,dir:'up'}];
 w.delay=async ms=>{now+=ms;midpoint?.();};
 midpoint=()=>{
  if(now!==234)return;
  assert(!w.quest.ilniusPaladinSlain);
  assert.equal(w.IlniusFountain.npcs()[0].pose,'prone');
  assert.equal(w.IlniusFountain.stagePose(w.units[0]).x,304);
 };
 await w.IlniusFountain.afterBattle(w.battle.kind,w.battle.returnPosition);
 assert.deepEqual(sounds,['hit']);
 assert.equal(w.IlniusFountain.stagePose(w.units[0]),w.units[0]);
 assert(w.transcript.some(line=>/J’Mal closes the distance/.test(line.text)));
 w.quest=capture('ilnius-rite').quest;
 midpoint=()=>{
  if(now!==684)return;
  assert(!w.quest.ilniusDefiled);
  assert.equal(w.IlniusFountain.stagePose(w.units[1]).x,368);
 };
 await step('ilniusRite');
 assert.deepEqual(sounds,['hit','basin']);
 assert.equal(w.IlniusFountain.stagePose(w.units[1]),w.units[1]);
 assert.match(w.Inventory.items(w.quest,2).find(item=>item.id==='parnoneryx_head').description,/Jason used/);
 await step('ilniusLibrary');
 assert(capture('ilnius-library').quest.ilniusTempleComplete);
});

test('Barleybridge uses El Guapo’s solo roster and gates the scout report',async()=>{
 const w=world(),replay=id=>w.replaySections().find(section=>section.id===id);
 const start=replay('barleybridge-cutaway');
 w.scene=start.scene;
 w.quest=structuredClone(start.quest);
 w.scenes[start.scene].points=[];
 vm.runInContext(read('barleybridge-scout.js'),w);
 w.BarleybridgeScout.install();
 const step=async id=>assert.equal(await w.BarleybridgeScout.interact(id),true,id);
 await step('barleybridgeCutaway');
 assert.deepEqual([...w.BarleybridgeScout.roster()],['guapo']);
 assert.equal(await w.BarleybridgeScout.interact('barleybridgeReport'),false);
 await step('barleybridgeBridge');
 await step('barleybridgeGate');
 const capture=()=>w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('barleybridge-report'),quest:w.quest})));
 w.quest=capture().quest;
 await step('barleybridgeReport');
 const saved=capture();
 assert(saved.quest.barleybridgeScoutComplete);
 assert.equal(w.BarleybridgeScout.target().id,'barleybridgePlan');
 await step('barleybridgePlan');
 const plans=w.transcript.filter(line=>line.name.startsWith('Tathlum Plan'));
 assert.deepEqual(plans.map(line=>line.name),['Tathlum Plan · Barleybridge','Tathlum Plan · Warlock Island','Tathlum Plan · Egorian']);
 assert.match(plans[0].text,/outcome at Barleybridge remains unknown/);
 assert.match(plans[1].text,/After St. Ilnius.*last component/);
 assert.match(plans[2].text,/intends to bring/);
 assert.match(plans[2].text,/Current quest.*Planning maps.*scout’s approach/);
 assert(w.quest.barleybridgePlanReviewed);
 w.quest=capture().quest;
 assert.equal(w.BarleybridgeScout.target().id,'guapoInvite');
 assert.deepEqual([...w.BarleybridgeScout.roster()],['guapo']);
 await step('guapoInvite');
 assert.equal(w.scene,'guapo_party_boat');
 assert.deepEqual([...w.BarleybridgeScout.roster()],['guapo','freya','jamal','jason','draymus','reese']);
 const boatSave=()=>w.SaveFiles.decode(w.SaveFiles.encode(checkpoint(w,{...replay('guapo-banquet'),quest:w.quest})));
 assert(boatSave().quest.barleybridgePlanReviewed);
 assert.equal(w.BarleybridgeScout.target().id,'guapoBanquet');
 const outroFlow=[];
 w.journeyCard=async(name,text,_commit,art,options)=>{
  w.transcript.push({name,text});
  outroFlow.push([name,art,options?.outro]);
 };
 w.save=()=>{
  assert(w.quest.guapoBanquetComplete);
  outroFlow.push(['Saved']);
 };
 w.TitleScreen={show:menu=>{
  assert(menu);
  outroFlow.push(['Main menu']);
 }};
 await step('guapoBanquet');
 assert.deepEqual(outroFlow,[
  ['To be continued…',undefined,undefined],
  ['Hell’s Vengeance','guapo-banquet-outro-v1.png',true],
  ['Saved'],
  ['Main menu']
 ]);
 w.quest=boatSave().quest;
 assert(w.quest.guapoBanquetComplete);
 assert.equal(w.BarleybridgeScout.target(),null);
 assert.match(w.BarleybridgeScout.goal(),/To be continued/);
 assert(w.transcript.some(line=>line.name==='To be continued…'&&line.text.includes('end of the recorded campaign')));
 saved.quest.barleybridgeGateSeen=false;
 assert.throws(()=>w.SaveFiles.validate(saved),/Invalid Barleybridge scouting sequence/);
});

test('the two ends of Cimri’s flank cut stay separate through contact in both layouts',()=>{
 const w=world(),actor={id:'cimri'},target={id:'allamar'};
 function paint(p,from,to,low=false,who=actor){
  w.CombatArt={phase:()=>p};
  w.battlePosition=u=>u===actor?from:to;
  w.reduce.matches=low;
  const lines=[];
  const g={save(){},restore(){},beginPath(){},stroke(){},moveTo(x,y){lines.push([x,y]);},lineTo(x,y){lines.at(-1).push(x,y);}};
  const handled=w.ChurchArc.effect(g,{actor:who,target,type:'attack',hit:true});
  assert.equal(handled,who===actor);
  return lines;
 }
 for(const [a,b,y,h] of [[261,100,160,110],[223,247,160,110],[196,380,180,104],[196,590,180,96]]){
  const sample=(p,low,who)=>paint(p,{x:a,y:216},{x:b,y,height:h},low,who);
  assert.deepEqual(sample(.33),[]);
  assert.deepEqual(sample(.85),[]);
  assert.deepEqual(sample(.62,false,{id:'kuribu'}),[]);
  const contact=sample(.62),cy=Math.round(y-h*.55);
  assert.ok(contact.some(([, ,x,y])=>x===b&&y===cy));
  assert.deepEqual(sample(.03,true),contact);
  assert.deepEqual(sample(.96,true),contact);
  for(let i=34;i<83;i++)for(const [x1,y1,x2,y2] of sample(i/100)){
   assert.ok(Math.hypot(x2-x1,y2-y1)<32);
   if(y1>160)assert.ok(Math.sign(x1-a)===Math.sign(b-a)&&y2>=170,'Cimri leads from her reaching hand');
   else assert.ok(Math.abs(x1-b)<=36&&Math.abs(x2-b)<=36&&y2<=154,'impact stays on the selected foe');
  }
 }
});
