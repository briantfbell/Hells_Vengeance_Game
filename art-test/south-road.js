"use strict";

window.SouthRoad = (() => {
 const road='south_road',camp='south_road_camp';
 const escort=['freya','jason','draymus','reese'];
 const images={[road]:'south-road-ambush-v1.png',[camp]:'south-road-camp-v1.png'};
 const openingDuration=850;
 let opening=null;
 const atlas='south-road-cavalry-v1.png';
 const combatStats={south_road_knight:{hp:26,ac:14,atk:5,dmg:[1,8,1]}};
 const lanceProfile={name:'Lance',move:'Lance charge',die:8,chargeBonus:2};
 const mountedFrames={
  freya:[[104,10,493,336,270],[809,18,595,333,994],[1574,8,520,345,1718]],
  south_road_knight:[[97,366,464,350,400],[744,373,561,313,1124],[1545,366,480,349,1848]]
 };

 function install() {
  scenes.kantaria_council.points.push({id:'southRoadDeparture',x:328,y:344,label:'Take the South Road'});
  scenes[road]={
   name:'The South Road · Reclamation Roadblock',image:images[road],spawn:[328,344],blocks:[],
   walk:[{x:128,y:176,w:336,h:112},{x:288,y:272,w:64,h:128},{x:256,y:112,w:128,h:80}],
   lights:[[233,62],[409,62],[269,319],[368,319]],
   points:[
    {id:'southRoadScout',x:328,y:232,label:'Hear Reese’s warning'},
    {id:'southRoadInfantry',x:328,y:192,label:'Break the infantry line'},
    {id:'southRoadCavalry',x:328,y:160,label:'Meet the Sword Knights’ charge'},
    {id:'southRoadClerics',x:328,y:128,label:'Cover Reese’s shots'},
    {id:'southRoadHeal',x:448,y:232,label:'Check Draymus by the carriage'},
    {id:'southRoadCamp',x:328,y:344,label:'Pull off the road for the night'}
   ]
  };
  scenes[camp]={
   name:'The South Road · Night Camp',image:images[camp],spawn:[328,344],blocks:[],
   walk:[{x:208,y:144,w:176,h:160},{x:288,y:288,w:64,h:112}],
   lights:[[181,180],[245,102],[350,101],[433,179]],
   points:[
    {id:'southRoadRest',x:216,y:200,label:'Rest by the campfire'},
    {id:'southRoadDawn',x:328,y:344,label:'Set out for Egorian'}
   ]
  };
  for(const [id,foreground] of Object.entries(images)){
   MAP_LAYERS[id]={foreground,background:{type:'solid',color:id===road?'#1d1a18':'#0f131d'}};
  }
  JOURNEYS[road]='Freya rides Sleipnir ahead of the carriage. Bob and El Guapo drive. Jason, J’Mal, Draymus and Corrine ride with Oppian in the middle seat. Reese keeps watch from above.';
  JOURNEYS[camp]='With the roadblock behind them, the company stops for a short rest. Oppian stays under guard in the carriage.';
  Object.assign(STATS,combatStats);
  NAMES.south_road_knight='Sword Knight';
  for(const [id,rects] of Object.entries(mountedFrames)){
   const frames=rects.map(([x,y,w,h,anchorX])=>({x,y,w,h,anchorX,anchorY:y+h}));
   const model={src:atlas,frames,maxHeight:Math.max(...frames.map(frame=>frame.h)),cycle:[0,2]};
   if(id==='freya')COMBAT_IDLES.south_road_freya=model;
   else{
    COMBAT_IDLES[id]=model;
    FUTURE_NPCS[id]={source:atlas,frame:frames[0]};
   }
  }
 }

 async function load(loader) {
  await Promise.all(Object.entries(images).map(async ([id,image])=>{art[id]=await loader(image);}));
 }
 function mapImage(){return Object.hasOwn(images,scene)?art[scene]:null;}
 function roster(){return scene===road?escort:null;}
 function lance(id,kind){return id==='freya'&&kind==='south_road_knights'?lanceProfile:null;}
 function damageDice(id,kind,spec){
  const profile=lance(id,kind);
  return profile?[spec[0],profile.die,spec[2]+profile.chargeBonus]:spec;
 }
 function points(){
  if(!quest.kantariaDepartureReady)return null;
  if(scene==='kantaria_council')return [point('southRoadDeparture')];
  if(scene===road){
   if(!quest.roadScouted)return [point('southRoadScout')];
   if(!quest.roadInfantryCleared)return [point('southRoadInfantry')];
   if(!quest.roadKnightsCleared)return [point('southRoadCavalry')];
   if(!quest.roadClericsCleared)return [point('southRoadClerics')];
   return [point(quest.roadDraymusTreated?'southRoadCamp':'southRoadHeal')];
  }
  if(scene===camp&&!quest.southRoadComplete)return [point(quest.roadRested?'southRoadDawn':'southRoadRest')];
  return [];
 }
 function target(){return points()?.[0]||null;}
 function goal(){
  if(!quest.kantariaDepartureReady)return null;
  return quest.southRoadComplete?'The West Bridge of Egorian lies ahead.':target()?.label||null;
 }
 function npcs(){
  if(scene!==road)return null;
  if(!quest.roadInfantryCleared){
   const front=[[200,168],[248,184],[408,168],[440,184]];
   const rear=[[216,144],[264,144],[392,144],[424,144]];
   return [...front,...rear].map(([x,y])=>({id:'kantaria_guard',x,y}));
  }
  if(!quest.roadKnightsCleared){
   return [[200,168],[248,152],[392,152],[440,168]].map(([x,y])=>({id:'south_road_knight',x,y}));
  }
  if(!quest.roadClericsCleared)return [{id:'fastness_cleric',x:280,y:128},{id:'fastness_cleric',x:376,y:128}];
  return [];
 }
 function encounter(kind,marked=false){
  const mounted=kind==='south_road_knights';
  const id=mounted?'south_road_knight':'kantaria_guard';
  const max=STATS[id].hp;
  const injury=mounted?10:12;
  return {kind,enemies:Array.from({length:4},(_,i)=>({
   id,name:(mounted?'Sword Knight':'Road Guard')+' '+(i+1),
   shortName:(mounted?'Knight':'Guard')+' '+(i+1),max,hp:max-injury,
   shaken:!mounted&&marked&&i<2?1:0
  }))};
 }
 function begin(kind){
  const {x,y,dir}=units[0];
  save();
  startBattle(0,false,{...encounter(kind,quest.roadSentryMarked),returnPosition:[x,y,dir]});
 }
 async function afterBattle(kind,position){
  const mounted=kind==='south_road_knights';
  quest[mounted?'roadKnightsCleared':'roadInfantryCleared']=true;
  seedParty(...position);
  save();
  updateObjective();
  await say('Chronicle',mounted?
   'Freya rides down the last of the Sword Knights. The clerics still have the road in sight, and Reese is circling above them.' :
   'The last infantry fall. Four Sword Knights lower their lances and spur their horses forward.');
  paintParty();
  updateObjective();
 }
 function drawCombat(g,actor,position,t){
  const mounted=actor.id==='south_road_knight'||lance(actor.id,battle?.kind);
  if(!mounted)return false;
  const key=actor.id==='freya'?'south_road_freya':actor.id;
  const model=COMBAT_IDLES[key],image=art[model.src];
  if(!image)return false;
  const animation=battle.animation,charging=animation?.actor===actor&&['attack','special'].includes(animation.type);
  const phase=charging?(reduce.matches?1:Math.min(2,Math.floor((performance.now()-animation.start)/animation.duration*3))):
   reduce.matches?0:model.cycle[Math.floor((t+(actor.idleOffset||0))/.72)%model.cycle.length];
  const frame=model.frames[phase],scale=(actor.id==='freya'?100:79)/model.maxHeight;
  const pose=actionPose(actor);
  g.save();
  g.imageSmoothingEnabled=false;
  if(pose.mirror){g.translate(2*Math.round(position.x+pose.dx),0);g.scale(-1,1);}
  g.drawImage(image,frame.x,frame.y,frame.w,frame.h,
   Math.round(position.x+pose.dx+(frame.x-frame.anchorX)*scale),
   Math.round(position.y+pose.dy-frame.h*scale),Math.round(frame.w*scale),Math.round(frame.h*scale));
  g.restore();
  return true;
 }
 async function showOpening(kind){
  if(reduce.matches)return;
  const token=epoch;
  opening={kind,start:performance.now()};
  try{
   await delay(openingDuration);
   if(token!==epoch)throw CANCEL;
  }finally{
   opening=null;
  }
 }

 // Descend across the silhouettes so that the flight path is readable
 // behind the guards. Keep every flame on the original impact mark.
 function fallingFire(g,x,y,index,phase,tick){
  const from=[-49,63,-60,48][index],r=1-phase/.48;
  const cx=x+Math.round(from*r),cy=y-Math.round(94*r);
  g.fillStyle='#ff7024';g.globalAlpha=.25;
  g.fillRect(cx-10,cy-7,21,15);
  g.fillRect(cx-7,cy-10,15,21);
  g.globalAlpha=1;
  for(let i=7;i>=1;i--){
   const dx=Math.round(from*i/28+Math.sin(tick+i)*1.5),w=7-Math.floor(i*.8);
   g.fillStyle=i>5?'#c4441f':'#fc8722';
   g.fillRect(cx+dx-w,cy-4*i-1,2*w,6);
   g.fillStyle=i>5?'#ffb12c':'#ffe261';
   g.fillRect(cx+dx-1,cy-4*i,3,5);
  }
  g.fillStyle='#f26820';
  g.fillRect(cx-7,cy-4,15,9);
  g.fillRect(cx-4,cy-7,9,15);
  g.fillStyle='#ffda44';
  g.fillRect(cx-5,cy-3,11,7);
  g.fillRect(cx-3,cy-6,7,12);
  g.fillStyle='#fffbc1';g.fillRect(cx-3,cy-3,6,6);
  g.fillRect(cx-1,cy+3,3,2);
 }
 function groundFire(g,x,y,index,height,tick){
  // A thin coal bed anchors the blaze to the road. Vary the silhouettes
  // at 15 Hz and use the same clock on the canvas and in SDL.
  g.globalAlpha=.22;g.fillStyle='#ff9e27';
  g.fillRect(x-20,y-4,40,10);
  g.fillRect(x-13,y-8,26,16);
  g.globalAlpha=1;g.fillStyle='#812c24';
  g.fillRect(x-16,y-2,32,5);
  for(let j=-2;j<=2;j++){
   const z=index*5+j+2,wave=Math.sin(z*2.4+tick*1.13);
   const flutter=Math.sin(5*z-tick*.64),drag=Math.round(3*flutter);
   const h=Math.max(3,Math.round(height*(1.06-.13*Math.abs(j)+wave*.26+.18*flutter)));
   const px=x+7*j+Math.round(flutter),base=y+z%3+Math.round(wave),dx=Math.round(3*wave),lean=dx+drag+1;
   const body=Math.ceil(h*.64),tip=base-h;
   g.fillStyle='#b73b19';g.fillRect(px-5,base-body,10,body+1);
   g.fillStyle='#f6691a';
   g.fillRect(px-4,base-body-1,9,body+1);
   g.fillRect(px+dx-2,tip+Math.round(h*.18),5,Math.ceil(h*.25)+1);
   g.fillRect(px+lean-1,tip,3,Math.ceil(h*.22)+1);
   g.fillStyle=z%2?'#ffad21':'#ffcd3c';
   g.fillRect(px-4,base-Math.ceil(body*.61),9,Math.ceil(body*.61)+1);
   g.fillRect(px+dx-2,tip+Math.floor(h*.28),4,Math.ceil(h*.58));
   g.fillStyle='#fff6a0';
   const core=Math.max(2,Math.round(h*(.24+.12*wave)));
   g.fillRect(px-3,base-core,7,core+1);
   g.fillRect(px+dx-1,base-core-3,3,4);
   if((z+tick)%3===0){
    g.fillStyle='#ffd34e';g.fillRect(px+lean+3,tip-4-(z+tick)%9,2,2);
   }
  }
 }
 function effects(g){
  if(scene!==road||!opening)return;
  const age=performance.now()-opening.start;
  const progress=Math.min(1,age/openingDuration),tick=Math.floor(age*.015);
  const cavalry=opening.kind==='cavalry';
  const sites=cavalry?[[234,188],[268,188],[302,188],[336,188],[370,188],[404,188]]:
   [[200,168],[248,184],[408,168],[440,184]];
  g.save();
  sites.forEach(([x,y],index)=>{
   const phase=Math.max(0,Math.min(1,progress*1.35-index*.045));
   if(phase===0||phase===1)return;
   if(!cavalry&&phase<.48)return fallingFire(g,x,y,index,phase,tick);
   const swell=cavalry?Math.sin(phase*Math.PI):Math.sin((phase-.48)/.52*Math.PI);
   const height=Math.round(24*swell);
   if(height>=2)groundFire(g,x,y,index,height,tick);
  });
  g.restore();
 }

 function recover(fraction){
  for(const id of CORE){
   hp[id]=Math.min(STATS[id].hp,hp[id]+Math.ceil(STATS[id].hp*fraction));
   uses[id]=0;
  }
  mendUses=2;
  quest.mosswaterSpent=0;
  quest.dragonHelmSpent=0;
 }

 async function interact(id){
  if(target()?.id!==id)return false;
  switch(id){
   case 'southRoadDeparture':
    await journeyCard('Ready to Ride','While the carriage is secured, the company dresses its wounds and prepares its spells. Health, spells and gear uses recover. The party keeps its remaining potions.');
    recover(1);
    await travel(road,328,344);
    break;
   case 'southRoadScout':{
    await say('reese','Roadblock ahead. Eight on foot, four mounted Sword Knights and two clerics behind them.');
    await say('freya','Bob, El Guapo, keep the carriage back. J’Mal and Corrine stay with Oppian. Jason, Draymus, with me.');
    if(escort.every(id=>hp[id]===0)){
     hp.freya=1;
     await say('Chronicle','The carriage guard helps Captain Freya back to her feet before the first charge.');
    }
    if(Inventory.weapon(inventory,'reese').name==='Silent Sentry'){
     const choice=await say('reese','Silent Sentry can mark their approach. I’ll get a warning as soon as the front rank moves.',
      ['[Mark the roadblock]','[Keep watch from above]']);
     if(choice===0)quest.roadSentryMarked=true;
    }
    quest.roadScouted=true;
    break;
   }
   case 'southRoadInfantry':
    await showOpening('infantry');
    await say('Chronicle','Fireballs rain down on the roadblock. Four infantry fall in the opening blast. The rest try to hold their line.');
    begin('south_road_infantry');
    return true;
   case 'southRoadCavalry':
    await say('jason','They’re charging. I’ll put fire across the road.');
    await showOpening('cavalry');
    await say('Chronicle','The four Sword Knights ride through Jason’s wall of fire. Freya meets them on Sleipnir, lance lowered.');
    begin('south_road_knights');
    return true;
   case 'southRoadClerics':
    await say('Chronicle','Reese circles above the roadblock and looses arrow after arrow at the two Iomedaean clerics.');
    await storyRoll('Reese · First cleric',17,0,'Reese drops the first cleric');
    await storyRoll('Reese · Second cleric',18,0,'Reese drops the second cleric');
    quest.roadClericsCleared=true;
    break;
   case 'southRoadHeal':{
    await say('draymus','I was standing a little too close to those lances.');
    const healed=await damage([2,8,3],'Treat Draymus');
    hp.draymus=Math.min(STATS.draymus.hp,hp.draymus+healed);
    quest.roadDraymusTreated=true;
    break;
   }
   case 'southRoadCamp':
    await travel(camp,328,344);
    break;
   case 'southRoadRest':
    await journeyCard('A Short Rest','They rest for part of the night, then pack at first light. Recover half of maximum health and refresh spell and gear uses. The potion supply stays as it is.');
    recover(.5);
    quest.roadRested=true;
    break;
   case 'southRoadDawn':
    await journeyCard('Egorian Ahead','By mid-morning the carriage approaches Egorian. Across the West Bridge, the capital stands on the shore of Lake Sorrow.');
    quest.southRoadComplete=true;
    break;
  }
  save();
  paintParty();
  updateObjective();
  return true;
 }
 return {install,load,mapImage,roster,lance,damageDice,points,target,goal,npcs,encounter,afterBattle,drawCombat,effects,interact,recover,combatStats};
})();
