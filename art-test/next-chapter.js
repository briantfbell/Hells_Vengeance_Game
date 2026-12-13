'use strict';
window.NextChapter=(()=>{
 const rect=(x,y,w,h)=>({x,y,w,h});
 const corentyn='western_star_corentyn',pezzack='western_star_pezzack',ambushKind='western_star_pezzack_ambush';
 const mildred='western_star_mildred',mildredArt='western-star-mildred-v1.png';
 const pursuingShip='western-star-pursuing-sloop-v1.png',approachDuration=1450;
 const shipFrame={x:105,y:48,w:1347,h:914};
 let approach=null,tanneryBeat=null,bathAmbush=null;
 const barrowArt='tannery-wheelbarrow-v1.png';
 const scoutTiming={delivery:1150,dump:650,escape:950,sap:520,bolt:460};
 const vat=[235,198],farmerGate=[328,344],farmerVat=[302,224],dogYard=[440,248],scoutYard=[388,248];
 const payrollBox={id:'payroll',x:456,y:168,label:'Collect the payroll box'};
 const bareHands={name:'Unarmed',move:'Unarmed strike',dmg:[1,3,2]};
 const boardingKind='western_star_boarding',captain='western_star_captain',boarder='western_star_boarder';
 const captainModel={src:'western-star-pirate-captain-v1.png',frames:[
  {x:7,y:17,w:524,h:699,anchorX:323,anchorY:716},
  {x:614,y:71,w:795,h:645,anchorX:1065,anchorY:716},
  {x:1527,y:13,w:524,h:703,anchorX:1840,anchorY:716}
 ],maxHeight:703,cycle:[0,2],attackFrames:true};
 const stage={
 western_star:{name:'Chapter Two · The Western Star',image:'ship-deck-foreground.png',spawn:[360,248],walk:[rect(144,132,352,132),rect(48,116,112,148),rect(496,156,40,84)],blocks:[rect(192,168,48,64),rect(288,180,48,44),rect(400,168,48,64)],points:[
  {id:'voyage',x:360,y:144,label:'Make the stop at Pezzack'},
  {id:'voyageLookout',x:104,y:144,speaker:mildred,label:'Check the sail at the lookout'},
  {id:'land',x:520,y:232,speaker:mildred,label:'Wait for the pirates to board'},
  {id:'voyageCorentyn',x:520,y:232,speaker:mildred,label:'Take both ships to Corentyn'},
  {id:'voyageLand',x:520,y:232,label:'Continue to Remesiana'}
 ],lights:[]},
 [pezzack]:{
  name:'Pezzack · Port Quarter',image:'western-star-pezzack-v1.png',spawn:[552,168],
  walk:[rect(80,160,448,176),rect(320,144,64,16),rect(512,160,96,32)],blocks:[],lights:[],
  points:[
   {id:'voyageSellInstruments',x:104,y:200,label:'Sell the Silver Star instruments'},
   {id:'voyageDisguiseBlade',x:360,y:168,label:'Take Viggo’s scimitar to the smith'},
   {id:'voyageRest',x:552,y:168,label:'Return to The Western Star for the night'},
   {id:'voyagePezzackAmbush',x:472,y:248,label:'Cross the quay with El Guapo'},
   {id:'voyageLeavePezzack',x:552,y:168,label:'Return to the ship with J’Mal'}
  ]
 },
 [corentyn]:{
  name:'Corentyn · Prize Quay',image:'corentyn-quay-v1.png',spawn:[552,200],
  walk:[rect(80,144,448,192),rect(512,192,80,32)],blocks:[],lights:[[82,86],[82,224],[445,94]],
  points:[
   {id:'voyagePlantBlade',x:472,y:216,label:'Plant Viggo’s scimitar'},
   {id:'voyageHandOverPrize',x:280,y:168,speaker:'guard',label:'Turn over the ship and prisoners'},
   {id:'voyageReequip',x:104,y:240,label:'Buy supplies and refit the company'},
   {id:'voyageLand',x:552,y:200,label:'Sail to Remesiana'}
  ]
 },
 remesiana:{name:'Remesiana · Harbor Market',image:'remesiana-foreground.png',spawn:[520,280],walk:[rect(80,144,480,112),rect(448,224,96,48),rect(496,240,112,112)],blocks:[],points:[{id:'supplies',x:200,y:176,label:'Visit the outfitter'},{id:'cimri',x:424,y:184,label:'Speak to Cimri'},{id:'guapoDeparture',x:552,y:296,label:'See El Guapo off'},{id:'road',x:104,y:232,label:'Ride to Longacre'}],lights:[]},
 tannery:{name:'Longacre · Louslik Tannery',image:'tannery-foreground.png',spawn:[136,280],walk:[rect(304,160,256,144),rect(304,272,48,80),rect(280,272,32,48),rect(320,128,240,48),rect(112,256,208,48),rect(304,336,48,32)],blocks:[],points:[{id:'scout',x:136,y:280,label:'Scout the tannery'},{id:'owner',x:488,y:176,label:'Speak to the owner'},payrollBox,{id:'ashRoad',x:328,y:352,label:'Leave with Cimri'}],lights:[]},
 ash_house:{name:'The Ash House · A Hidden Employer',image:'ash-house-foreground.png',spawn:[328,328],walk:[rect(224,144,336,160),rect(272,288,96,80),rect(192,256,48,48)],blocks:[rect(496,96,80,144)],points:[{id:'krenshar',x:240,y:280,label:'Approach the guardian'},{id:'razelago',x:328,y:160,label:'Speak through the screens'},{id:'rest',x:232,y:240,label:'Eat and rest'},{id:'bathStairs',x:536,y:248,marker:{x:536,y:225},label:'Investigate the splashing'}],lights:[[129,150],[208,62],[402,69],[472,92],[493,205],[571,184],[265,291],[377,291]]},
 bathroom:{name:'Ash House · Something in the Water',image:'bathroom-foreground.png',spawn:[328,328],walk:[rect(160,208,320,96),rect(272,288,96,80)],blocks:[],points:[{id:'bath',x:328,y:208,label:'Examine the porcelain tub'},{id:'bathExit',x:328,y:352,label:'Return downstairs'}],lights:[]}
 };
 function install(){
  Object.assign(STATS,{[captain]:{hp:28,ac:13,atk:5,dmg:[1,6,2]},[boarder]:{hp:11,ac:11,atk:3,dmg:[1,6,1]}});
  COMBAT_IDLES[captain]=captainModel;
  COMBAT_IDLES[boarder]=window.Rachikan.pirateModel;
  for(const id of [captain,boarder]){
   const model=COMBAT_IDLES[id];
   FUTURE_NPCS[id]={source:model.src,frame:model.frames[0]};
  }
  NAMES[mildred]='Captain Mildred';
  FUTURE_NPCS[mildred]={source:mildredArt,frame:{x:204,y:11,w:599,h:1521}};
  DIALOGUE_FACE_CROPS[mildred]={x:366,y:12,w:268,h:268};
  Object.assign(scenes,stage);
  MAP_LAYERS.western_star.drawUnderlay=drawPursuit;
  JOURNEYS[pezzack]='The Western Star puts in at Pezzack. The party plans to sell the instruments taken from the Silver Star and have Viggo’s blade disguised.';
  JOURNEYS[corentyn]='Borrowed and pressed crew limp both vessels into Corentyn near the Arch of Aroden. Before the authorities take the bodies, plant the disguised scimitar on the dead pirate captain.';
  Object.assign(NAMES,{cimri:'Cimri Staelish',razelago:'Razelago',owner:'Tannery Owner',farmer:'Delivery Farmer',dog:'Owner’s Dog',krenshar:'Krenshar',spirit:'The Woman in the Bath'});for(const [id,s] of Object.entries(stage)){if(id==='western_star')continue;if([pezzack,corentyn].includes(id)){window.MAP_LAYERS[id]={foreground:s.image,contain:true,background:{type:'solid',color:'#21333c'}};continue;}window.MAP_LAYERS[id]={foreground:s.image,background:id==='remesiana'?{type:'ocean',speed:3,waterline:245,landColor:'#18252c',palette:['#102635','#173747','#205064','#347287']}:{type:'solid',color:'#101817',surface:id==='bathroom'?{x:240,y:96,w:176,h:80,color:'#1b3435'}:null}};}}
 async function loadImages(loader){
  await Promise.all([
   ...Object.entries(stage).map(async([id,s])=>{art[id]=await loader(s.image);}),
   (async()=>{art.nextNPCs=await loader('longacre-cast.png');})(),
   (async()=>{art[mildredArt]=await loader(mildredArt);})(),
   (async()=>{art[pursuingShip]=await loader(pursuingShip);})(),
   (async()=>{art[barrowArt]=await loader(barrowArt);})()
  ]);
 }
 function drawPursuit(g,t,{reduced=false}={}){
  if(!quest.voyagePezzack||quest.scimitarDisposed)return;
  const im=art[pursuingShip];
  if(!im)return;
  const closing=approach&&approach.epoch===epoch;
  const elapsed=quest.voyageBoardingWon||closing&&reduced?1:closing?Math.min(1,(performance.now()-approach.at)/approachDuration):0;
  const progress=elapsed*elapsed*(3-2*elapsed);
  const width=Math.round(68+128*progress),height=Math.round(width*shipFrame.h/shipFrame.w);
  const x=Math.round(154+308*progress-width/2);
  const y=Math.round(50+113*progress-height+(reduced?0:Math.sin(t*1.9)*2));
  g.save();
  g.imageSmoothingEnabled=false;
  g.globalAlpha=.68+.32*progress;
  g.drawImage(im,shipFrame.x,shipFrame.y,shipFrame.w,shipFrame.h,x,y,width,height);
  g.restore();
 }
 function syncRoster(){const roster=partyRoster(),fixed=rosterOverride()||window.PaleBall?.roster()||window.EfisioArc?.roster()||window.EgorianFountain?.roster()||window.EgorianDischarge?.roster()||window.AregoExit?.roster()||window.AregoReturn?.roster()||window.AregoAmbush?.roster()||window.SenaraDaggers?.roster()||window.SenaraCover?.roster()||window.SenaraArrival?.roster()||window.EgorianExecution?.roster()||window.EgorianMort?.roster()||window.EgorianTrial?.roster()||window.EgorianNight?.roster()||window.SouthRoad?.roster()||window.DisruptionArc?.roster()||window.KantariaArc?.roster()||window.CourtArc?.roster()||window.FortArc?.roster()||window.ArmoryArc?.roster();for(const opt of $('character').options)opt.disabled=!roster.includes(opt.value);$('character').value=soloParty()?'jamal':fixed?units[0]?.id:lead;$('character').disabled=soloParty()||!!fixed||!!window.CovertArc?.roster()||!!battle;paintParty();}
 function objective(){if(!quest.done&&!quest.chapter2)return false;
 let goal=quest.chapter2Complete?'Chapter Two complete · The sermon awaits.':!quest.chapter2?'Continue aboard The Western Star.':[pezzack,corentyn,'western_star'].includes(scene)?target().label:scene==='remesiana'?(!quest.supplied?'Visit the outfitter.':!quest.metCimri?'Find Cimri Staelish.':!quest.guapoAway?'See El Guapo off at the dock.':'Ride with Cimri to Longacre.'):scene==='tannery'?(!quest.scouted?'Scout the tannery.':!quest.ownerDeal?'Talk the owner down.':!quest.payroll?'Collect the payroll box.':'Return to Cimri at the gate.'):scene==='ash_house'?(!quest.reward?'Meet the employer behind the screens.':!quest.rested?'Eat and rest at Ash House.':!quest.spiritCalmed?'Investigate the upstairs splashing.':'Report to Razelago in the morning.'):quest.spiritCalmed?'Return downstairs. Report to Razelago.':!quest.bathStarted?'Investigate the tub with J’Mal.':'Rescue J’Mal. Let Draymus calm the spirit.';
 $('objective').textContent=goal;$('status').textContent=quest.chapter2Complete?'Next: a public sermon, and a town learning to fear its rulers.':'WASD / arrows · E talk or interact · Click to walk · Checkpoints save your progress';return true;}
 function npcs(){
 if(scene==='western_star'){
  const [x,y]=quest.voyageBoardingReady?[504,216]:[80,144];
  return [{id:mildred,x,y,height:57}];
 }
 if(scene===pezzack)return [];
 if(scene===corentyn)return [
  {id:'guard',x:280,y:144},
  ...(!quest.voyagePrizeTurnedIn?[{id:captain,x:472,y:208,height:58,pose:'prone'}]:[])
 ];
 if(scene==='remesiana')return [{id:'farmer',x:200,y:176},{id:'cimri',x:424,y:184}];
 if(scene==='tannery'){
  const beat=activeTanneryBeat(),progress=beat?tanneryProgress(beat):0;
  const dog={id:'dog',x:dogYard[0]+(beat?.phase==='sap'?Math.round(Math.sin(progress*Math.PI)*11):0),y:dogYard[1]};
  const owner={id:'owner',x:488,y:176};
  if(quest.scouted)return [owner,dog,{id:'cimri',x:360,y:280}];
  if(!beat)return [dog];
  if(beat.phase==='sap'||beat.phase==='bolt')return [owner,dog];
  const farmerPosition=beat.phase==='delivery'?between(farmerGate,farmerVat,progress):
   beat.phase==='escape'?between(farmerVat,farmerGate,progress):farmerVat;
  return [dog,{id:'farmer',x:farmerPosition[0],y:farmerPosition[1],delivering:true}];
 }
 if(scene==='ash_house')return [{id:'razelago',x:328,y:104},{id:'krenshar',x:240,y:280},{id:'cimri',x:440,y:248}];
 if(scene==='bathroom'&&bathSpiritVisible())return [{id:'spirit',x:328,y:143}];
 return [];}
 function bathSpiritVisible(){return !quest.spiritCalmed&&(quest.bathStarted||(bathAmbush&&bathAmbush.epoch===epoch));}
 function drawBathScout(g,unit){
  if(scene!=='bathroom'||unit.id!=='jamal'||quest.jamalRescued||!bathSpiritVisible())return false;
  g.save();
  g.beginPath();g.rect(306,99,44,36);g.clip();
  drawActor(g,{...unit,x:328,y:171,dir:'down',step:null});
  g.restore();
  return true;
 }
 function drawNPC(u){if(u.delivering)drawBarrow(ctx,u);if(window.LORE_CAST?.[u.id]){const m=LORE_CAST[u.id],f=m.frame,height=u.id==='krenshar'?35:55,scale=height/f.h;(window.PresentationPolish?.draw||function(g,im,f,...d){g.drawImage(im,f.x,f.y,f.w,f.h,...d)})(ctx,art[m.source],f,u.x-f.w*scale/2,u.y-height,f.w*scale,height);return true;}if(u.id==='razelago'){ctx.save();ctx.globalAlpha=.4;ctx.fillStyle='#171a22';ctx.beginPath();ctx.ellipse(u.x,u.y-35,9,12,0,0,Math.PI*2);ctx.fill();ctx.fillRect(u.x-14,u.y-25,28,24);ctx.restore();return true;}
 const f=window.NEXT_NPCS?.[u.id];if(!f)return false;const height=['dog','krenshar'].includes(u.id)?35:55,scale=height/f.h;ctx.drawImage(art.nextNPCs,f.x,f.y,f.w,f.h,Math.round(u.x-f.w*scale/2),u.y-height,Math.round(f.w*scale),height);return true;}
 function activeTanneryBeat(){return scene==='tannery'&&tanneryBeat&&tanneryBeat.epoch===epoch?tanneryBeat:null;}
 function tanneryProgress(beat){return reduce.matches?1:Math.min(1,(performance.now()-beat.at)/scoutTiming[beat.phase]);}
 function between(from,to,amount){return from.map((value,index)=>Math.round(value+(to[index]-value)*amount));}
 async function playTanneryBeat(phase){
  const token=epoch;
  tanneryBeat={phase,at:performance.now(),epoch:token};
  await delay(reduce.matches?160:scoutTiming[phase]);
  return token===epoch;
 }
 function drawBarrow(g,farmer){
  const image=art[barrowArt],beat=activeTanneryBeat();
  if(!image||!beat)return;
  const tilt=beat.phase==='dump'?(reduce.matches?.72:Math.sin(tanneryProgress(beat)*Math.PI)*.72):0;
  g.save();
  g.translate(farmer.x-19,farmer.y+3);
  g.rotate(tilt);
  g.drawImage(image,-21,-17,42,20);
  g.restore();
 }
 function drawTanneryScout(g,unit){
  const beat=activeTanneryBeat();
  if(unit.id!=='jamal'||!beat||quest.scouted)return false;
  const progress=tanneryProgress(beat),submerged=[vat[0],vat[1]+46];
  let pose=scoutYard,dir='right',hidden=false,moving=false;
  if(beat.phase==='delivery'){
   pose=between([unit.x,unit.y],submerged,Math.min(1,progress*1.65));
   hidden=progress>=.6;
   moving=!hidden;
   dir='up';
  }else if(beat.phase==='dump'){
   pose=submerged;
   hidden=true;
  }else if(beat.phase==='escape'){
   pose=between(submerged,scoutYard,progress);
   moving=progress<1;
  }else if(beat.phase==='sap'){
   pose=[scoutYard[0]+Math.round(Math.sin(progress*Math.PI)*24),scoutYard[1]];
  }
  g.save();
  if(hidden){g.beginPath();g.rect(vat[0]-16,vat[1]-12,32,23);g.clip();}
  drawActor(g,{...unit,x:pose[0],y:pose[1],dir,step:moving,anim:progress*.9});
  g.restore();
  return true;
 }
 function drawTanneryEffects(g){
  if(scene==='tannery'&&quest.ownerDeal&&!quest.payroll)drawPayrollBox(g);
  const beat=activeTanneryBeat();
  if(!beat||reduce.matches)return;
  const progress=tanneryProgress(beat);
  if(progress>=1)return;
  g.save();
  if(beat.phase==='dump'){
   for(let i=0;i<9;i++){
    const p=Math.max(0,Math.min(1,(progress-.14-i*.023)/.58));
    if(p===0||p===1)continue;
    const x=281-(38+i*2)*p,y=211-15*Math.sin(p*Math.PI)+8*p+(i%3)*2;
    g.fillStyle=i%3?'#876141':'#c1a275';
    g.fillRect(Math.round(x),Math.round(y),3+i%2,2);
   }
  }else if(beat.phase==='bolt'){
   const [x,y]=between([488,143],[405,282],progress);
   g.translate(x,y);g.rotate(-1.03);g.fillStyle='#d8c3a0';g.fillRect(-6,0,12,2);
  }
  g.restore();
 }
 function drawPayrollBox(g){
  const {x,y}=payrollBox;
  g.save();
  g.translate(x,y);
  g.fillStyle='#201713';g.fillRect(-10,-13,20,13);
  g.fillStyle='#805438';g.fillRect(-9,-12,18,4);
  g.fillStyle='#503326';g.fillRect(-9,-7,18,6);
  g.fillStyle='#a27a50';g.fillRect(-7,-12,2,11);g.fillRect(5,-12,2,11);
  g.fillStyle='#d6a35f';g.fillRect(-2,-8,4,4);
  g.restore();
 }
 function rosterOverride(){
  return scene===pezzack&&quest.voyagePezzackDawn?['guapo','jamal']:null;
 }
 function unarmed(id,kind){return id==='guapo'&&kind===ambushKind?bareHands:null;}
 function isAmbush(kind){return kind===ambushKind;}
 function pezzackTarget(){
  if(!quest.voyageGoodsSold)return 'voyageSellInstruments';
  if(!quest.voyageBladeDisguised)return 'voyageDisguiseBlade';
  if(!quest.voyagePezzackDawn)return 'voyageRest';
  return quest.voyagePezzackWon?'voyageLeavePezzack':'voyagePezzackAmbush';
 }
 function target(){const ids=scene==='western_star'?[quest.scimitarDisposed?'voyageLand':!quest.voyagePezzack?'voyage':!quest.voyageBoardingReady?'voyageLookout':quest.voyageBoardingWon?'voyageCorentyn':'land']:scene===pezzack?[pezzackTarget()]:scene===corentyn?[!quest.scimitarDisposed?'voyagePlantBlade':!quest.voyagePrizeTurnedIn?'voyageHandOverPrize':!quest.voyageCorentynSupplied?'voyageReequip':'voyageLand']:scene==='remesiana'?[!quest.supplied?'supplies':!quest.metCimri?'cimri':!quest.guapoAway?'guapoDeparture':'road']:scene==='tannery'?[!quest.scouted?'scout':!quest.ownerDeal?'owner':!quest.payroll?'payroll':'ashRoad']:scene==='ash_house'?[!quest.reward?'razelago':!quest.rested?'rest':!quest.spiritCalmed?'bathStairs':'razelago']:[quest.spiritCalmed?'bathExit':'bath'];return point(ids[0]);}
 function refresh(){for(const id of CORE){hp[id]=STATS[id].hp;uses[id]=0;}potions=2;mendUses=2;quest.smokeUsed=false;paintParty();}
 async function begin(){quest.chapter2=true;quest.chapter2Complete=false;quest.activeRoster=[...OPENING_ROSTER];refresh();await travel('western_star',360,248);await say('guapo','A proper meal. A proper bunk. I could get used to this.');save();}
 function surrenderReady(fight){
  return fight?.kind===boardingKind&&fight.enemies.some(enemy=>enemy.id===captain&&enemy.hp<=0);
 }
 async function afterBoarding(position){
  quest.voyageBoardingWon=true;
  seedParty(...position);
  paintParty();
  save();
  updateObjective();
  await say('Chronicle','The captain falls. The surviving pirates lower their weapons and surrender.');
  await say(mildred,'I can spare a few hands for the prize. We’ll take both ships into Corentyn.');
 }
 async function afterPezzackAmbush(position){
  quest.voyagePezzackWon=true;
  seedParty(...position);
  paintParty();
  save();
  updateObjective();
  await say('jamal','Three of them, and you came ashore without a blade?');
  await say('guapo','I was trying to look respectable. I won’t make that mistake twice.');
 }
 async function interact(id){const all=new Set(['nextChapter',...Object.values(stage).flatMap(s=>s.points.map(p=>p.id))]);if(!all.has(id))return false;
 if(id==='nextChapter'){await begin();return true;}
 if((id.startsWith('voyage')||id==='land')&&(![pezzack,corentyn,'western_star'].includes(scene)||target()?.id!==id))return false;
 if(id==='voyage'){
  quest.voyagePezzackReached=true;
  await travel(pezzack,552,168,'left');
 }
 if(id==='voyageSellInstruments'){
  await say('Instrument Buyer','I’ll take the lot. That’s my offer for instruments with no bill of sale.');
  await say('Chronicle','The company sells the Silver Star instruments for less than they hoped.');
  quest.voyageGoodsSold=true;
 }
 if(id==='voyageDisguiseBlade'){
  await say('guapo','I need this scimitar to look like another sword. Leave the edge alone.');
  await say('Blacksmith','I can change its appearance. Give me the blade.');
  await say('Chronicle','On the way back to the ship, a passerby recognizes El Guapo from the bounty posters.');
  quest.voyageBladeDisguised=true;
 }
 if(id==='voyageRest'){
  await journeyCard('Pezzack · The next morning','The company spends the night aboard The Western Star. At dawn they return to finish their business. El Guapo steps ashore without a weapon, and J’Mal follows him.',()=>{
   quest.voyagePezzackDawn=true;
   setScene(pezzack,552,168,'left');
  });
 }
 if(id==='voyagePezzackAmbush'){
  await say('Brigand','There’s the man on the posters. He hasn’t even brought a blade.');
  await say('jamal','I followed you to see where you were going. Looks like I found out.');
  const {x,y,dir}=units[0],max=STATS[boarder].hp;
  save();
  startBattle(0,false,{kind:ambushKind,returnPosition:[x,y,dir],opening:'Three brigands close in. El Guapo fights unarmed while J’Mal backs him up.',
   enemies:[1,2,3].map(number=>({id:boarder,name:'Brigand '+number,hp:max,max}))});
  return true;
 }
 if(id==='voyageLeavePezzack'){
  quest.voyagePezzack=true;
  await travel('western_star',520,232,'left');
  await say(mildred,'You stay aboard until the voyage is over. I’m not giving the next port a chance at that bounty.');
 }
 if(id==='voyageLookout'){
  await say('Lookout','Sail behind us! Still there when we change heading.');
  await say(mildred,'El Guapo, take my spyglass. What do you make of them?');
  await say('guapo','Pirates. Poor, desperate, and green enough to think we’re helpless.');
  await say('freya','Then let them think it. Show surrender and wait until they’re aboard.');
  quest.voyageBoardingReady=true;
 }
 if(id==='land'){
  await say(mildred,'Keep your weapons low. Let them come over the rail.');
  const token=epoch;
  approach={epoch:token,at:performance.now()};
  await delay(reduce.matches?200:approachDuration);
  if(token!==epoch)return false;
  await say('guapo','That one is their captain. Take him down and the rest may yield.');
  const {x,y,dir}=units[0];
  const enemy=(id,name,shortName)=>({id,name,shortName,hp:STATS[id].hp,max:STATS[id].hp});
  save();
  startBattle(0,false,{kind:boardingKind,returnPosition:[x,y,dir],opening:'The pirates board. Defeat their captain to force a surrender.',enemies:[
   enemy(boarder,'Boarding Pirate 1','Boarder 1'),
   enemy(captain,'Pirate Captain','Captain'),
   enemy(boarder,'Boarding Pirate 2','Boarder 2')
  ]});
  return true;
 }
 if(id==='voyageCorentyn'){
  quest.voyageCorentynReached=true;
  await travel(corentyn,552,200,'left');
 }
 if(id==='voyagePlantBlade'){
  await say('freya','Put Viggo’s scimitar with the captain before the officers see him. Pezzack’s smith changed its look. Let them trace it to this ship.');
  quest.scimitarDisposed=true;
  if(inventory.equipped.freya==='scimitar')inventory.equipped.freya='freya';
  applyProgression();
 }
 if(id==='voyageHandOverPrize'){
  await say('Prize Officer','The navy will buy the captured ship. Turn over your prisoners and the dead here, and I’ll pay the bounties.');
  await say('Chronicle','The Chelish government takes the captured vessel. The prisoners and bodies are handed over, with Viggo’s disguised blade among the captain’s effects.');
  quest.voyagePrizeTurnedIn=true;
 }
 if(id==='voyageReequip'){
  await say('Chronicle','The company spends some of the prize money on better armor and weapons. They take time to rest and prepare for Remesiana.');
  refresh();
  quest.voyageCorentynSupplied=true;
 }
 if(id==='voyageLand')await travel('remesiana',520,280);
 if(scene==='remesiana'&&['supplies','cimri','guapoDeparture','road'].includes(id)&&target()?.id!==id)return false;
 if(id==='supplies'){
  await say('Outfitter','Armor for the priest, a pair of finely made blades for your friend, and the wands and scrolls you asked for.');
  await say('Chronicle','Jason takes the armor, Draymus packs the wands and scrolls, and J’Mal straps on his masterwork daggers.');
  quest.supplied=true;
  inventory=Inventory.equip(inventory,quest,'jamal','masterwork_daggers');
  applyProgression();
  refresh();
 }
 if(id==='cimri'){
  await say('cimri','Captain Freya? I’m Cimri Staelish. Razelago sent me. He has connections with the Thrunes, and he handles work for Archbaron Fex.');
  await say('cimri','Fex wants someone to look into rebel activity in Longacre. I’ve rented horses for those who need them. We ride northwest and turn them in when we reach town.');
  quest.metCimri=true;
 }
 if(id==='guapoDeparture'){if(quest.guapoAway)await say('The Dock','El Guapo’s ship is already beyond the harbor. His place in the party will remain open for his later return.');else{await say('guapo','I’m taking another ship from here. You go on to Longacre. We’ll meet again.');let next=lead;if(lead==='guapo'){const choices=OPENING_ROSTER.filter(x=>x!=='guapo');const pick=await say('A change of viewpoint','El Guapo leaves the group here. Choose who you will follow through Longacre until his return.',choices.map(x=>'[Follow '+NAMES[x]+']'));next=choices[pick];}quest.originalLead=quest.originalLead||lead;quest.guapoAway=true;quest.activeRoster=OPENING_ROSTER.filter(x=>x!=='guapo');lead=next;seedParty(520,280);syncRoster();await say('Chronicle','10 Neth, 4716. El Guapo takes another ship from Remesiana. Freya, Jason, Draymus, and J’Mal continue toward Longacre with Cimri.');}}
 if(id==='road'){if(!quest.metCimri||!quest.supplied||!quest.guapoAway){await say('cimri','Finish your business at the market and dock first. We ride together.');}else{await travel('tannery',136,280);await say('cimri','Razelago has a test for us: steal the Louslik Tannery payroll. Bring him the box and he’ll know you can handle his work.');await say('cimri','J’Mal, scout over the palisade first. The rest of us will wait by the gate.');}}
 if(id==='scout'&&!quest.scouted){
  await say('jamal','Over the wall, past the lye pools, into the office. Simple.');
  await storyRoll('J’Mal · Stealth',14,7,'Unnoticed');
  if(!await playTanneryBeat('delivery'))return true;
  await say('Chronicle','A farmer wheels in a load of horse dung. J’Mal slips into a lye vat to stay out of sight.');
  if(!await playTanneryBeat('dump'))return true;
  await say('Chronicle','The farmer tips the load into the vat above him.');
  await say('jamal','Nobody says a word about this.');
  if(!await playTanneryBeat('escape'))return true;
  await say('Chronicle','J’Mal climbs out and draws a sap. The owner’s dog is between him and the office. He tries to knock it out before it can bark.');
  await storyRoll('J’Mal · Sap ambush',1,7,'Miss');
  if(!await playTanneryBeat('sap'))return true;
  await say('Chronicle','The dog dodges and barks. The tannery owner steps out with a crossbow.');
  await storyRoll('Tannery owner · Crossbow',1,0,'Miss');
  if(!await playTanneryBeat('bolt'))return true;
  await say('Chronicle','The bolt misses. Hearing the commotion, Cimri and the rest of the company enter through the gate.');
  quest.scouted=true;
  tanneryBeat=null;
  seedParty(328,280);
  syncRoster();
 }
 if(id==='owner'){
  if(!quest.scouted)await say('Chronicle','Send J’Mal ahead to scout before approaching the office.');
  else if(quest.ownerDeal)await say('owner',quest.payroll?'You have the box. Leave my dog alone.':'The box is by the office door. Take it and go.');
  else{
   await say('owner','I saw him swing at my dog. Give me one reason I shouldn’t reload.');
   const c=await say('Cimri’s crew','The dog crowds against the owner’s boots. He keeps one hand on the crossbow.',['[Let Jason address the owner]','[Ask Cimri to negotiate]']);
   if(c===0){
    await say('jason','Asmodeus teaches that order comes from knowing the price of defiance. The price I ask of you is a box of coin. Put it down and everyone here walks away.');
   }else{
    await say('cimri','Put that crossbow down. We came for the payroll. Give us the box and we’ll be out the gate. You can get back to your dog and your work.');
   }
   await say('owner','Fine. I’ll put it by the office door. Then you get out of my yard.');
   quest.ownerDeal=true;
  }
 }
 if(id==='payroll'){
  if(!quest.ownerDeal)await say('Chronicle','The owner still has his crossbow. Resolve the confrontation first.');
  else if(quest.payroll)await say('Chronicle','The payroll box is already in your possession.');
  else{
   quest.payroll=true;
   await say('Chronicle','The party takes the owner’s payroll box. Nobody at the tannery was hurt.');
   await say('cimri','Out through the gate. We’ll stop at the river before we go to Ash House. J’Mal, you’re going in first.');
  }
 }
 if(id==='ashRoad'){if(!quest.payroll)await say('cimri','Razelago expects the payroll box. We’re not finished.');else{await travel('ash_house',328,328);await say('cimri','That’s our guardian. A krenshar. Stay close to me and keep your hands where it can see them.');}}
 if(id==='krenshar'){if(!quest.deputiesDefeated||quest.compactSworn)await say('cimri','It guards the house. We’re expected; give it room.');await say('Chronicle','The great feline watches through its hideous, skull-like face. It lets Cimri’s guests pass.');}
 if(id==='razelago'){if(!quest.reward){await say('razelago','Cimri tells me the task is complete. Well done.');await say('Chronicle','Only a silhouette moves behind the thin paper screens. The voice is dry and raspy; the employer’s identity remains hidden.');await say('razelago','One hundred gold pieces for each of you. Food and wine are laid out. You may stay here tonight.');quest.reward=true;quest.goldReward=100;}
 else if(quest.spiritCalmed){await say('Chronicle','By morning, the upstairs tub has gone quiet. Razelago calls the party back to the screens.');await say('razelago','The local priestess of Iomedae is preaching in the square this afternoon. Listen first. If she uses the sermon to stir rebellion, put a stop to it.');await say('cimri','I’ll take you to the square when you’re ready.');quest.chapter2Complete=true;}else await say('razelago','Rest. We will speak again in the morning.');}
 if(id==='rest'){if(!quest.reward)await say('cimri','The employer is waiting behind the screens.');else{quest.rested=true;refresh();await journeyCard('Ash House · After nightfall','Food and wine make the ruined house bearable. The party beds down, but splashing from upstairs breaks the quiet. Investigate the bath.');}}
 if(id==='bathStairs'){if(!quest.rested)await say('Chronicle','No splashing yet. Meet the employer and settle in for the night.');else {await say('Chronicle','The splashing comes from an unexplored upstairs room. J’Mal goes ahead to inspect it while the others wait nearby on the landing.');await travel('bathroom',328,328);}}
 if(id==='bath'){if(quest.spiritCalmed)await say('Chronicle','The water lies still in the porcelain tub.');else await rescue();}
 if(id==='bathExit')await travel('ash_house',472,264);
 save();updateObjective();return true;}
 async function rescue(){
  if(!quest.bathStarted){
   await say('Chronicle','The splashing comes from a porcelain tub at the far wall. Dirty water slops over the rim, though the room appears empty.');
   await say('jamal','Nothing in here but a bathtub. I’ll be right—');
   bathAmbush={epoch};
   GameAudio.effect('splash');
   await say('Chronicle','The water rises into the shape of a woman. She drags J’Mal over the rim. He gets his head above water just long enough to shout.');
   await say('jamal','Kendrick Lamar!');
   quest.bathStarted=true;
   bathAmbush=null;
   seedParty(328,248);
   Object.assign(units.find(unit=>unit.id==='jamal'),{x:328,y:216,dir:'up'});
   syncRoster();
   updateObjective();
   save();
   await say('Chronicle','At the safe word, the party rushes in from the landing. J’Mal is still in the tub, pinned beneath the water.');
  }
  if(!quest.jamalRescued){
   const choice=await say('Rescue J’Mal','The spirit tightens her grip every time he breaks the surface.',['[Pull J’Mal free together]','[Have Draymus loosen her grip]']);
   if(choice===0){
    await say('freya','Jason, take his other arm. Pull with me.');
   }else{
    await storyRoll('Draymus · Necromancy',12,6,'Grip loosened');
    await say('draymus','I’ll break her hold. The instant she lets go, pull him out.');
   }
   quest.jamalRescued=true;
   save();
   await say('Chronicle','They haul J’Mal over the rim. He hits the floor on his hands and knees, coughing up water.');
  }
  await say('draymus','Keep back from the tub. She’s bound to this house. I can quiet her.');
  const choice=await say('The Woman in the Bath','Water still clings to the shape above the tub.',['[Let Draymus work at the tub]','[Clear the floor so Draymus can work from a distance]']);
  if(choice===1)await say('Chronicle','The others draw back with J’Mal, leaving Draymus a clear line to the bath.');
  await storyRoll('Draymus · Control undead',12,6,'Spirit calmed');
  await say('Chronicle','Draymus casts a spell to still the undead woman. As her grip loosens, the fire returns in fragments: a mother sheltering in this tub with her child and her war medals.');
  await say('draymus','You can let go. The fire’s out.');
  quest.spiritCalmed=true;
  save();
  await say('Chronicle','The woman’s outline dissolves. The water settles back into the tub.');
 }

 return {install,load:loadImages,interact,objective,npcs,drawNPC,target,syncRoster,refresh,surrenderReady,afterBoarding,rosterOverride,unarmed,isAmbush,afterPezzackAmbush,drawPursuit,drawTanneryScout,drawBathScout,drawTanneryEffects};
})();
