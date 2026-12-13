"use strict";

window.Pezzack=(()=>{
 const ruins='rachikan_ruins',manse='pezzack_manse',home='pezzack_egorian';
 const image='pezzack-manse-v1.png',burned='pezzack-manse-ruined-v1.png';
 const dragon='pezzack-blue-dragon-v1.png',strix='pezzack-strix-flight-v1.png';
 const evacuationDuration=1800,prisonerStarts=[527,551,570];
 let attack=null,evacuation=null;

 function install(){
  scenes[ruins].points.push({id:'pezzackDepartRachikan',x:320,y:376,label:'Continue to Pezzack with the company'});
  scenes[manse]={
   name:'Pezzack · Governor’s Manse',image,spawn:[328,344],blocks:[],
   walk:[{x:64,y:176,w:528,h:112},{x:80,y:288,w:480,h:16},{x:272,y:304,w:96,h:16},{x:288,y:320,w:64,h:80}],lights:[[52,183],[43,253],[602,183],[607,254],[532,143],[573,143]],
   points:[
    {id:'pezzackWatchDragon',x:328,y:264,label:'Look toward the manse'},
    {id:'pezzackFreePrisoners',x:552,y:166,label:'Open the prisoners’ way out'},
    {id:'pezzackWatchStrix',x:328,y:232,label:'Look up at the approaching wings'},
    {id:'pezzackTeleport',x:320,y:368,label:'Gather the company for the teleport home'}
   ]
  };
  const hotel=scenes.egorian_hotel_barato;
  scenes[home]={...hotel,name:'Egorian · Return from Pezzack',points:[]};
  MAP_LAYERS[home]={...MAP_LAYERS.egorian_hotel_barato};
  MAP_LAYERS[manse]={foreground:image,contain:true,background:{type:'solid',color:'#1c2029'}};
  JOURNEYS[manse]='18 Pharast, 4717. The company stops for a drink in Pezzack. As the port settles into dusk, a shadow falls across the governor’s manse.';
 }
 async function load(loader){
  await Promise.all([
   (async()=>{art[manse]=await loader(image);})(),
   ...[burned,dragon,strix].map(async source=>{art[source]=await loader(source);})
  ]);
 }
 function mapImage(){
  if(scene===home)return art.egorian_hotel_barato;
  return scene===manse?art[quest.pezzackManseBurned?burned:manse]:null;
 }
 function roster(){
  if(scene!==manse&&scene!==home)return null;
  return (quest.activeRoster||CORE).filter(id=>id!=='guapo'&&id!=='draymus');
 }
 function points(){
  if(scene===ruins&&quest.rachikanComplete)return [point('pezzackDepartRachikan')];
  if(scene===home)return [];
  if(scene!==manse)return null;
  const id=!quest.pezzackManseBurned?'pezzackWatchDragon':!quest.pezzackPrisonersFreed?'pezzackFreePrisoners':
   !quest.pezzackStrixSeen?'pezzackWatchStrix':'pezzackTeleport';
  return [point(id)];
 }
 function target(){return points()?.[0]||null;}
 function goal(){return target()?.label||(scene===home?'The company has returned to Egorian.':null);}
 function npcs(){
  if(scene===home)return [];
  if(scene!==manse)return null;
  if(!quest.pezzackManseBurned)return [
   {id:'citizen-pezzack-1',x:162,y:227,dir:'right',variant:2},
   {id:'citizen-pezzack-2',x:432,y:290,dir:'up',variant:6}
  ];
  if(quest.pezzackPrisonersFreed)return [];
  const leaving=evacuation?.epoch===epoch;
  const elapsed=leaving?performance.now()-evacuation.at:0;
  return prisonerStarts.flatMap((x,i)=>{
   const progress=Math.max(0,(elapsed-i*120)/evacuationDuration);
   if(progress>=1)return [];
   const startY=172+i%2*7;
   const crossing=progress>=.2&&progress<.68;
   const across=Math.max(0,Math.min(1,(progress-.2)/.48));
   const down=Math.max(0,(progress-.68)/.32);
   return [{id:'citizen-pezzack-prisoner-'+i,
    x:x+(304+i*14-x)*across,
    y:startY+(232-startY)*Math.min(1,progress/.2)+176*down,
    dir:crossing?'left':'down',variant:i+1,step:progress>0,anim:elapsed/145}];
  });
 }
 function drawFlyer(g,img,x,y,width,angle=0){
  if(!img)return;
  const height=img.height*width/img.width;
  g.save();
  g.translate(Math.round(x),Math.round(y));
  g.rotate(angle);
  g.drawImage(img,-width/2,-height/2,width,height);
  g.restore();
 }
 // Bruce's mouth is 70 px right of the centre of the 167 px flyer.
 // The near-white core catches fire on the manse, short of the holding wing.
 function dragonBreath(g,x,y,age){
  const tick=Math.floor(age*16);
  const start=Math.max(0,(age-.94)/.08),end=Math.min(1,(age-.5)/.075);
  const run=Math.min(43,463-x),fall=124-y;
  for(let layer=0;layer<3;layer++){
   g.fillStyle=layer===0?'#d63d22':layer===1?'#ff9f32':'#fff3ab';
   g.globalAlpha=layer===0 ? .72 : 1;
   for(let i=Math.ceil(start*16);i<=end*16;i++){
    const q=i/16,px=x+Math.round(run*q),py=y+Math.round(fall*q*(.68+.32*q));
    const r=1+Math.floor(q*(7-layer*3))+((i+tick*3)%5===0?1:0);
    g.fillRect(px-r,py-r,2*r+2,2*r+1);
   }
  }
  if(!start){
   g.fillStyle='#b9edff';
   g.fillRect(x,y-1,4,2);
   g.fillRect(x+3,y,3,2);
  }
 }
 // Let tongues catch separately at the banner and three windows.
 // The dark masonry between them and the holding wing stay visible.
 const ignition=[[351,137],[388,144],[411,144],[435,144]];
 function burningWindows(g,age){
  const t=Math.floor(age*15);
  for(const [x,y] of ignition){
   const life=age-.57-(x-351)/300;
   if(life<=0)break;
   const growth=Math.min(1,life*6),size=Math.round(growth*(24+Math.min(25,life*26)));
   if(size<4)continue;
   g.fillStyle='#ff7823';g.globalAlpha=.13;
   g.fillRect(x-16,y-size,32,size+6);
   g.fillRect(x-11,y-size+6,22,size);
   for(let i=-4;i<=4;i++){
    const wave=Math.sin(.73*i-.54*t+x)+.6*Math.sin(1.5*i+.4*t);
    const h=Math.round(size*(.76-.092*Math.abs(i)+.21*wave));
    if(h<3)continue;
    const hot=Math.max(1,Math.round(h*.45)),lean=Math.round(wave*2);
    const px=x+2*i,base=y+(i*17+x)%3;
    g.fillStyle='#e94317';g.globalAlpha=.69;
    g.fillRect(px-1,base-h,4,h+1);
    g.fillRect(px+lean,base-h-4,2,6);
    g.fillStyle='#ff8c19';g.globalAlpha=.88;
    g.fillRect(px,base-h+6,2,Math.max(1,h-5));
    g.fillStyle='#ffda4e';
    g.fillRect(px,base-hot,2,hot);
    if(wave>0){
     g.fillStyle='#fff7ad';
     g.fillRect(px,base-Math.ceil(hot*.55),2,Math.ceil(hot*.55));
    }
    if(i%4===0)g.fillRect(px+lean,base-h-12-(t+x+i)%13,2,3);
   }
  }
 }
 function effects(g,t){
  if(scene!==manse)return;
  const reduced=reduce.matches;
  const elapsed=attack?.epoch===epoch?(performance.now()-attack.at)/1000:Infinity;
  if(elapsed<2&&art[dragon]){
   const x=reduced?250:Math.round(60+elapsed*300);
   const y=reduced?69:Math.round(72+Math.sin(elapsed*2.4)*17);
   const age=reduced ? .68 : elapsed;
   g.save();
   if(!quest.pezzackManseBurned&&elapsed>.5)burningWindows(g,age);
   g.globalAlpha=1;
   drawFlyer(g,art[dragon],x,y,167);
   if(!quest.pezzackManseBurned&&elapsed>.5&&elapsed<1.02)dragonBreath(g,x+70,y+3,age);
   g.restore();
  }
  if(quest.pezzackManseBurned||elapsed>1.15&&elapsed<2){
   g.save();
   for(let i=0;i<28;i++){
    const rise=reduced?(i*13)%74:Math.floor((t*(13+i%4)+i*19)%74);
    const x=217+i*7+Math.floor(rise/5);
    g.globalAlpha=(1-rise/74)*.68;
    g.fillStyle=rise<20?(i%2?'#ffab53':'#f2d070'):'#80777d';
    g.fillRect(x,113-rise,2+i%4,2+i%3);
   }
   g.restore();
  }
  if(quest.pezzackPrisonersFreed||evacuation?.epoch===epoch){
   g.save();
   g.fillStyle='#17161a';
   g.beginPath();
   g.moveTo(540,166);
   g.lineTo(540,141);
   g.lineTo(544,134);
   g.lineTo(552,131);
   g.lineTo(560,134);
   g.lineTo(565,141);
   g.lineTo(565,166);
   g.closePath();
   g.fill();
   g.fillStyle='#363036';
   g.fillRect(541,163,23,3);
   g.restore();
  }
  if(quest.pezzackStrixSeen){
   g.save();
   g.fillStyle='#10172b48';
   g.fillRect(0,0,640,400);
   // Keep five distinct shapes during long conversations. They share
   // the same crossing time, but bank and gain on each other in flight.
   if(art[strix])for(let i=0;i<5;i++){
    const x=reduced?128+i*82:680-(Math.floor(t*42+4*Math.sin(t+i))+i*149)%745;
    const y=35+i%3*16+(reduced?0:Math.round(Math.sin(t*1.9+i)*5));
    const angle=reduced?0:Math.sin(t*3+i)*.09,bank=Math.round(angle*9);
    g.globalAlpha=.82;
    drawFlyer(g,art[strix],x,y,60-i%3*4,angle);
    // A trace of firelight on the undersides of the feathers.
    g.fillStyle='#ffb064';g.globalAlpha=.6;
    g.fillRect(x-13,y-5-bank,2,2);
    g.fillRect(x-12,y-3-bank,3,1);
    g.fillRect(x-10,y-2-bank,2,1);
    g.fillRect(x+8,y-6+bank,3,1);
    g.fillRect(x+6,y-5+bank,3,1);
    g.fillRect(x+3,y-3+bank,4,1);
    g.fillRect(x-11,y+4,3,1);
   }
   g.restore();
  }
 }
 async function interact(id){
  if(target()?.id!==id)return false;
  switch(id){
   case 'pezzackDepartRachikan':
    quest.pezzackReached=true;
    await travel(manse,328,344);
    break;
   case 'pezzackWatchDragon': {
    await say('jamal','Was that a sail over the rooftops? No. Too low.');
    const token=epoch;
    attack={epoch:token,at:performance.now()};
    // The intake builds for 120 ms before the jet appears at half a second.
    // Keep the original timer independent of the sound and ignore stale callbacks.
    const duration=reduce.matches?950:1850;
    const landing=delay(duration);
    await delay(380);
    if(token!==epoch)return false;
    if(performance.now()-attack.at<Math.min(duration,1020))GameAudio.effect('breath');
    await landing;
    if(token!==epoch)return false;
    quest.pezzackManseBurned=true;
    save();
    await journeyCard('Pezzack · Fire over the manse','Bruce sweeps over the manse in the form of a blue dragon. Fire takes the building. The holding wing still stands.',()=>{},'transition-pezzack-manse-v1.png');
    break;
   }
   case 'pezzackFreePrisoners':{
    await say('freya','Clear the passage. Get every prisoner out before the fire spreads.');
    const token=epoch;
    if(!reduce.matches){
     evacuation={epoch:token,at:performance.now()};
     await delay(evacuationDuration+(prisonerStarts.length-1)*120);
     if(token!==epoch)return false;
    }
    quest.pezzackPrisonersFreed=true;
    evacuation=null;
    await say('Chronicle','The last prisoner crosses the bridge. The holding wing is empty.');
    break;
   }
   case 'pezzackWatchStrix':
    quest.pezzackStrixSeen=true;
    save();
    await say('Chronicle','Night falls over Pezzack. Strix sweep across the rooftops and assault the city.');
    await say('freya','Gather up. We’re going home.');
    break;
   case 'pezzackTeleport':
    await journeyCard('Return to Egorian','As the Strix raid Pezzack, the company teleports home to Egorian.',()=>{
     quest.pezzackComplete=true;
     setScene(home,328,328);
    });
    break;
  }
  save();
  paintParty();
  updateObjective();
  return true;
 }
 return {install,load,mapImage,roster,points,target,goal,npcs,effects,interact};
})();
