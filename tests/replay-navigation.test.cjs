'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');

// Load the real campaign modules in order. Do not run the browser's animation
// loop, load any textures or access the player's storage.
function campaign(listeners={},protocol='https:'){
 const nodes={};
 const node=()=>({
  classList:{add(){},remove(){},toggle(){},contains(){return false;}},dataset:{},style:{},
  getContext:()=>({}),addEventListener(){},replaceChildren(){},setAttribute(){},
  focus(){},append(){},querySelector:node,querySelectorAll:()=>[]
 });
 const world={structuredClone,console,location:{protocol},document:{documentElement:node(),body:node(),addEventListener(type,fn){listeners[type]=fn;},
  createElement:node,getElementById:id=>nodes[id]??=node(),querySelectorAll:()=>[],querySelector:node},
  addEventListener(){},localStorage:{getItem:()=>null},performance:{now:()=>0},
  matchMedia:()=>({matches:false}),setTimeout,clearTimeout};
 world.window=world;
 vm.createContext(world);
 for(const [,file] of read('index.html').matchAll(/<script src="([^"]+)"/g)){
  const source=read(file);
  if(file==='art-test/chapter-engine.js'){
   const end=source.indexOf('installSectionReplay();');
   assert.ok(end>0);
   vm.runInContext(source.slice(0,end),world,{filename:file});
   break;
  }
  vm.runInContext(source,world,{filename:file});
 }
 return world;
}

function inspect(section){
 const checkpoint=replayCheckpoint(section);
 ({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=SaveFiles.decode(SaveFiles.encode(checkpoint)));
 applyProgression();
 seedParty(checkpoint.position.x,checkpoint.position.y);
 updateObjective();
 const guide=QuestGuide.current(),targets=guide.targets??(guide.target?[guide.target]:[]);
 const errors=[];
 if(!guide.text||!targets.length)errors.push('Missing objective or marker');
 const occupied=new Set();
 for(const u of units){
  const tile=cell(u.x,u.y);
  if(!passable(...tile)||occupied.has(tile.join()))errors.push('Blocked spawn '+u.id+' at '+tile);
  occupied.add(tile.join());
 }
 // Walk the connected component and check the actual winner of nearest-point
 // selection. A reachable marker can still be masked by another prompt.
 const points=visiblePoints(),pending=new Set([...targets,...points].map(p=>p.id));
 const start=cell(units[0].x,units[0].y),queue=[start],seen=new Set([start.join()]);
 for(let i=0;i<queue.length&&pending.size;i++){
  const [gx,gy]=queue[i],x=gx*T+8,y=gy*T+8;
  if(points.some(p=>pending.has(p.id)&&interactionDistance(x,y,p)<INTERACTION_RADIUS)){
   pending.delete(nearPoint(x,y)?.id);
  }
  for(const [dx,dy] of Object.values(DIR)){
   const next=[gx+dx,gy+dy],key=next.join();
   if(seen.has(key))continue;
   seen.add(key);
   if(passable(...next))queue.push(next);
  }
 }
 if(pending.size)errors.push('Unreachable prompts '+[...pending].join(', '));
 return errors;
}

test('fresh mid-story saves load their own maps and shared cast without replaying previous downloads',async()=>{
 for(const stage of [3,4,5]){
  const world=campaign(),requests=[];
  world.Image=class{
   set src(url){requests.push(url);this.url=url;queueMicrotask(()=>this.onload?.());}
  };
  const verify=vm.runInContext(`(async stage=>{
   lead='freya';
   if(!await prepareCampaign(stage))throw Error('Preparation failed');
   const missing=[],sections=replaySections().map(replayCheckpoint).filter(s=>artStage(s)===stage);
   for(const s of sections){
    ({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=s);
    if(!fieldBackdrop())missing.push(scene);
   }
   const actors={
    3:['court_ranger','fastness_archon','razelago_revealed'],
    4:['fex','south_road_knight','oppian','zara','razelago_revealed','fastness_paladin','kantaria_guard'],
    5:['kantaria_guard','egorian_bodyguard','bob','zara','freya_geitta','jason_disguised']
   };
   for(const id of actors[stage]){
    const source=FUTURE_NPCS[id]?.source||COMBAT_IDLES[id]?.src||LORE_CAST[id]?.src;
    if(!art[source])missing.push(id);
   }
   const groups={
    3:[SUBDUED,FALLEN_PATROL,FALLEN_ARMORY,FALLEN_WARDENS],
    4:[FALLEN_ADVERSARIES,FALLEN_ROAD,FALLEN_WILDS,FALLEN_GLADE,WHISPERWOOD_WEBS],
    5:[FALLEN_ADVERSARIES,FALLEN_PATROL,FALLEN_WILDS,GRAY_MEN_RETREAT]
   };
   for(const sheet of [FALLEN_DEFENDERS,FALLEN_CROSSINGS,...groups[stage]])if(!art[sheet.src])missing.push(sheet.src);
   if(!art['reese-portrait'])missing.push('Reese');
   if(stage===5&&(!art.egorian_court||art.egorian_sting_hall!==art.egorian_court||!art.remesiana||!art.egorian_hotel_barato))missing.push('return maps');
   return {missing,count:sections.length,loaded:[...loadedArtStages]};
  })`,world);
  const {missing,count,loaded}=await verify(stage);
  assert.ok(count>100);
  assert.deepEqual([...missing],[]);
  assert.deepEqual([...loaded],[0,stage]);
  assert(!requests.includes('art-test/ship-deck-foreground.png'));
  assert(!requests.includes('art-test/longacre-square.png'));
  if(stage>3)assert(!requests.includes('art-test/fallen-wardens-v1.png'));
  if(stage>4)assert(!requests.includes('art-test/arego-inferno-gate-sealed-v1.png'));
  assert(await world.prepareCampaign(2),'earlier sections can still be replayed');
  assert(requests.includes('art-test/ship-deck-foreground.png'));
  assert(requests.includes('art-test/longacre-square.png'));
  assert.equal(requests.length,new Set(requests).size);
 }
});

test('mid-story loads overlap independent maps and settle aliases only after their sources',async()=>{
 for(const [stage,first,peer,later] of [
  [3,'fort-estazano-v1.png','court-platforms-v1.png','valor-fastness-gate-v1.png'],
  [4,'egorian-court-v1.png','egorian-lantern-lane-v1.png','senara-waterfront-v1.png'],
  [5,'egorian-discharge-square-v1.png','egorian-fountain-v1.png','egorian-feud-salon-v1.png']
 ]){
  const world=campaign(),requests=[],held=new Map();
  world.console={error(){}};
  vm.runInContext('introOpen=true;TitleScreen.show=()=>{}',world);
  world.Image=class{
   removeAttribute(){}
   set src(url){
    const name=url.slice('art-test/'.length);
    requests.push(name);
    if((name===first||name===peer)&&!held.has(name))held.set(name,this);
    else queueMicrotask(()=>this.onload?.());
   }
  };
  const attempt=world.prepareCampaign(stage,false,true);
  await new Promise(resolve=>setImmediate(resolve));
  assert.ok(held.has(first)&&held.has(peer),'independent maps start together');
  assert.ok(!requests.includes(later),'a pending group blocks the next group');
  held.get(first).onerror();
  assert.equal(await attempt,false);
  assert.equal(held.get(peer).onload,null,'a stalled sibling is released for retry');
  assert.equal(vm.runInContext('pendingImages.size',world),0);
  assert.deepEqual([...vm.runInContext('[...loadedArtStages]',world)],[0]);
  assert.ok(!requests.includes(later));
  assert.equal(await world.prepareCampaign(stage,false,true),true);
  assert.ok(requests.includes(later));
  for(const name of [first,peer])assert.equal(requests.filter(s=>s===name).length,2);
  assert.equal(requests.filter(s=>s==='kintargo-map.png').length,1,'completed assets stay cached');
  if(stage===4)assert.ok(vm.runInContext(`art.egorian_court&&art.egorian_inquiry===art.egorian_court&&
   art.senara_party===art.senara_fex_villa&&art.senara_patrolled_quay===art.senara_waterfront&&
   art.senara_daggers_return===art.senara_daggers_hideout&&art.senara_locked_quay===art.senara_patrolled_quay`,world));
 }
});

test('every recorded replay round-trips with a clear party formation, quest marker and selectable prompts',()=>{
 const world=campaign(),check=vm.runInContext('('+inspect+')',world),sections=world.replaySections();
 assert.ok(sections.length>=496);
 const errors=sections.flatMap(section=>{
  try{return check(section).map(e=>section.id+' · '+e);}
  catch(e){return [section.id+' · '+e.message];}
 });
 assert.deepEqual([...errors],[]);
});

test('Pezzack keeps El Guapo in front for the authored ambush even with J’Mal as the preferred leader',()=>{
 const world=campaign();
 const actual=vm.runInContext("lead='jamal';scene='western_star_pezzack';quest={chapter2:true,voyagePezzackDawn:true};seedParty(328,216);[lead,...units.map(u=>u.id)]",world);
 assert.deepEqual([...actual],['jamal','guapo','jamal']);
});

test('the Pezzack pair can pause separately on their first step back toward the ship',()=>{
 const w=campaign(),read=body=>vm.runInContext(body,w);
 read("ready=true;introOpen=false;scene='western_star_pezzack';quest={chapter2:true,voyagePezzackDawn:true,voyagePezzackWon:true};lead='jamal'");
 for(const hz of [30,60]){
  read("seedParty(520,232,'down');beginWalkTap('up')");
  for(let i=0;i<hz/2;i++){
   read('update('+1/hz+')');
   assert.equal(read('Math.abs(units[0].x-units[1].x)>=24'),true);
  }
  assert.equal(read("units.map(u=>u.id).join(',')"),'guapo,jamal');
  assert.equal(read('units[0].x===520&&units[0].y===216&&units.every(u=>!u.step)'),true);
  assert.equal(read('lead'),'jamal');
 }
});

test('party hit and miss labels clear tall enemy intentions at each canvas scale',()=>{
 const world=campaign(),$=world.document.getElementById;
 const show=vm.runInContext("(i)=>{fx=[];flash(i<0?battle.enemies[0]:units[i],'MISS');return fx[0];}",world);
 vm.runInContext("units=['jamal','jason','reese','draymus'].map(id=>({id}));battle={kind:'ilnius_archons',turn:0,order:[{side:'enemy'}],enemies:Array.from({length:5},()=>({id:'ilnius_archon_statue'}))};",world);
 const panel=$('enemy-intents');
 for(const scale of [.5,1,1.5]){
  $('game').getBoundingClientRect=()=>({left:24,top:48,width:640*scale,height:480*scale});
  panel.getBoundingClientRect=()=>({right:24+227*scale,bottom:48+211*scale});
  panel.hidden=false;
  for(const i of [0,1]){
   const label=show(i);
   assert.ok(label.y-32>=211&&label.y<322,'readable from contact to fade');
   assert.equal(label.x,50+i*180);
  }
  assert.equal(show(2).y,214,'unobstructed third member keeps the original anchor');
  assert.equal(show(-1).y,166,'short statues keep their heads and the impact visible');
  panel.hidden=true;assert.equal(show(0).y,214);
  panel.hidden=false;panel.getBoundingClientRect=()=>({right:24+227*scale,bottom:48+158*scale});
  assert.equal(show(0).y,214,'short panel leaves the original anchor clear');
 }
});

test('desktop enemy feedback leaves the face clear and separates a quick second result',()=>{
 const world=campaign();
 const sample=vm.runInContext(`(count,id)=>{
  fx=[];units=[];
  battle={kind:'nicolo_gray_men',enemies:Array.from({length:count},()=>({id,hp:12}))};
  const target=battle.enemies[count-1],v=battlePosition(target);
  flash(target,'MISS');flash(target,'−6');
  return {v,first:fx[0],second:fx[1]};
 }`,world);
 for(const [count,id] of [[1,'parnoneryx'],[3,'gray_man'],[5,'ilnius_archon_statue']]){
  const {v,first,second}=sample(count,id);
  assert.equal(first.x,v.x);assert.equal(second.x,v.x);
  assert.ok(first.y-32>v.y-v.height+25,'full rise stays below the face');
  assert.ok(first.y-17>v.y-v.height*.55+8,'impact remains visible on contact');
  assert.ok(second.y-first.y>=20 && second.y<190,'second value clears the first and the party');
  assert.equal(first.life,.9);assert.equal(second.life,.9);
 }
});

test('the smoke readout counts rounds and never promises another one on the barge',()=>{
 const world=campaign(),read=src=>vm.runInContext(src,world),panel=world.document.getElementById('enemy-intents');
 const rows=[];
 panel.replaceChildren=()=>{rows.length=0;};
 panel.append=el=>rows.push(el.textContent);
 const show=src=>{read(src+';paintEnemyIntent()');return rows.join('\n');};
 read("units=[{id:'guapo'}];hp.guapo=20;battle={kind:'deputies',round:12,turn:0,smoke:2,enemies:[],order:[{side:'party',index:0,name:'El Guapo'}]}");
 assert.match(show(''),/^R12 El Guapo · SMOKE −4 2R/);
 assert.match(show('battle.smoke=1'),/SMOKE −4 1R/);
 assert.doesNotMatch(show('battle.smoke=0'),/SMOKE/);
 assert.match(show("battle.kind='bellflower_boarding';battle.round=1;battle.smoke=2"),/SMOKE −4 1R\nNEXT End of round\nHold one round/);
 assert.doesNotMatch(read("commandSummary('smoke','jamal')"),/and next/);
 assert.equal(read('battle.smoke'),2);
});

test('the boarding forecast shows the one-round hold and stops after the last eligible turn',()=>{
 const world=campaign(),read=src=>vm.runInContext(src,world),panel=world.document.getElementById('enemy-intents');
 const rows=[];
 panel.replaceChildren=()=>{rows.length=0;};
 panel.append=el=>rows.push(el.textContent);
 const show=src=>{read(src+';paintEnemyIntent()');return rows.join('\n');};
 read("units=[{id:'freya'},{id:'reese'}];hp={freya:20,reese:15};battle={kind:'bellflower_boarding',round:1,turn:0,"+
  "enemies:[{id:'bellflower_boarder',name:'Bellflower Rescuer 1',shortName:'Rescuer 1',hp:19}],"+
  "order:[{side:'party',index:0,name:'Freya'},{side:'enemy',index:0,name:'Bellflower Rescuer 1'},{side:'party',index:1,name:'Reese'}]};planEnemyRound()");
 const before=read('JSON.stringify([battle,hp])');
 assert.match(show(''),/NEXT Rescuer 1\nHold one round/);
 assert.equal(read('JSON.stringify([battle,hp])'),before);
 assert.match(show('battle.enemies[0].hp=0'),/NEXT Reese/);
 assert.match(show('hp.reese=0'),/NEXT End of round/);
 assert.match(show('hp.reese=5'),/NEXT Reese/);
 assert.match(show('battle.turn=2;battle.enemies[0].hp=19'),/NEXT End of round/);
 assert.match(show("battle.kind='western_star_boarding'"),/NEXT Freya/);
 assert.doesNotMatch(rows.join('\n'),/Hold one round/);
});

test('field hints follow the actual interaction, device and menu state',()=>{
 const world=campaign(),$=world.document.getElementById;
 const apply=source=>vm.runInContext(source+';updateFieldHUD()',world);
 const visible=id=>$(id).hidden===false;
 apply("ready=true;scene='street';quest={briefed:true};lead='jamal';seedParty(152,168)");
 assert.ok(visible('quest-task')&&visible('prompt')&&visible('pause-toggle'));
 assert.equal($('prompt-text').textContent,'Enter the Silver Star');
 assert.equal($('prompt-key').textContent,'E');
 assert.equal($('pause-key').textContent,'Esc');
 world.document.documentElement.classList.contains=name=>name==='handheld-display';
 apply('');
 assert.equal($('prompt-key').textContent,'A');
 assert.equal($('pause-key').textContent,'B');
 for(const flag of ['introOpen','briefingOpen','dialogOpen','levelOpen','journeyOpen','taskBusy',
  'campaignLoading','battle',"$('save-import-dialog').open"]){
  apply(flag+'=true');
  assert.ok(['prompt','pause-toggle','quest-task'].every(id=>$(id).hidden),flag);
  apply(flag+'=false');
  assert.ok(visible('prompt')&&visible('pause-toggle')&&visible('quest-task'),flag);
 }
 apply('seedParty(312,248)');
 assert.equal($('prompt-text').textContent,vm.runInContext('scenes.street.name',world));
 assert.ok(!visible('prompt-key'));
 apply('quest.guapoBanquetComplete=true');
 assert.ok(visible('pause-toggle')&&!visible('prompt')&&!visible('quest-task'));
});

test('live enemy plans distinguish a channel and strike, a lone cleric and a fallen target',()=>{
 const world=campaign(),read=src=>vm.runInContext(src,world),panel=world.document.getElementById('enemy-intents');
 const rows=[];
 panel.replaceChildren=()=>{rows.length=0;};
 panel.append=el=>rows.push(el);
 read("units=[{id:'freya'}];hp={freya:20};battle={kind:'church_allamar',round:1,turn:0,target:0,"+
  "enemies:[{id:'allamar',name:'Allamar',hp:63,max:65}]};planEnemyRound()");
 const show=source=>{
  read(source);
  const before=read('JSON.stringify([battle,hp])');
  read('paintEnemyIntent()');
  const note=read("combatTargetInfo({mode:'enemy',action:'attack'},units[0]).note");
  assert.equal(read('JSON.stringify([battle,hp])'),before);
  return {text:rows[1].textContent,title:rows[1].title,note};
 };
 assert.match(show('').text,/Sword strike → Freya/);
 const channel=show('battle.round=2;planEnemyRound()');
 assert.match(channel.title,/up to 5 HP.*then Spiritual sword → Freya/);
 assert.match(channel.text,/Heal \+ sword.*Freya/);
 assert.match(channel.note,/Heal \+ sword → Freya/);
 assert.match(show('battle.enemies[0].actedRound=2').text,/Done this round/);
 read("battle.kind='barrow_malix';battle.enemies=[1,2].map(i=>({id:'fastness_cleric',name:'Rogue Cleric '+i,shortName:'Cleric '+i,hp:14,max:25}));planEnemyRound()");
 assert.match(show('').note,/Mend or attack/);
 const alone=show('battle.enemies[1].hp=0');
 assert.match(alone.note,/Mace strike → Freya/);
 assert.doesNotMatch(alone.title,/Mend/);
 const down=show('hp.freya=0');
 assert.match(down.title,/No attack while Freya is down/);
 assert.match(down.note,/Skip · Freya down/);
 assert.equal(show('hp.freya=1').text,alone.text);
 assert.match(show('battle.enemies[1].hp=12;hp.freya=0').title,/Mend.*No attack/);
});

test('the field action button confirms its displayed target on release and ignores stale presses',()=>{
 const w=campaign(),read=src=>vm.runInContext(src,w),$=w.document.getElementById,button=$('prompt');
 const picks=[];
 w.interact=id=>picks.push(id);
 const down=()=>button.onpointerdown(),release=()=>button.onclick({detail:1});
 read("ready=true;introOpen=false;scene='street';quest={briefed:true};lead='freya';seedParty(152,168);updateFieldHUD()");
 assert.equal(button.disabled,false);
 assert.equal($('prompt-key').textContent,'E');
 down();assert.deepEqual(picks,[]);release();
 assert.deepEqual(picks,['silver']);
 down();button.onpointercancel();release();
 down();read('releaseWalkInput()');release();
 down();read('epoch++;updateFieldHUD()');release();
 down();read("scene='tavern';seedParty(568,136);touchPrompt.matches=true;updateFieldHUD()");release();
 assert.equal($('prompt-key').textContent,'Tap');
 assert.equal($('prompt-text').textContent,'Examine bell rope');
 down();read('seedParty(520,152);updateFieldHUD()');release();
 assert.equal($('prompt-text').textContent,'Descend to the temple');
 for(const flag of ['dialogOpen','journeyOpen','campaignLoading','taskBusy','battle',"$('save-import-dialog').open"]){
  down();read(flag+'=true');release();
  read('updateFieldHUD();'+flag+'=false;updateFieldHUD()');
 }
 assert.deepEqual(picks,['silver']);
 button.onclick({detail:0});
 assert.deepEqual(picks,['silver','stairs'],'keyboard activation still uses the current visible prompt');
 read('seedParty(312,280);updateFieldHUD()');
 assert.ok(button.disabled&&$('prompt-key').hidden);
 down();release();
 assert.deepEqual(picks,['silver','stairs']);
});

test('a click path keeps the footer passive until the last tile, including a redirect or a blocked step',()=>{
 const w=campaign(),read=src=>vm.runInContext(src,w),$=w.document.getElementById,button=$('prompt');
 read("ready=true;introOpen=false;scene='tavern';quest={briefed:true};lead='freya';seedParty(312,280);approachPoint(584,112)");
 const picks=[];
 w.interact=id=>picks.push(id);
 let crossed=false;
 for(let i=0;i<220;i++){
  w.update(1/30);w.updateFieldHUD();
  if(read("path.length&&nearPoint()?.id==='stairs'")){
   crossed=true;
   assert.ok(button.disabled&&$('prompt-key').hidden);
   button.onpointerdown();button.onclick({detail:1});
  }
 }
 assert.ok(crossed);
 assert.equal($('prompt-text').textContent,'Examine bell rope');
 button.onpointerdown();button.onclick({detail:1});
 assert.deepEqual(picks,['rope']);
 button.onpointerdown();
 read('approachPoint(264,120);updateFieldHUD()');
 button.onclick({detail:1});
 assert.ok(button.disabled);
 read('seedParty(312,280);walkTo(19,16)');
 assert.equal(read('path.length'),1);
 read('scenes.tavern.blocks.push({x:304,y:256,w:16,h:16});update(.1);updateFieldHUD()');
 assert.equal(read('units[0].y'),280,'a new blocker prevents the step');
 assert.ok(button.disabled);
 assert.equal(read('path.length'),0,'a blocked click cannot leave a queued interaction');
 assert.deepEqual(picks,['rope']);
});


test('the outer Interact button confirms the displayed action, never passing stairs or a stale press',()=>{
 const w=campaign(),read=src=>vm.runInContext(src,w),$=w.document.getElementById,button=$('interact');
 const tap=()=>{button.onpointerdown();button.onclick({detail:1});};
 read("ready=true;introOpen=false;scene='tavern';quest={briefed:true};lead='freya';seedParty(312,280);approachPoint(582,116)");
 for(let i=0;i<220&&read('units[0].step?.tx!==488');i++)w.update(1/30);
 w.updateFieldHUD();
 const remaining=read('path.length');
 assert.ok(remaining>0);
 assert.equal(read('nearPoint().id'),'stairs');
 assert.ok(button.disabled&&$('prompt').disabled);
 tap();
 assert.equal(read('units[0].step.interaction'),undefined);
 assert.equal(read('path.length'),remaining);
 for(let i=0;i<220;i++)w.update(1/30);
 w.updateFieldHUD();
 assert.equal(read('nearPoint().id'),'rope');
 assert.equal(button.disabled,false);
 const picks=[];
 w.interact=id=>picks.push(id);
 button.onpointerdown();button.onpointercancel();button.onclick({detail:1});
 button.onpointerdown();read('seedParty(520,152);updateFieldHUD()');button.onclick({detail:1});
 assert.equal(read('nearPoint().id'),'stairs');
 button.onpointerdown();read('dialogOpen=true;updateFieldHUD()');
 assert.equal(button.disabled,true);
 read('dialogOpen=false;updateFieldHUD()');button.onclick({detail:1});
 assert.deepEqual(picks,[]);
 button.onclick({detail:0});
 read('seedParty(568,136);updateFieldHUD()');
 tap();
 assert.deepEqual(picks,['stairs','rope']);
});

test('keyboard and controller confirm skip passing stairs on the way to the bell rope',()=>{
 const listeners={},w=campaign(listeners),read=src=>vm.runInContext(src,w);
 const press=key=>{
  listeners.keydown({key,target:{tagName:'CANVAS'},preventDefault(){}});
  listeners.keyup({key});
 };
 read("ready=true;introOpen=false;scene='tavern';quest={briefed:true};lead='freya'");
 const routeTo=x=>{
  for(let tick=0;tick<180;tick++){
   w.update(1/30);
   if(read('units[0].step?.tx')===x){w.updateFieldHUD();return;}
  }
  assert.fail('Did not reach '+x);
 };
 read('seedParty(312,280);approachPoint(584,59)');
 routeTo(488);
 assert.equal(read('nearPoint().id'),'stairs');
 assert.ok(w.document.getElementById('prompt').disabled);
 const remaining=read('path.length');
 assert.ok(remaining>0);
 for(const key of ['Enter','e','E',' ']){
  press(key);
  assert.equal(read('units[0].step.interaction'),undefined,key);
  assert.equal(read('path.length'),remaining,key);
 }
 routeTo(568);
 assert.equal(w.document.getElementById('prompt-text').textContent,'Examine bell rope');
 press('Enter');
 assert.equal(read('units[0].step.interaction'),'rope','a visible last-step prompt still queues immediately');
 read('seedParty(312,280);approachPoint(584,59)');
 routeTo(488);
 press('ArrowDown');press('e');
 assert.equal(read('units[0].step.interaction'),'stairs','manual steering hands control back immediately');
});

test('turn and confirm cannot swap the visible action before the next field frame',()=>{
 const listeners={},w=campaign(listeners),read=src=>vm.runInContext(src,w);
 const press=key=>{
  listeners.keydown({key,target:{tagName:'CANVAS'},preventDefault(){}});
  listeners.keyup({key});
 };
 read("ready=true;introOpen=false;scene='tavern';quest={briefed:true};lead='freya'");
 for(const [x,from,dir,to] of [[568,'rope','ArrowLeft','stairs'],[552,'stairs','ArrowRight','rope']]){
  read('seedParty('+x+',136);updateFieldHUD()');
  assert.equal(read('nearPoint().id'),from);
  press(dir);press('Enter');
  assert.equal(read('units[0].step.interaction'),undefined);
  w.updateFieldHUD();press('Enter');
  assert.equal(read('units[0].step.interaction'),to);
 }
 read('seedParty(552,136);updateFieldHUD()');
 press('ArrowRight');read('approachPoint(584,59)');
 assert.equal(read('units[0].step.interaction'),'rope','an explicit click still names its target');
 read('seedParty(472,136);updateFieldHUD()');
 press('ArrowRight');press('e');
 assert.equal(read('units[0].step.interaction'),'stairs','approach from empty ground still queues');
});

test('a short inventory reminder respects prompts, recovery, stock, new loads and small parties',()=>{
 const world=campaign(),$=world.document.getElementById;
 let clock=0;
 world.performance.now=()=>clock;
 const visible=source=>{
  vm.runInContext(source+';updateFieldHUD()',world);
  return !$('prompt').hidden&&!$('field-aid').hidden;
 };
 const replay="({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=replayCheckpoint(replaySections().find(s=>s.id==='fastness-summit')));";
 assert.equal(visible(replay+"ready=true;introOpen=false;applyProgression();seedParty(328,344);potions=2"),false);
 assert.equal(visible("for(const id of CORE)hp[id]=id==='reese'?11:0;potions=0;"),false);
 assert.equal(visible("potions=2;seedParty(328,248)"),false);
 assert.match($('prompt-text').textContent,/Oppian/);
 assert.equal(visible('seedParty(328,344)'),true);
 assert.match($('field-aid').textContent,/^I · Potions in bag/);
 assert.equal($('prompt-text').textContent,'Valor’s Fastness · Summit');
 assert.equal(visible('scene="fastness_gallery"'),false);
 assert.equal(visible('scene="fastness_summit"'),false,'a door cannot repeat the reminder');
 world.document.documentElement.classList.contains=name=>name==='handheld-display';
 assert.equal(visible('epoch++'),true);
 assert.match($('field-aid').textContent,/^X · /);
 clock=5001;
 assert.equal(visible(''),false);
 assert.equal(visible('hp.freya=hp.jamal=5'),false);
 assert.equal(visible('hp.freya=0'),true);
 assert.equal(visible('units=units.slice(0,3)'),false);
});

function browserReplay(values=new Map()){
 const world=campaign(),$=world.document.getElementById,run=source=>vm.runInContext(source,world);
 world.localStorage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 world.scrollTo=()=>{};
 $('character').options=[];$('section-search').value='';
 run('ready=true;introOpen=false;paintParty=()=>{};for(let i=0;i<12;i++)loadedArtStages.add(i);installSectionReplay()');
 const section=id=>world.replayCheckpoint(world.replaySections().find(row=>row.id===id));
 const jump=id=>{$('section-replay').value=id;return $('section-go').onclick();};
 return {world,values,run,$,files:world.SaveFiles,section,jump,restore:()=>$('section-restore').onclick(),key:run('SAVE'),backup:run('REPLAY_BACKUP')};
}

test('a loaded slot starts its own replay chain and returns to the new quest after refresh',async()=>{
 const a=browserReplay();
 a.values.set(a.key+'-slot-1',JSON.stringify(a.section('skadi-feast')));
 await a.files.activate(a.section('temple'));
 await a.jump('guapo-banquet');
 const first=a.values.get(a.backup);
 assert.equal(a.files.decode(first).scene,'temple');
 a.files.saveSlot(2);
 assert.equal('sectionReplay' in JSON.parse(a.values.get(a.key+'-slot-2')),false);
 assert.equal('sectionReplay' in JSON.parse(a.files.encode(a.files.latest())).checkpoint,false);
 await a.files.loadSlot(1);
 a.run('quest.skadiArguments=1;seedParty(328,248);save()');
 assert.equal(a.values.get(a.backup),first,'loading alone leaves the earlier return point intact');
 const b=browserReplay(a.values);
 b.world.reset(true);
 await b.jump('ilnius-statues');
 assert.equal(b.files.decode(b.values.get(b.backup)).quest.skadiArguments,1);
 const c=browserReplay(b.values);
 c.world.reset(true);
 await c.jump('guapo-banquet');
 await c.restore();
 assert.equal(c.run('scene'),'frost_giant_hall');
 assert.equal(c.run('SkadiParley.target().id'),'skadiArgument2');
 assert.equal(c.files.latest().quest.skadiArguments,1);
 assert.equal(c.files.readSlot(1).quest.skadiArguments??0,0);
 assert.equal(c.values.has(c.backup),false);
});

test('legacy replay chains keep their bookmark, imports start fresh, and failed jumps preserve both saves',async()=>{
 const a=browserReplay();
 const earlier=a.section('temple');
 earlier.version=1;delete earlier.progression;delete earlier.inventory;
 a.values.set(a.backup,JSON.stringify(earlier));
 a.values.set(a.key,JSON.stringify(a.section('guapo-banquet')));
 a.world.reset(true);
 await a.jump('skadi-feast');
 assert.equal(a.values.get(a.backup),JSON.stringify(earlier));
 const imported=a.section('ilnius-statues');
 imported.potions=1;
 await a.files.activate(imported,{backup:a.key+'-before-import'});
 const prior=new Map(a.values),write=a.world.localStorage.setItem;
 let refused=false;
 a.world.localStorage.setItem=(k,v)=>{
  if(k===a.key&&JSON.parse(v).scene==='frost_giant_hall'){refused=true;throw Error('Full');}
  write(k,v);
 };
 await a.jump('skadi-feast');
 assert.ok(refused,'tested the failed write after the new bookmark was staged');
 assert.deepEqual(a.values,prior);
 assert.equal(a.run('scene'),'ilnius_shrine');
 a.world.localStorage.setItem=write;
 await a.jump('skadi-feast');
 await a.restore();
 assert.equal(a.run('scene'),'ilnius_shrine');
 assert.equal(a.files.latest().potions,1);
 assert.equal(a.values.get(a.key+'-before-import'),prior.get(a.key+'-before-import'));
});

test('another tab cannot use a stale replay return to consume the new campaign bookmark',async()=>{
 const a=browserReplay();
 await a.files.activate(a.section('temple'));
 await a.jump('skadi-feast');
 const b=browserReplay(a.values);
 b.world.reset(true);
 await b.files.activate(b.section('ilnius-statues'));
 await b.jump('guapo-banquet');
 const shared=new Map(a.values);
 assert.equal(b.files.decode(shared.get(a.backup)).scene,'ilnius_shrine');
 await a.restore();
 assert.deepEqual(a.values,shared);
 assert.match(a.$('save-file-status').textContent,/another tab/);
 assert.equal(a.world.save(),false);
 assert.equal(a.files.latest('retry').scene,'frost_giant_hall');
 assert.equal(a.files.latest('retry').sectionReplay,true);
 assert.equal('sectionReplay' in JSON.parse(a.files.encode(a.files.latest())).checkpoint,false);
 await b.restore();
 assert.equal(b.run('scene'),'ilnius_shrine');
 assert.equal(b.values.has(b.backup),false);
});

test('each replay adds journal entries in order and carries every equipped weapon',()=>{
 const w=campaign(),sections=w.replaySections();
 let previous=[];
 for(const section of sections){
  const {quest,progression,inventory,potions}=w.replayCheckpoint(section);
  const entries=[...w.Progression.history(quest,progression)];
  // The opening placeholder is replaced on the first pickup. The scimitar
  // entry changes once when the company plants it on the pirate captain.
  assert.deepEqual(entries.slice(0,previous.length),previous,section.id);
  if(quest.scimitarDisposed)previous=entries;
  const items=w.Inventory.items(quest,potions);
  assert.equal(new Set(items.map(item=>item.id)).size,items.length,section.id+' duplicate reward');
  for(const [owner,id] of Object.entries(inventory.equipped)){
   if(owner==='reese'&&!quest.reeseJoined)continue;
   assert.ok(items.some(it=>it.kind==='weapon'&&it.owner===owner&&it.id===id),section.id+' '+owner+' '+id);
  }
 }
 assert.match(previous.at(-1),/^Tathlum plan/);
 assert.match(previous.at(-2),/^Barleybridge/);
});

test('automatic gear follows the actual Pale Ball duel and leaves later player choices intact',()=>{
 const w=campaign(),sections=w.replaySections(),at=id=>w.replayCheckpoint(sections.find(s=>s.id===id));
 const prepared=at('pale-armor'),duel=at('pale-duel'),late=at('guapo-banquet');
 assert.equal(prepared.inventory.equipped.freya,'naginata');
 assert.ok(!w.Inventory.hasFreyaPlate(prepared.quest));
 assert.ok(w.Inventory.hasFreyaPlate(duel.quest));
 assert.equal(duel.inventory.equipped.freya,'freya');
 assert.equal(late.inventory.equipped.freya,'freya');
 late.inventory=w.Inventory.equip(late.inventory,late.quest,'freya','naginata');
 late.inventory=w.Inventory.equip(late.inventory,late.quest,'reese','reese');
 late.quest.mosswaterSpent=3;
 const back=w.SaveFiles.decode(w.SaveFiles.encode(late));
 assert.equal(back.inventory.equipped.freya,'naginata');
 assert.equal(back.inventory.equipped.reese,'reese');
 const gear=w.Inventory.items(back.quest,back.potions),item=id=>gear.find(it=>it.id===id);
 assert.match(item('mosswater_tunic').bonus,/Phase 2\/5/);
 assert.match(item('dragon_helm').description,/unavailable/);
 assert.match(item('wizardry_ring').bonus,/\+4 spell uses/);
 assert.match(item('zara_geitta').bonus,/Physical DR 3/);
 assert.ok(item('abbies_ring').record);
 assert.equal(item('senara_infernal_talisman'),undefined);
 assert.equal(item('nidal_travel_coffin'),undefined);
 assert.equal(item('polar_bear_carcass'),undefined);
 assert.ok(item('parnoneryx_head'));
 assert.doesNotMatch(w.Inventory.items(at('tathlum-runes').quest,2).find(it=>it.id==='championship_belt').description,/Dinyar/);
 for(const owner of ['draymus','guapo','freya','jason','jamal']){
  const bad=structuredClone(back);
  delete bad.inventory.equipped[owner];
  assert.throws(()=>w.SaveFiles.validate(bad),/Invalid equipped weapon/,owner);
 }
 const old=structuredClone(back);
 delete old.inventory.equipped.reese;
 assert.equal(w.SaveFiles.validate(old).inventory.equipped.reese,'reese');
 old.inventory.equipped.reese=null;
 assert.throws(()=>w.SaveFiles.validate(old),/Invalid equipped weapon/);
});

function desktopMenu(listeners){
 const w=campaign(listeners),doc=w.document,$=doc.getElementById;
 const options=$('pause-options'),details=$('pause-details');
 const create=doc.createElement;
 doc.createElement=()=>{
  const el=create();
  el.focus=()=>{if(!el.disabled)doc.activeElement=el;};
  el.click=()=>{if(!el.disabled)el.onclick();};
  return el;
 };
 for(const node of [options,details]){
  node.replaceChildren=(...nodes)=>node.children=nodes;
  node.append=child=>node.children.push(child);
 }
 options.querySelector=()=>options.children.find(b=>!b.disabled);
 options.querySelectorAll=()=>options.children;
 vm.runInContext('({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=replayCheckpoint(replaySections().at(-1)));applyProgression();ready=true;introOpen=false;',w);
 const key=key=>w.Handheld.key({key,preventDefault(){}});
 const text=()=>details.children.map(el=>el.textContent).join(' ');
 const choose=label=>options.children.find(el=>el.textContent===label).click();
 return {w,doc,$,options,key,text,choose};
}

test('Museum passage focus follows the action, including after using the Paths button',async()=>{
 const {w,doc,$,options,key,choose}=desktopMenu();
 const map=$('pause-plan-map'),get=doc.getElementById;
 map.getContext=()=>({clearRect(){}});
 map.focus=()=>{doc.activeElement=map;};
 doc.getElementById=id=>id==='plan-inspect'?options.children.find(b=>b.id===id):get(id);
 w.imageLoad=async()=>({});
 w.SceneLayers.foreground=()=>{};
 w.ChapterMapPreview.draw=()=>{};
 w.Handheld.show('quest');
 choose('Planning maps');
 await options.children.find(b=>b.textContent.endsWith('Museum archive')).onclick();
 assert.equal(doc.activeElement.textContent,'Use passage');
 key('Enter');await new Promise(resolve=>setImmediate(resolve));
 assert.match($('pause-title').textContent,/Circular library/);
 assert.equal(doc.activeElement,map);
 for(const d of ['ArrowUp','ArrowUp','ArrowUp','ArrowLeft','ArrowLeft','ArrowLeft'])key(d);
 assert.equal(doc.activeElement.textContent,'Use passage');
 options.children[0].focus();options.children[0].click();
 assert.equal(options.children[0].textContent,'Hide paths');
 assert.equal(doc.activeElement.textContent,'Use passage');
});

test('Pause keeps Cancel selected on held directions and returns to the reviewed slot',()=>{
 const {w,doc,$,key,choose}=desktopMenu();
 const data=w.replayCheckpoint(w.replaySections()[1]);
 w.SaveFiles.slotInfo=n=>({n,label:'Slot '+n,raw:n%2?'empty':'occupied',data:n%2?null:data});
 w.Handheld.show();
 for(const action of ['Save game','Load game']){
  choose(action);choose('Slot 4');
  assert.equal(doc.activeElement.textContent,'Cancel');
  w.Handheld.key({key:'ArrowRight',repeat:true,preventDefault(){}});
  assert.equal(doc.activeElement.textContent,'Cancel');
  key('ArrowRight');
  assert.equal(doc.activeElement.textContent,action==='Load game'?action:'Replace save');
  key('Escape');
  assert.equal(doc.activeElement.textContent,'Slot 4');
  key('Enter');key('Enter');
  assert.equal(doc.activeElement.textContent,'Slot 4');
  key('Escape');
 }
 let opened=0;
 $('save-import').click=()=>opened++;
 choose('Import save');
 assert.equal(opened,1);
 assert.ok(w.Handheld.isOpen());
});

test('desktop save labels distinguish successive visits to the same room using the saved quest',()=>{
 const {w}=desktopMenu(); // A late campaign is already active.
 const ids=['egorian-night-out','egorian-summons','egorian-draymus-out','egorian-excruciation-start'];
 const byId=id=>w.replayCheckpoint(w.replaySections().find(r=>r.id===id));
 const slots=ids.map(id=>JSON.stringify(byId(id)));
 w.localStorage.getItem=k=>slots[Number(k.slice(-1))-1]??null;
 for(let i=0;i<4;i++){
  const slot=w.SaveFiles.slotInfo(i+1);
  assert.equal(slot.label,'Slot '+(i+1)+' · Ch. '+(18+i)+' · Thorntown · Falco Residence');
  assert.equal(w.slotSummary(slot.data)[0],'Ch. '+(18+i)+' · The Egorian proceedings');
 }
 assert.equal(w.slotSummary(byId('kantaria-deed'))[0],'Ch. 16 · Kantaria Council');
 assert.equal(w.savedChapter(byId('kantaria-mayor').quest),15,'the council visit has not yet been recorded');
 assert.equal(w.savedChapter(byId('mission').quest),1);
 assert.equal(w.savedChapter(byId('barleybridge-plan').quest),66);
});

test('save confirmations need a visible selection before accepting queued keyboard or pad input',()=>{
 for(const menu of ['Save game','Load game','Title load','Title new']){
  const listeners={}, {w,doc,$,choose}=desktopMenu(listeners),run=s=>vm.runInContext(s,w);
  const data=w.replayCheckpoint(w.replaySections()[1]),actions=[];
  w.SaveFiles.slotInfo=n=>({n,label:'Slot '+n,raw:'occupied',data});
  w.SaveFiles.latest=()=>data;
  w.SaveFiles.loadSlot=n=>actions.push('load '+n);
  w.SaveFiles.saveSlot=n=>actions.push('save '+n);
  w.GameAudio.effect=()=>{};
  let frame;
  w.update=w.render=()=>{};
  w.requestAnimationFrame=fn=>{frame=fn;};
  doc.hasFocus=()=>true;
  const press=(key,repeat=false)=>{
   const event={key,repeat,target:{id:'game'},preventDefault(){}};
   listeners.keydown(event);listeners.keyup(event);
  };
  if(menu.startsWith('Title')){
   const box=$('title-options');
   box.replaceChildren=(...items)=>box.children=items;
   box.append=b=>{b.closest=()=>b;box.children.push(b);};
   box.querySelector=()=>box.children.find(b=>!b.disabled);
   box.querySelectorAll=()=>box.children;
   const tap=label=>box.children.find(b=>b.textContent===label).click();
   w.reset=()=>actions.push('new');
   run('TitleScreen.show(true)');
   if(menu==='Title load'){tap('Load game');tap('Slot 4');}
   else tap('New game');
  }else{
   w.Handheld.show();choose(menu);choose('Slot 4');
  }
  assert.equal(doc.activeElement.textContent,'Cancel');
  run('loop(100)');
  press('ArrowRight');press('Enter');
  assert.deepEqual(actions,[],menu+' cannot accept a queued A');
  assert.notEqual(doc.activeElement.textContent,'Cancel');
  doc.hidden=true;frame(116);doc.hidden=false;press('e');
  assert.deepEqual(actions,[],menu+' cannot accept after a hidden frame');
  frame(132);press('Enter',true);assert.deepEqual(actions,[]);
  doc.activeElement=doc.body;press('Enter');
  assert.equal(doc.activeElement.textContent,'Cancel');
  assert.deepEqual(actions,[]);
  frame(148);press('ArrowDown');press(' ');assert.deepEqual(actions,[]);
  frame(164);press('ArrowDown');press('ArrowRight');press('Enter');
  assert.deepEqual(actions,[],menu+' cannot accept a return to the same button in one poll');
  frame(180);press('Tab');press('Tab');press('e');
  assert.deepEqual(actions,[],menu+' cannot accept a queued review after Tab');
  frame(196);press('Enter');
  assert.deepEqual(actions,[menu==='Save game'?'save 4':menu==='Title new'?'new':'load 4']);
 }
});

test('a cached engine without the optional flame routine still draws the PC title',async()=>{
 const calls=[],g={
  drawImage:()=>calls.push('picture'),fillRect:()=>calls.push('spark'),save(){},restore(){}
 };
 const w=campaign();
 w.document.createElement=()=>({getContext:()=>g});
 w.paint=g;
 await vm.runInContext('TitleScreen.load(async()=>({width:640,height:480}))',w);
 vm.runInContext('TitleScreen.show();reduce.matches=false',w);
 const frames=[];
 for(const current of [true,false]){
  calls.length=0;
  if(!current)vm.runInContext('titleFire=undefined',w);
  assert.equal(vm.runInContext('TitleScreen.draw(paint,1)',w),true);
  assert.equal(calls.filter(c=>c==='picture').length,2);
  frames.push(calls.filter(c=>c==='spark').length);
 }
 assert.ok(frames[0]>frames[1]&&frames[1]>=20);
});

test('title settings open on Music and return to the exact row after edits or Back',()=>{
 const {w,doc,$}=desktopMenu(),run=code=>vm.runInContext(code,w);
 const box=$('title-options');
 box.replaceChildren=(...items)=>box.children=items;
 box.append=b=>box.children.push(b);
 box.querySelector=()=>box.children.find(b=>!b.disabled);
 box.querySelectorAll=()=>box.children;
 w.GameAudio.effect=()=>{};
 const press=i=>box.children[i].click();
 const at=i=>assert.equal(doc.activeElement,box.children[i]);
 const back=()=>run("TitleScreen.key({key:'Escape',preventDefault(){}})");
 run('TitleScreen.show(true)');
 press(3);at(0);
 for(const i of [1,2,3,0]){press(i);at(i);}
 press(4);back();at(4);
 press(4);press(0);at(4);
 back();at(3);
 press(3);press(5);at(3);
 // A browser can cache either half of a menu update.
 w.GameAudio.status=()=>({});
 press(3);at(0);press(5);
 w.Handheld.settingsMenu=undefined;
 press(3);assert.match($('title-detail').textContent,/Refresh/);
 press(1);at(3);
});

test('title confirmations ignore held directions and return to the reviewed action',()=>{
 const {w,doc,$}=desktopMenu(),run=code=>vm.runInContext(code,w);
 const data=w.replayCheckpoint(w.replaySections()[1]);
 w.SaveFiles.slotInfo=n=>({n,label:'Slot '+n,data:n%2?null:data});
 w.SaveFiles.latest=()=>data;
 w.GameAudio.effect=()=>{};
 const boxes=$('title-options');
 boxes.replaceChildren=(...items)=>boxes.children=items;
 boxes.append=b=>boxes.children.push(b);
 boxes.querySelector=()=>boxes.children.find(b=>!b.disabled);
 boxes.querySelectorAll=()=>boxes.children;
 const tap=label=>boxes.children.find(b=>b.textContent===label).click();
 const key=(key,repeat=false)=>run('TitleScreen.key({key:'+JSON.stringify(key)+',repeat:'+repeat+',preventDefault(){}})');
 run('TitleScreen.show(true)');
 assert.equal(boxes.children[0].textContent,'Continue · Ch. 1');
 tap('Load game');
 assert.equal(boxes.children[0].textContent,'Latest checkpoint · Ch. 1');
 tap('Slot 4');
 key('ArrowDown',true);assert.equal(doc.activeElement.textContent,'Cancel');
 key('ArrowDown');assert.equal(doc.activeElement.textContent,'Load game');
 key('Escape');assert.equal(doc.activeElement.textContent,'Slot 4');
 tap('Slot 4');tap('Cancel');assert.equal(doc.activeElement.textContent,'Slot 4');
 key('Escape');assert.equal(doc.activeElement.textContent,'Load game');
 tap('Load game');tap('Back');assert.equal(doc.activeElement.textContent,'Load game');
 tap('New game');key('Escape');
 assert.equal(doc.activeElement.textContent,'New game');
});

test('choosing a lead cannot displace a newer checkpoint than the one reviewed on the title',()=>{
 for(const occupied of [true,false]){
  const {w,$}=desktopMenu(),run=code=>vm.runInContext(code,w);
  const previous=w.replayCheckpoint(w.replaySections()[1]);
  let checkpoint=occupied?previous:null;
  w.SaveFiles.latest=()=>checkpoint;
  w.GameAudio.effect=()=>{};
  const box=$('title-options');
  box.replaceChildren=(...rows)=>box.children=rows;
  box.append=b=>box.children.push(b);
  box.querySelector=()=>box.children.find(b=>!b.disabled);
  const tap=label=>box.children.find(b=>b.textContent===label).click();
  run('TitleScreen.show(true)');
  tap('New game');
  if(occupied)tap('Choose character');
  assert.equal(run('TitleScreen.confirmStart()'),true);
  checkpoint={...previous,potions:previous.potions+1};
  assert.equal(run('TitleScreen.confirmStart()'),false);
  assert.equal(run('TitleScreen.state()'),'menu');
  assert.match($('title-detail').textContent,/Checkpoint changed/);
  tap('New game');tap('Choose character');
  assert.equal(run('TitleScreen.confirmStart()'),true);
 }
});

test('Party supports touch, member wrap and low health without spending stock or changing the lead',()=>{
 const {w,$,key,text,choose}=desktopMenu();
 const art=[],meter=[];
 w.drawPartyArt=(c,id)=>art.push(id);
 $('pause-details').style.setProperty=(name,value)=>{if(name==='--health')meter.push(value);};
 vm.runInContext("units=[{id:'freya'}];hp.freya=1;hp.reese=0;",w);
 const state=()=>vm.runInContext('JSON.stringify({lead,hp,potions,inventory,progression})',w);
 const before=state();
 w.Handheld.show('character');
 assert.match(text(),/LOW/);
 choose('Prev');
 assert.equal(art.at(-1),'reese');
 assert.match(text(),/DOWN/);
 assert.equal(meter.at(-1),'0%');
 assert.match(text(),/1D6 frost/);
 choose('Next');assert.equal(art.at(-1),'freya');
 key('ArrowRight');assert.equal(art.at(-1),'jamal');
 key('ArrowRight');assert.match(text(),/Clerical powers revoked/);
 choose('Back');assert.equal($('pause-panel').dataset.view,'home');
 choose('Party & equipment');key('Enter');
 assert.equal($('pause-panel').dataset.view,'home');
 assert.equal(state(),before);
});

test('desktop journal jumps to recent and first pages, and inventory restores the inspected selection',()=>{
 const {w,doc,$,options,key,text,choose}=desktopMenu();
 w.Handheld.show();choose('Progression');
 assert.match(text(),/Tathlum plan/);
 key('ArrowLeft');assert.match(text(),/Viggo/);
 key('ArrowDown');assert.match($('pause-title').textContent,/2\//);
 key('ArrowUp');assert.match($('pause-title').textContent,/1\//);
 key('ArrowRight');assert.match(text(),/Tathlum plan/);
 key('Escape');choose('Inventory');
 assert.ok(options.children.some(el=>el.dataset.itemTag==='EQ'));
 assert.equal(options.children.length,11,'eight items and page controls');
 choose('Next');choose('Previous');choose('Bow · Reese');
 assert.match(text(),/Hit D20\+6.*Silent Sentry.*Hit D20\+8.*1D6 frost/);
 key('Escape');
 assert.equal(doc.activeElement.textContent,'Bow · Reese');
});

test('the inventory crosses page boundaries in either direction and remembers an inspected row',()=>{
 const {w,doc,$,options,key}=desktopMenu();
 const run=s=>vm.runInContext(s,w);
 const items=run('Inventory.items(quest,potions)');
 assert.equal(items.length,32);
 w.Handheld.show('inventory');
 const selected=()=>doc.activeElement.textContent;
 for(const item of items){
  assert.equal(selected(),item.name);
  assert.ok(doc.activeElement.dataset.itemTag);
  key('ArrowDown');
 }
 assert.equal(selected(),items[0].name);
 key('ArrowUp');assert.equal(selected(),items.at(-1).name);
 key('ArrowLeft');assert.equal(selected(),items[23].name);
 key('Enter');key('Escape');assert.equal(selected(),items[23].name);
 key('ArrowRight');assert.equal(selected(),items.at(-1).name);
 assert.equal(options.children.length,11);
 assert.match($('pause-title').textContent,/4\/4$/);
 run('quest={briefed:true};inventory=Inventory.fresh(quest)');
 w.Handheld.show('inventory');
 key('ArrowUp');assert.equal(selected(),run('Inventory.items(quest,potions).at(-1).name'));
 key('ArrowDown');assert.equal(selected(),run('Inventory.items(quest,potions)[0].name'));
});

function inventoryFromReplay(id,prepare=''){
 const menu=desktopMenu(),{w,options,choose}=menu;
 w.checkpoint=w.replayCheckpoint(w.replaySections().find(r=>r.id===id));
 const run=source=>vm.runInContext(source,w);
 run("({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=checkpoint);applyProgression();seedParty(checkpoint.position.x,checkpoint.position.y);paintParty=()=>{};damage=async()=>5;save=()=>{globalThis.recorded=SaveFiles.encode(captureCheckpoint());};"+prepare);
 const reload=()=>run("({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=SaveFiles.decode(recorded));applyProgression()");
 const button=label=>options.children.find(b=>label.test(b.textContent));
 function inspect(label){
  w.Handheld.show('inventory');
  while(!button(label)&&!button(/^Next$/).disabled)choose('Next');
  button(label).click();
 }
 run('save()');reload();return {...menu,inspect,run,button,reload};
}

for(const [section,interaction,locked,flag] of [
 ['ship-pezzack-ambush','NextChapter.interact("voyagePezzackAmbush")',true,'voyagePezzackWon'],
 ['ship-boarding','NextChapter.interact("land")',false,'voyageBoardingWon'],
 ['bellflower-boarders','BellflowerBarge.interact("bellflowerBoarders")',true,'bellflowerHeld'],
 ['ilnius-statues','IlniusFountain.interact("ilniusWake")',true,'ilniusStatuesCleared']
]){
 test('victory and reload preserve the field leader rules at '+section,async()=>{
  const m=inventoryFromReplay(section);
  m.run("const selector=$('character');selector.options=CORE.map(value=>({value}));NextChapter.syncRoster()");
  const start=m.run("JSON.stringify([lead,selector.value,units.map(u=>u.id)])");
  assert.equal(m.run('selector.disabled'),locked);
  m.run("say=async()=>{};setTimeout=fn=>fn();showCombatMessage=paintBattle=updateObjective=log=()=>{};run=fn=>{globalThis.aftermath=fn()};animateAction=async(a,t,k,h,impact)=>impact?.();rollDice=async()=>20;hitTarget=(a,e)=>{e.hp=0;return 1;}");
  await m.run(interaction);
  assert.equal(m.run('selector.disabled'),true,'no switching during combat');
  if(section==='bellflower-boarders')m.run('finishBellflowerBoarding()');
  else{
   m.run("battle.control={};battle.target=Math.max(0,battle.enemies.findIndex(e=>e.id==='western_star_captain'));if(battle.target===0)battle.enemies.slice(1).forEach(e=>e.hp=0)");
   await m.run("performActionImpl('attack')");
  }
  await m.run('aftermath');
  assert.equal(m.run('battle'),null);
  assert.equal(m.run('quest.'+flag),true);
  assert.equal(m.run('selector.disabled'),locked,'the field selector obeys the original scene rule');
  assert.equal(m.run("JSON.stringify([lead,selector.value,units.map(u=>u.id)])"),start);
  m.reload();
  m.run("seedParty(checkpoint.position.x,checkpoint.position.y);NextChapter.syncRoster()");
  assert.equal(m.run('selector.disabled'),locked);
  assert.equal(m.run("JSON.stringify([lead,selector.value,units.map(u=>u.id)])"),start);
 });
}

test('an inventory potion keeps the chosen recipient or returns to Back without targeting someone else',async()=>{
 const m=inventoryFromReplay('ship','hp.freya-=6;hp.jason-=6;potions=2;damage=async()=>4;');
 m.inspect(/Healing potion/);
 const first=m.run('hp.freya'),jason=m.run('hp.jason');
 await m.button(/^Jason/).onclick();
 assert.equal(m.doc.activeElement,m.button(/^Jason/),'Jason still needs 2 HP');
 await m.doc.activeElement.onclick();
 assert.equal(m.doc.activeElement,m.button(/^Back$/),'empty stock cannot select another companion');
 m.reload();
 assert.equal(m.run('potions'),0);
 assert.equal(m.run('hp.jason'),jason+6);
 assert.equal(m.run('hp.freya'),first);

 const full=inventoryFromReplay('ship','hp.freya-=6;hp.jamal-=4;potions=2;');
 full.inspect(/Healing potion/);
 await full.button(/^J’Mal/).onclick();
 assert.equal(full.doc.activeElement,full.button(/^Back$/),'a full heal cannot spend the next potion on Freya');
 full.key('Enter');
 assert.equal(full.$('pause-panel').dataset.view,'inventory');
 full.reload();
 assert.equal(full.run('potions'),1);
 assert.equal(full.run('hp.freya'),full.run('STATS.freya.hp')-6);
});

test('Pale Ball menus warn about the sword duel, keep old saves readable and unlock the naginata afterward',async()=>{
 let m=inventoryFromReplay('pale-armor');
 m.inspect(/Naginata/);assert.match(m.text(),/Summoning.*katana/i);
 m=inventoryFromReplay('pale-duel');m.inspect(/Naginata/);
 assert.match(m.text(),/Vokadus.*katana/i);assert.equal(m.button(/Locked for duel/).disabled,true);
 m.button(/Locked for duel/).onclick();assert.equal(m.run('inventory.equipped.freya'),'freya');
 m=inventoryFromReplay('pale-duel',"inventory=Inventory.equip(inventory,quest,'freya','naginata')");
 assert.equal(m.run('inventory.equipped.freya'),'naginata');
 await m.run("startBattle=(x,y,config)=>{battle=config;};PaleBall.interact('paleDuel')");
 assert.equal(m.run('inventory.equipped.freya'),'freya');assert.equal(m.run('SPECIAL.freya.dmg[1]'),10);
 await m.run('const position=battle.returnPosition;battle=null;say=async()=>{};PaleBall.afterBattle(position)');
 m.inspect(/Naginata/);m.choose('Equip · Freya');m.reload();
 assert.equal(m.run("quest.paleDuelWon&&inventory.equipped.freya==='naginata'&&SPECIAL.freya.dmg[1]===8"),true);
});

test('the tower keeps a potion that the manticore opening would erase',async()=>{
 const m=inventoryFromReplay('fort-battle','hp.jamal=Math.floor(STATS.jamal.hp/2);hp.freya--;save();');
 m.reload();m.inspect(/Healing potion/);
 assert.match(m.text(),/half HP.*battle/);
 assert.equal(m.button(/^J’Mal/).disabled,true);
 assert.equal(m.button(/^Freya/).disabled,false);
 await m.button(/^J’Mal/).onclick();m.reload();
 assert.equal(m.run('hp.jamal===Math.floor(STATS.jamal.hp/2)&&potions===2'),true);
 assert.equal(m.run("hp.jamal--;potionRefusal('jamal')"),'','below the cap, a dose can still help');
 assert.equal(m.run("hp.jamal++;battle={kind:'fort_manticore'};potionRefusal('jamal')"),'');
 m.run('battle=null;quest.manticoreDrivenOff=true;');
 m.inspect(/Healing potion/);await m.button(/^J’Mal/).onclick();m.reload();
 assert.equal(m.run('hp.jamal===Math.floor(STATS.jamal.hp/2)+5&&potions===1'),true);
});

test('a potion cannot be spent on the unresolved temple injury, even after saving and resuming',async()=>{
 const m=inventoryFromReplay('temple',"Object.assign(quest,{victory:true,templeWound:true});hp.jamal=0;hp.freya--;");
 m.inspect(/Healing potion/);assert.match(m.text(),/too badly injured/);
 assert.equal(m.button(/Freya/).disabled,false);assert.equal(m.button(/J’Mal/).disabled,true);
 await m.button(/J’Mal/).onclick();assert.equal(m.run('hp.jamal===0&&potions===2'),true);
 m.run('hp.jamal=3');m.inspect(/Healing potion/);assert.equal(m.button(/J’Mal/).disabled,false);
 const late=inventoryFromReplay('ship','quest.templeWound=true;hp.jamal=0;');
 late.inspect(/Healing potion/);await late.button(/J’Mal/).onclick();late.reload();
 assert.equal(late.run('hp.jamal===5&&potions===1'),true);
});

function dialogueScene(){
 const listeners={},world=campaign(listeners),doc=world.document,$=doc.getElementById;
 const evaluate=source=>vm.runInContext(source,world);
 const draws=[],choices=$('choices'),create=doc.createElement;
 $('game').scrollIntoView=()=>{};
 $('portrait').getContext=()=>({clearRect(){},fillRect(){},drawImage(image,...args){draws.push({image,args});}});
 choices.replaceChildren=()=>{choices.children=[];choices.firstChild=null;};
 choices.append=b=>{choices.children.push(b);choices.firstChild??=b;};
 choices.querySelectorAll=()=>choices.children;
 doc.createElement=()=>{
  const el=create(),attrs=new Map();
  el.setAttribute=(key,value)=>attrs.set(key,value);el.getAttribute=key=>attrs.get(key);
  el.click=()=>el.onclick();el.focus=()=>{doc.activeElement=el;el.onfocus?.();};
  return el;
 };
 evaluate("ready=true;introOpen=false;art.citizens='townsfolk-sheet-v1.png';art.guard={width:900,height:900};");
 for(const file of ['townsfolk-sheet-v2.png','south-road-cavalry-v1.png','egorian-magistrate-v1.png','rachikan-pirates-v1.png']){
  evaluate('art['+JSON.stringify(file)+']='+JSON.stringify(file));
 }
 async function inspect(speaker){
  draws.length=0;
  const done=world.say(speaker,'Testimony');
  const result={name:$('speaker').textContent,hidden:$('portrait').hidden,draw:draws[0]};
  world.clearDialog();await done;
  return result;
 }
 return {world,inspect,evaluate,listeners};
}

test('defeat retries the encounter or opens the main menu without choosing a new lead',async()=>{
 for(const choice of [0,1]){
  const w=campaign(),events=[];
  w.readSave=()=>({});
  w.reset=(resume=false)=>events.push(resume?'continue':'reset');
  vm.runInContext("TitleScreen.show=menu=>onMenu(menu)",w);
  w.onMenu=menu=>events.push(menu?'menu':'prompt');
  w.say=async(_speaker,_body,labels)=>{
   if(!labels)return;
   assert.deepEqual([...labels],['[Retry the encounter]','[Return to main menu]']);
   return choice;
  };
  await w.fail('The party is overwhelmed.');
  assert.deepEqual(events,choice===0?['continue']:['reset','menu']);
 }
});

test('a lost summit battle clears intent cards and requires an explicit Rally selection',async()=>{
 const w=campaign(),s=JSON.parse(read('native/miyoo/tests/scenarios/fastness-summit-v88.json'));
 const requests=[];
 w.readSave=()=>structuredClone(s);
 w.reset=(...args)=>requests.push(args);
 w.run=fn=>{w.pending=fn();};
 w.checkpoint=s;
 w.say=async(_speaker,body,labels)=>{
  if(!labels)return;
  assert.match(body,/25% HP/);
  assert.deepEqual([...labels],['[Retry the encounter]','[Rally and retry]','[Return to main menu]']);
  return 1;
 };
 vm.runInContext(`
  ({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=structuredClone(checkpoint));
  applyProgression();seedParty(328,344);
  for(const id of CORE)hp[id]=0;
  battle={kind:scene};$('enemy-intents').hidden=false;
 `,w);
 assert.equal(w.initiativeDefeat(),true);
 await w.pending;
 assert.equal(vm.runInContext("$('enemy-intents').hidden",w),true);
 assert.deepEqual(requests,[[true,null,'fastness_summit',true]]);
 w.paintParty=()=>{};
 vm.runInContext('hp=checkpoint.hp;rallyParty(scene,checkpoint)',w);
 assert.deepEqual(JSON.parse(vm.runInContext('JSON.stringify(hp)',w)),{freya:11,jamal:9,jason:10,draymus:8,guapo:9,reese:8});
 assert.equal(s.hp.freya,1);
 assert.equal(s.hp.reese,0);
});

test('Retry never substitutes a changed or unreadable checkpoint for a defeated party',async()=>{
 for(const fault of ['beforePrompt','sameScene','missing','denied','changed','hydrate','ordinary','temporary']){
  const a=browserReplay(),w=a.world,lines=[];
  const summit=JSON.parse(read('native/miyoo/tests/scenarios/fastness-summit-v88.json'));
  const other=JSON.stringify(a.section('ilnius-statues'));
  a.values.set(a.key,JSON.stringify(summit));
  w.reset(true);
  const checkpoint=a.values.get(a.key);
  const originalReset=w.reset;
  let menu=false;
  w.reset=(...args)=>args[0]?originalReset(...args):undefined;
  w.onMenu=()=>{menu=true;};
  a.run('TitleScreen.show=()=>onMenu();for(const id of CORE)hp[id]=0');
  if(fault==='beforePrompt')a.values.set(a.key,other);
  if(fault==='temporary'){
   w.localStorage.setItem=()=>{throw Error('Storage full');};
   assert.equal(a.files.checkpoint(summit),false);
  }
  w.say=async(speaker,body,labels)=>{
   lines.push(speaker);
   if(!labels)return;
   assert.match(body,/25% HP/);
   if(fault==='missing')a.values.delete(a.key);
   if(fault==='denied')w.localStorage.getItem=()=>{throw Error('Read denied');};
   if(fault==='changed')a.values.set(a.key,other);
   if(fault==='sameScene')a.values.set(a.key,JSON.stringify({...JSON.parse(checkpoint),potions:1}));
   if(fault==='hydrate'){
    a.run('loadedArtStages.clear()');
    w.prepareCampaign=async()=>{a.values.set(a.key,other);return true;};
   }
   return fault==='changed'||fault==='temporary'?1:0;
  };
  await w.fail('The party is overwhelmed.',summit.scene);
  assert.equal(a.run('scene'),summit.scene,fault);
  if(fault==='ordinary'||fault==='temporary'){
   assert.equal(menu,false);
   assert.equal(a.run('hp.freya'),fault==='ordinary'?1:11);
   assert.equal(a.run('hp.jason'),fault==='ordinary'?0:10);
   assert.equal(a.files.latest().hp.freya,1);
  }else{
   assert.equal(menu,true,fault);
   assert.equal(lines.at(-1),'Checkpoint');
   if(fault==='beforePrompt')assert.deepEqual(lines,['Defeat','Checkpoint']);
   if(fault==='missing')assert.equal(a.values.has(a.key),false);
   else if(fault==='sameScene')assert.equal(JSON.parse(a.values.get(a.key)).potions,1);
   else assert.equal(a.values.get(a.key),fault==='denied'?checkpoint:other,fault);
  }
 }
});


test('Continue takes ownership only after the exact checkpoint it prepared is ready',async()=>{
 for(const mode of ['failed','cancelled','denied','changed','same scene','ready']){
  const a=browserReplay(),w=a.world;
  const source=a.section('ilnius-statues'),dest=a.section('fastness-summit');
  a.values.set(a.key,JSON.stringify(source));
  w.reset(true);
  const raw=JSON.stringify(dest),beforeScene=a.run('scene');
  a.values.set(a.key,raw);
  const read=w.localStorage.getItem;
  a.run('loadedArtStages.clear()');
  w.prepareCampaign=async()=>{
   assert.equal(a.files.latest('retry'),null,'preview alone cannot claim the other tab');
   if(mode==='failed')return false;
   if(mode==='cancelled')return null;
   if(mode==='denied')w.localStorage.getItem=()=>{throw Error('Read denied');};
   if(mode==='changed')a.values.set(a.key,JSON.stringify(a.section('armory-battle')));
   if(mode==='same scene')a.values.set(a.key,JSON.stringify({...dest,potions:dest.potions?0:1}));
   a.run('for(let i=0;i<12;i++)loadedArtStages.add(i)');
   return true;
  };
  await w.reset(true);
  w.localStorage.getItem=read;
  if(mode==='ready'){
   assert.equal(a.run('scene'),dest.scene);
   assert.equal(a.files.latest('retry').scene,dest.scene);
   assert.equal(w.save(),true);
   continue;
  }
  const intact=a.values.get(a.key);
  assert.equal(a.run('scene'),beforeScene,mode);
  assert.equal(a.files.latest('retry'),null,mode);
  assert.equal(w.save(),false,mode);
  assert.equal(a.values.get(a.key),intact,mode);
  assert.equal(a.files.latest('retry').scene,beforeScene,'the active party is still exportable');
 }
});

test('Continue, slot load and import own a fresh retry even before the next successful write',async()=>{
 for(const origin of ['continue','slot','import']){
  const a=browserReplay(),w=a.world;
  const summit=JSON.parse(read('native/miyoo/tests/scenarios/fastness-summit-v88.json'));
  const raw=JSON.stringify(summit),later=JSON.stringify(a.section('ilnius-statues'));
  const write=w.localStorage.setItem;
  let available=origin==='continue'?0:1;
  w.localStorage.setItem=(key,value)=>{
   if(key===a.key&&available--<=0)throw Error('Disk full');
   write(key,value);
  };
  if(origin==='continue'){a.values.set(a.key,raw);w.reset(true);}
  else if(origin==='slot'){a.values.set(a.key+'-slot-1',raw);await a.files.loadSlot(1);}
  else await a.files.activate(summit,{backup:'previous'});
  assert.equal(a.files.latest('retry')?.hp.freya,1,origin);
  a.run('for(const id of CORE)hp[id]=0');
  w.say=async(_speaker,_text,choices)=>choices?0:undefined;
  await w.fail('Defeat',summit.scene);
  assert.equal(a.run('hp.freya'),1,origin);
  w.localStorage.setItem=write;
  a.values.set(a.key,later);
  assert.equal(w.save(),false,'temporary play cannot overwrite a changed checkpoint');
  assert.equal(a.values.get(a.key),later);
  assert.equal(a.files.latest().hp.freya,1);
 }
 const b=browserReplay();
 await b.files.activate(b.section('temple'));
 b.values.set(b.key,JSON.stringify(b.section('ilnius-statues')));
 assert.equal(b.files.latest().scene,b.section('ilnius-statues').scene);
 assert.equal(b.files.latest('retry'),null,'a preview does not adopt the newer save');
});

test('field listeners face the speaking NPC, then keep their original directions outside dialogue',async()=>{
 for(const [section,x,y,prompt,lines] of [
  ['hinji-tavern-watch',328,248,'hinjiTavernArrest',[['guard','down'],['titus_vel','up'],['guard','down'],['titus_vel','up']]],
  ['pale-loot',376,264,'paleAftermath',[['Chronicle','left'],['abrogail','up'],['Chronicle','left']]]
 ]){
  const {world:w,evaluate:run}=dialogueScene();
  w.checkpoint=w.replayCheckpoint(w.replaySections().find(r=>r.id===section));
  run(`({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=checkpoint);
       applyProgression();seedParty(${x},${y},'down');faceFieldSpeaker(nearPoint());`);
  assert.equal(run('nearPoint().id'),prompt);
  const state=()=>run('JSON.stringify([units,quest,lead])'),before=state();
  for(const [speaker,direction] of lines){
   const done=w.say(speaker,'Testimony');
   assert.equal(run('listeningPose(units[0]).dir'),direction,speaker);
   assert.equal(state(),before);
   w.clearDialog();await done;
   assert.equal(run('listeningPose(units[0])===units[0]'),true);
  }
 }
});

test('desktop portraits keep each crew role distinct and fit the original magistrate and rider crops',async()=>{
 const {inspect}=dialogueScene(),roles=[['Instrument Buyer','townsfolk-sheet-v2.png'],['Blacksmith','townsfolk-sheet-v1.png'],
  ['Lookout','townsfolk-sheet-v2.png'],['Tavern patron','townsfolk-sheet-v1.png'],['Brigand','rachikan-pirates-v1.png']];
 const crops=new Set();
 for(const [name,source] of roles){
  const row=await inspect(name);
  assert.equal(row.name,name);
  assert.equal(row.draw.image,source);
  crops.add(JSON.stringify(row.draw));
 }
 assert.equal(crops.size,roles.length);
 assert.deepEqual((await inspect('Prize Officer')).draw,(await inspect('Dottari Guard')).draw);
 assert.equal((await inspect('guard')).name,'Guard');
 assert.equal((await inspect('razelago')).hidden,true);
 for(const [id,source,crop] of [['egorian_magistrate','egorian-magistrate-v1.png',[330,0,650,780]],['Egorian escort','south-road-cavalry-v1.png',[343,356,120,130]]]){
  const {draw}=await inspect(id);
  assert.equal(draw.image,source);
  assert.deepEqual(draw.args.slice(0,4),crop);
  const [x,y,w,h]=draw.args.slice(4);
  assert.ok(x>=3&&y>=3&&x+w<=93&&y+h<=93);
  assert.ok(Math.abs(w-h*crop[2]/crop[3])<=.5);
 }
});

test('named discharge witness and roaming citizens use the speaking actor’s face and label',async()=>{
 const {inspect,evaluate}=dialogueScene();
 evaluate("scene='longacre_square';quest={};units=[{x:344,y:248}]");
 const crowd=evaluate('townsfolk()'),labels=['Townsman','Townswoman','Laborer','Local Resident','Elderly Townsman','Market Woman','Young Laborer','Local Weaver'];
 const faces=[];
 for(const actor of crowd){
  const {name,draw}=await inspect(actor.id);
  assert.equal(name,labels[actor.variant]);
  faces[actor.variant]=draw;
 }
 assert.equal(new Set(faces.map(face=>JSON.stringify(face))).size,8);
 assert.deepEqual((await inspect('Townsfolk')).draw,faces[3]);
 evaluate("quest.sermonDispersed=true");
 assert.deepEqual((await inspect(crowd[0].id)).draw,faces[4]);
 evaluate("scene='egorian_discharge_square';quest={egorianWalkBegan:true}");
 const actor=evaluate("EgorianDischarge.npcs().find(u=>u.id==='citizen-discharge-thrower')");
 const witness=await inspect(actor.id);
 assert.equal(witness.name,'Man in the Crowd');
 assert.deepEqual(witness.draw,faces[actor.variant]);
});

test('controller confirmation follows the visible response after a tap outside the choices',async()=>{
 const {world,evaluate,listeners}=dialogueScene();
 const doc=world.document,$=doc.getElementById;
 const send=(key,repeat=false)=>listeners.keydown({key,repeat,target:$('game'),preventDefault(){}});
 const marked=()=>[...$('choices').children].flatMap((b,i)=>b.getAttribute('aria-current')==='true'?[i]:[]);
 const pending=world.say(null,'Question',['First','Second','Third']);
 world.performance.now=()=>300;
 assert.deepEqual(marked(),[0]);
 send('ArrowRight');assert.deepEqual(marked(),[1]);
 doc.activeElement=$('line');
 send('Enter',true);send('Escape');
 assert.equal(evaluate('dialogOpen'),true);
 assert.deepEqual(marked(),[1]);
 send('Enter');assert.equal(await pending,1);

 const next=world.say(null,'Another question',['First','Second','Third']);
 world.performance.now=()=>600;
 assert.deepEqual(marked(),[0]);
 send('ArrowRight');assert.deepEqual(marked(),[1]);
 doc.activeElement=$('portrait');
 send('ArrowDown');assert.deepEqual(marked(),[2]);
 $('choices').children[0].click();
 assert.equal(await next,0,'an explicit tap can still choose a different reply');
});

test('repeated digits cannot commit an answer even after the dialogue input delay',async()=>{
 const {world,evaluate,listeners}=dialogueScene();
 const pending=world.say(null,'Question',['First','Second']);
 world.performance.now=()=>300;
 const press=repeat=>listeners.keydown({key:'2',target:{tagName:'BUTTON'},preventDefault(){},repeat});
 press(true);assert.equal(evaluate('dialogOpen'),true);
 press(false);assert.equal(evaluate('dialogOpen'),false);
 assert.equal(await pending,1);
});

test('secondary pointer presses cannot choose or spend a combat action',()=>{
 const w=campaign(),run=s=>vm.runInContext(s,w),actions=[];
 w.paintBattle=()=>{};
 w.performAction=action=>actions.push(action);
 run("ready=true;introOpen=false;canvas.getBoundingClientRect=()=>({top:0,left:0,width:640,height:480});battle={kind:'ilnius_archons',target:0,enemies:[{hp:20},{hp:20}],control:{mode:'commands'}}");
 const press=(button,isPrimary=true)=>run('(()=>{const v=battlePosition(battle.enemies[1]);canvas.onpointerdown({clientX:v.x,clientY:v.y-20,button:'+button+',isPrimary:'+isPrimary+'})})()');
 press(2);press(1);press(0,false);
 assert.equal(run('battle.target'),0);
 run("battle.control={mode:'enemy',action:'attack'}");
 press(2);press(1);press(0,false);
 assert.equal(run('battle.target'),0);
 assert.deepEqual(actions,[]);
 press(0);
 assert.equal(run('battle.target'),1);
 assert.deepEqual(actions,['attack']);
});

test('pointer routes end at the clicked interaction, including overlapping hit areas',()=>{
 const w=campaign();
 vm.runInContext("ready=true;introOpen=false;canvas.getBoundingClientRect=()=>({top:0,left:0,width:640,height:480})",w);
 function checkPoints(section){
  const checkpoint=replayCheckpoint(section);
  ({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=checkpoint);
  applyProgression();
  seedParty(checkpoint.position.x,checkpoint.position.y);
  const errors=[];
  let immediate=null;
  interact=id=>{immediate=id;};
  for(const p of visiblePoints()){
   immediate=null;path=[];
   canvas.onpointerdown({clientX:p.x,clientY:p.y+SCREEN.mapTop});
   const goal=path.at(-1);
   const prompt=immediate||(goal&&nearPoint(goal[0]*T+8,goal[1]*T+8)?.id);
   if(prompt!==p.id)errors.push(section.id+' '+p.id+' routed to '+prompt);
   if(p.id==='altar'&&goal&&Math.abs(goal[0]*T+8-312)<24)errors.push('Viggo obscured on approach');
  }
  return errors;
 }
 const check=vm.runInContext('('+checkPoints+')',w);
 assert.deepEqual(w.replaySections().flatMap(check).join('\n'),'');
});

test('Riley gives the hill clue in range and keeps his optional chat at his feet',()=>{
 const w=campaign(),load=vm.runInContext('('+inspect+')',w),run=code=>vm.runInContext(code,w);
 assert.deepEqual([...load(w.replaySections().find(s=>s.id==='hill'))],[]);
 assert.equal(run('nearPoint(344,184).id'),'hillSearch');
 assert.equal(run('nearPoint(376,184).id'),'rileyBanter');
 assert.equal(run('pointerObject(328,120).id'),'hillSearch');
 assert.equal(run('pointerObject(328,147).id'),'hillSearch');
 assert.equal(run('pointerObject(328,163).id'),'rileyBanter');
 run('quest.hillSpotShown=true');
 assert.equal(run('nearPoint(344,184).id'),'rileyBanter');
 assert.equal(run('pointerObject(328,147).id'),'rileyBanter');
});

test('conversation diamonds clear the actual speaker and still point to the original trigger',()=>{
 const w=campaign();
 function inspect(section,role,height){
  const s=replayCheckpoint(replaySections().find(r=>r.id===section));
  ({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=s);
  applyProgression();seedParty(s.position.x,s.position.y);
  const guide=QuestGuide.current(),p=guide.targets?.[0]||guide.target;
  const actors=worldActorFootprints(),actor=actors.find(n=>n.id===role);
  const m=fieldMarkerPosition(p,actors,2);
  faceFieldSpeaker(p);
  return !!actor&&m.x===actor.x&&m.y+10<=actor.y-height&&
   pointerObject(m.x,m.y)?.id===p.id&&speakerMarker.id===p.id;
 }
 const check=vm.runInContext('('+inspect+')',w);
 for(const [section,role,height=55] of [
  ['market','farmer'],['court-report','fex',62],['uskwood-briefing','loredana'],
  ['guild-entry','guild_clerk'],['caves-liaison','corrine',58],
  ['supply-plan','corrine',58],['supply-report','corrine',58],
  ['fastness-capture','oppian',54],['kantaria-mayor','linton'],
  ['kantaria-deed','loredana'],['kantaria-gifts','razelago',45],
  ['egorian-handover','guard',54],['senara-sewer-rendezvous','jamal']
 ])assert.equal(check(section,role,height),true,section);
});

test('the Ash House screens conceal Razelago while his later visits show the revealed sprite',()=>{
 const w=campaign();
 function appearance(section){
  ({scene,quest}=replayCheckpoint(replaySections().find(r=>r.id===section)));
  const actor=worldActorFootprints().find(n=>n.id==='razelago'),model=FUTURE_NPCS.razelago_revealed;
  const calls=[],image=art[model.source]={};
  Object.assign(ctx,{save(){},restore(){},beginPath(){},ellipse(){},fill(){},
   fillRect(){calls.push('silhouette');},drawImage(im,x,y){if(im===image&&x===model.frame.x&&y===model.frame.y)calls.push('revealed');}});
  drawNPC(actor);
  return [actor.id,...calls].join(' ');
 }
 const draw=vm.runInContext('('+appearance+')',w);
 for(const section of ['employer','church-watch'])assert.equal(draw(section),'razelago silhouette',section);
 for(const section of ['church-conversion','kantaria-gifts','kantaria-departure'])assert.equal(draw(section),'razelago revealed',section);
});

test('a pointer on the floating diamond selects the live objective in every recorded section',()=>{
 const w=campaign();
 vm.runInContext("ready=true;introOpen=false;canvas.getBoundingClientRect=()=>({top:0,left:0,width:640,height:480})",w);
 function check(section){
  const checkpoint=replayCheckpoint(section);
  ({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=checkpoint);
  applyProgression();
  seedParty(checkpoint.position.x,checkpoint.position.y);
  const guide=QuestGuide.current(),errors=[];
  let immediate=null;
  interact=id=>{immediate=id;};
  for(const raw of guide.targets??(guide.target?[guide.target]:[])){
   const marker=fieldMarkerPosition(raw,worldActorFootprints());
   immediate=null;path=[];
   canvas.onpointerdown({clientX:marker.x,clientY:marker.y+SCREEN.mapTop});
   const goal=path.at(-1);
   const prompt=immediate||(goal&&nearPoint(goal[0]*T+8,goal[1]*T+8)?.id);
   if(prompt!==raw.id)errors.push(section.id+' '+raw.id+' routed to '+prompt);
  }
  return errors;
 }
 const inspect=vm.runInContext('('+check+')',w);
 assert.deepEqual(w.replaySections().flatMap(inspect).join('\n'),'');
});

test('the three public walk diamonds leave the central lane clear and route to the original prompts',()=>{
 const w=campaign(),read=s=>vm.runInContext(s,w);
 read("ready=true;introOpen=false;canvas.getBoundingClientRect=()=>({top:0,left:0,width:640,height:480})");
 function check(section){
  const checkpoint=replayCheckpoint(section);
  ({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=checkpoint);
  applyProgression();seedParty(checkpoint.position.x,checkpoint.position.y);
  const obj=QuestGuide.current().target,mark=fieldMarkerPosition(obj,worldActorFootprints());
  if(obj.x-mark.x<28||!passable(...cell(mark.x,mark.y))||nearPoint(mark.x,mark.y)?.id!==obj.id)
   return 'diamond off the street or out of range';
  let direct=null;
  interact=id=>{direct=id;};
  const tap=(x,y)=>{
   direct=null;path=[];
   canvas.onpointerdown({clientX:x,clientY:y+SCREEN.mapTop});
   const goal=path.at(-1),prompt=direct||(goal&&nearPoint(goal[0]*T+8,goal[1]*T+8)?.id);
   if(prompt!==obj.id)throw Error('Wrong prompt for '+obj.id);
   return JSON.stringify([direct,path,units[0].dir]);
  };
  for(const [y,dir] of [[152,'down'],[392,'up'],[Math.floor(obj.y/T)*T+8,null]]){
   seedParty(obj.x,y,dir||'down');
   if(dir){beginWalkTap(dir);update(.1);}
   const route=tap(obj.x,obj.y);
   for(const lift of [-2,0,2])if(tap(mark.x,mark.y+lift)!==route)return 'route changed';
  }
  return '';
 }
 const inspect=read('('+check+')'),sections=w.replaySections().filter(s=>s.scene==='egorian_discharge_square');
 assert.equal(sections.length,3);
 for(const s of sections)assert.equal(inspect(s),'',s.id);
});

test('tapping the other noble mid-walk redirects to that offer and still waits for confirmation',()=>{
 const w=campaign(),run=s=>vm.runInContext(s,w);
 w.cp=w.replayCheckpoint(w.replaySections().find(r=>r.id==='feud-sethic'));
 run(`ready=true;introOpen=false;canvas.getBoundingClientRect=()=>({top:0,left:0,width:640,height:480});
      ({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=cp);
      applyProgression();seedParty(cp.position.x,cp.position.y);`);
 const tap=(x,y)=>run('canvas.onpointerdown({clientX:'+x+',clientY:'+y+'+SCREEN.mapTop})');
 const calls=[];
 w.interact=id=>calls.push(id);
 assert.equal(run('passable(...cell(520,159))'),false);
 tap(120,200);w.update(.06);
 assert.equal(run('nearPoint(...path.at(-1).map(v=>v*T+8)).id'),'feudHearSethic');
 tap(520,159);
 for(let i=0;i<170;i++)w.update(1/30);
 assert.equal(run('nearPoint().id'),'feudHearVasvion');
 assert.deepEqual(calls,[]);
 tap(520,159);
 assert.deepEqual(calls,['feudHearVasvion']);
 run('quest.egorianVasvionHeard=true');
 assert.equal(run('pointerObject(520,159)'),null,'a completed offer is no longer a target');
 assert.equal(run('pointerObject(120,160).id'),'feudHearSethic');
});

test('the isolated patrol leaves the old walkable tiles open and accepts the previous marker tap',()=>{
 const w=campaign();
 function checkPatrol(){
  const s=replayCheckpoint(replaySections().find(r=>r.id==='kantaria-patrol'));
  ({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=s);
  applyProgression();seedParty(s.position.x,s.position.y);
  const old=[[448,260],[464,284],[448,304]].map(([x,y])=>({x,y}));
  const guards=worldActorFootprints(),p=QuestGuide.current().target;
  let lost=0,opened=0;
  for(let y=0;y<25;y++)for(let x=0;x<40;x++){
   const was=passable(x,y,scene,old),now=passable(x,y);
   if(was&&!now)lost++;
   if(!was&&now)opened++;
  }
  const hit=[-2,0,2].every(lift=>{
   const m=fieldMarkerPosition(p,guards,lift);
   return pointerObject(m.x,m.y)?.id===p.id&&pointerObject(424,227+lift)?.id===p.id;
  });
  return [p.id,p.x,p.y,guards.length,lost,opened,hit,!!findPath([20,21],[26,17])];
 }
 assert.deepEqual(Array.from(vm.runInContext('('+checkPatrol+')()',w)),['kantariaPatrol',424,280,3,0,4,true,true]);
});

test('the Narikopolus marker clears the case and walks to the theft, then the cargo and exit take over',()=>{
 const world=campaign();
 function inspectCase(section){
  const s=replayCheckpoint(replaySections().find(r=>r.id===section));
  ({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=s);
  ready=true;introOpen=false;applyProgression();seedParty(s.position.x,s.position.y);
  const target=QuestGuide.current().target;
  const marker=fieldMarkerPosition(target,worldActorFootprints());
  const picked=pointerObject(marker.x,marker.y)?.id;
  if(nearPoint()?.id!==picked)approachPoint(marker.x,marker.y);
  const [gx,gy]=path.at(-1)??cell(units[0].x,units[0].y);
  return [target.id,picked,nearPoint(gx*T+8,gy*T+8)?.id,
   Inventory.items(quest,potions).filter(i=>i.id==='manorArtifacts').length,marker.y];
 }
 const probe=vm.runInContext('('+inspectCase+')',world);
 const before=[...probe('manor-artifacts')];
 assert.ok(before.pop()+12<88,'diamond stays above the glass even at the bottom of its bob');
 assert.deepEqual(before,['takeManorArtifacts','takeManorArtifacts','takeManorArtifacts',0]);
 assert.deepEqual([...probe('uskwood-return')].slice(0,4),['innReturn','innReturn','innReturn',1]);
});

test('El Guapo steps clear of Bob on every approach to the Vyre cot',async()=>{
 const world=campaign();
 async function inspectCot(){
  const s=replayCheckpoint(replaySections().find(r=>r.id==='vyre-wish-cast'));
  ready=true;introOpen=false;
  say=async()=>{};save=paintParty=updateObjective=()=>{};
  const outcomes=[];
  for(let y=200;y<=216;y+=16)for(let x=520;x<=568;x+=16){
   ({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=structuredClone(s));
   applyProgression();seedParty(x,y);
   if(nearPoint()?.id!=='vyreWishUse')continue;
   let now=0,started,arrived;
   performance.now=()=>now;
   setTimeout=(done,ms)=>{
    const leader=units[0],first=VyreWish.stagePose(leader)||leader;
    started=first.x===x&&first.y===y;
    now=ms*.55;
    arrived=!VyreWish.stagePose(leader);
    now=ms;done();
   };
   await VyreWish.interact('vyreWishUse');
   const bob=VyreWish.npcs().find(n=>n.id==='bob'),hero=units[0];
   outcomes.push(started&&arrived&&Math.abs(hero.x-bob.x)>=20&&
    passable(...cell(hero.x,hero.y))&&nearPoint()?.id==='vyreWishHearBob');
  }
  return outcomes;
 }
 const results=await vm.runInContext('('+inspectCot+')()',world);
 assert.equal(results.length,7);
 assert.ok(results.every(Boolean));
});

test('church diamonds lead to the aisle and broken altar even from the wrong side of the pews',()=>{
 const world=campaign();
 function probe(section,x,y){
  const s=replayCheckpoint(replaySections().find(r=>r.id===section));
  ({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=s);
  if(section==='church-altar')quest.altarBroken=true;
  ready=true;introOpen=false;applyProgression();seedParty(x,y);
  const q=QuestGuide.current(),t=q.target,m=fieldMarkerPosition(t,worldActorFootprints());
  const start=nearPoint()?.id,pick=pointerObject(m.x,m.y)?.id;
  approachPoint(m.x,m.y);
  const [gx,gy]=path.at(-1);
  return [start,t.id,t.x,t.y,m.x,pick,nearPoint(gx*T+8,gy*T+8)?.id,q.text];
 }
 const read=vm.runInContext('('+probe+')',world);
 for(const [section,x,id,y,word] of [['church-final',408,'allamarFight',176,/aisle/],['church-altar',376,'assassinBoon',160,/altar/]]){
  const row=[...read(section,x,216)],goal=row.pop();
  assert.deepEqual(row,[undefined,id,328,y,328,id,id]);
  assert.match(goal,word);
 }
});

test('the unseen attackers prompt belongs to the ambush alone',()=>{
 const w=campaign();
 function labels(id){
  const s=replayCheckpoint(replaySections().find(r=>r.id===id));
  ({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=SaveFiles.decode(SaveFiles.encode(s)));
  applyProgression();seedParty(s.position.x,s.position.y);
  const g=QuestGuide.current(),p=g.target,m=fieldMarkerPosition(p,worldActorFootprints());
  return [g.text,p.label,nearPoint(p.x,p.y)?.label,pointerObject(m.x,m.y)?.label];
 }
 const replay=vm.runInContext('('+labels+')',w);
 for(const [id,text] of [['arego-fex-ambush','Face the unseen attackers'],['arego-fex-arrival','Face Fex at the Inferno Gate'],['arego-fex-rematch','Confront Fex again']]){
  assert.deepEqual([...replay(id)],Array(4).fill(text));
 }
});

test('Fex speaks at the Inferno Gate and the unseen attackers replay keeps both casters concealed',()=>{
 const w=campaign();
 function visit(id){
  const s=replayCheckpoint(replaySections().find(r=>r.id===id));
  ({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=SaveFiles.decode(SaveFiles.encode(s)));
  applyProgression();seedParty(s.position.x,s.position.y);
  const feet=worldActorFootprints(),p=nearPoint(),m=fieldMarkerPosition(p,feet);
  const old=quest.aregoFexArrived?[{x:320,y:274},{x:376,y:272}]:InfernoGate.npcs();
  let changed=0;
  for(let y=0;y<25;y++)for(let x=0;x<40;x++)if(passable(x,y,scene,old)!==passable(x,y,scene,feet))changed++;
  return [feet.map(n=>n.id).join(','),p.id,pointerObject(m.x,m.y)?.id,pointerObject(424,203)?.id,changed];
 }
 const run=vm.runInContext('('+visit+')',w),id='aregoFexAmbush';
 assert.deepEqual([...run('arego-first-pact')],['visperthul','aregoAcceptPact','aregoAcceptPact',undefined,0]);
 assert.deepEqual([...run('arego-fex-arrival')],['visperthul,fex,razelago_revealed',id,id,id,0]);
 assert.deepEqual([...run('arego-fex-ambush')],['arego_bearded_devil,arego_bearded_devil',id,id,undefined,0]);
});

test('only an unambiguous visible speaker can claim an otherwise empty body tap',()=>{
 const w=campaign();
 function hit(id,x,y,cover){
  const s=replayCheckpoint(replaySections().find(r=>r.id===id));
  ({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=s);
  applyProgression();seedParty(s.position.x,s.position.y);
  if(cover)Object.assign(units[1],{x:328,y:208});
  return pointerObject(x,y)?.id;
 }
 const pick=vm.runInContext('('+hit+')',w);
 assert.equal(pick('kantaria-mayor',328,161),'kantariaMayor');
 assert.equal(pick('kantaria-mayor',328,161,true),undefined,'party in front of the mayor');
 assert.equal(pick('kantaria-mayor',304,161),undefined,'space beside the actor');
 assert.equal(pick('kantaria-deed',232,169),'uskwoodDeed');
 assert.equal(pick('kantaria-gifts',424,176),'kantariaGifts');
 assert.equal(pick('employer',328,65),undefined,'concealed employer');
 assert.equal(pick('egorian-excruciation-dottari',400,160),undefined,'several guards');
 assert.equal(pick('sethic-mansion-bob',568,121),undefined,'prone figure');
 assert.equal(pick('church-final',408,125),undefined,'separate action across the room');
});

test('the diamond above a blocked door, actor heads and the hanging rope use reachable approach tiles',()=>{
 const listeners={},w=campaign(listeners),read=s=>vm.runInContext(s,w);
 read("ready=true;introOpen=false;scene='street';quest={briefed:true};lead='freya';seedParty(312,248);canvas.getBoundingClientRect=()=>({top:0,left:0,width:640,height:480})");
 const tap=(x,y)=>read('canvas.onpointerdown({clientX:'+x+',clientY:'+y+'+SCREEN.mapTop})');
 const end=()=>read('path.length&&nearPoint(path.at(-1)[0]*T+8,path.at(-1)[1]*T+8)?.id');
 assert.equal(read('passable(...cell(142,79))'),false);
 tap(142,77);
 assert.equal(end(),'silver');
 const key={key:'ArrowRight',target:{tagName:'CANVAS'},preventDefault(){}};
 listeners.keydown(key);listeners.keyup(key);
 for(let i=0;i<60;i++)w.update(1/30);
 assert.equal(read('path.length'),0);
 assert.equal(read('units[0].x'),328);
 tap(472,144);
 assert.equal(end(),'guard');
 read("scene='tavern';seedParty(312,280)");
 assert.equal(read('pointerObject(142,79)?.id'),undefined);
 tap(264,78);
 assert.equal(end(),'barkeep');
 for(const y of [44,57,61,85,112]){
  tap(584,y);
  assert.equal(end(),'rope');
 }
 read('quest.ropeCut=true');
 tap(536,83);
 assert.equal(end(),'stairs');
});

test('on-screen directions preserve sub-frame taps, continuous holds and cancellation',()=>{
 const w=campaign(),read=s=>vm.runInContext(s,w);
 read("ready=true;introOpen=false;scene='tavern';quest={briefed:true};lead='freya';seedParty(312,280)");
 function control(dir){
  const events={},button={dataset:{dir},setPointerCapture(){},addEventListener(k,fn){events[k]=fn;}};
  w.bindWalkButton(button);
  return {down:()=>button.onpointerdown({preventDefault(){},pointerId:1}),...events};
 }
 const up=control('up'),right=control('right'),pos=()=>read("[units[0].x,units[0].y].join()");
 for(let i=0;i<4;i++){up.down();up.pointerup();w.update(.3);}
 assert.equal(pos(),'312,216','four taps each finish one step');
 up.down();w.update(.6);up.pointerup();w.update(.3);
 assert.equal(pos(),'312,168','holding continues until released');
 for(const stop of ['pointercancel','lostpointercapture']){
  right.down();right[stop]();w.update(.5);
  assert.equal(read("keys.has('right')"),false);
 }
 assert.equal(pos(),'344,168','cancellation never adds a second step');
 for(const state of ['dialogOpen','journeyOpen','taskBusy','campaignLoading','battle']){
  read(state+'=true');up.down();read(state+'=false');w.update(.3);
  assert.equal(pos(),'344,168',state);
 }
 read("seedParty(312,280);approachPoint(584,112)");
 assert.ok(read('path.length'));
 up.down();up.pointerup();
 assert.equal(read('path.length'),0,'a direction interrupts the pending click path');
});

test('north approaches stop within speaking range of the Wight Mother, Skadi, Violetta and Bruce',async()=>{
 // At the old anchors each stop measured exactly 56 px. The next step
 // south is occupied, and interaction requires strictly less than 56.
 for(const [id,legs,x,y,point,speaker] of [
  ['darkrain-mother',[[2,1],[0,13],[3,1]],328,152,'darkrainMeetMother','draymus'],
  ['skadi-approach',[[0,6],[2,8]],328,152,'skadiParley','skadi'],
  ['dinyar-nidal',[[2,1],[0,11],[3,1]],328,168,'nidalConsult','draymus'],
  ['ilnius-bruce',[[0,9],[3,8]],456,216,'ilniusMeetBruce','bruce']
 ]){
  const events={},w=campaign(events),run=code=>vm.runInContext(code,w);
  w.checkpoint=w.replayCheckpoint(w.replaySections().find(s=>s.id===id));
  run('ready=true;introOpen=false;({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=checkpoint);applyProgression();seedParty(checkpoint.position.x,checkpoint.position.y)');
  const press=key=>events.keydown({key,target:{tagName:'CANVAS'},preventDefault(){}});
  for(const [index,count] of legs){
   const key=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'][index];
   for(let i=0;i<count;i++){press(key);events.keyup({key});w.update(.2);}
  }
  press('ArrowDown');w.update(.6);events.keyup({key:'ArrowDown'});
  assert.equal(run('units[0].x'),x,id);assert.equal(run('units[0].y'),y,id);
  assert.equal(w.nearPoint()?.id,point,id);
  assert.equal(w.nearPoint(x,y+96)?.id,point,'the original southern approach still works');
  const lines=[];w.say=async name=>lines.push(name);w.travel=async()=>{};
  press('Enter');await new Promise(resolve=>setImmediate(resolve));
  assert.equal(lines[0],speaker,id);
 }
});

test('the Silver Star marks the stairs after leaving the rope and the remaining altar task after victory',async()=>{
 const w=campaign(),read=s=>vm.runInContext(s,w);
 w.start=w.replayCheckpoint(w.replaySections().find(section=>section.id==='tavern'));
 read('ready=true;introOpen=false;({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=start);applyProgression();seedParty(568,136)');
 const guide=()=>w.QuestGuide.current(),saved=[];
 let pick=1;
 w.say=async(_speaker,_text,choices)=>choices?pick:0;
 w.save=()=>saved.push(structuredClone(w.captureCheckpoint()));
 async function inspect(){
  await w.interact('rope');await new Promise(resolve=>setImmediate(resolve));
  assert.equal(read('taskBusy'),false);
 }
 assert.equal(guide().target.id,'rope');
 await inspect();
 assert.equal(guide().target.id,'stairs');
 assert.equal(w.nearPoint().id,'rope','a second inspection remains possible');
 assert.equal(saved.at(-1).quest.stairsKnown,true);
 assert.ok(!saved.at(-1).quest.ropeCut&&!saved.at(-1).quest.bell);
 assert.equal(w.document.getElementById('objective').textContent,guide().text);
 pick=0;await inspect();assert.equal(read('quest.ropeCut'),true);
 read("quest={briefed:true,entered:true,victory:true}");
 assert.equal(guide().target.id,'stairs','old checkpoint with no bell decision');
 read("scene='temple';seedParty(312,168)");
 for(const [flag,verb] of [[null,/Take/],['scimitar',/Plant.*rapier/],['planted',/Burn/]]){
  if(flag)read('quest.'+flag+'=true');
  w.updateObjective();
  assert.match(guide().text,verb);
  assert.equal(w.document.getElementById('objective').textContent,guide().text);
 }
});

test('Ash House gives the pending report once and directions to Scarlet Manor on a return visit',async()=>{
 const world=campaign(),run=script=>vm.runInContext(script,world);
 const stage=vm.runInContext(`id=>{
  const s=replayCheckpoint(replaySections().find(r=>r.id===id));
  ({quest,lead,hp,uses,potions,mendUses,progression,inventory}=s);
  scene='longacre_square';applyProgression();seedParty(328,296);
 }`,world);
 let card;
 world.journeyCard=async(_title,summary)=>{card=summary;};
 const travel=async()=>{await world.travel('ash_house',328,296);return card;};
 stage('decrees');run('quest.noticePosted=true');
 assert.match(await travel(),/post.*1\/4/i);
 stage('manor-decree');run('quest.deputiesReported=false');
 assert.match(await travel(),/report/i);
 run('quest.deputiesReported=true');
 assert.match(await travel(),/notices.*Scarlet Manor/);
 run('quest.tavernNoticeTorn=true');
 assert.equal((await travel()).includes('notices'),false);
 assert.match(card,/square.*Scarlet Manor/);
 stage('last-stand');
 assert.match(await travel(),/Razelago/,'the next chapter keeps its own return');
});

test('the Silver Star keeps five bodies clear and reverses from the rope to the stairs',()=>{
 const w=campaign();
 vm.runInContext("ready=true;introOpen=false;scene='tavern';quest={briefed:true,entered:true};lead='freya';seedParty(312,280)",w);
 const body=vm.runInContext('units.map(u=>[u.x,u.y])',w);
 assert.equal(body.length,5);
 assert.equal(body[0].join(),'312,280');
 for(let i=0;i<body.length;i++)for(let j=0;j<i;j++){
  assert.ok(Math.abs(body[i][0]-body[j][0])>=32||Math.abs(body[i][1]-body[j][1])>=56,'visible on arrival');
 }
 w.approachPoint(582,116);
 for(let i=0;i<220;i++)w.update(1/30);
 assert.equal(w.nearPoint()?.id,'rope');
 w.beginWalkTap('left');w.beginWalkTap('left');
 for(let i=0;i<30;i++)w.update(1/30);
 assert.equal(w.nearPoint()?.id,'stairs');
 assert.equal(vm.runInContext("new Set(units.map(u=>u.x+','+u.y)).size",w),5);
});

test('a one-tile passage, staged follower and blocked corner never cause a jump',()=>{
 const w=campaign();
 vm.runInContext("ready=true;introOpen=false;scene='street';quest={briefed:true};lead='freya';seedParty(312,248)",w);
 const result=vm.runInContext('('+function(){
  const onPath=(x,y)=>x===312&&y>=168&&y<=376||y===168&&x>=312&&x<=520;
  passable=(gx,gy)=>onPath(gx*T+8,gy*T+8);
  seedParty(312,248);
  // A script is allowed to stage a companion after seeding, as in the bath.
  Object.assign(units[1],{x:312,y:360});
  update(.2);
  if(units[1].y!==360)return 'staged pose moved';
  const route=[...Array(5).fill('up'),...Array(13).fill('right'),...Array(13).fill('left'),...Array(5).fill('down')];
  for(const d of route){
   const before=units.map(u=>[u.x,u.y]);
   if(!beginWalkTap(d))return 'leader stuck';
   update(.2);
   for(const [i,u] of units.entries()){
    if(!onPath(u.x,u.y))return u.id+' left passage';
    if(Math.abs(before[i][0]-u.x)+Math.abs(before[i][1]-u.y)>16)return u.id+' skipped a tile';
   }
  }
  return '';
 }+')()',w);
 assert.equal(result,'');
});


test('a checkpoint on the former temple approach can still speak to Viggo or leave the tile',()=>{
 const w=campaign();
 const result=vm.runInContext('('+function(){
  const original=replayCheckpoint(replaySections().find(s=>s.id==='temple'));
  original.position={x:312,y:152};
  const restored=SaveFiles.decode(SaveFiles.encode(original));
  ({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=restored);
  applyProgression();ready=true;introOpen=false;
  seedParty(restored.position.x,restored.position.y);
  const before=[units[0].x,units[0].y,nearPoint()?.id];
  beginWalkTap('down');update(.2);
  beginWalkTap('up');update(.2);
  return before.concat(units[0].x,units[0].y,nearPoint()?.id);
 }+')()',w);
 assert.deepEqual([...result],[312,152,'altar',312,168,'altar']);
});

test('held combat controls cannot change the proposed recipient, next turn or target after blur',()=>{
 const events={},w=campaign(events),run=s=>vm.runInContext(s,w);
 const down=(key,repeat=false)=>events.keydown({key,repeat,target:{tagName:'CANVAS'},preventDefault(){}});
 const buttons=['attack','special','guard','potion'].map(action=>({dataset:{action},focus(){}}));
 w.combatButtons=()=>buttons;
 w.paintBattle=w.paintCombatSelection=()=>{};
 run("ready=true;introOpen=false;quest={briefed:true};scene='street';lead='freya';seedParty(312,248);hp.freya=10;hp.jason=11;");
 run("battle={control:{actor:'jamal',round:1,mode:'commands',index:1},ally:'freya',target:0,enemies:[{hp:10},{hp:12},{hp:14}]}");
 down('ArrowDown');down('Enter');
 assert.equal(run('battle.control.mode'),'ally');
 down('ArrowDown',true);down('ArrowDown',true);
 assert.equal(run('battle.ally'),'freya');
 events.keyup({key:'ArrowDown'});
 down('ArrowDown');down('ArrowDown',true);
 assert.equal(run('battle.ally'),run('units[2].id'),'a fresh direction still repeats in the same list');
 events.visibilitychange();down('ArrowDown',true);
 assert.equal(run('battle.ally'),run('units[2].id'),'focus loss requires a new press');
 run("battle.control={actor:'freya',round:1,mode:'commands',index:0}");
 down('d');down('Enter');down('d',true);
 assert.equal(run('battle.control.mode'),'enemy');
 assert.equal(run('battle.target'),0);
 events.keyup({key:'d'});down('d');down('d',true);
 assert.equal(run('battle.target'),2);
 run("battle.control={actor:'freya',round:2,mode:'commands',index:0}");
 down('d',true);assert.equal(run('battle.control.index'),0);
 down('d');assert.equal(run('battle.control.index'),1);
 run("battle.control={actor:'jason',round:2,mode:'commands',index:0}");
 down('d',true);assert.equal(run('battle.control.index'),0);
});

test('keyboard navigation in the enemy dropdown cannot activate Guard',()=>{
 const events={},w=campaign(events),run=s=>vm.runInContext(s,w),actions=[];
 const buttons=['attack','special','guard','potion'].map(action=>({dataset:{action},focus(){}}));
 w.combatButtons=()=>buttons;
 w.paintBattle=w.paintCombatSelection=()=>{};
 w.performAction=action=>actions.push(action);
 run("ready=true;introOpen=false;battle={target:0,enemies:[{hp:20},{hp:20}],control:{actor:'freya',round:1,mode:'commands',index:0}}");
 const dropdown=w.document.getElementById('combat-target');
 Object.assign(dropdown,{tagName:'SELECT',id:'combat-target'});
 const press=key=>events.keydown({key,target:dropdown,preventDefault(){throw Error('intercepted '+key);}});
 for(const key of ['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Enter',' '])press(key);
 assert.equal(run('battle.control.index'),0);
 assert.deepEqual(actions,[]);
 dropdown.value='1';dropdown.onchange({target:dropdown});
 assert.equal(run('battle.target'),1);
 events.keydown({key:'e',target:dropdown,preventDefault(){}});
 assert.equal(run('battle.control.mode'),'enemy','explicit combat shortcut remains active');
});

test('steering after the toolbar puts Enter back on the visible field',()=>{
 const events={}, {w,doc,$}=desktopMenu(events),field=$('game');
 Object.assign(field,{tagName:'CANVAS',focus(){doc.activeElement=field;},scrollIntoView(){w.scrollY=0;}});
 const toolbar={tagName:'BUTTON',id:'reset'};
 const press=(key,target=doc.activeElement)=>{
  let handled=false;
  events.keydown({key,target,preventDefault(){handled=true;}});
  events.keyup({key});
  return handled;
 };
 let count=0;
 w.interact=()=>count++;
 for(const [key,fromPad] of [['ArrowLeft',false],['a',false],['ArrowLeft',true]]){
  vm.runInContext("scene='street';quest={briefed:true};lead='freya';seedParty(312,248)",w);
  doc.activeElement=toolbar;w.scrollY=560;
  assert.equal(press(key,fromPad?field:toolbar),true);
  assert.equal(vm.runInContext('units[0].step.tx',w),296);
  assert.equal(doc.activeElement,field);
  assert.equal(w.scrollY,0);
  press('Enter');
 }
 assert.equal(count,3);
 doc.activeElement=toolbar;
 assert.equal(press('Enter'),false,'deliberate button activation still works');
 assert.equal(press(' '),false);
 assert.equal(press('e'),true,'E belongs to the field, even after a click');
 assert.equal(count,4);
 for(const target of [{id:'section-search',tagName:'INPUT'},{id:'section-replay',tagName:'SELECT'}]){
  doc.activeElement=target;
  for(const key of ['ArrowLeft','a','e','Enter'])assert.equal(press(key),false);
  assert.equal(doc.activeElement,target);
 }
 assert.equal(count,4);
});

test('opening Pause below the field brings all of its controls back into view',()=>{
 const events={}, {w,doc,$}=desktopMenu(events);
 w.scrollY=560;
 $('game').scrollIntoView=()=>{w.scrollY=0;};
 events.keydown({key:'p',target:{tagName:'BUTTON'},preventDefault(){}});
 assert.equal(w.scrollY,0);
 assert.equal(doc.activeElement.textContent,'Resume');
 events.keydown({key:'ArrowRight',target:doc.activeElement,preventDefault(){}});
 assert.equal(doc.activeElement.textContent,'Party & equipment');
});

test('held directions stop at an overlay boundary and fresh inventory navigation still repeats',()=>{
 const events={},menu=desktopMenu(events),{w,doc,$}=menu;
 const down=(key,repeat=false)=>events.keydown({key,repeat,target:{tagName:'CANVAS'},preventDefault(){}});
 w.Handheld.show();
 down('ArrowDown');assert.equal(doc.activeElement.textContent,'Inventory');
 down('Enter');
 assert.equal($('pause-panel').dataset.view,'inventory');
 down('ArrowDown',true);down('ArrowDown',true);
 assert.equal(doc.activeElement,menu.options.children[0]);
 events.keyup({key:'ArrowDown'});down('ArrowDown');down('ArrowDown',true);
 assert.equal(doc.activeElement,menu.options.children[2]);
 down('Escape');down('ArrowDown',true);
 assert.equal(doc.activeElement.textContent,'Resume');
});

test('a direction plus confirm previews an unseen instant command without delaying shortcuts',()=>{
 const w=campaign(),run=s=>vm.runInContext(s,w),actions=[];
 const buttons=['attack','special','smoke','guard','potion','phase'].map((action,i)=>({
  dataset:{action},disabled:[1,2,4].includes(i),focus(){}
 }));
 w.combatButtons=()=>buttons;
 w.document.getElementById('actions').classList.contains=c=>c==='has-aux';
 w.document.hasFocus=()=>true;
 w.paintBattle=w.paintCombatSelection=()=>{};
 w.performAction=action=>actions.push(action);
 run("ready=true;introOpen=false;battle={control:{actor:'jamal',round:1,mode:'commands',index:0}}");
 const press=key=>w.handleCombatKey({key,preventDefault(){}});
 const frame=()=>run('markCombatPreview(battle.control)');
 press('ArrowDown');frame();
 press('ArrowLeft');press('Enter');press('Enter');
 assert.equal(run('battle.control.index'),5,'skip the depleted potion');
 assert.deepEqual(actions,[],'both confirms precede the new Phase preview');
 w.Handheld.isOpen=()=>true;frame();w.Handheld.isOpen=()=>false;
 press('e');assert.deepEqual(actions,[],'a covered frame does not count');
 frame();press(' ');assert.deepEqual(actions,['phase']);
 press('ArrowRight');press('e');assert.equal(actions.length,1);
 frame();press('Enter');assert.deepEqual(actions,['phase','guard']);
 press('ArrowLeft');press('6');assert.deepEqual(actions,['phase','guard','phase'],'explicit number is immediate');
 press('ArrowRight');press('ArrowUp');press('Enter');
 assert.equal(run('battle.control.mode'),'enemy','fast Attack still opens targeting');
});

test('a keyboard confirmation requires a visible frame for the chosen ally or enemy',()=>{
 const w=campaign(),run=s=>vm.runInContext(s,w),actions=[];
 const buttons=['attack','special','guard','potion'].map(action=>({dataset:{action},focus(){}}));
 w.combatButtons=()=>buttons;
 w.paintBattle=w.paintCombatSelection=()=>{};
 w.performAction=action=>actions.push(action);
 w.document.hasFocus=()=>true;
 run("ready=true;introOpen=false;quest={briefed:true};scene='street';lead='freya';seedParty(312,248);hp.freya=10;hp.jason=11");
 run("battle={control:{actor:'freya',round:1,mode:'commands',index:0},ally:'freya',target:0,enemies:[{hp:10},{hp:10}]}");
 const key=key=>w.handleCombatKey({key,preventDefault(){}});
 const frame=()=>run('markCombatPreview(battle.control)');
 key('Enter');key('Enter');
 assert.deepEqual(actions,[],'queued Enter must show the target first');
 frame();key('ArrowRight');key('Enter');
 assert.deepEqual(actions,[],'a changed target needs a new frame');
 frame();key('Enter');
 assert.deepEqual(actions,['attack']);
 key('Escape');key('Enter');key('Enter');
 assert.equal(actions.length,1,'reopening the same attack invalidates the old preview');
 key('Escape');key('4');key('Enter');
 assert.equal(actions.length,1);
 frame();key('ArrowDown');key('Enter');
 assert.equal(actions.length,1,'do not reuse the last ally preview');
 frame();
 w.Handheld.isOpen=()=>true;frame();w.Handheld.isOpen=()=>false;
 key('Enter');assert.equal(actions.length,1,'a covered frame does not count');
 frame();key('Enter');assert.deepEqual(actions,['attack','potion']);
 key('Escape');key('3');
 w.beginCombatChoice('smoke');w.beginCombatChoice('phase');
 run('battle.scripted=true');w.beginCombatChoice('special');
 assert.deepEqual(actions,['attack','potion','guard','smoke','phase','special']);
});

test('held keys cannot move a loaded character or navigate the menu after cancellation',()=>{
 const listeners={},w=campaign(listeners),evalIn=src=>vm.runInContext(src,w);
 evalIn("ready=true;introOpen=false;quest={briefed:true};scene='street';lead='freya';seedParty(312,248)");
 const press=(key,repeat=false)=>listeners.keydown({key,target:{tagName:'CANVAS'},preventDefault(){},repeat});
 let cancelled=0,navigated=0;
 w.stopLoad=()=>cancelled++;
 evalIn('campaignLoading=true;cancelCampaignLoad=stopLoad');
 press('ArrowUp');press('Escape');press('Escape',true);
 assert.equal(cancelled,1);
 evalIn('campaignLoading=false;cancelCampaignLoad=null');
 const original=w.Handheld.key;
 w.Handheld.key=()=>{navigated++;return true;};
 press('ArrowUp',true);press('Escape',true);
 assert.equal(navigated,0);
 w.Handheld.key=original;
 press('ArrowUp',true);w.update(.2);
 assert.equal(evalIn('units[0].y'),248);
 listeners.keyup({key:'ArrowUp'});
 press('ArrowUp');press('ArrowUp',true);w.update(.4);
 assert.equal(evalIn('units[0].y'),216,'a fresh press still walks continuously');
 listeners.keyup({key:'ArrowUp'});
 press('ArrowUp',true);w.update(.2);
 assert.equal(evalIn('units[0].y'),216);
});

test('companions rejoin past the chapel aisle, the quayside turn and the Remesiana wall',()=>{
 const w=campaign();
 const checkRoute=vm.runInContext('('+function(id,x,y,route,back){
  const s=replayCheckpoint(replaySections().find(r=>r.id===id));
  ({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=s);
  applyProgression();ready=true;introOpen=false;seedParty(x,y);
  const before=JSON.stringify([quest,hp,inventory]),leader=units[0];
  const directions={U:'up',D:'down',L:'left',R:'right'};
  const reverse={U:'D',D:'U',L:'R',R:'L'};
  function step(d){
   const start=units.map(u=>[u.x,u.y]);
   if(d&&!beginWalkTap(directions[d]))throw Error(id+' blocked input '+d);
   update(keys.has('run')?.125:.2);
   const taken=new Set();
   for(const [i,u] of units.entries()){
    const tile=cell(u.x,u.y);
    if(!passable(...tile)||taken.has(tile.join()))throw Error(id+' invalid destination '+u.id);
    taken.add(tile.join());
    if(Math.abs(u.x-start[i][0])+Math.abs(u.y-start[i][1])>16)throw Error(id+' skipped tile '+u.id);
   }
  }
  for(const d of route)step(d);
  if(back){
   if(id==='senara-grave-lockdown')keys.add('run');
   for(const d of [...route].reverse())step(reverse[d]);
   if(keys.has('run'))for(const d of 'UD'.repeat(7))step(d);
   keys.delete('run');
  }
  for(let i=0;i<14;i++)step();
  if(JSON.stringify([quest,hp,inventory])!==before)throw Error(id+' campaign data changed');
  if(units.some(u=>u.step||Math.hypot(u.x-leader.x,u.y-leader.y)>128))throw Error(id+' follower left behind');
  return [leader.x,leader.y,units.length];
 }+')',w);
 const chapel='U'.repeat(8)+'RUU'+'R'.repeat(10);
 const quay='U'.repeat(10)+'RRRRUUUU'+'R'.repeat(8)+'UURR';
 const wall='UU'+'L'.repeat(5)+'UU'+'L'.repeat(19);
 assert.deepEqual([...checkRoute('fastness-chapel',328,344,chapel,true)],[328,344,6]);
 assert.deepEqual([...checkRoute('senara-grave-lockdown',360,344,quay,true)],[360,344,6]);
 assert.deepEqual([...checkRoute('remesiana-florio',472,216,wall,false)],[88,152,6]);
});

test('a jail checkpoint with unfinished square postings marks the return path',()=>{
 const w=campaign();
 const inspectJail=vm.runInContext('('+function(remove){
  const original=replayCheckpoint(replaySections().find(s=>s.id==='dismissal'));
  for(const key of remove)delete original.quest[key];
  const s=SaveFiles.decode(SaveFiles.encode(original));
  ({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=s);
  applyProgression();seedParty(s.position.x,s.position.y);updateObjective();
  const guide=QuestGuide.current();
  return [guide.target.id,guide.text,nearPoint(328,344)?.id,visiblePoints().some(p=>p.id==='jailDecree')];
 }+')',w);
 for(const [flags,missing] of [[['noticePosted','tavernPosted'],'board and tavern'],[['noticePosted'],'board notice'],[['tavernPosted'],'Last Stand notice']]){
  const [marker,goal,nearest,canTalk]=inspectJail(flags);
  assert.equal(marker,'jailReport');
  assert.equal(nearest,marker);
  assert.ok(canTalk);
  assert.ok(goal.includes(missing));
 }
 assert.equal(inspectJail([])[0],'jailDecree');
});

test('Corrine waits at the south gate only after the temple, with room for a saved leader',()=>{
 const w=campaign();
 function visit(id,parked){
  const s=replayCheckpoint(replaySections().find(r=>r.id===id));
  if(parked)s.position={x:328,y:360};
  ({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=SaveFiles.decode(SaveFiles.encode(s)));
  applyProgression();ready=true;introOpen=false;seedParty(s.position.x,s.position.y);
  const guide=()=>worldActorFootprints().find(n=>n.id==='corrine');
  if(!guide())return [nearPoint()?.id];
  const {x,y}=guide(),p=QuestGuide.current().target,m=fieldMarkerPosition(p,worldActorFootprints());
  const hits=[pointerObject(m.x,m.y)?.id,pointerObject(x,y-44)?.id];
  if(parked){
   if(!passable(...cell(328,360))||nearPoint()?.id!==p.id||!beginWalkTap('left'))return [];
   update(.2);
  }
  return [x,guide().x,y,...hits,units[0].x,nearPoint()?.id];
 }
 const run=vm.runInContext('('+visit+')',w),id='egorianThorntown';
 assert.deepEqual([...run('egorian-handover')],[undefined]);
 assert.deepEqual([...run('egorian-thorntown')],[328,328,360,id,id,488,undefined]);
 assert.deepEqual([...run('egorian-thorntown',true)],[376,376,360,id,id,312,id]);
});

test('Kantaria traders occupy their feet until the crowd leaves, and old saves can walk out',()=>{
 const w=campaign();
 const result=vm.runInContext('('+function(){
  const s=replayCheckpoint(replaySections().find(r=>r.id==='market-listen'));
  s.position={x:216,y:184};
  ({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=SaveFiles.decode(SaveFiles.encode(s)));
  applyProgression();ready=true;introOpen=false;seedParty(s.position.x,s.position.y);
  const tile=cell(216,184);
  const blocked=!passable(...tile),wasHere=units[0].x===216&&units[0].y===184;
  const left=['up','down','left','right'].some(d=>beginWalkTap(d));
  update(.2);
  const moved=Math.abs(units[0].x-216)+Math.abs(units[0].y-184)===16;
  const target=nearPoint(200,200)?.id;
  quest.marketRiot=true;
  return [blocked,wasHere,left,moved,target,passable(...tile)];
 }+')()',w);
 assert.deepEqual([...result],[true,true,true,true,'marketSurvey',true]);
});

test('Back keeps the selected Tathlum briefing or map and its section of the guide',async()=>{
 const {w,doc,$,options,key,text,choose}=desktopMenu();
 const focus=()=>doc.activeElement.textContent;
 w.Handheld.show('quest');
 choose('Tathlum journal');
 for(const [i,[title,summary]] of w.BarleybridgeScout.planNotes.entries()){
  choose(title);
  assert.equal(text(),summary.replaceAll('\n\n',' '));
  if(i===1)key('Escape');else choose('Back');
  assert.equal(focus(),title);
 }
 key('Escape');assert.equal(focus(),'Tathlum journal');
 choose('Planning maps');
 const names=options.children.slice(0,-1).map(b=>b.textContent);
 assert.equal(names.length,10);
 $('pause-plan-map').getContext=()=>({clearRect(){}});
 // A denied map must also leave a way back to the selected row.
 w.imageLoad=async()=>{throw Error('unavailable');};
 for(const [i,name] of names.entries()){
  await options.children[i].onclick();
  assert.equal($('pause-panel').dataset.view,'plan-map');
  if(i%2)key('Escape');else choose('Back');
  assert.equal(focus(),name);
 }
 choose('Back');assert.equal(focus(),'Planning maps');
});

test('Current quest labels the visible stops and preserves planning and resume routes',()=>{
 const w=campaign(),$=w.document.getElementById,run=source=>vm.runInContext(source,w);
 const map=$('pause-plan-map'),details=$('pause-details'),options=$('pause-options');
 const numbers=[],rects=[],floors=[];
 const g={save(){},restore(){},scale(){},fillRect(...args){rects.push(args);},fillText(...args){numbers.push(args);}};
 map.getContext=()=>g;
 map.setAttribute=(key,value)=>{map[key]=value;};
 details.replaceChildren=(...rows)=>{details.children=rows;};
 details.append=key=>{details.key=key;};
 options.replaceChildren=()=>{options.children=[];};
 options.append=button=>options.children.push(button);
 w.document.createElement=()=>({dataset:{},children:[],append(row){this.children.push(row);},focus(){w.document.activeElement=this;}});
 w.SceneLayers.draw=(context,layer,image,t,settings)=>floors.push([context===g,settings.area,image.id,settings.reduced]);
 const open=vm.runInContext(`id=>{
  const s=replayCheckpoint(replaySections().find(r=>r.id===id));
  ({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=SaveFiles.decode(SaveFiles.encode(s)));
  applyProgression();seedParty(s.position.x,s.position.y);updateObjective();
  art[scene]={id:scene};ready=true;Handheld.show('quest');
 }`,w);
 const press=(key,repeat=false)=>w.Handheld.key({key,repeat,preventDefault(){}});
 const labels=()=>Array.from(details.key.children,p=>[p.dataset.pin,p.textContent]).filter(([pin])=>pin);
 open('westcrown-freight');
 assert.equal(map.hidden,false);
 assert.deepEqual(floors,[[true,'westcrown_quay','westcrown_quay',true]]);
 assert.deepEqual(labels(),[['you','You'],['1','Check the freight ledger'],['2','Deliver the sealed note'],['3','Check the canal berth']]);
 assert.deepEqual(numbers.map(([n,x,y])=>[n,Math.floor(x),Math.floor(y)]),[['1',36,84],['2',184,76],['3',288,188]]);
 assert.match(map['aria-label'],/3 Check the canal berth/);
 press('F1',true);assert.ok(w.Handheld.isOpen());
 press('F1');assert.ok(!w.Handheld.isOpen());
 open('guapo-invite');
 assert.deepEqual(labels(),[['you','You'],['goal','Objective']]);
 assert.deepEqual(options.children.map(b=>b.textContent),['Planning maps','Tathlum journal','Back']);
 // The party starts on the objective. Leave its pin at 164,172 and the diamond just above it.
 assert.ok(rects.some(([x,y,width])=>x===155&&y===150&&width===19));
 assert.ok(rects.some(([x,y,width])=>x===158&&y===166&&width===13));
 options.children[0].onclick();
 assert.equal($('pause-panel').dataset.view,'planning-maps');
 assert.ok(map.hidden);press('Escape');assert.ok(!map.hidden);
 options.children[1].onclick();
 assert.equal($('pause-panel').dataset.view,'plan-notes');
 assert.ok(map.hidden);press('Escape');assert.ok(!map.hidden);
 press('Escape');assert.equal($('pause-panel').dataset.view,'home');assert.ok(map.hidden);
 press('p');assert.ok(!w.Handheld.isOpen());
 run("QuestGuide.current=()=>({text:'Return to the river',target:{id:'hidden',x:24,y:24,label:'Secret'}});Handheld.show('quest')");
 assert.deepEqual(labels(),[['you','You']]);
 assert.doesNotMatch(map['aria-label'],/Secret/);
 run("Handheld.close();briefingOpen=true;Handheld.show('quest')");
 assert.ok(map.hidden);
 run("Handheld.close();briefingOpen=false;battle={};Handheld.show('combat-help')");
 assert.ok(map.hidden);assert.equal($('pause-title').textContent,'Combat help');
});

test('the battle dock leaves HP to live badges during an action and honors hidden targets',()=>{
 const w=campaign(),$=w.document.getElementById,run=source=>vm.runInContext(source,w);
 const label=$('combat-target'),dock=$('battle');
 const options=[];
 label.append=option=>options.push(option.textContent);
 label.replaceChildren=()=>{options.length=0;};
 run("units=[{id:'freya'}];paintParty=()=>{};battle={round:1,turn:0,ally:'freya',target:0,enemies:[{name:'Dent',hp:19,max:26}]};paintBattle()");
 assert.deepEqual(options,['Dent 19/26']);
 assert.equal(dock.dataset.resolving,'');
 run("battle.busy=true;battle.enemies[0].hp=7;battle.order=[{side:'enemy',index:0,name:'Dent'}];paintBattle()");
 assert.equal(dock.dataset.resolving,'yes');
 assert.ok(label.disabled);
 run("battle.busy=false;battle.order=null;paintBattle()");
 assert.equal(dock.dataset.resolving,'');
 assert.deepEqual(options,['Dent 7/26']);
 run("battle.scripted=true;battle.scriptActor='freya';battle.script={enemyStatus:()=>'HIDDEN',command:()=>({name:'Reveal',label:'REVEAL'})};paintBattle()");
 assert.deepEqual(options,['Dent HIDDEN']);
 assert.ok(label.disabled);
});

test('a clear first tile must not lead back into a dead end on the quest map',()=>{
 const world=campaign(),load=vm.runInContext('('+inspect+')',world);
 for(const [name,x,y,label] of [
  ['egorian-tailor-departure',184,312,'Left'],
  ['egorian-tailor-departure',168,312,'Left then Down'],
  ['egorian-tailor-departure',152,312,'Down'],
  ['egorian-excruciation-charges',472,168,'Right'],
  ['egorian-excruciation-charges',488,168,'Right then Down']
 ]){
  assert.deepEqual([...load(world.replaySections().find(s=>s.id===name))],[]);
  world.position={x,y};
  const result=vm.runInContext("fieldDetour(position,QuestGuide.current().target,(x,y,f)=>passable(...cell(x,y),scene,f))",world);
  assert.equal(result?.label,label,name+' '+x+','+y);
 }
});

test('blocked quest bearings give the opening steps to an interaction, including both Barrowood bends',()=>{
 const world=campaign(),load=vm.runInContext('('+inspect+')',world);
 for(const [id,label] of [['barrow-grove','Right then Up'],['covenant-road','Right then Up'],['egorian-tailor-departure','Down then Right'],['streets',null]]){
  assert.deepEqual([...load(world.replaySections().find(s=>s.id===id))],[]);
  const hint=vm.runInContext(`(()=>{
   const goal=QuestGuide.current();
   const target=goal.targets?.[0]??goal.target;
   const step=fieldDetour(units[0],target,(x,y,f)=>passable(...cell(x,y),scene,f));
   return step?.label??null;
  })()`,world);
  assert.equal(hint,label,id);
 }
});

for(const protocol of ['file:','https:'])test(protocol+' distant replay only retires obsolete backdrops in the local game',async()=>{
 const world=campaign({},protocol),run=code=>vm.runInContext(code,world),requests=[];
 let fail='',hold='',held;
 world.console={error(){}};
 world.Image=class{
  removeAttribute(){}
  set src(url){
   this.name=url.slice('art-test/'.length);
   requests.push(this.name);
   if(this.name===hold){held=this;return;}
   queueMicrotask(()=>this.name===fail?this.onerror?.():this.onload?.());
  }
 };
 run("lead='freya';introOpen=false;save=()=>true;buildFlicker=()=>{};say=async()=>{};window.NextChapter.syncRoster=()=>{};");
 const rows=run('replaySections().map(replayCheckpoint)'),enter=run('(s)=>{({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=structuredClone(s));applyProgression();setScene(scene,s.position.x,s.position.y);return fieldBackdrop()?.name;}');
 const load=async stage=>{
  assert.equal(await world.prepareCampaign(stage),true);
  for(const s of rows)if(world.artStage(s)===stage)assert.ok(enter(s),s.scene);
 };
 for(let stage=0;stage<12;stage++)await load(stage);
 assert.equal(requests.length,new Set(requests).size,'ordinary journey never requests the same sheet twice');
 assert.ok(run('art.remesiana&&art.corentyn_quay&&imageRequests.has(scenes.egorian_bridge.image)'));
 if(protocol!=='file:'){
  assert.equal(run('loadedArtStages.size'),12);
  assert.equal(run('stageSources.size'),0);
  const count=requests.length;
  for(let stage=11;stage>=0;stage--)await load(stage);
  assert.equal(requests.length,count,'a hosted replay never downloads an older chapter again');
  return;
 }
 assert.deepEqual([...run('[...loadedArtStages]')],[0,10,11]);
 assert.ok(!run("imageRequests.has('fort-estazano-v1.png')"));
 assert.ok(!run("Object.values(art).some(im=>im?.name==='fort-estazano-v1.png')"));
 assert.ok(run('art.street&&art.temple&&art.guapo_party_boat&&art["reese-portrait"]'));
 const here=run('fieldBackdrop()'),requestsBefore=requests.length;
 for(const stage of [10,11,0])assert.equal(await world.prepareCampaign(stage),true);
 assert.equal(requests.length,requestsBefore);
 fail='fort-estazano-v1.png';
 assert.equal(await world.prepareCampaign(3),false);
 assert.equal(run('fieldBackdrop()'),here);
 assert.deepEqual([...run('[...loadedArtStages]')],[0,10,11]);
 fail='';hold='fort-estazano-v1.png';
 const attempt=world.prepareCampaign(3,false,true);
 await new Promise(resolve=>setImmediate(resolve));
 assert.ok(held);run('cancelCampaignLoad()');
 assert.equal(await attempt,null);
 assert.equal(run('fieldBackdrop()'),here);
 hold='';
 assert.equal(await world.prepareCampaign(3),true);
 assert.equal(run('fieldBackdrop()'),here,'a completed download is not an accepted save');
 assert.ok(run('loadedArtStages.has(10)&&loadedArtStages.has(11)'));
 await load(3);
 assert.ok(run('loadedArtStages.has(11)&&!loadedArtStages.has(10)'));
 for(const stage of [7,9,4,5,2,3,8,1,0,11])await load(stage);
 assert.equal(requests.filter(n=>n==='kintargo-map.png').length,1);
 assert.equal(requests.filter(n=>n==='reese-early-portrait.png').length,1);
 assert.ok(requests.filter(n=>n==='fort-estazano-v1.png').length>=3);
});

test('the offline sheet matches every light position, title mask and battle color',()=>{
 const w=campaign(),{layout}=w.LocalLighting,maps=vm.runInContext('scenes',w);
 const plan=layout(maps),file=fs.readFileSync(path.join(__dirname,'../art-test/local-lighting.png'));
 assert.equal(file.readUInt32BE(16),plan.width);
 assert.equal(file.readUInt32BE(20),plan.height);
 assert.deepEqual([plan.byScene.size,plan.groups.size],[115,89]);
 // Pin the source coordinates and tile order. Regenerate the sheet when this changes.
 const signature=JSON.stringify([plan.title,[...plan.battles],[...plan.groups.keys()]]);
 const hash=require('node:crypto').createHash('sha256').update(signature).update(file).digest('hex');
 assert.equal(hash,'11e0e987a08017ec234098e3503494064f15d10052ea715a0cbbd5198db4abbf','Rebuild local-lighting.png with scripts/bake-local-lighting.cjs and check the new sheet');
 for(const [id,lights] of plan.byScene){
  assert.equal(lights.length,maps[id].lights.length,id);
  for(const {index,sx,sy,x,y} of lights){
   assert.deepEqual([x+16,y+24],Array.from(maps[id].lights[index]));
   assert.ok(sx>=0&&sy>=736&&sx+33<=plan.width&&sy+49<=plan.height,id);
  }
 }
 for(const [room,...visits] of [
  ['fungus_shelter','supply_caves','supply_report'],
  ['longacre_church','church_sanctuary','church_ruins'],
  ['church_asmodeus','heist_church'],
  ['ash_house','heist_aftermath'],
  ['accuser_home','fort_rest'],
  ['uskwood_inn','uskwood_hideout','disruption_briefing','disruption_report','covert_briefing','uskwood_last_night'],
  ['kantaria_streets','kantaria_market','kantaria_patrol_lane'],
  ['kantaria_docks','kantaria_supply_wharf']
 ]){
  assert.ok(plan.byScene.has(room),room);
  for(const id of visits)assert.equal(plan.byScene.get(id),plan.byScene.get(room),id);
 }
});

test('local effects stay optional and never add a hosted request',()=>{
 for(const source of ['https:','file:']){
  const w=campaign({},source),maps=vm.runInContext('scenes',w),light=w.LocalLighting;
  const log=[],g={drawImage(...args){log.push(args);}};
  let image;
  w.Image=class{constructor(){assert.ok(!image);image=this;}};
  light.warm(maps);light.warm(maps);
  assert.ok(!light.lamps('street'));
  assert.equal(light.battle(g,0x124e9e,368),false);
  light.title(g,()=>1);
  assert.deepEqual(log,[]);
  if(source==='https:'){assert.equal(image,undefined);continue;}
  assert.equal(image.src,'art-test/local-lighting.png');
  image.naturalWidth=640;image.naturalHeight=480;image.onload();
  assert.ok(!light.lamps('street'),'a stale or invalid sheet leaves the original painting visible');
  const {width,height}=light.layout(maps);
  image.naturalWidth=width;image.naturalHeight=height;image.onload();
  assert.equal(light.lamps('street').length,18);
  assert.equal(light.battle(g,0,368),false);
  assert.equal(light.battle(g,0x124e9e,368),true);
  light.title(g,()=>1);
  assert.equal(log.length,6);
  assert.ok(log.every(args=>args[0]===image));
 }
});
