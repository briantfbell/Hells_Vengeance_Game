"use strict";

window.VyreWish=(()=>{
 const mansion='egorian_sethic_mansion',room='vyre_wish_room',manticce='manticce';
 const image='vyre-wish-room-v1.png',portrait='vyre-manticce-v1.png';
 const cot=[562,170],bobStanding=[542,200];
 const castDuration=1380,firstBreath=.55;
 const unit=n=>Math.max(0,Math.min(1,n));
 const recovery=p=>unit((p-firstBreath)/(1-firstBreath));
 let cast=null;

 function install(){
  scenes[mansion].points.push({id:'vyreWishDepart',x:328,y:392,label:'Follow El Guapo’s lead to Vyre'});
  scenes[room]={
   name:'Vyre · Manticce’s Meeting Room',image,spawn:[328,344],blocks:[],
   walk:[{x:128,y:160,w:352,h:192},{x:480,y:192,w:96,h:96},{x:480,y:288,w:64,h:64},{x:288,y:352,w:64,h:48}],lights:[[115,86],[525,84],[56,172],[31,208],[609,208]],
   points:[
    {id:'vyreWishRequest',speaker:manticce,x:264,y:169,label:'Ask Manticce for a Wish'},
    {id:'vyreWishUse',x:cot[0],y:cot[1],label:'Use the Wish to heal Bob'},
    {id:'vyreWishHearBob',speaker:'bob',x:bobStanding[0],y:bobStanding[1],label:'Speak to Bob Applewood'}
   ]
  };
  MAP_LAYERS[room]={foreground:image,contain:true,background:{type:'solid',color:'#181c24'}};
  JOURNEYS[room]='26 Pharast, 4717. Bob is still unresponsive. In Vyre, El Guapo turns to Manticce for help.';
  NAMES[manticce]='Manticce';
  FUTURE_NPCS[manticce]={source:portrait,frame:{x:190,y:4,w:549,h:1532}};
  DIALOGUE_FACE_CROPS[manticce]={x:376,y:8,w:243,h:243};
 }
 async function load(loader){
  await Promise.all([
   (async()=>{art[room]=await loader(image);})(),
   (async()=>{art[portrait]=await loader(portrait);})()
  ]);
 }
 function mapImage(){return scene===room?art[room]:null;}
 function roster(){return scene===room?['guapo']:null;}
 function points(){
  if(scene===mansion&&quest.sethicMansionComplete)return [point('vyreWishDepart')];
  if(scene!==room)return null;
  if(quest.vyreWishComplete)return [];
  return [point(!quest.vyreWishGranted?'vyreWishRequest':!quest.vyreBobHealed?'vyreWishUse':'vyreWishHearBob')];
 }
 function target(){return points()?.[0]||null;}
 function goal(){return target()?.label||(scene===room&&quest.vyreWishComplete?'Bob Applewood has recovered.':null);}
 function stagePose(u){
  if(scene!==room||cast?.epoch!==epoch||u.id!=='guapo'||reduce.matches)return null;
  const dx=cast.from.x-u.x,dy=cast.from.y-u.y;
  const elapsed=performance.now()-cast.at,duration=Math.hypot(dx,dy)*7;
  if(elapsed>=duration)return null;
  const left=1-elapsed/duration;
  return {...u,x:u.x+dx*left,y:u.y+dy*left,dir:dx>dy?'left':'up',step:true,anim:elapsed/1000};
 }
 function npcs(){
  if(scene!==room)return null;
  // The flare bridges the switch from the prone sprite to Bob's rising pose.
  const elapsed=cast?.epoch===epoch&&!reduce.matches?(performance.now()-cast.at)/castDuration:0;
  const opacity=.15+.85*Math.min(1,Math.abs(elapsed-firstBreath)/.10);
  const progress=quest.vyreBobHealed?1:recovery(elapsed);
  return [
   {id:manticce,x:264,y:169,height:59},
   {id:'bob',x:cot[0]+(bobStanding[0]-cot[0])*progress,y:cot[1]+(bobStanding[1]-cot[1])*progress,
    height:progress?Math.round(30+16*progress):46,opacity,pose:progress?null:'prone'}
  ];
 }
 // Borrow the three windows' light for one shooting star. The spell
 // lands at the same instant as Bob's first breath in npcs().
 function effects(g){
  if(scene!==room||cast?.epoch!==epoch)return;
  const elapsed=(performance.now()-cast.at)/castDuration;
  if(elapsed>=1)return;
  const p=reduce.matches?.72:elapsed,cx=cot[0]-14,cy=cot[1]-10;
  const rise=recovery(p);
  const bloom=unit((p-.45)/.11)*unit((1-p)/.24);
  const ivory='#fff6c4',gold='#fba64b',sea='#52e7df';
  function glow(x,y,r,tint,strength){
   if(strength<=0)return;
   const light=g.createRadialGradient(x,y,0,x,y,r);
   light.addColorStop(0,tint);
   light.addColorStop(1,tint+'00');
   g.globalAlpha=strength;
   g.fillStyle=light;
   g.fillRect(x-r,y-r,2*r,2*r);
  }
  function star(x,y,size,tint,strength){
   if(strength<=0)return;
   x=Math.round(x);y=Math.round(y);
   const r=Math.round(size),s=Math.max(2,Math.round(size*.32));
   glow(x,y,r+7,tint,strength*.75);
   g.globalAlpha=strength;
   g.fillStyle=tint;
   g.fillRect(x-r,y,2*r+1,1);
   g.fillRect(x,y-r,1,2*r+1);
   g.fillRect(x-s,y-1,2*s+1,3);
   g.fillRect(x-1,y-s,3,2*s+1);
   g.fillStyle=ivory;
   g.fillRect(x-1,y-1,3,3);
  }

  g.save();
  g.globalCompositeOperation='lighter';
  // The window tracery lights in sequence, reflected in the parquet.
  for(let i=0;i<3;i++){
   const x=201+119*i,tint=i===0?sea:i===1?'#ada5ff':gold;
   const charge=unit((p-i*.055)/.15)*unit((.58+i*.065-p)/.36);
   if(charge<=0)continue;
   glow(x,72,58,tint,charge*.37);
   glow(x,171,27,tint,charge*.26);
   star(x,66,12,tint,charge);
   const start=.12+i*.055,head=unit((p-start)/(firstBreath-start)),tail=unit((p-.35)/.29);
   if(head<=tail)continue;
   // The arcs start in sequence and reach the cot together.
   const arcY=f=>66+(cy-66)*f-(88-14*i)*4*f*(1-f);
   let sx,sy;
   g.beginPath();
   for(let k=0;k<=18;k++){
    const f=tail+(head-tail)*k/18;
    sx=x+(cx-x)*f;
    sy=arcY(f);
    if(k)g.lineTo(sx,sy);else g.moveTo(sx,sy);
   }
   g.strokeStyle=tint;
   g.lineWidth=5;g.globalAlpha=charge*.15;g.stroke();
   g.strokeStyle=i===1?ivory:tint;
   g.lineWidth=1;g.globalAlpha=charge;g.stroke();
   star(sx,sy,10+i,tint,unit((.59-p)/.1));
   g.fillStyle=ivory;
   for(let k=0;k<6;k++){
    const f=tail+(head-tail)*(k+.5)/6;
    g.globalAlpha=charge*(k+1)/6;
    g.fillRect(Math.round(x+(cx-x)*f),Math.round(arcY(f)+Math.sin(17*f+i*4+p*12)*7),2,2);
   }
  }

  if(bloom>0){
   const open=1-(1-rise)**3,y=cy-77*open;
   glow(cx,cy,81,gold,bloom*.47);
   glow(cx,y,50,ivory,bloom*.42);
   glow(cx,211,37,gold,bloom*.25);
   // A fourth pointed arch opens above Bob, echoing the room's windows.
   for(const side of [-1,1]){
    const w=side*(18+24*open);
    g.beginPath();
    g.moveTo(cx,cy+23);
    g.lineTo(cx+w,cy+15);
    g.lineTo(cx+w,y+(cy-y)*.55);
    g.lineTo(cx+w*.84,y+(cy-y)*.28);
    g.lineTo(cx+w*.59,y+(cy-y)*.14);
    g.lineTo(cx,y);
    g.strokeStyle=gold;
    g.lineWidth=3;g.globalAlpha=.14*bloom;g.stroke();
    g.strokeStyle=ivory;
    g.lineWidth=1;g.globalAlpha=.9*bloom;g.stroke();
    // Inset petals and hanging points resolve as the arch reaches full height.
    if(open>.12){
     g.beginPath();
     g.moveTo(cx+w*.84,y+20*open);
     g.lineTo(cx+w*.36,y+31*open);
     g.lineTo(cx+w*.23,y+22*open);
     g.lineTo(cx,y+13*open);
     g.lineTo(cx+w*.23,y+4*open);
     g.moveTo(cx+w*.74,y+24*open);
     g.lineTo(cx+w*.74,y+46*open);
     g.strokeStyle=gold;g.globalAlpha=bloom*open;g.stroke();
     star(cx+w*.74,y+46*open,5,gold,bloom*open);
    }
    star(cx+w,cy+15,8,sea,bloom);
    star(cx+w*.84,y+(cy-y)*.28,6,gold,bloom);
   }
   star(cx,y,15+17*(1-open),ivory,bloom);
  }
  const dust=unit(p/.18)*unit((1-p)/.22);
  for(let i=0;i<24;i++){
   const angle=i*2.39996+rise*2.4,radius=8+i%7*3+rise*36;
   const x=cx+Math.cos(angle)*radius,y=cy+Math.sin(angle)*radius*.5-rise*(30+i%5*16);
   g.globalAlpha=dust*(.3+.65*(.5+.5*Math.sin(i+12*p)));
   g.fillStyle=i%3?'#e5cd8a':'#fff1c5';
   g.fillRect(Math.round(x),Math.round(y),i%4===0?3:2,i%3===0?3:2);
  }
  g.restore();
 }
 async function interact(id){
  if(target()?.id!==id)return false;
  switch(id){
   case 'vyreWishDepart':
    await say('jamal','El Guapo sent word from Vyre. He knows someone who might help Bob.');
    await say('freya','Then get Bob there. We’ll keep Sethic under guard.');
    quest.vyreWishReached=true;
    await travel(room,328,344);
    break;
   case 'vyreWishRequest':
    await say('guapo','If anyone asks where I’ve been, it ends with a customs officer taking orders from a goose in a wig.');
    await say(manticce,'I’ll spare you the trouble of telling it. You came here for Bob.');
    await say('guapo','He’s alive, but he hasn’t answered anyone since we found him. I need a Wish.');
    await say(manticce,'You have it. Use it for him.');
    quest.vyreWishGranted=true;
    break;
   case 'vyreWishUse': {
    await say('guapo','I wish for Bob Applewood to be whole again.');
    const token=epoch;
    // A direct approach can leave El Guapo standing on Bob's landing tile.
    // Reserve a clear mark beside the cot and step there as the light gathers.
    cast={epoch:token,at:performance.now(),from:units[0]};
    seedParty(520,200,'right');
    await delay(reduce.matches?650:castDuration);
    if(token!==epoch)return false;
    cast=null;
    quest.vyreBobHealed=true;
    save();
    await say('Chronicle','Bob draws a steady breath, opens his eyes, and slowly gets to his feet.');
    break;
   }
   case 'vyreWishHearBob':
    await say('bob','Guapo? Where are we?');
    await say('guapo','Vyre. Take your time, Bob.');
    quest.vyreWishComplete=true;
    break;
  }
  save();
  paintParty();
  updateObjective();
  return true;
 }
 // Let the first sparks start the bells. Continue from the existing save
 // flag after the light fades, but discard a cast from a previous session.
 function wishStarted(){return cast?.epoch===epoch||!!quest.vyreBobHealed;}
 return {install,load,mapImage,roster,points,target,goal,npcs,stagePose,effects,interact,wishStarted};
})();
