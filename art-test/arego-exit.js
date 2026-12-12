"use strict";

window.AregoExit=(()=>{
 const gate='arego_inferno_gate',hotel='egorian_hotel_barato',contessa='contessa';
 const sealedArt='arego-inferno-gate-sealed-v1.png',hotelArt='egorian-hotel-barato-v1.png',contessaArt='arego-contessa-v1.png';
 const hotelSpawn=[328,328];
 let sealStart=null,escapeStart=null;
 function install(){
  scenes[gate].points.push(
   {id:'aregoIntervention',x:328,y:304,label:'Meet Corrine and the Queen’s envoy'},
   {id:'aregoNegotiateExit',speaker:contessa,x:280,y:352,label:'Hear the terms for closing the gate'},
   {id:'aregoSealPortal',x:328,y:288,label:'Watch the Inferno Gate close'},
   {id:'aregoEscape',speaker:'corrine',x:216,y:336,label:'Gather for the teleport to Egorian'}
  );
  scenes[hotel]={
   name:'Egorian · Hotel Barato',image:hotelArt,spawn:hotelSpawn,blocks:[],
   walk:[{x:32,y:160,w:480,h:176},{x:192,y:128,w:288,h:32},{x:288,y:112,w:64,h:16}],lights:[[82,103],[224,42],[422,42],[567,179]],
   points:[{id:'aregoHotelReports',x:328,y:280,label:'See Jason and Freya off to report'}]
  };
  MAP_LAYERS[hotel]={foreground:hotelArt,contain:true,background:{type:'solid',color:'#19151a'}};
  NAMES[contessa]='Contessa';
  FUTURE_NPCS[contessa]={source:contessaArt,frame:{x:140,y:7,w:740,h:1515}};
  DIALOGUE_FACE_CROPS[contessa]={x:337,y:6,w:273,h:273};
 }
 async function load(loader){
  await Promise.all([
   (async()=>{art[hotel]=await loader(hotelArt);})(),
   ...[sealedArt,contessaArt].map(async src=>{art[src]=await loader(src);})
  ]);
 }
 function mapImage(){
  if(scene===hotel)return art[hotel];
  return scene===gate&&quest.aregoGateSealed?art[sealedArt]:null;
 }
 function roster(){
  if(scene!==hotel||!quest.aregoReportsSent)return null;
  return (quest.activeRoster||CORE).filter(id=>id!=='jason'&&id!=='freya');
 }
 function points(){
  if(!quest.aregoFexAftermath)return null;
  if(scene===hotel)return quest.aregoReportsSent?[]:[point('aregoHotelReports')];
  if(scene!==gate)return null;
  const id=!quest.aregoCorrineArrived?'aregoIntervention':!quest.aregoExitTerms?'aregoNegotiateExit':!quest.aregoGateSealed?'aregoSealPortal':'aregoEscape';
  return [point(id)];
 }
 function target(){return points()?.[0]||null;}
 function goal(){
  return target()?.label||(scene===hotel&&quest.aregoReportsSent?'Wait at Hotel Barato for news from Jason and Freya.':null);
 }
 function npcs(t=0){
  if(scene===hotel)return [];
  if(scene!==gate||!quest.aregoCorrineArrived)return null;
  return [...(AregoReturn.npcs(t)||[]),
   {id:'corrine',x:216,y:336,height:57},
   {id:contessa,x:280,y:352,height:68}
  ];
 }
 async function seal(){
  const token=epoch;
  sealStart={token,at:performance.now()};
  if(!reduce.matches)GameAudio.effect('gate-draw');
  await delay(reduce.matches?80:1050);
  if(epoch!==token)throw CANCEL;
  quest.aregoGateSealed=true;
  GameAudio.effect('gate-seal');
  sealStart=null;
 }
 async function teleport(){
  const token=epoch;
  escapeStart={token,at:performance.now()};
  GameAudio.effect('fold');
  await delay(reduce.matches?80:570);
  if(epoch!==token)throw CANCEL;
  escapeStart=null;
  await journeyCard(scenes[hotel].name,'As the paladins storm the level above, Corrine and Contessa teleport the company to Egorian. The party takes rooms at Hotel Barato.',()=>{
   quest.aregoEgorianEscaped=true;
   setScene(hotel,...hotelSpawn);
  });
 }
 async function interact(id){
  if(!points()?.some(p=>p.id===id))return false;
  switch(id){
   case 'aregoIntervention':
    quest.aregoCorrineArrived=true;
    await say('Chronicle','Corrine steps out of a sudden fold in the air. Beside her is an erinyes in the Queen’s service.');
    await say('corrine','This ends now. A whole battalion of the Reclamation has reached Fort Arego. The first ranks are already on the top level.');
    await say(contessa,'Contessa, in service to the Queen. Visperthul, I speak for Thrune. We need terms before those paladins reach this chamber.');
    break;
   case 'aregoNegotiateExit':
    await say('visperthul','An entire battalion, with angels among them? Then there’s little point in trying to hold this gate.');
    await say(contessa,'The gate closes. The company stays in Cheliax on this plane. Can you accept that?');
    await say('visperthul','They may remain here. They will serve my interests here. The contract stands.');
    await say('corrine','Then close it. I’ll take the company out as soon as the passage is sealed.');
    quest.aregoExitTerms=true;
    break;
   case 'aregoSealPortal':
    await seal();
    await say('Chronicle','The tear closes and the ash stops falling. Above, the first of the paladins are storming the next level down.');
    break;
   case 'aregoEscape':
    await say(contessa,'Stand close to Corrine and me. We can take you all at once.');
    await teleport();
    break;
   case 'aregoHotelReports':{
    await say('jason','I have to report to the Temple of Asmodeus. Wait here until I get back.');
    await say('freya','And I answer to Army Command. Keep a room for us. I’ll come back when they let me go.');
    await say('Chronicle','Jason and Freya leave to report separately. The others wait at Hotel Barato.');
    quest.aregoReportsSent=true;
    const {x,y,dir}=units[0];
    setScene(hotel,x,y,dir);
    break;
   }
  }
  save();
  paintParty();
  updateObjective();
  return true;
 }
 // At the end of the existing 1050 ms dissolve the five points cool
 // from the outside in. Keep the sparks behind the company and confined
 // to the space between the marked stones and the tear.
 const gatePoints=[[160,148],[210,265],[320,92],[430,265],[480,148]];
 function drawSeal(g,p){
  if(p<=0||p>=1)return;
  const strength=Math.min(1,p*6,(1-p)*8);
  for(let i=0;i<gatePoints.length;i++){
   const [x,y]=gatePoints[i];
   const side=i<2?-1:i>2?1:0;
   for(let j=8;j>=0;j--){
    const a=(p-j*.021-i%2*.035)*1.17;
    if(a<=0||a>=1)continue;
    const t=a*a*(3-2*a);
    const curl=Math.sin(a*Math.PI);
    const sx=Math.round(x+(320-x)*t+curl*(side*15+Math.sin(9*a+i)*5));
    const sy=Math.round(y+(44-y)*t-16*curl);
    const w=j===0?5:j<4?3:2;
    g.globalAlpha=strength*(1-j*.095);
    g.fillStyle=j===0?'#fff9b3':j<4?'#ffc253':'#ef641c';
    g.fillRect(sx-(w>>1),sy-1,w,j<2?3:2);
    if(j===0){
     g.fillRect(sx,sy-4,1,9);
     g.fillRect(sx-5,sy,11,1);
     g.globalAlpha*=.25;
     g.fillStyle='#ff7932';g.fillRect(sx-4,sy-3,9,7);
    }
   }
  }
  // The red rim collapses to a narrow seam, then the last coal goes out.
  const left=Math.round(31*(1-p)),h=Math.round(42*Math.min(1,(1-p)*5));
  const lit=Math.min(1,p*2)*strength;
  for(let y=-h;y<h;y+=4){
   const span=Math.round(left*(1-y*y/(h*h))*.78+left*.21);
   const dx=320+Math.round(Math.sin(y*.46+p*4)*2);
   g.globalAlpha=lit*.23;g.fillStyle='#ff5e25';
   g.fillRect(dx-span-4,44+y,9,4);
   g.fillRect(dx+span-4,44+y,9,4);
   g.globalAlpha=lit*.85;g.fillStyle='#ffca5b';
   g.fillRect(dx-span,44+y,2,4);
   g.fillRect(dx+span,44+y,2,4);
  }
 }
 function effects(g){
  if(scene!==gate||reduce.matches)return;
  if(sealStart?.token===epoch){
   const p=Math.min(1,(performance.now()-sealStart.at)/1050);
   g.save();
   g.globalAlpha=p*p;
   SceneLayers.foreground(g,art[sealedArt],{contain:true});
   drawSeal(g,p);
   g.restore();
  }
  if(escapeStart?.token===epoch){
   const p=Math.min(1,(performance.now()-escapeStart.at)/570);
   g.save();
   for(let i=0;i<32;i++){
    const angle=i*Math.PI/16+p*2,r=17+p*(41+i%5*5);
    g.globalAlpha=(1-p)*.6;g.fillStyle=i%3?'#decde9':'#f4e6b0';
    g.fillRect(Math.round(248+Math.cos(angle)*r),Math.round(336+Math.sin(angle)*r*.55),3,2);
   }
   g.restore();
  }
 }
 return {install,load,mapImage,roster,points,target,goal,npcs,interact,effects};
})();
