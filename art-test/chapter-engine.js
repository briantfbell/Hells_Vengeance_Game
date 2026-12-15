'use strict';
const $=id=>document.getElementById(id),canvas=$('game'),ctx=canvas.getContext('2d'),T=16,COLS=40,ROWS=25;
const SCREEN={width:640,height:480,worldHeight:400,mapTop:40,combatDock:112};
ctx.imageSmoothingEnabled=false;
const OPENING_ROSTER=['freya','jamal','jason','draymus','guapo'],CORE=[...OPENING_ROSTER,'reese'],NAMES={freya:'Freya',jamal:"J’Mal",jason:'Jason',draymus:'Draymus',guapo:'El Guapo',reese:'Reese',corrine:'Corrine · Asmodean Clergy',barzillai:'Barzillai Thrune',fex:'Archbaron Darellus Fex',viggo:'Viggo · Dawnflower Swordmaster',nox:'Nox',cultist:'Zealot'};
const STATS={freya:{hp:38,ac:17,atk:6,dmg:[1,10,4]},jamal:{hp:30,ac:16,atk:7,dmg:[1,4,5]},jason:{hp:32,ac:15,atk:4,dmg:[1,8,2]},draymus:{hp:26,ac:13,atk:3,dmg:[1,4,1]},guapo:{hp:34,ac:15,atk:6,dmg:[1,6,3]},reese:{hp:30,ac:15,atk:6,dmg:[1,8,2]},viggo:{hp:34,ac:14,atk:5,dmg:[1,8,2]},cultist:{hp:12,ac:12,atk:3,dmg:[1,6,0]}};
const SPECIAL={freya:{name:'Challenge',uses:1,bonus:0,dmg:[1,10,5]},jamal:{name:'Sneak Attack',uses:2,dmg:[1,4,5]},jason:{name:'Burning Hands',uses:2,auto:true,dmg:[1,4,0]},draymus:{name:'Chill Touch',uses:3,dmg:[1,6,0]},guapo:{name:'Panache Thrust',uses:3,bonus:2,dmg:[1,6,5]},reese:{name:'Aimed Shot',uses:3,bonus:2,dmg:[1,8,2]}};
const BASE_STATS=structuredClone(STATS),BASE_SPECIAL=structuredClone(SPECIAL);
let inventory=Inventory.fresh();
let progression=Progression.fresh(),levelOpen=false,levelResolve=null;
const INTERACTION_RADIUS=56;
const WEAPONS={freya:'katana',jamal:'dagger',jason:'mace',draymus:'dagger',guapo:'rapier',reese:'bow'};
const ATTACKS={freya:'slashes with her katana',jamal:'lunges with his dagger',jason:'swings his mace',draymus:'strikes with his dagger',guapo:'thrusts his rapier',reese:'looses an arrow from his bow'};
const SKILL_TEXT={freya:'challenges the foe and cuts with her katana',jamal:'finds an opening for a Sneak Attack',jason:'casts Burning Hands',draymus:'strikes with Chill Touch',guapo:'lunges with a Panache Thrust',reese:'steadies his bow for an Aimed Shot'};
const DIR={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},KEY={ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right',Shift:'run'};
const scenes={
 street:{name:'Kintargo · Night of Ashes',image:'kintargo-map.png',walk:[{x:240,y:8,w:104,h:296},{x:256,y:304,w:88,h:88},{x:16,y:160,w:560,h:48},{x:576,y:176,w:48,h:16},{x:136,y:136,w:104,h:24}],blocks:[],points:[{id:'silver',x:142,y:132,label:'Enter the Silver Star'},{id:'guard',x:472,y:184,label:'Speak to Dottari'},{id:'ship',x:608,y:184,label:'Reach the rendezvous with Nox'}],lights:[
  // Centers of the sixteen lanterns and two arched windows at 640x400.
  // Order sets flicker phase. Use the quay and ship lamps above their reflections.
  [28,30],[579,148],[605,276],[224,20],[180,76],[127,101],
  [352,25],[420,108],[486,47],[481,237],[565,104],[571,180],
  [579,258],[365,238],[356,323],[236,321],[536,313],[182,314]
 ]},
 tavern:{name:'The Silver Star · Musical Instruments',image:'silver-star-music-shop-v2.png',walk:[{x:48,y:128,w:544,h:160},{x:256,y:88,w:128,h:296},{x:272,y:112,w:320,h:32}],blocks:[{x:88,y:160,w:120,h:80},{x:424,y:160,w:128,h:80}],points:[{id:'barkeep',x:264,y:120,label:'Speak to the shopkeeper'},{id:'rope',x:584,y:112,label:'Examine bell rope'},{id:'stairs',x:536,y:136,label:'Descend to the temple'},{id:'outside',x:312,y:360,label:'Return to Kintargo'}],lights:[[97,81],[218,81],[228,35],[283,35],[356,35],[412,35],[29,132],[610,132],[154,173],[486,173],[276,331],[364,331]]},
 temple:{name:'Beneath the Silver Star',image:'chapter-temple.png',walk:[{x:48,y:96,w:544,h:224},{x:272,y:320,w:96,h:64}],blocks:[{x:160,y:104,w:56,h:88},{x:424,y:104,w:56,h:88},{x:160,y:216,w:56,h:80},{x:424,y:216,w:56,h:80}],points:[{id:'altar',x:312,y:112,label:'Approach Viggo'},{id:'upstairs',x:312,y:360,label:'Return to the Silver Star'}],lights:[[43,117],[596,117],[257,37],[382,37],[286,53],[353,53],[207,159],[432,159],[207,272],[432,272],[71,297],[566,297],[251,350],[389,350]]}
};
const lines={street:{freya:'Quiet. In and out. Barzillai does not forgive noise.',jamal:'Nice night for it. Door is up there. Try not to kick it in.',jason:'The flames are a blessing. Asmodeus favors the thorough.',draymus:'So many bodies in a fire. Nobody will notice one more going missing.',guapo:'If we die tonight, I want it on record that I was not paid.'},tavern:{freya:'Search the room. Quickly.',jamal:'Trapdoor. Has to be. Check the corners.',jason:'Can you smell the incense? It is under us.',draymus:'The floor creaks differently over there.',guapo:'I will guard the door. From the inside. Near the instruments.'}};
const SAVE='hells-bubbies-night-of-ashes-v1',keys=new Set(),art={},sheets={},CANCEL=Symbol('cancel');
let dialogOpenedAt=0;
let introOpen=false,introIndex=0,briefingOpen=false,journeyOpen=false,journeyResolve=null;
let ready=false,scene='street',lead='freya',units=[],trail=[],path=[],epoch=0,dialogResolve=null,dialogOpen=false,taskBusy=false,battle=null,last=0,showPaths=false,fx=[],flicker=[],lastPartyPaint=-1,quest={},hp={},uses={},potions=2,mendUses=2;
const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);},cell=(x,y)=>[Math.floor(x/T),Math.floor(y/T)],inside=(x,y,r)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;
const delay=ms=>new Promise(r=>setTimeout(r,ms)),dice=n=>1+Math.floor(Math.random()*n);
function dieMarkup(sides,value){const i=[4,6,8,10,20].indexOf(sides);return '<div class="die" aria-label="D'+sides+' rolled '+value+'"><div class="die-art"><canvas width="64" height="64" data-die="'+(i<0?4:i)+'" aria-hidden="true"></canvas><span class="die-number">'+value+'</span></div><small aria-hidden="true">D'+sides+'</small></div>';}
async function rollDice(label,sides,count=1,modifier=0,context='',fixed=null){
 const ordinary=!fixed&&battle?.order?.length&&!battle.scripted&&!battle.reveal;
 const quick=ordinary&&window.Handheld?.quickDice?.();
 // The pool has a longer final bounce. Keep both cues clear of the result chime.
 const quickD20=quick&&sides===20;
 const tumble=reduce.matches?80:quickD20?160:quick?260:420;
 const token=epoch,values=fixed||Array.from({length:count},()=>dice(sides)),total=values.reduce((a,b)=>a+b,modifier),panel=$('dice-panel');
 panel.hidden=false;panel.classList.add('rolling');
 GameAudio.effect(!ordinary?'dice':reduce.matches||quickD20?'dice-short':sides===20?'dice':'dice-pool');
 panel.dataset.rollSize=values.length===1?'single':values.length===2?'pair':'pool';$('dice-label').textContent=label;$('dice-result').textContent='Rolling…';
 const paint=vals=>{$('dice-tray').innerHTML=vals.map(v=>dieMarkup(sides,v)).join('');window.PresentationPolish?.paintDice();};paint(values);
 let tick=0;const timer=reduce.matches?null:setInterval(()=>{if(token!==epoch){clearInterval(timer);return;}paint(values.map((v,i)=>(v+ ++tick+i)%sides+1));},70);
 await delay(tumble);if(timer)clearInterval(timer);if(token!==epoch)throw CANCEL;
 // Don't carry a previous hit or MISS into the next ordinary result.
 // Keep the original age for the rising text and its first 400 ms.
 if(ordinary)for(const f of fx)f.superseded=true;
 paint(values);panel.classList.remove('rolling');GameAudio.effect('dice-result');$('dice-result').textContent=values.join(' + ')+(modifier?' '+(modifier>0?'+ ':'− ')+Math.abs(modifier):'')+' = '+total+(context?'\n'+context:'');
 await delay(reduce.matches?120:330);if(token!==epoch)throw CANCEL;return total;
}
async function storyRoll(label,face,modifier,outcome){return rollDice(label,20,1,modifier,outcome+' · Story roll',[face]);}
async function damage(spec,label,fixed=null){return rollDice(label,spec[1],spec[0],spec[2],'',fixed);}
function point(id){return scenes[scene].points.find(p=>p.id===id);}
function actorBlocking(x,y,which=scene,feet){
 if(which===scene&&scene==='egorian_sethic_cellar'&&window.SethicMansion?.cellarBlocked?.(x,y,!!feet))return true;
 // Reserve the step directly below the live swordmaster. Existing checkpoints
 // on that step may still walk out or start the conversation.
 if(which===scene&&scene==='temple'&&!quest.victory&&x===312&&y===152)return true;
 if(which===scene&&(scene==='remesiana'||scene==='remesiana_return')&&pierDeckX(x,y,!feet)!==x)return true;
 return (which===scene&&(feet??worldActorFootprints()).some(p=>Math.hypot(x-p.x,y-p.y)<12))||scenes[which].points.some(p=>['guard','barkeep'].includes(p.id)&&Math.hypot(x-p.x,y-p.y)<12);
}
// Both Remesiana visits share these planks. Tile centers by row from y232.
// Keep the wider save mask so older checkpoints can still load in place.
const PIER_ROWS=[[456,536],[456,520],[488,520],[504,536],[520,536],[536,552],[552,600],[584,600]];
function pierDeckX(x,y,leaving=false){
 const span=x>=448&&PIER_ROWS[(y-232)/16];
 if(!span)return x;
 const floor=Math.max(span[0],Math.min(span[1],x));
 // A leader restored off the pier can step back toward the deck.
 const u=leaving&&units[0];
 if(u&&y===u.y&&(u.x<x&&x<floor||u.x>x&&x>floor))return x;
 return floor;
}
function worldActorFootprints(){
 if(!quest.chapter2)return scene==='temple'&&!quest.victory?[{id:'viggo',x:312,y:136}]:[];
 return window.BarleybridgeScout?.npcs()||window.IlniusFountain?.npcs()||window.DinyarRecon?.npcs()||window.MolthuneCoffin?.npcs()||window.SkadiParley?.npcs()||window.DarkRain?.npcs()||window.TathlumHunt?.npcs()||window.Menador?.npcs()||window.BarrowCovenant?.npcs()||window.BarrowTrail?.npcs()||window.VyreWish?.npcs()||window.SethicMansion?.npcs()||window.BellflowerBarn?.npcs()||window.BellflowerBarge?.npcs()||window.Pezzack?.npcs()||window.Rachikan?.npcs()||window.Ballerina?.npcs()||window.HinjiTavern?.npcs()||window.Belde?.npcs()||window.PaleBall?.npcs()||window.NicoloArc?.npcs()||window.SethicLedgers?.npcs()||window.SethicFarm?.npcs()||window.EgorianFeud?.npcs()||window.EgorianSting?.npcs()||window.EfisioArc?.npcs()||window.Hinji?.npcs()||window.Westcrown?.npcs()||window.RemesianaMarket?.npcs()||window.EgorianFountain?.npcs()||window.EgorianDischarge?.npcs()||window.AregoExit?.npcs()||window.AregoReturn?.npcs()||window.AregoAmbush?.npcs()||window.InfernoGate?.npcs()||window.FortArego?.npcs()||window.SenaraGraveyard?.npcs()||window.SenaraWagon?.npcs()||window.WhisperwoodGlade?.npcs()||window.WhisperwoodCamp?.npcs()||window.SenaraCitadel?.npcs()||window.SenaraDaggers?.npcs()||window.SenaraCover?.npcs()||window.SenaraArrival?.npcs()||window.EgorianExecution?.npcs()||window.EgorianMort?.npcs()||window.EgorianTrial?.npcs()||window.EgorianNight?.npcs()||window.EgorianArrival?.npcs()||window.SouthRoad?.npcs()||window.KantariaAftermath?.npcs()||window.FastnessArc?.npcs()?.filter(unit=>unit.hp!==0)||window.SupplyArc?.npcs()||window.CovertArc?.npcs()||DisruptionArc.npcs()||KantariaArc.npcs()||CourtArc.npcs()||FortArc.npcs()||ArmoryArc.npcs()||ChurchArc.npcs()||PoliticalMovement.npcs()||DebtsRumors.npcs()||LastStand.npcs()||(quest.chapter3?window.NextArc.npcs():window.NextChapter.npcs());
}
function passable(gx,gy,which=scene,feet){if(gx<0||gy<0||gx>=COLS||gy>=ROWS)return false;const x=gx*T+8,y=gy*T+8,s=scenes[which];return s.walk.some(r=>inside(x,y,r))&&!s.blocks.some(r=>inside(x,y,r))&&!actorBlocking(x,y,which,feet);}
function findPath(from,to,which=scene){if(!passable(...to,which))return null; // Allow walking out of a cell occupied by a newly revealed NPC.
const q=[from],prev=new Map([[from.join(','),null]]);for(let i=0;i<q.length;i++){const a=q[i],key=a.join(',');if(key===to.join(',')){let k=key,result=[];while(prev.get(k)!==null){result.unshift(k.split(',').map(Number));k=prev.get(k);}return result;}for(const [dx,dy] of Object.values(DIR)){const n=[a[0]+dx,a[1]+dy],k=n.join(',');if(passable(...n,which)&&!prev.has(k)){prev.set(k,key);q.push(n);}}}return null;}
function soloScout(){return scene==='tannery'&&!quest.scouted;}
function soloParty(){return soloScout()||window.ChurchArc?.soloFlank()||(scene==='bathroom'&&!quest.bathStarted)||PoliticalMovement.soloWatch();}
function partyRoster(){return window.NextChapter?.rosterOverride?.()||window.BarleybridgeScout?.roster()||window.IlniusFountain?.roster()||window.DinyarRecon?.roster()||window.MolthuneCoffin?.roster()||window.SkadiParley?.roster()||window.DarkRain?.roster()||window.TathlumHunt?.roster()||window.Menador?.roster()||window.BarrowCovenant?.roster()||window.BarrowTrail?.roster()||window.VyreWish?.roster()||window.SethicMansion?.roster()||window.BellflowerBarn?.roster()||window.BellflowerBarge?.roster()||window.Pezzack?.roster()||window.Rachikan?.roster()||window.Ballerina?.roster()||window.HinjiTavern?.roster()||window.PaleBall?.roster()||window.EfisioArc?.roster()||window.EgorianFountain?.roster()||window.EgorianDischarge?.roster()||window.AregoExit?.roster()||window.AregoReturn?.roster()||window.AregoAmbush?.roster()||window.SenaraDaggers?.roster()||window.SenaraCover?.roster()||window.SenaraArrival?.roster()||window.EgorianExecution?.roster()||window.EgorianMort?.roster()||window.EgorianTrial?.roster()||window.EgorianNight?.roster()||window.SouthRoad?.roster()||window.SupplyArc?.roster()||window.CovertArc?.roster()||DisruptionArc.roster()||KantariaArc.roster()||CourtArc.roster()||FortArc.roster()||ArmoryArc.roster()|| (soloParty()?['jamal']:(quest.activeRoster||(quest.reeseJoined?CORE:OPENING_ROSTER)));}
function finished(){return !!quest.guapoBanquetComplete;}
let fieldFormation=null;
function fieldPeople(feet=worldActorFootprints()){return feet.concat(townsfolk(),scenes[scene].points.filter(p=>p.id==='guard'||p.id==='barkeep'));}
// The desktop and handheld use different tile units in their trails. Keep this
// short-lived plan in world pixels. Only the leader is stored in checkpoints.
function walkingFormation(clear,worldPoint){
 const hero=units[0];
 if(units.length<2)return null;
 const directions=[[0,-16],[0,16],[-16,0],[16,0]],key=(x,y)=>x+640*y;
 const x=hero.x,y=hero.y,sy=hero.dir==='down'?-1:1;
 // Search just the connected room around the door, up to eight steps away.
 // Snapshot actor feet for this synchronous search only. Walking validates
 // the next tile again when the step starts.
 const arrival=worldActorFootprints(),harbor=scene==='remesiana'||scene==='remesiana_return';
 const queue=[[x,y,0]],seen=new Set([key(x,y)]),floor=new Set(seen);
 // A legacy save can place the leader inside Bob's reserved strip.
 // Start companions on the open floor below without moving the leader.
 if(scene==='egorian_sethic_cellar'&&y<=200&&window.SethicMansion?.cellarBlocked?.(x,y,true)&&clear(x,216,arrival)){
  queue.push([x,216,(216-y)/16]);seen.add(key(x,216));floor.add(key(x,216));
 }else if(harbor){
  const nx=pierDeckX(x,y);
  if(nx!==x&&clear(nx,y,arrival)){
   queue.push([nx,y,Math.abs(nx-x)/16]);seen.add(key(nx,y));floor.add(key(nx,y));
  }
 }
 for(let i=0;i<queue.length;i++){
  const [a,b,d]=queue[i];if(d>=8)break;
  for(const [dx,dy] of directions){
   const cx=a+dx,cy=b+dy,k=key(cx,cy);if(seen.has(k))continue;
   seen.add(k);if(!clear(cx,cy,arrival))continue;
   queue.push([cx,cy,d+1]);floor.add(k);
  }
 }
 if(queue.length<units.length)return null;
 const points=visiblePoints().filter(Boolean),actors=fieldPeople(arrival);
 for(let j=1;j<queue.length;j++){
  const p=queue[j],[cx,cy,d]=p;
  let cost=d*2+Math.max(0,(y-cy)*sy-16)*(y<=312?4:1.5);
  if(cy<56||cy>384||cx<20||cx>620)cost+=100;
  if(d<8&&(!floor.has(key(cx-16,cy))||!floor.has(key(cx+16,cy))))cost+=48;
  if(actors.some(n=>Math.abs(cx-n.x)<24&&Math.abs(cy-n.y)<48))cost+=160;
  if(points.some(n=>Math.abs(cx-n.x)<16&&Math.abs(cy-n.y)<24))cost+=44;
  p[3]=cost;
 }
 // Fan out behind the leader. Leave space for a 55px body even when
 // the feet have to form a single file. No follower may share a tile.
 let planned=[[x,y]];
 if(harbor&&x===520&&y===280){
  // File ashore between the lamp, the crates and the mooring posts.
  for(const [a,b] of [[488,248],[536,312],[456,248],[600,344],[488,184]]){
   if(planned.length===units.length||!clear(a,b,arrival))break;
   const u=units[planned.length];u.x=a;u.y=b;planned.push([a,b]);
  }
 }
 for(let i=planned.length;i<units.length;i++){
  const side=i%2?-1:1,width=i===5?0:i>2?4:2,depth=i===5?4:i>2?2:1;
  const gx=x+width*side*16,gy=y+depth*sy*16;
  let best=Infinity,pair;
  for(let j=1;j<queue.length;j++){
   const [cx,cy,d,base]=queue[j];
   let cost=base+Math.abs(cx-gx)+Math.abs(cy-gy);
   for(const [a,b] of planned){
    const dx=Math.abs(cx-a),dy=Math.abs(cy-b);
    if(!dx&&!dy){cost=Infinity;break;}
    if(dx<32&&dy<56)cost+=(32-dx)*(56-dy)*.45;
   }
   if(cost<best){best=cost;pair=[cx,cy];}
  }
  planned.push(pair);units[i].x=pair[0];units[i].y=pair[1];
 }
 // Retain only the selected tiles. Check four neighbors and the option to
 // wait once per leader tile, never once per animation frame.
 let started=false,regroup=false;
 // The diagonal pier and the market wall can stretch the file. Give
 // stragglers a few more attempts only while farther than eight tiles.
 const attempts=[],maxExtraSteps=harbor?16:10;
 const choices=[[0,0],...directions];

 // Follow recent steps around a corner. At rest, look for open floor
 // nearer the leader so an occupied trail tile cannot strand a companion.
 // Both searches stay within four tiles of this follower.
 function rejoin(x,y,feet,history=0,offset=0){
  const rest=history===0;
  const goals=new Set(),older=history>10?new Set():null;
  let best=rest?Math.hypot(x-hero.x,y-hero.y):0,toward=null;
  // Prefer the latest ten steps. Earlier ones can point back to a
  // crossing when a wall separates the party on a long run.
  for(let i=0;i<Math.min(history,trail.length-offset);i++){
   const [a,b]=worldPoint(trail[i+offset]);
   if(a===x&&b===y){
    if(i<10)return i?worldPoint(trail[i+offset-1]):null;
    toward=worldPoint(trail[i+offset-1]);break;
   }
   (i<10?goals:older).add(key(a,b));
  }
  const search=[[x,y,null,0]],visited=new Set([key(x,y)]);
  for(let i=0;i<search.length;i++){
   const [a,b,first,d]=search[i];if(d>=4)break;
   for(const [dx,dy] of directions){
    const cx=a+dx,cy=b+dy,k=key(cx,cy);
    if(visited.has(k))continue;
    visited.add(k);if(!clear(cx,cy,feet))continue;
    const next=first||[cx,cy];
    if(rest){
     if(planned.some(q=>q[0]===cx&&q[1]===cy))continue;
     const gap=Math.hypot(cx-hero.x,cy-hero.y);
     if(gap<=96)return next;
     if(gap<best){best=gap;toward=next;}
    }else if(goals.has(k))return next;
    else if(!toward&&older?.has(k))toward=next;
    search.push([cx,cy,next,d+1]);
   }
  }
  return toward;
 }

 function plan(tx,ty){
  // Favor the same stride as the leader. Avoid both shared destinations
  // and swapping places. Hold back in narrow halls and spread out on turns.
  const [ox,oy]=planned[0],taken=[[tx,ty]],base=[[ox,oy]];
  const feet=worldActorFootprints(),nearby=fieldPeople(feet);
  // A whole tile can finish in one update. Its new destination has
  // already entered the trail, so skip it to match shorter frames.
  const offset=hero.step?0:1;
  for(let i=1;i<units.length;i++){
   const f=units[i],sx=f.step?.tx??f.x,sy=f.step?.ty??f.y;
   const [hx,hy]=worldPoint(trail[Math.min(i+offset+1,trail.length-1)]);
   let best=Infinity,pair;
   // Within five tiles, companions can step to the side. Farther out,
   // keep the original trail weights for catching up around walls.
   const gap=Math.hypot(sx-tx,sy-ty),close=gap<=80;
   const catchup=gap>128?rejoin(sx,sy,feet,gap>160?18:10,offset):null;
   for(const [vx,vy] of choices){
    const a=sx+vx,b=sy+vy;
    if((vx||vy)&&!clear(a,b,feet))continue;
    const r=Math.abs(a-hx)+Math.abs(b-hy),range=Math.abs(a-tx)+Math.abs(b-ty);
    let cost=r+range*.28+Math.max(0,r-64)*(close?1.5:3)+Math.max(0,range-64)*3;
    if(close){
     // Prefer companions on the flanks to walking out in front of the leader.
     const ahead=((tx-ox)*(a-tx)+(ty-oy)*(b-ty))/16;
     cost+=Math.max(0,ahead)*3;
    }
    if(vx===tx-ox&&vy===ty-oy)cost-=23;
    if(!vx&&!vy)cost-=close?10:6;
    if(a<20||a>620||b<56||b>384)cost+=16;
    if(close&&nearby.some(n=>Math.abs(a-n.x)<14&&Math.abs(b-n.y)<32))cost+=160;
    else if(nearby.some(n=>Math.abs(a-n.x)<22&&Math.abs(b-n.y)<45))cost+=close?48:30;
    for(let j=0;j<taken.length;j++){
     const ex=Math.abs(taken[j][0]-a),ey=Math.abs(taken[j][1]-b);
     if(!ex&&!ey)cost+=800;
     // Two 55px figures in one column can hide a face even on separate tiles.
     if(ex<32&&ey<52)cost+=(32-ex)*(52-ey)*(!close ? .15 : ex===0 ? .35 : .22);
     if(a===base[j][0]&&b===base[j][1]&&taken[j][0]===sx&&taken[j][1]===sy)cost+=70;
    }
    if(catchup&&catchup[0]===a&&catchup[1]===b)cost-=gap>160?300:150;
    if(cost<best){best=cost;pair=[a,b];}
   }
   taken.push(pair);base.push([sx,sy]);
  }
  planned=taken;started=true;attempts.length=0;
  regroup=planned.some(([a,b])=>Math.hypot(a-tx,b-ty)>128);
 }
 return i=>{
  if(hero!==units[0])return null;
  const tx=hero.step?.tx??hero.x,ty=hero.step?.ty??hero.y;
  if(planned[0][0]!==tx||planned[0][1]!==ty)plan(tx,ty);
  // A staged actor can be repositioned after seeding (Jamal in the bath).
  // Never let a stale plan pull someone across an extra tile.
  const f=units[i],p=planned[i];
  if(!started||!p)return false;
  if(f.x===p[0]&&f.y===p[1]){
   // Only close ranks when someone fell more than eight tiles behind.
   // A short, bounded walk leaves room for companions farther back.
   const used=attempts[i]||0;
   if(regroup&&!hero.step&&used<maxExtraSteps&&Math.hypot(f.x-tx,f.y-ty)>(used<10?96:128)){
    const next=rejoin(f.x,f.y,worldActorFootprints());
    if(next){
     attempts[i]=used+1;
     planned[i]=next;return next;
    }
    // At the market wall a companion still in stride can block the
    // only exit. Each retry counts toward the same limit.
    attempts[i]=harbor?used+1:maxExtraSteps;
   }
   return false;
  }
  if(Math.abs(f.x-p[0])+Math.abs(f.y-p[1])!==16)return false;
  return p;
 };
}
function seedParty(x,y,dir='up'){
 const start=cell(x,y),seen=new Set([start.join(',')]);trail=[start];let cur=start,heading=dir==='up'?'down':'up';
 for(let i=0;i<16;i++){let next=null;for(const d of [heading,'left','right','up','down']){const v=DIR[d],a=[cur[0]+v[0],cur[1]+v[1]];if(passable(...a)&&!seen.has(a.join(','))){next=a;heading=d;break;}}if(!next)break;trail.push(next);seen.add(next.join(','));cur=next;}
 const roster=partyRoster(),fixed=window.NextChapter?.rosterOverride?.();
 const front=soloParty()?'jamal':!fixed&&roster.includes(lead)?lead:roster[0];
 units=[front,...roster.filter(id=>id!==front)].map((id,i)=>{const c=trail[Math.min(i*2,trail.length-1)];return {id,x:c[0]*T+8,y:c[1]*T+8,dir,step:null,anim:0};});path=[];keys.clear();
 // The Pezzack pair has a fixed order but still needs room to turn.
 fieldFormation=walkingFormation((x,y,feet)=>passable(...cell(x,y),scene,feet),([a,b])=>[a*T+8,b*T+8]);
}
function setScene(next,x,y,dir='up'){$('dice-panel').hidden=true;scene=next;if(PoliticalMovement.soloWatch()){x=168;y=280;dir='right';}if(soloScout()){x=136;y=280;dir='right';}seedParty(x,y,dir);buildFlicker();$('location-name').textContent=scenes[next].name;updateObjective();window.NextChapter.syncRoster();save();retireOldBackdrops();}
const JOURNEYS={
 street:'Return to Kintargo’s streets. Keep the operation quiet and follow the route to the next objective.',
 tavern:'Shensen, the famous actress, is absent from her musical instrument shop, the Silver Star. Jason searches for the entrance to the hidden temple of Sarenrae.',
 temple:'Descend beneath the Silver Star. Find Viggo, end the temple, and leave the false evidence.',
 western_star:'Kintargo falls behind the party. The first stop on the voyage is Pezzack.',
 remesiana:'10 Neth, 4716. The Western Star reaches Remesiana. The company has time to shop before Freya meets her contact.',
 last_stand:'The posted decree has been torn down. Repost it while J’Mal watches the back door. Subdue resistance and take the prisoners to jail.',
 angel_hill:'Riley describes a meeting two miles outside Longacre. Keep him under guard and inspect the hill before returning to the jail.',
 tannery:'Cimri leads the party northwest to Longacre, where they return the rental horses. Louslik Tannery lies about a mile west of town.',
 ash_house:'Cimri guides the party to the ruined Ash House. Razelago waits behind the screens.',
 bathroom:'J’Mal investigates the splashing alone. His companions wait on the landing.',
 longacre_square:'Enter Longacre’s church square and carry out Razelago’s instructions.',
 longacre_jail:'Head to the western gate and jail. Deliver the remaining decrees and the separate order dismissing Rhona.',
 scarlet_manor:'The household servant brings the party to Fex’s office. The Archbaron is waiting inside.'
};
function cancelJourney(){const resolve=journeyResolve;journeyResolve=null;journeyOpen=false;$('journey').hidden=true;$('journey').classList.remove('visible');$('journey-continue').disabled=true;if(resolve)resolve();}
async function journeyCard(title,summary,commit=()=>{},illustration=null,{outro=false,locationCard=false}={}){
 const token=epoch,panel=$('journey'),button=$('journey-continue');journeyOpen=true;keys.clear();path=[];$('prompt').hidden=true;$('dice-panel').hidden=true;
 panel.classList.toggle('illustrated',!!illustration);
 panel.classList.toggle('location-card',locationCard&&!illustration&&!outro);
 panel.classList.toggle('campaign-outro',outro);
 panel.querySelector('.eyebrow').textContent=outro?'Folken Games presents':'HELL’S VENGEANCE · THE JOURNEY';
 labelConfirm(button,outro?'Return to main menu':'Continue');
 const gradient=outro?'transparent 72%, #100d14b0 81%, #100d14':'transparent 42%, #100d14eb 68%, #100d14';
 const card=panel.querySelector('.journey-card');
 PresentationPolish.setJourneyEffects(card,illustration);
 card.style.backgroundImage=illustration
  ? `linear-gradient(${gradient}), url("art-test/${illustration}")`
  : '';
 $('journey-title').textContent=title;$('journey-summary').textContent=panel.classList.contains('decree-page')?summary:summary.replace(/(?<!\bSt)([.!?])[ \t]+(?=[A-Z])/g,'$1\n');button.disabled=true;panel.hidden=false;panel.classList.add('visible');
 commit();button.disabled=false;panel.scrollIntoView({block:'start'});button.focus({preventScroll:true});await new Promise(resolve=>journeyResolve=resolve);if(token!==epoch)throw CANCEL;
 button.disabled=true;journeyOpen=false;keys.clear();canvas.focus({preventScroll:true});save();
 // Keep the black card covering the map until the next card, dialogue or end of the scene.
}
$('journey-continue').onclick=()=>{if(!journeyOpen||$('journey-continue').disabled||!journeyResolve)return;const resolve=journeyResolve;journeyResolve=null;$('journey-continue').disabled=true;resolve();};
const JOURNEY_ART={
 western_star:'transition-western-star-v1.png',
 church_asmodeus:'church-ruins-v1.png',
 court_lower:'court-platforms-v1.png',
 fungus_shelter:'transition-uskwood-fire-v1.png',
 fastness_hall:'transition-valors-fastness-v1.png',
 egorian_bridge:'egorian-west-bridge-v1.png',
 whisperwood_unicorn_glade:'whisperwood-unicorn-glade-v1.png',
 arego_inferno_gate:'transition-inferno-gate-v1.png',
 egorian_sting_hall:'transition-egorian-sting-v1.png',
 egorian_pale_graveyard:'transition-night-of-the-pale-v1.png',
 barrow_covenant:'transition-fourteenth-stone-v1.png',
 darkrain_skull_slope:'darkrain-skull-v1.png',
 nidal_arrival_court:'transition-split-missions-v1.png',
 dinyar_bridge_ward:'dinyar-bridge-ward-v1.png'
};
async function travel(next,x,y,dir='up'){
 let summary=JOURNEYS[next];
 if(next==='western_star'&&quest.voyagePezzack)summary='The Western Star casts off from Pezzack. The crew keeps watch along the coast.';
 if(next==='church_watch'&&quest.watchStarted)summary='After resting at Ash House, J’Mal watches the church alone into the evening. Meet any movement with care.';
 if(next==='street'&&quest.burned)summary='The Silver Star burns. Slip away under Freya’s cover.';
 if(next==='tavern'&&quest.burned)summary='Smoke rises from the cellar. The party carries J’Mal out under cover of the fire.';
 if(next==='ash_house'&&quest.payroll&&!quest.reward)summary='At the river, Jamal washes the tannery off. Cimri leads the party to Ash House. Deliver the payroll to the employer behind the screens.';
 else if(next==='ash_house'&&quest.chapter3){
  if(!quest.chapter3Complete&&quest.deputiesReported)summary=quest.tavernNoticeTorn?'Cross Longacre square to Scarlet Manor.':'Check the public notices on the way to Scarlet Manor.';
  else if(!quest.chapter3Complete&&quest.decreesIssued&&!quest.deputiesDefeated)summary='Return to Longacre. '+QuestGuide.current().text;
  else summary=quest.sermonDispersed?'Return to Razelago and report the party’s work in Longacre.':'Meet Razelago before heading to the sermon.';
 }
 else if(next==='ash_house'&&quest.spiritCalmed)summary='Return downstairs. Jamal is safe and the spirit is quiet. Report to Razelago in the morning.';
 if(next==='ash_house'&&quest.chapter6)summary=!quest.ovinnikReported?'Bring the still-living gate guardian to Razelago. Learn what attacked the party.':'The party withdraws from the church standoff. Rest at Ash House before J’Mal’s evening watch.';
 if(next==='longacre_jail')summary=quest.chapter4?(quest.hillSearched?'Return with Riley after the unsuccessful hill search. Check on Bolgart in custody.':'Escort and question the prisoners at the jail.'):quest.rhonaDismissed?'Return to the jail, now staffed by retained deputies and replacement guards.':quest.decreesIssued?'Post the jail’s copy of the notices and deliver the party’s separate dismissal of Rhona.':'Visit the western gate and jail.';
 if(next==='longacre_square')summary=!quest.sermonDispersed?'The church square is gathering for Allamar’s sermon. Listen to her claims and counter the talk of rebellion.':quest.deputiesReported&&!quest.tavernNoticeTorn&&!quest.compactSworn?'After a quiet night at Ash House, the party crosses Longacre on its way to Scarlet Manor. Check the public notices along the way.':'Return to the square. '+QuestGuide.current().text;
 const illustration=next==='arego_inferno_gate'&&quest.aregoGateSurveyed?null:JOURNEY_ART[next];
 await journeyCard(scenes[next].name,summary,()=>setScene(next,x,y,dir),illustration,{locationCard:true});
}
function storySectionLabel(q,location){
 if(location==='guapo_party_boat')return 'Epilogue';
 if(q.barleybridgeReached)return 'The Tathlum · Barleybridge';
 if(q.ilniusForestReached)return 'The Tathlum · St. Ilnius';
 if(q.westcrownOrdersReached)return 'Freya’s Westcrown orders';
 if(q.dinyarReached)return 'The Tathlum · Citadel Dinyar';
 if(q.nidalOperationSought)return 'The Tathlum · The company divides';
 if(q.molthuneReached)return 'The Tathlum · Molthune';
 if(q.tathlumOrdersReached)return 'The Tathlum expedition';
 if(q.menadorReached)return 'The Menador meeting';
 if(q.covenantReached)return 'The Covenant of Hell';
 if(q.barrowRoadReached)return 'The Barrowood pilgrimage';
 if(q.egorianFountainOrders)return 'Operations across Cheliax';
 if(q.aregoEgorianEscaped)return 'Return to Egorian';
 if(q.aregoApproachReached)return 'Fort Arego and the Inferno Gate';
 if(q.senaraGarrisonSeen||location==='senara_waterfront')return 'Senara and the Whisperwood';
 if(q.egorianBridgeMet||location==='egorian_bridge')return 'The Egorian proceedings';
 if(location.startsWith('south_road'))return 'The South Road';
 if(q.kantariaMayorMet)return 'Kantaria Council';
 if(q.chapter15)return 'Chapter Fifteen · Valor’s Fastness';
 if(q.chapter14)return 'Chapter Fourteen · Stranglehold';
 if(q.chapter13)return 'Chapter Thirteen · Quiet Knives';
 if(q.chapter12)return 'Chapter Twelve · Kantaria’s defenses';
 if(q.chapter11)return 'Chapter Eleven · Hardship’s Hearth';
 if(q.chapter10)return 'Chapter Ten · Court of Spears';
 if(q.chapter9)return 'Chapter Nine · Fort Estazano';
 if(q.chapter8)return 'Chapter Eight · Rumors and the Armory';
 if(q.chapter7)return 'Chapter Seven · The Missing Dead';
 if(q.chapter6)return 'Chapter Six · Political Movement';
 if(q.chapter5)return 'Chapter Five · Debts and Rumors';
 if(q.chapter4)return 'Chapter Four · The Last Stand';
 if(q.chapter3)return 'Chapter Three · Longacre';
 if(q.chapter2)return 'Chapter Two · Voyage to Longacre';
 return 'Prologue · Kintargo';
}
function updateObjective(){
 $('story-section').textContent=storySectionLabel(quest,scene);
 const cover=window.BarleybridgeScout?.goal()||window.IlniusFountain?.goal()||window.DinyarRecon?.goal()||window.MolthuneCoffin?.goal()||window.SkadiParley?.goal()||window.DarkRain?.goal()||window.TathlumHunt?.goal()||window.Menador?.goal()||window.BarrowCovenant?.goal()||window.BarrowTrail?.goal()||window.VyreWish?.goal()||window.SethicMansion?.goal()||window.BellflowerBarn?.goal()||window.BellflowerBarge?.goal()||window.Pezzack?.goal()||window.Rachikan?.goal()||window.Ballerina?.goal()||window.HinjiTavern?.goal()||window.Belde?.goal()||window.PaleBall?.goal()||window.NicoloArc?.goal()||window.SethicLedgers?.goal()||window.SethicFarm?.goal()||window.EgorianFeud?.goal()||window.EgorianSting?.goal()||window.EfisioArc?.goal()||window.Hinji?.goal()||window.Westcrown?.goal()||window.RemesianaMarket?.goal()||window.EgorianFountain?.goal()||window.EgorianDischarge?.goal()||window.AregoExit?.goal()||window.AregoReturn?.goal()||window.AregoAmbush?.goal()||window.InfernoGate?.goal()||window.FortArego?.goal()||window.SenaraGraveyard?.goal()||window.SenaraWagon?.goal()||window.WhisperwoodGlade?.goal()||window.WhisperwoodCamp?.goal()||window.SenaraCitadel?.goal()||window.SenaraDaggers?.goal()||window.SenaraCover?.goal();
 if(cover){$('objective').textContent=cover;$('status').textContent='Arrows / WASD · E confirm · B pause / back';return;}
 const senara=window.SenaraArrival?.goal();
 if(senara){$('objective').textContent=senara;$('status').textContent='Arrows / WASD · E confirm · B pause / back';return;}
 const excruciation=window.EgorianExecution?.goal();
 if(excruciation){$('objective').textContent=excruciation;$('status').textContent='Arrows / WASD · E confirm · B pause / back';return;}
 const mort=window.EgorianMort?.goal();
 if(mort){$('objective').textContent=mort;$('status').textContent='Arrows / WASD · E confirm · B pause / back';return;}
 const trial=window.EgorianTrial?.goal();
 if(trial){$('objective').textContent=trial;$('status').textContent='Arrows / WASD · E confirm · B pause / back';return;}
 const night=window.EgorianNight?.goal();
 if(night){$('objective').textContent=night;$('status').textContent='Arrows / WASD · E confirm · B pause / back';return;}
 const egorian=window.EgorianArrival?.goal();
 if(egorian){$('objective').textContent=egorian;$('status').textContent='Arrows / WASD · E confirm · B pause / back';return;}
 const road=window.SouthRoad?.goal();
 if(road){$('objective').textContent=road;$('status').textContent='Arrows / WASD · E confirm · B pause / back';return;}
 const aftermath=window.KantariaAftermath?.goal();
 if(aftermath){$('objective').textContent=aftermath;$('status').textContent='Arrows / WASD · E confirm · B pause / back';return;}
 const fastness=window.FastnessArc?.goal();
 if(fastness){$('objective').textContent=fastness;$('status').textContent='Arrows / WASD · E confirm · B pause / back';return;}
 const fourteenth=window.SupplyArc?.goal();if(fourteenth){$('objective').textContent=fourteenth;$('status').textContent='Arrows / WASD · E confirm · B pause / back';return;}const thirteenth=window.CovertArc?.goal();if(thirteenth){$('objective').textContent=thirteenth;$('status').textContent='Arrows / WASD · E confirm · B pause / back';return;}const twelfth=DisruptionArc.goal();if(twelfth){$('objective').textContent=twelfth;$('status').textContent='Arrows / WASD · E confirm · B pause / back';return;}const eleventh=KantariaArc.goal();if(eleventh){$('objective').textContent=eleventh;$('status').textContent='Arrows / WASD · E confirm · B pause / back';return;}const tenth=CourtArc.goal();if(tenth){$('objective').textContent=tenth;$('status').textContent='Arrows / WASD · E confirm · B pause / back';return;}const ninth=FortArc.goal();if(ninth){$('objective').textContent=ninth;$('status').textContent='Arrows / WASD · E confirm · B pause / back';return;}const eighth=ArmoryArc.goal();if(eighth){$('objective').textContent=eighth;$('status').textContent='Arrows / WASD · E confirm · B pause / back';return;}const seventh=ChurchArc.goal();if(seventh){$('objective').textContent=seventh;$('status').textContent='Arrows / WASD · E confirm · B pause / back';return;}const sixth=PoliticalMovement.goal();if(sixth){$('objective').textContent=sixth;$('status').textContent='Arrows / WASD · E confirm · B pause / back';return;}const fifth=DebtsRumors.goal();if(fifth){$('objective').textContent=fifth;$('status').textContent='Arrows / WASD · E confirm · B pause / back';return;}const fourth=LastStand.goal();if(fourth){$('objective').textContent=fourth;$('status').textContent='Arrows / WASD · E confirm · B pause / back';return;}if(window.NextArc.objective()||window.NextChapter.objective())return;
 $('objective').textContent=battle?'Defeat Viggo and the zealots.':quest.done?'A voyage south, then Longacre.':scene==='street'?(quest.burned?'Leave Kintargo under cover.':'Find the Silver Star.'):scene==='tavern'&&quest.burned?'Return to the street.':scene==='tavern'||quest.victory?QuestGuide.current().text:'Approach the altar.';
 $('status').textContent=quest.done?'Chapter complete. Remesiana, then the road to Longacre.':battle?'Choose an enemy, then attack or use an ability. Select a companion to receive healing.':quest.burned?'The Silver Star burns. Slip away under Freya’s cover.':'WASD / arrows to walk · Shift to run · E to interact · Click to move';
}
function captureCheckpoint(){
 const u=units[0];
 return {version:2,scene,lead,quest,hp,uses,potions,mendUses,progression,inventory,
  position:u?{x:u.step?.sx??u.x,y:u.step?.sy??u.y}:null};
}
function save(){
 if(battle||!ready||introOpen)return false;
 const stored=SaveFiles.checkpoint(captureCheckpoint(),replayingSection);
 $('save-status').textContent=stored?'Checkpoint saved':'Checkpoint in this tab only';
 $('save-status').dataset.temporary=String(!stored);
 return stored;
}
function clearDialog(){const resolve=dialogResolve;dialogResolve=null;dialogOpen=false;$('dialog').hidden=true;keys.clear();if(resolve)resolve(null);}
const citizenLabels=['Townsman','Townswoman','Laborer','Local Resident','Elderly Townsman','Market Woman','Young Laborer','Local Weaver'];
const citizenRoles={'Instrument Buyer':5,Blacksmith:2,Lookout:6,'Tavern patron':1};
function dialogueCitizenVariant(name){
 if(typeof name!=='string')return undefined;
 if(Object.hasOwn(citizenRoles,name))return citizenRoles[name];
 if(name==='Townsfolk'){
  const leader=units[0];
  if(!leader)return 3;
  let nearest=3,distance=Infinity;
  for(const person of townsfolk()){
   const d=Math.hypot(person.x-leader.x,person.y-leader.y);
   if(d<distance&&Number.isInteger(person.variant)){nearest=person.variant;distance=d;}
  }
  return nearest;
 }
 if(!name.startsWith('citizen-')&&!name.startsWith('execution-citizen-'))return undefined;
 // Named witnesses can belong to a scene's cast outside the roaming crowd.
 const actor=townsfolk().find(u=>u.id===name)||window.EgorianDischarge?.npcs()?.find(u=>u.id===name);
 return actor?.variant??0;
}
function say(name,text,choices=null){
 const textLimit=choices?150:240;
 if(text.length>textLimit){
  const words=text.split(/\s+/),pages=[];let page='';
  for(const word of words){
   if(page&&page.length+word.length+1>textLimit){pages.push(page);page=word;}
   else page+=(page?' ':'')+word;
  }
  if(page)pages.push(page);
  if(pages.length>1)return (async()=>{
   let result;
   for(let i=0;i<pages.length;i++)result=await say(name,pages[i],i===pages.length-1?choices:null);
   return result;
  })();
 }
 if(!journeyOpen)$('journey').hidden=true;
 if(!battle&&name!=='Intimidation')$('dice-panel').hidden=true;
 const token=epoch;
 dialogOpen=true;dialogOpenedAt=performance.now();keys.clear();path=[];
 faceDialogueSpeaker(name);
 const variant=dialogueCitizenVariant(name);
 const generic=typeof name==='string'&&(name.startsWith('citizen-')||name.startsWith('execution-citizen-'));
 $('speaker').textContent=NAMES[name]||(generic?citizenLabels[variant]:name==='guard'?'Guard':name)||'Chronicle';
 paintPortrait(name,variant);
 $('line').textContent=text;
 $('dialog').classList.toggle('has-choices',!!choices);
 $('choices').replaceChildren();$('close').hidden=!!choices;$('dialog').hidden=false;$('prompt').hidden=true;
 if(choices)choices.forEach((text,i)=>{
  const b=document.createElement('button');b.textContent=(i+1)+'. '+text;
  // A tap on the question or portrait can move DOM focus off the answers.
  b.onfocus=()=>{for(const item of $('choices').children)item.setAttribute('aria-current',String(item===b));};
  b.onclick=()=>finishDialog(i);$('choices').append(b);
 });
 canvas.scrollIntoView({block:'nearest'});
 (choices?$('choices').firstChild:$('close')).focus({preventScroll:true});
 return new Promise(r=>dialogResolve=r).then(v=>{if(token!==epoch)throw CANCEL;return v;});
}
// The same speaker keeps their name, voice and party identity through a
// change of clothes. The lead selection always uses the opening costumes.
function partyPortraitId(id){
 if(id==='freya'){
  if(scene==='egorian_discharge_square')return 'freya_servant';
  if(Inventory.hasFreyaPlate(quest))return 'freya_geitta';
 }
 if(id==='jason'&&quest.egorianJasonBack)return 'jason_disguised';
 if(id==='draymus'&&quest.egorianDisguiseReady&&!quest.egorianExcruciated)return 'draymus_elder';
 return id;
}
function drawPartyArt(c,id){
 const look=partyPortraitId(id),model=look!==id&&window.FUTURE_NPCS[look];
 const im=model?art[model.source]:sheets[id],f=model?model.frame:window.PARTY_FRAMES[id].frames[0];
 const g=c.getContext('2d'),feet=c.height-10,cx=Math.round(c.width/2);
 const scale=Math.min((c.width-16)/f.w,(feet-8)/f.h),w=Math.round(f.w*scale),h=Math.round(f.h*scale);
 g.clearRect(0,0,c.width,c.height);
 g.imageSmoothingEnabled=false;
 g.fillStyle='#0d0911';
 g.fillRect(cx-36,feet-2,72,4);
 g.fillRect(cx-25,feet+2,50,2);
 g.drawImage(im,f.x,f.y,f.w,f.h,Math.round((c.width-w)/2),feet-h,w,h);
}
function paintPortrait(name,variant){
 const c=$('portrait'),g=c.getContext('2d');
 const show=visible=>{c.hidden=!visible;$('dialog').classList.toggle('has-portrait',visible);};
 if(variant!==undefined){show(PresentationPolish.citizenPortrait(name,g,variant));return;}
 let id=({
  Jason:'jason','Freya Kusanagi':'freya','Dottari Guard':'guard',Shopkeeper:'cultist',Outfitter:'farmer',
  'The Woman in the Bath':'spirit',Brigand:'western_star_boarder','Prize Officer':'guard','Egorian escort':'south_road_knight'
 })[name]||name;
 id=partyPortraitId(id);
 if(id==='razelago'){
  if(!quest.compactSworn){show(false);return;}
  id='razelago_revealed';
 }
 let im,f;
 if(window.FUTURE_NPCS?.[id]){const m=window.FUTURE_NPCS[id];im=art[m.source];f=m.frame;}
 if(window.NEXT_NPCS?.[id]){im=art.nextNPCs;f=window.NEXT_NPCS[id];}
 if(window.QUESTGIVER_MODELS[id]){im=art[id];f=window.QUESTGIVER_MODELS[id].frames[0];}
 else if(ROSTER.includes(id)){im=sheets[id];f=window.PARTY_FRAMES[id].frames[0];}
 else if(['viggo','cultist'].includes(id)){im=art.npcs;f=window.CHAPTER_NPCS[id];}
 else if(id==='guard'){im=art.guard;f={x:0,y:0,w:im.width,h:im.height};}
 if(id==='reese'&&art['reese-portrait']){im=art['reese-portrait'];f={x:385,y:48,w:290,h:290};}
 if(id==='corrine'){f={x:211,y:45,w:132,h:132};}
 if(window.LORE_CAST?.[id]){const m=LORE_CAST[id];im=art[m.source]||art[id];f=m.frame;}
 show(!!im);if(!im)return;
 g.clearRect(0,0,96,96);g.imageSmoothingEnabled=false;g.fillStyle='#252c35';g.fillRect(0,0,96,96);
 if(id==='razelago_revealed'&&!window.LORE_CAST?.[id]){g.drawImage(im,1130,42,220,220,3,3,90,90);return;}
 // The magistrate is already a bust. The mounted knight's frame is centered
 // on the horse. Match the existing Miyoo crops and preserve their aspect.
 const bust=id==='egorian_magistrate'?{x:330,y:0,w:650,h:780}:id==='south_road_knight'?{x:343,y:356,w:120,h:130}:null;
 if(bust){
  const scale=90/Math.max(bust.w,bust.h),w=Math.round(bust.w*scale),h=Math.round(bust.h*scale);
  g.drawImage(im,bust.x,bust.y,bust.w,bust.h,Math.round((96-w)/2),Math.round((96-h)/2),w,h);
  return;
 }
 const crop=window.DIALOGUE_FACE_CROPS?.[id];
 if(crop){g.drawImage(im,crop.x,crop.y,crop.w,crop.h,3,3,90,90);return;}
 if(['corrine','reese'].includes(id)){g.drawImage(im,f.x,f.y,f.w,f.h,3,3,90,90);return;}
 const side=Math.min(f.w,f.h*.32),cx=f.x+f.w/2;
 g.drawImage(im,Math.max(f.x,Math.min(cx-side/2,f.x+f.w-side)),f.y,side,side,3,3,90,90);
}
function syncBattleView(){const on=!!battle;document.body.classList.toggle('is-combat',on);}
function battlefieldHeight(){return SCREEN.height-SCREEN.combatDock;}
function battlePosition(actor){
 if(actor.id==='kuribu'&&battle?.kind.startsWith('church_'))return {x:480,y:42,height:38};
 if(actor.id==='cimri'&&battle?.kind.startsWith('church_'))return {x:battle.animation?.target===actor?216:196,y:216,height:56};
 const i=units.indexOf(actor),floor=battlefieldHeight()-46;
 if(i>=0){const spacing=units.length>1?540/(units.length-1):0;return {x:units.length>1?50+i*spacing:320,y:floor,height:actor.id==='freya'&&['church_hall','church_sanctuary','church_allamar'].includes(battle?.kind)?130:activeUnit()===actor?116:108};}
 const index=Math.max(0,battle?.enemies.indexOf(actor)??0),count=battle?.enemies.length||1;
 const x=count>=5?275+index*80:count===1?480:count===2?380+index*170:count===3?300+index*140:275+index*105;
 const height=actor.id==='parnoneryx'?132:actor.id==='bellflower_boarder'?72:actor.id==='devil_hog'?66:actor.id==='senara_balisse'?132:window.WhisperwoodGlade?.combatHeight(actor.id)||window.WhisperwoodCamp?.combatHeight(actor.id)||(count>=5?82:['viggo','bolgart_wereboar'].includes(actor.id)?116:count>=4?96:104);
 return {x,y:180,height};
}
// These marks use the defender's live flags. No separate timer or save state.
function defenseMark(u,status){
 if(!battle||battle.scripted||!u||status||!(hp[u.id]>0))return '';
 return u.ethereal?'phase':u.guard?'guard':'';
}
function defensePixels(mark){
 if(!defensePixels.art){
  const dye={k:'#120e1b',w:'#fff3cf',g:'#e2b46a',b:'#98603b',s:'#5e3832',
   a:'#96e3ee',m:'#59a4bc',n:'#34506e',p:'#bc96ed',v:'#694989',l:'#f3dfff'};
  defensePixels.art={
   guard:stitch(dye,0,0,[
    '.kkkkkkkkk.',
    'kwggwwwggbk',
    'kwmaaamnnsk',
    'kgmawmmnnsk',
    'kgammmmnnsk',
    'kgmmmnmnnbk',
    '.kgnnnnnbk.',
    '..kgmnnsk..',
    '...kwgbk...',
    '....kkk....',
   ]),
   phase:stitch(dye,0,0,[
    '...kkkk....',
    '..klppvk...',
    '.klpllpvk..',
    '.klpklkvk..',
    '.kpvllpvk..',
    '.kppppvvkk.',
    '.kplvvvvpvk',
    'klvpkvpkvpk',
    'kpk.kvk.kk.',
    '.k..kk.....',
   ])
  };
 }
 return defensePixels.art[mark];
}
function healthBadge(x,y,w,name,value,max,selected=false,enemy=false,status='',mark=''){
 // Keep the numbers and gauge on distinct rows, even at full health.
 const left=Math.round(x-w/2),top=Math.round(y),mid=left+w/2,available=w-8;
 const low=value>0&&value*4<=max;
 ctx.save();
 ctx.fillStyle=selected?'#35222bf7':'#12121cf2';
 ctx.strokeStyle=selected?'#ebc77d':'#886740';
 ctx.lineWidth=selected?2:1;
 const inset=selected?0:.5;
 ctx.beginPath();
 ctx.moveTo(left+5,top+inset);
 ctx.lineTo(left+w-inset,top+inset);
 ctx.lineTo(left+w-inset,top+30-inset);
 ctx.lineTo(left+inset,top+30-inset);
 ctx.lineTo(left+inset,top+5);
 ctx.closePath();
 ctx.fill();
 ctx.stroke();
 ctx.textAlign='center';
 ctx.font='12px FolkenPixel';
 ctx.fillStyle=selected?'#ffe197':'#f7e6c6';
 const label=name.replace(/^(Sanctuary |Church |Porch )/,'').replace('El Guapo','Guapo').replace('Celestial Wolf','Cel. Wolf').replace(/^(Loran|Lacall) Allamar$/,'$1');
 if(ctx.measureText(label).width>available)ctx.font='10px FolkenPixel';
 ctx.fillText(label,mid,top+11,available);
 ctx.font='11px FolkenPixel';
 if(status){
  ctx.fillStyle='#d3cadb';
  ctx.fillText(status,mid,top+24,available);
 }else if(!value){
  ctx.fillStyle='#ffad95';
  ctx.fillText('DOWN',mid,top+24);
 }else{
  ctx.fillStyle=low?'#ffb195':enemy?'#ffd4bc':'#c6ebed';
  ctx.fillText((low?'! ':'')+value+'/'+max,mark?mid-7:mid,top+23,mark?available-16:available);
  if(mark){
   for(const [dx,dy,width,ink] of defensePixels(mark)){
    ctx.fillStyle=ink;
    ctx.fillRect(left+w-17+dx,top+13+dy,width,1);
   }
  }
  rect(left+4,top+25,available,3,'#51444b');
  rect(left+4,top+25,Math.max(1,Math.round(available*value/max)),3,low?'#ff926f':enemy?'#d37961':'#74bdc0');
 }
 ctx.restore();
}
async function animateAction(actor,target,type,hit=true,onImpact=null,caption=null){
 const token=epoch,duration=reduce.matches?120:actor.id==='reese'&&['attack','special'].includes(type)?760:['special','dismissal','purge'].includes(type)?780:['potion','mend'].includes(type)?720:600;
 // A support action may start without rolling dice between turns.
 retireCombatResults();
 const action={actor,target,type,hit,start:performance.now(),duration};battle.animation=action;
 // Keep the windup and contact text out of history. The completed action
 // still writes a single log entry at the original time.
 if(caption){
  action.message=caption.start;
  if(caption.phaseCast)action.phaseCast=true;
  if(caption.maximized)action.maximized=true;
  if(caption.critical)action.critical=true;
 }
 if(caption?.title){
  action.title=caption.title;
  action.performer=actor.shortName||actor.name||NAMES[actor.id];
  if(caption.opening)action.opening=true;
 }
 // Damage callbacks own their one contact sound. Support and story spells
 // use this same cancellable contact frame, even in reduced motion.
 let arrival='';
 const physical=type==='attack'||(type==='special'&&!['jason','draymus'].includes(actor.id));
 if(physical){
  if(!reduce.matches){
   if(actor.id==='manticore'&&actor.intent?.move==='Tail-spine volley')GameAudio.effect('spines');
   else if(actor.id==='armory_bo')GameAudio.effect('crossbow');
   else if(['reese','kuribu','ilnius_sylvestra'].includes(actor.id))GameAudio.effect(duration===600?'bow-short':'bow');
   else{
    const style=typeof physicalStyle==='function'?physicalStyle(action):'';
    if(style==='pair'||style==='panache')GameAudio.effect('flourish');
    else if(['lance','crush','claw','fang','brawl'].includes(style))GameAudio.effect('rush');
    else GameAudio.effect('swing');
   }
  }
 }else{
  let cast='';
  if(type==='special'&&actor.id==='draymus'){
   if(battle.kind==='senara_daggers'){
    cast='spell';
    arrival=battle.daggerSpell==='tentacles'?'bind':'glitter';
   }else cast=battle.kind==='armory_heist'?'shock':'chill';
  }else if(type==='special'&&actor.id==='jason')cast='fire';
  else if(type==='parnoneryx_breath')cast='kindle';
  else if(type==='balisse_flame')cast='hallow';
  else if(type==='arcaneBolt'||type==='arego_chain')cast=type==='arego_chain'?'chain':'bolt';
  else if(type==='purge'||type==='dismissal'){cast='spell';arrival='banish';}
  else if(type==='mend'||type==='potion'||type==='channel'){
   cast=type==='mend'?'heal':type==='potion'?'potion':'hallow';
   arrival='grace';
  }else if(type==='smoke'){cast='miss';arrival='smoke';}
  else if(type==='arego_domination')arrival='dominate';
  else if(type==='arego_confusion')arrival='confuse';
  else if(type==='arego_cloud')GameAudio.effect('cloud');
  else if(type==='arego_crossing'||action.phaseCast)GameAudio.effect('fold');
  else GameAudio.effect(type==='guard'?'brace':'confirm');
  if(cast&&!reduce.matches)GameAudio.effect(cast);
 }
 await delay(duration*.62);if(token!==epoch||!battle)throw CANCEL;
 if(!hit)GameAudio.effect('miss-tail');
 else if(arrival)GameAudio.effect(arrival);
 onImpact?.();
 if(caption?.result)action.message=caption.result;
 await delay(duration*.38);if(token!==epoch)throw CANCEL;if(battle?.animation===action)battle.animation=null;
}
function retireCombatResults(){
 // The normal countdown still gives each recent figure its first 400 ms.
 for(const f of fx)f.superseded=true;
}
// Choreography follows the action clock. Never consume dice or change the
// logical slots used for targeting, initiative, damage and health badges.
function actionPose(u){
 const a=battle?.animation,still={dx:0,dy:0,tilt:0};
 if(!a||(a.actor!==u&&a.target!==u)||u.hp===0||hp[u.id]===0)return still;
 const from=battlePosition(a.actor),to=battlePosition(a.target||a.actor);
 const x=to.x-from.x,y=to.y-from.y,d=Math.hypot(x,y)||1,dir=x<0?-1:1;
 const style=physicalStyle(a),party=CORE.includes(a.actor.id);
 // The handheld places enemy readouts beside sparse rows and just above
 // crowded rows. Keep the upward reaction inside the reserved headroom.
 const labeled=typeof Native!=='undefined'&&battle.enemies.includes(u);
 const sideLabel=labeled&&battle.enemies.length<=3;
 const ranged=['arrow','frost','crossbow','volley'].includes(style);
 const heavy=['crush','fang','lance'].includes(style);
 const p=(performance.now()-a.start)/a.duration;
 // Piecewise easing gives the windup and recovery unequal lengths, with a
 // short hold across the impact callback even at handheld frame rates.
 function rise(start,end){
  const t=Math.max(0,Math.min(1,(p-start)/(end-start)));
  return t*t*(3-2*t);
 }
 function pulse(start,peak,release,end){return rise(start,peak)-rise(release,end);}
 if(a.target===u&&u!==a.actor){
  if(reduce.matches||['potion','mend','guard','smoke','channel'].includes(a.type))return still;
  const guard=u.guard,evade=!a.hit&&!guard;
  const amount=evade?pulse(.32,.56,.65,.94):pulse(.62,.685,.705,.98);
  const power=guard?3:evade?17:a.critical?13:heavy?10:7;
  // A dodge needs an escape lane even if already at the edge.
  const side=evade&&to.x<80?1:evade&&to.x>560?-1:dir;
  const room=side<0?to.x-54:586-to.x;
  return {dx:side*Math.min(sideLabel?5:power,power,Math.max(0,room))*amount,
   dy:(guard?1:labeled?-2:evade?-5:heavy||a.critical?-4:-2)*amount,
   tilt:side*(guard?.022:evade?.105:.07)*amount};
 }
 if(!style||style==='guard'){
  if(reduce.matches)return still;
  if(style==='guard'||a.type==='potion'||a.type==='smoke'){
   const set=pulse(.04,.26,.66,.95);
   return {dx:0,dy:3*set,tilt:-.035*set};
  }
  // Fex's chain starts at his low clasp and stays below the side labels.
  if(a.type==='arego_chain'){
   const lean=pulse(0,.14,.62,.95);
   return {dx:x/d*5*lean,dy:5*lean,tilt:.045*lean};
  }
  const gather=pulse(0,.15,.16,.32),release=pulse(.15,.35,.55,.94);
  return {dx:x/d*4*release,dy:2*gather-(labeled?2:5)*release,tilt:-.044*gather+.035*release};
 }
 if(ranged){
  // The bow anchors are measured at rest. Settle back on the release frame.
  if(reduce.matches)return still;
  const pull=pulse(0,.18,.2,.38);
  return {dx:-dir*pull*2,dy:pull*2,tilt:-dir*pull*.035};
 }
 // Most enemies face front. Only reflect clearly side-on sprites, never
 // the multi-layer encounter costumes or the bow's dedicated left atlas.
 const mirror=party?dir<0||from.x===590:dir>0&&sideOnEnemy(u.id);
 if(reduce.matches)return {...still,mirror};
 const quick=['thrust','panache','knife','pair','brawl'].includes(style);
 const step=pulse(0,.18,.21,.4);
 const drive=pulse(heavy?.22:.18,quick?.45:.54,.65,heavy?.99:.94);
 const lift=pulse(.18,quick?.36:.42,.43,.62);
 const travel=style==='lance'?47:style==='panache'?45:quick?35:
  style==='crescent'?39:heavy?29:party?32:24;
 const room=party?travel:battle.enemies.length>=3&&sideOnEnemy(u.id)?(sideLabel?5:12):18;
 const stride=2*step+Math.min(room,d*.32)*drive;
 const lane=party?Math.max(48,Math.min(592,from.x+x/d*stride)):Math.max(75,Math.min(595,from.x+x/d*stride));
 const lean=quick?.036:heavy?.095:.068;
 // Move into the space above the party before extending a long weapon.
 // This leaves a clear line over the next hero even in a six-person row.
 const high=style==='thrust'||style==='panache'||style==='crush'||style==='lance';
 const clear=party?Math.max(0,(high?40:27)+y/d*travel)*pulse(.10,.37,.64,.94):0;
 return {mirror,dx:lane-from.x,dy:y/d*stride+(heavy?4:2)*step-(heavy?6:3)*lift-clear,
  tilt:(party?1:dir)*(lean*drive-(heavy?.09:.055)*step)};
}
function sideOnEnemy(id){
 return [
  'western_star_captain','ovinnik','celestial_wolf','manticore','court_rhona',
  'jalila','south_road_knight','egorian_bodyguard','whisper_spider','whisper_bear',
  'whisper_owlbear','whisper_unicorn','efisio','gray_man','devil_hog','vokadus',
  'bellflower_boarder','darkrain_bear','parnoneryx'
 ].includes(id);
}
function physicalStyle(a){
 if(a.type==='guard')return a.phaseCast?'':'guard';
 if(a.type!=='attack'&&a.type!=='special')return '';
 const id=a.actor.id,move=a.actor.intent?.move||'',special=a.type==='special';
 switch(id){
  case 'reese':return inventory.equipped.reese==='silent_sentry'?'frost':'arrow';
  case 'freya':return window.SouthRoad?.lance(id,battle.kind)?'lance':
   special||inventory.equipped.freya==='naginata'?'crescent':'cut';
  case 'jamal':return 'pair';
  case 'guapo':return unarmedWeapon(id)?'brawl':special?'panache':'thrust';
  case 'draymus':return special?'':'knife';
  case 'jason':return special?'':'crush';
  case 'cimri':return ''; // ChurchArc's flank maneuver.
  case 'allamar':return move==='Spiritual sword'?'':'cut';
  case 'kuribu':case 'ilnius_sylvestra':return 'arrow';
  case 'manticore':return move==='Tail-spine volley'?'volley':'claw';
  case 'armory_bo':return 'crossbow';
  case 'south_road_knight':return 'lance';
  case 'bolgart':case 'jalila':return 'brawl';
  case 'court_rhona':return 'pair';
  case 'ovinnik':case 'arego_bearded_devil':case 'whisper_owlbear':return 'claw';
  case 'bolgart_wereboar':case 'devil_hog':case 'celestial_wolf':case 'whisper_spider':return 'fang';
  case 'gray_man':case 'bellflower_boarder':case 'sethic':return 'knife';
  case 'efisio':case 'egorian_bodyguard':return 'thrust';
 }
 if(/claw|maul/i.test(move))return 'claw';
 if(/bite|gore/i.test(move))return 'fang';
 if(/sweep/i.test(move))return 'crescent';
 if(/thrust/i.test(move))return 'thrust';
 if(id==='whisper_bear'||id==='darkrain_bear'||id==='whisper_ettercap')return 'claw';
 if(/mace|staff|hammer|club|slam|sap|hoof|shield-led strike/i.test(move)||
  /^(deputy|rioter|twin|whisper_giant|ilnius_archon_statue|fastness_warpriest|fastness_cleric|lamashtu_adept|vokadus|tathlum_cave_giant|barrow_druid)/.test(id))return 'crush';
 return 'cut';
}
// Small pixel strokes share the same coordinates in the two renderers.
// Work in screen space so a slash never changes a sprite or its hit box.
function physicalAction(g,a,p,from,to,native=false){
 const style=physicalStyle(a);
 if(!style)return false;
 const quiet=reduce.matches,bow=style==='arrow'||style==='frost',guard=style==='guard';
 if(quiet&&!guard)return !bow;
 const dir=to.x<from.x?-1:1;
 const clamp=t=>Math.max(0,Math.min(1,t));
 const x=Math.round(to.x),y=Math.round(to.y-to.height*.55);
 const ice=style==='frost',critical=a.critical&&a.hit;
 const color=ice?'#78dcff':style==='knife'?'#b4bef7':
  style==='pair'?'#ff9360':style==='claw'||style==='fang'?'#ef6548':
  style==='thrust'?'#9cdbff':style==='panache'?'#ffe47b':'#ffc56a';
 const white=ice?'#edffff':'#fff8de';
 function box(cx,cy,w,h,tone,opacity=1){
  g.globalAlpha=clamp(opacity);g.fillStyle=tone;
  g.fillRect(Math.round(cx-w/2),Math.round(cy-h/2),w,h);
 }
 function stroke(ax,ay,bx,by,w,tone,opacity=1){
  if(opacity<=0)return;
  ax=Math.round(ax);ay=Math.round(ay);bx=Math.round(bx);by=Math.round(by);
  if(native){
   Native.line(ax,ay,bx,by,tone,w,Math.round(255*clamp(opacity)));
   return;
  }
  const n=Math.max(1,Math.abs(bx-ax),Math.abs(by-ay)),r=w>>1;
  g.globalAlpha=clamp(opacity);g.fillStyle=tone;
  for(let i=0;i<=n;i++)g.fillRect(Math.round(ax+(bx-ax)*i/n)-r,Math.round(ay+(by-ay)*i/n)-r,w,w);
 }
 function glint(cx,cy,r,tone,fade=1){
  r=Math.round(r);
  if(r<1)return;
  box(cx,cy,r*2+1,1,tone,fade);
  box(cx,cy,1,r*2+1,tone,fade);
  box(cx,cy,3,3,white,fade);
 }
 function shield(cx,cy,t){
  const fade=quiet?.76:Math.min(1,t*4,(1-t)*4);
  if(fade<=0)return;
  const rim=t>.4&&t<.68?'#fff3b4':'#e2ad62';
  cy+=quiet?0:Math.round(9*(1-clamp(t*3)));
  box(cx,cy-2,32,21,'#112038',.83*fade);
  for(let i=0;i<5;i++){
   const w=15-i*3;
   box(cx,cy+8+i*3,w*2,3,'#112038',.88*fade);
   box(cx-w/2,cy+8+i*3,w,3,'#4285a6',.65*fade);
  }
  box(cx-7,cy-1,14,20,'#4285a6',.62*fade);
  for(const s of [-1,1]){
   stroke(cx,cy-17,cx+s*17,cy-11,3,rim,fade);
   stroke(cx+s*17,cy-11,cx+s*15,cy+8,3,rim,fade);
   stroke(cx+s*15,cy+8,cx,cy+21,3,rim,fade);
   stroke(cx,cy+5,cx+7*s,cy-3,2,'#beefff',fade);
  }
  glint(cx,cy-5,5,white,fade);
  if(!quiet)glint(cx+14,cy-11,8*Math.sin(Math.PI*t),white,fade);
 }
 function projectile(){
  const release=bow?.38:style==='volley'?.25:.28;
  if(p<release||p>=.88)return;
  const t=clamp((p-release)/(.62-release)),spines=style==='volley';
  const grip=bow&&a.actor.id==='reese'?reeseAim(from,to,native):null;
  const sx=grip?.x??(from.x+(spines?29:a.actor.id==='kuribu'?17:bow?-22:16));
  const sy=grip?.y??(from.y-from.height*(spines?.85:bow?.6:.55));
  const dx=x-sx,dy=y+(a.hit?0:24)-sy;
  const dist=Math.hypot(dx,dy)||1,ux=dx/dist,uy=dy/dist;
  const px=sx+dx*t,py=sy+dy*t;
  const trail=clamp((.68-p)*15);
  for(let i=0;i<(ice?13:8);i++){
   const r=15+i*(ice?4:3);
   if(r>dist*t||!trail)break;
   const spread=ice?Math.sin(i*2)*i*.6:0;
   box(px-ux*r+uy*spread,py-uy*r-ux*spread,3,i<4?3:2,ice?color:'#e7c58c',trail*(1-i/(ice?14:9)));
  }
  if(ice&&p<.67){
   const streak=Math.min(39,dist*t);
   stroke(px-ux*streak,py-uy*streak,px+ux*7,py+uy*7,5,'#5ac0f7',.46*trail);
   glint(px+ux*7,py+uy*7,7,'#9ae8ff',trail);
  }
  if(!bow&&p<.71){
   for(let j=spines?-1:0;j<=(spines?1:0);j++){
    const offset=j*10*Math.sin(t*2.6);
    const bx=px-uy*offset,by=py+ux*offset;
    stroke(bx-ux*16,by-uy*16,bx,by,3,spines?'#9b543e':'#995f33');
    stroke(bx-ux*13,by-uy*13,bx+ux*4,by+uy*4,1,spines?'#ffe1ab':'#f4d69b');
    box(bx+ux*4,by+uy*4,3,3,white);
   }
  }
  if(ice&&a.hit&&p>=.62){
   const q=clamp((p-.62)/.26);
   for(let i=0;i<6;i++){
    const angle=i*Math.PI/3+.24,h=Math.cos(angle),k=Math.sin(angle);
    stroke(x+h*q*29,y+k*q*29,x+h*(14+q*21),y+k*(14+q*21),3,color,1-q);
    glint(x+h*(14+q*21),y+k*(14+q*21),5*(1-q),white,1-q);
   }
  }
 }
 // Tip coordinates in the 110px action row, relative to the planted foot.
 // The handheld's rapier is fitted into a narrower cell than the source.
 function weapon(){
  if(p<.26||p>.62||style==='brawl'||style==='lance')return;
  const id=a.actor.id;
  if(!CORE.includes(id))return;
  const item=inventory.equipped[id];
  const tip=id==='freya'?[65,item==='scimitar'?104:109]:
   id==='jamal'?[58,96]:id==='guapo'?[native?74:81,79]:
   id==='jason'?(item==='lucerne'?[52,81]:[56,73]):[65,97];
  const pose=actionPose(a.actor),angle=native?0:pose.tilt;
  const c=Math.cos(angle),s=Math.sin(angle),scale=from.height/110;
  const foot=native?from.x:from.x===50?56:from.x===590?(id==='jason'?574:580):from.x;
  const sign=pose.mirror?-1:1;
  const tx=foot+pose.dx+sign*scale*(tip[0]*c+tip[1]*s);
  const ty=from.y+pose.dy+scale*(tip[0]*s-tip[1]*c);
  const t=(p-.26)/.36,shine=Math.sin(t*Math.PI);
  const tone=a.hit?color:'#abbacc';
  if(id==='freya'||id==='jason'){
   const drop=id==='jason'?-1:1;
   let ax=tx,ay=ty;
   for(let i=1;i<=7;i++){
    const k=i/7,bx=tx+sign*(k*10-k*k*22)*shine,by=ty+drop*k*36*shine;
    stroke(ax,ay,bx,by,4,tone,(1-k)*shine*.68);
    stroke(ax,ay,bx,by,1,white,(1-k)*shine);
    ax=bx;ay=by;
   }
  }else{
   const r=shine*(style==='panache'?34:20);
   stroke(tx,ty,tx-r*sign,ty+r*.23,3,tone,.7*shine);
   stroke(tx,ty,tx-r*sign,ty+r*.23,1,white,shine);
  }
  glint(tx,ty,(a.type==='special'?10:7)*shine,tone,shine);
 }
 function melee(){
  const q=clamp((p-.45)/.34),fade=clamp((.86-p)*6);
  if(!q||!fade)return;
  // Draw only the moving portion of a bowed cut. The point crosses the
  // centre as damage lands and the tail peels away on the follow-through.
  function cut(t,slope,bend,length,width,offset,tone){
   const start=clamp((t-.57)*2.15),end=clamp(t);
   if(end<=start)return;
   function point(k){
    const z=2*k-1;
    return [x+dir*(z*length+offset),y+z*slope+z*z*bend];
   }
   let last=point(start);
   for(let i=1;i<=10;i++){
    const k=start+(end-start)*i/10,tip=point(k),w=Math.round(Math.sin(i*.29)*width);
    stroke(...last,...tip,w+3,tone,.42*fade);
    stroke(...last,...tip,Math.max(1,w),white,fade);
    last=tip;
   }
  }
  const power=critical?1.2:1;
  if(style==='cut'||style==='crescent'||style==='pair'||style==='claw'){
   if(style==='claw'){
    for(let j=-1;j<=1;j++)cut(q-j*.045,30,-9,19,2,j*10,color);
   }else if(style==='pair'){
    cut(q+.1,-25,10,30,3,0,'#f0814b');
    cut(q-.04,26,-7,29,a.type==='special'?5:3,0,color);
   }else{
    const wide=style==='crescent';
    cut(q,wide?-23:25,wide?-14:-10,(wide?44:34)*power,wide?6:4,0,color);
    if(wide&&a.type==='special')cut(q-.13,26,8,33,3,0,'#ed7853');
   }
  }else if(style==='fang'){
   for(const side of [-1,1]){
    const gap=3+24*Math.abs(1-2*q);
    for(const z of [-13,0,13]){
     const ty=y+side*(gap+Math.abs(z)*.45);
     stroke(x+z-5*dir,ty+side*11,x+z,ty,4,color,fade);
     stroke(x+z-5*dir,ty+side*11,x+z,ty,2,white,fade);
    }
   }
  }else if(style==='crush'||style==='brawl'){
   const palm=style==='brawl',u=palm?dir*.88:dir*.37,v=palm?-.42:.92;
   const lead=Math.min(6,(q-.49)*78),tail=lead-(palm?19:31)*(1-q);
   stroke(x+u*tail,y+v*tail,x+u*lead,y+v*lead,palm?5:9,'#ef8852',.72*fade);
   stroke(x+u*tail,y+v*tail,x+u*lead,y+v*lead,3,white,fade);
   if(p>=.59){
    const t=clamp((p-.59)/.27);
    for(let i=0;i<8;i++){
     const angle=(i+.5)*Math.PI/4,h=Math.cos(angle),k=Math.sin(angle);
     const r=(palm?24:34)*Math.sqrt(t)*power;
     stroke(x+h*r*t,y+k*r*t,x+h*r,y+k*r,4,color,fade);
     stroke(x+h*r*t,y+k*r*t,x+h*r,y+k*r,1,white,fade);
    }
   }
  }else{
   // Rapier, lance and dagger keep a straight, tapering line.
   const short=style==='knife',flourish=style==='panache';
   const reach=short?30:flourish||style==='lance'?48:39;
   const slope=short?-.52:style==='lance'?.23:-.28;
   const head=reach*(2*q-1),tail=head-reach*.91*Math.sin(q*Math.PI);
   stroke(x+dir*tail,y+tail*slope,x+dir*head,y+head*slope,5,color,.5*fade);
   stroke(x+dir*tail,y+tail*slope,x+dir*head,y+head*slope,2,white,fade);
   glint(x+dir*head,y+head*slope,flourish?9:5,color,fade);
   if(flourish)for(const s of [-1,1]){
    cut(q,s*12,s*11,32,2,0,'#ff835e');
    glint(x+dir*head*.7,y+head*slope+s*12,6*fade,'#ffc266',fade);
   }
  }
 }
 g.save();
 try{
  if(guard){
   shield(from.x,from.y-Math.round(from.height*.45),p);
   return true;
  }
  const shot=bow||style==='crossbow'||style==='volley';
  if(shot)projectile();else weapon();
  if(a.hit&&p>=.77&&p<.98&&(a.target?.hp===0||hp[a.target?.id]===0)){
   const t=(p-.77)/.21;
   for(const s of [-1,1])for(let i=0;i<3;i++){
    const r=14+6*i+t*(20-i*2);
    box(x+s*r,to.y-3-4*Math.sin(t*Math.PI)*(i+1),6-i,3,'#c09970',(1-t)*.77);
   }
  }
  if(a.target?.guard&&p>.44&&p<.88)shield(x-dir*13,y,(p-.44)/.44);
  if(!a.hit){
   // Whiff just past the vacated shoulder. No impact star on a miss.
   if(!shot&&!a.target?.guard&&p>.44&&p<.78){
    const t=(p-.44)/.34,s=to.x<80?1:to.x>560?-1:dir;
    for(const i of [0,1,2]){
     const h=x-s*(12+i*5),k=y-22+t*51-i*3;
     stroke(h,k,h+s*7,k-15+i*2,2,'#b7cbe3',Math.sin(t*Math.PI)*.86);
    }
   }
  }else{
   if(!shot)melee();
   if(critical&&p>=.62&&p<.91){
    const t=(p-.62)/.29;
    for(let i=0;i<5;i++){
     const angle=i*2*Math.PI/5+.25,r=14+24*Math.sqrt(t);
     glint(x+r*Math.cos(angle),y+r*Math.sin(angle),10*(1-t),color,1-t*t);
    }
   }
  }
  // The original bow branch paints the shaft and fletching over the trail.
  return !bow;
 }finally{g.restore();}
}
// The release grip is at (957,1153) above the planted foot (867,1374)
// in Reese's 287px attack row. Native cells have a one-pixel foot inset.
function reeseAim(from,to,native=false){
 const x=native?Math.round(from.x):from.x===590?580:from.x;
 const left=to.x<from.x,scale=from.height/287;
 return {left,foot:x,x:x+(left?-1:1)*Math.round(90*scale),y:from.y-Math.round(221*scale)-(native?1:0)};
}
function renderAction(){const a=battle?.animation;if(!a)return;
 if(drawSpellArt(ctx,a,CombatArt.phase(a),battlefieldHeight()-41))return;
 if(window.DinyarRecon?.effect(ctx,a)||window.AregoAmbush?.effect(ctx,a)||window.SenaraGraveyard?.effect(ctx,a)||window.SenaraWagon?.effect(ctx,a)||window.SenaraDaggers?.effect(ctx,a))return;if(a.type==='smoke'&&window.PresentationPolish){PresentationPolish.smoke(ctx,a);return;}const unarmed=a.type==='attack'&&unarmedWeapon(a.actor.id);
 if(physicalAction(ctx,a,CombatArt.phase(a),battlePosition(a.actor),battlePosition(a.target||a.actor)))return;
 if(!unarmed&&CombatArt.effect(ctx,a))return;const p=reduce.matches ? .6 : Math.min(1,(performance.now()-a.start)/a.duration),from=battlePosition(a.actor),to=battlePosition(a.target||a.actor),x=to.x,y=to.y-to.height*.55;ctx.save();ctx.globalAlpha=Math.sin(p*Math.PI)*.9;ctx.lineWidth=3;
 if(['reese','kuribu','ilnius_sylvestra'].includes(a.actor.id)&&['attack','special'].includes(a.type)){const flight=Math.max(0,Math.min(1,(p-.38)/.24)),release=a.actor.id==='reese'?reeseAim(from,to):null,sx=release?.x??(from.x+(a.actor.id==='ilnius_sylvestra'?-22:17)),sy=release?.y??(from.y-from.height*.6),ax=sx+(x-sx)*flight,ay=sy+((a.hit?y:y+24)-sy)*flight,angle=Math.atan2(y-sy,x-sx);if(p>.38&&p<.72){ctx.translate(ax,ay);ctx.rotate(angle);ctx.globalAlpha=1;ctx.fillStyle='#dccba2';ctx.fillRect(-13,-1,20,2);ctx.fillStyle='#a5b4c0';ctx.fillRect(6,-2,4,4);ctx.fillStyle='#745949';ctx.fillRect(-14,-3,4,6);}ctx.restore();return;}

 if(p<.48||p>.88){ctx.restore();return;}
 const burst=(color)=>{ctx.strokeStyle=color;for(let i=0;i<8;i++){const angle=i*Math.PI/4,r=12+p*16;ctx.beginPath();ctx.moveTo(x+Math.cos(angle)*r*.4,y+Math.sin(angle)*r*.4);ctx.lineTo(x+Math.cos(angle)*r,y+Math.sin(angle)*r);ctx.stroke();}};
 if(a.type==='special'&&a.actor.id==='draymus'){ctx.strokeStyle='#a3bddc';ctx.beginPath();ctx.moveTo(from.x,from.y-45);ctx.quadraticCurveTo((from.x+x)/2,y-40,x,y);ctx.stroke();burst('#a3bddc');}
 else if(a.type==='special'&&a.actor.id==='jason'){burst('#ed975c');for(let i=0;i<5;i++){ctx.fillStyle=i%2?'#e46846':'#eac16e';ctx.fillRect(x-18+i*8,y+10-Math.sin(p*Math.PI)*20-i%3*5,5,15);}}
 else if(a.type==='potion'||a.type==='mend'){ctx.fillStyle='#a5c994';ctx.fillRect(x-3,y-13,6,26);ctx.fillRect(x-13,y-3,26,6);}
 else if(a.type==='guard'){ctx.strokeStyle='#dcc486';ctx.beginPath();ctx.moveTo(from.x-19,from.y-40);ctx.lineTo(from.x,from.y-48);ctx.lineTo(from.x+19,from.y-40);ctx.lineTo(from.x+15,from.y-20);ctx.lineTo(from.x,from.y-10);ctx.lineTo(from.x-15,from.y-20);ctx.closePath();ctx.stroke();}
 else if(a.type==='smoke'){ctx.fillStyle='#aaa5b07a';for(let i=0;i<6;i++){ctx.beginPath();ctx.arc(420+i*25,130+i%2*40,15+p*16,0,Math.PI*2);ctx.fill();}}
 else if(unarmed){if(a.hit)burst('#d4b981');}
 else if(a.type==='special'&&a.actor.id==='guapo'){ctx.strokeStyle='#e8ce89';ctx.beginPath();ctx.moveTo(from.x+12,from.y-42);ctx.lineTo(x,y);ctx.stroke();if(a.hit)burst('#e8ce89');}
 else{ctx.strokeStyle=a.actor.id.startsWith('deputy')?'#bd9470':a.hit?'#efe0b8':'#b0acaa';if(a.actor.id.startsWith('deputy'))ctx.lineWidth=6;const thrust=['jamal','guapo'].includes(a.actor.id);if(thrust){ctx.beginPath();ctx.moveTo(x-25,y+12);ctx.lineTo(x+16,y-8);ctx.stroke();if(a.type==='special'){ctx.beginPath();ctx.moveTo(x-15,y-15);ctx.lineTo(x+18,y+8);ctx.stroke();}}else{ctx.beginPath();ctx.arc(x,y,20,Math.PI*.8,Math.PI*1.8);ctx.stroke();}if(a.hit)burst('#d4b981');}
 ctx.restore();
}
function drawCombatIdle(g,u,v,t){
 // Reserve room at the outer slots for a full stride, including recoil.
 // Use one origin across the cycle so the feet stay planted at impact.
 const shot=u.id==='reese'&&battle?.animation;
 if(shot?.actor===u&&shot.target&&['attack','special'].includes(shot.type)){
  const aim=reeseAim(v,battlePosition(shot.target));
  v={...v,x:aim.foot,faceLeft:aim.left};
 }else if(v.x===590&&CORE.includes(u.id)){
  const inset=u.id==='jason'?16:10;
  v={...v,x:v.x-inset,faceLeft:['guapo','jamal','draymus'].includes(u.id)};
 }else if(v.x===50){
  v={...v,x:v.x+6};
 }else if(v.x===595&&u.id==='ilnius_archon_statue')v={...v,x:v.x-2};
 const family=costumeTrims()[battle?.kind],dressed=family?.id===u.id;
 const trim=dressed&&family.slots[battle.enemies.indexOf(u)];
 if(u.hp===0){
  const id=fallenCombatId(u.id,battle.kind);
  if(id==='viggo'||FALLEN_ENCOUNTERS[id]||FALLEN_DEFENDERS.combat[id]){drawCombatFallen(g,u,fallenLanding(u,v),id,trim?.[3]);return true;}
 }
 if(u.id==='kantaria_guard'&&u.hp>0)return drawPatrolGuard(g,u,v,t);
 if(u.id==='fastness_paladin'){
  const frame=paladinFrame(u);
  if(frame>=0)return drawPaladin(g,u,v,frame);
 }
 if(u.id==='cimri'&&battle?.kind.startsWith('church_')&&battle.animation){drawCimri(g,u,v);return true;}
 if(unarmedWeapon(u.id)){drawPezzackGuapo(g,u,v);return true;}
 if(u.id==='jason'&&window.EgorianDischarge?.drawActor(g,{...u,x:v.x+actionPose(u).dx,y:v.y+actionPose(u).dy,dir:'right'},v.height))return true;if(window.InfernoGate?.drawCombat(g,u,v,t))return true;if(window.FortArego?.drawCombat(g,u,v,t))return true;if(window.SenaraGraveyard?.drawCombat(g,u,v,t))return true;if(window.WhisperwoodGlade?.drawCombat(g,u,v,t))return true;if(window.WhisperwoodCamp?.drawCombat(g,u,v,t))return true;if(window.SouthRoad?.drawCombat(g,u,v,t))return true;if(CombatArt.actor(g,u,v))return true;const m=window.COMBAT_IDLES?.[u.id],im=m&&art[m.src];if(!m||!im)return false;const a=battle?.animation,attacking=(m.attackFrames&&a?.actor===u&&a.type==='attack')||(u.id==='parnoneryx'&&a?.actor===u&&a.type==='parnoneryx_breath');const opening=window.IlniusFountain?.openingPose(u),phase=opening?.frame??(attacking?(reduce.matches?1:Math.min(2,Math.floor(CombatArt.phase(a)*3))):window.PresentationPolish?PresentationPolish.phase(u,t,m):reduce.matches||hp[u.id]===0||u.hp===0?0:m.cycle[Math.floor(t/.52)%m.cycle.length]),f=m.frames[phase]||m.frames[0],scale=v.height/m.maxHeight;g.save();g.imageSmoothingEnabled=false;const pose=opening||actionPose(u);g.translate(v.x+pose.dx+(u.flash&&!reduce.matches?Math.sin(u.flash*60)*3:0),v.y+pose.dy-(u.lunge?Math.sin(u.lunge/.22*Math.PI)*5:0));g.rotate(pose.tilt);
 const turn=dressed&&phase===family.turn;
 if(!!(m.flipX||v.faceLeft||turn)!==!!pose.mirror)g.scale(-1,1);if(hp[u.id]===0||u.hp===0)g.globalAlpha=.25;else if(u.flash>0&&!reduce.matches)g.globalAlpha=.65;(window.PresentationPolish?.draw||function(g,im,f,...d){g.drawImage(im,f.x,f.y,f.w,f.h,...d)})(g,im,f,Math.round((f.x-f.anchorX)*scale),-Math.round(f.h*scale),Math.round(f.w*scale),Math.round(f.h*scale));
 if(trim){
  if(turn)g.scale(-1,1);
  drawTrim(g,trim[phase],v.height/110);
 }
 g.restore();return true;
}
// Only the acting paladin changes pose. Match the existing intent and
// hold the contact frame for the original impact and reduced motion.
function paladinFrame(u){
 const a=battle?.animation;
 if(!(u.hp>0)||a?.actor!==u||a.type!=='attack')return -1;
 const p=CombatArt.phase(a);
 if(p<.10||p>=.81)return -1;
 if(u.intent?.move==='Shield-led strike')return p<.28?-1:2;
 return p<.4?0:1;
}
// Each cut gives the visible horizontal span down to the next row.
// The old sleeve or shield is omitted, preserving the original boots,
// skirt, helmet and the arm at rest. Coordinates use a 110 px figure.
function paladinLayer(frame){
 if(frame===2)return {x:-16,y:-90,sx:56,w:44,cuts:[
  [-64,64,-80],[-64,10,-67],[-64,9,-43],[-64,18,-29],[-64,64,1]
 ]};
 const stamp=frame===0?{x:-30,y:-111,sx:0,w:24}:{x:-36,y:-81,sx:24,w:32};
 return {...stamp,cuts:[
  [-64,64,-76],[-10,64,-54],[-13,64,-48],[-16,64,-42],[-22,64,-11],[-64,64,1]
 ]};
}
function paladinStamps(){
 if(paladinStamps.cels)return paladinStamps.cels;
 const paint={
  k:'#13121a',n:'#25202a',s:'#40383c',t:'#675954',u:'#917e72',v:'#b19e91',w:'#ded0bd',z:'#fff6e4',
  o:'#3f220e',b:'#70421c',r:'#a47534',g:'#d4a454',y:'#ffdc8c',
  a:'#181927',d:'#242c43',e:'#394460',f:'#586278',
  1:'#493f44',2:'#71666b',3:'#a39a9a',4:'#d3cbc6',5:'#fff9f4'
 };
 const ink=(x,y,lines)=>stitch(paint,x,y,lines);
 // The blue coat beneath the raised arm.
 const coat=ink(-18,-67,[
  '.......kk','......knn','......kan','......knn','......kan','.....knsn','.....knnk','....knnak',
  '....knaak','...knaadn','...knaddn','..knadddk','..knaddea','.knaddeea','.knddeeda','knddeeean',
  'knadeeeaa','knaeedda.','knaeddaa.','kndedaa..','kddea....','kadna....','knn......','kk.......'
 ]);
 const lift=ink(-31,-76,[
  '................ksnnnk','...............k1tsnsk','...............kt21nsk','...............kvt2nsk',
  '..............k1321nnk','..............kn321nnk','..............k1v31nnk','.......ossk...k3w31snn',
  '......ktw22k.k124421sk','.....k12432nk1334432nk','.....k23531nk144332snk','.....kn3442kn34321ssnk',
  '......k3w4sn134322snk','......koogrns34322nsk','......kkbygtv3421nsk','.......k1vgw43221sk',
  '........k14432211sk','.........k333221snk','..........k22ssnnk','...........kssnnk','............kkk'
 ]);
 const raised=[];
 for(let i=0;i<40;i++){
  const x=i<34?-19:-20;
  raised.push(...ink(x,-110+i,[i===0?'..2':i<4?'.342':i<7?'1542':i<20?i%6===2?'14531':'15421':i%7===4?'14321':i%3?'14421':'15321']));
 }
 const pommel=ink(-29,-72,[
  '.......oob........','..o....ogg.......','..brobbyyyrbboorb','..oyyryyyrgrrrbo.',
  '.....kbooggbb....','.....ks34t1k.....','.....k4321sk.....','.....k342tnk.....',
  '.....kn21nk......','......koggk......','......kggok......','.......obb.......'
 ]);
 const forward=ink(-32,-76,[
  '...............ksnnnnk','..............kstttnnk','.............ksuwvt1sk','............k1w4vut21k',
  '..........kn12u43211sk','.........k2245431nssn','.......ks254433snknnn','......ku44232tnnknnk',
  '.....ksv3321nskkn','....ks4231snk','...kn34222kk','..kn2321snk','..k3431nnk','..k432nkk',
  '..k223sk','...k123k','....knnk','.....kk'
 ]);
 const drop=[];
 for(let i=0;i<41;i++){
  const x=-28+Math.round(i*.46);
  drop.push(...ink(x,-58+i,[i===40?'..3':i>36?'.432':i>30?'1432':i%8===3?'13421':i%5<2?'15421':'14321']));
 }
 const cross=ink(-34,-68,[
  '..ory.....bgknn','..ogbk...og1kn','...owuk.ogykn','....k343kk','....k532nn','....k3341kk','.....1221ok..og',
  '.....ksw2koogyb','.....kn2gogyb','......ogyyo','....bgygbo','..bgygbo','orgybo','bb'
 ]);
 const shield=[];
 // Hand-beaten rim and ivory field, with the same gold sun as the
 // resting pose. A pale central ridge catches the light on the reveal.
 const widths=[4,7,10,13,16,18,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,
  20,19,19,19,19,19,18,18,18,18,17,17,17,16,16,16,15,15,14,14,13,13,12,11,11,10,9,9,8,7,6,5,4,3,2,1];
 for(let i=0;i<widths.length;i++){
  const h=widths[i],x=5+Math.round(i/21),y=-85+i;
  let row='';
  for(let j=-h;j<h;j++){
   const edge=j<0?h+j:h-j-1;
   const rim=j<0?(i%7<2?'ooryu':'kbrgv'):(i%4===1?'kobgt':'kobr1');
   const field=j<0?(i>42?'vuuvv':'wwvvw'):(i>42?'uuutu':'vvvuu');
   let c=edge<5?rim[edge]:field[(3*i+Math.abs(j))%5];
   if(edge>=5&&j>=-11&&j<=-2)c=i>44?'v':'w';
   if(edge>=5&&j>=0&&j<9)c=i>44?'u':'v';
   if(edge>4&&j===-1)c=i<18?'z':'w';
   row+=i<4&&edge>0?(i<2?'g':'r'):c;
  }
  shield.push(...ink(x-h,y,[row]));
 }
 const facets=ink(-10,-84,[
  '......gyrgryyyrgryyrrr','...gyvvvwwwwwwwwwvvuubrbr','..ywzzwwvvwwwwzvvvvvuutbrbo',
  '.yvvwzwwwwwwwwzvvvuuvuuttuubo','gvuwww.v..z...w.....v..vvtutob','gwvw.w.v.......z...vv..v..utu',
  '.vv.ww.....v....w....v.v....tu','uvvww....v.....z...v..w...uuuvt','vvv....v........v........v..ut',
  'u.v...w....z....v.......vv...t','vv..z....v.........v......v..u','uww.zv.....w........v...uu.u',
  '.v....w...............v..uu.uu','v.v.w.....w.............w.vtuu','..vw...v..........v...u.....tu',
  'v..w...........w.....u......uu','v.w..vv..............vu......u','v...wv....v..............v..tu',
  '.v....w....z...........u..uu.u','v.v..v..................v....u','..vw........................u',
  'vv.w.........w..........v...uu','uv...w...v.......v......u....t','u.v...v............v..u....uu'
 ]);
 const lower=ink(-9,-60,[
  '...vu....v.............u...u','..vuwv....w...........u..uvu','..uvw.v...w............vv.uu',
  '...vvw.....w..........v.uu.u','...vu.........z.....u...u.vu','...uvv....w..........v.uu.u',
  '....vvww....v.........u.....','...uvv.w......z.........utu','....uvvw......w.......u..u',
  '....uvw.w..w.........v.uuu','.....uvv.........w..v...uu','.....uv.wv....w......u.vu',
  '.....uvvw....w......u.uuu','......uvwv...w......v..u','......vvw......w...vu.uu',
  '.......uv.v...w....u..u','.......uvv...w....vu.uu','........uvw....w....uu',
  '........uvv....w..uv.u','.........uvv..v...vuu','..........vv....w..u',
  '...........vv..w..vu','............vw....u','.............vv..u','.............vw.u'
 ]);
 const star=ink(-4,-78,[
  '...........r','...........g','...........g','...........gb','..........rgbo','..........rgbo',
  '..........ryro','..........ryro','..........ryro','..........ryro','.....r...oryro...b',
  '.....gr..brygo..br','......gr.brygo.br','.......yggryggrr','.......ryyrggroo','......oryygggro',
  '...oggrryggggrrggro','ryyyyyyyyrrggggrrrrrrob','..bbbrgrrrrgrrrroobb',
  '......obgrryrro','.......bggryroo','.......rbbryggrr','......ro.orygo.br','.....bo..orygo..rb',
  '..........rygo','..........rygo','..........rgro','..........rgro','..........rgro','..........rgro',
  '...........gro','...........gb','...........gb','...........gb','...........rb','...........rb','...........b'
 ]);
 const cloak=ink(9,-49,[
  '....knadnnk','....knadnnk','....knaadnk','....knadednk','....knadednk','...knadeeddnk',
  '...knddeeeddk','..knaededddnk','..kndedadaddnk','.knadedaadadnk','.knddeedaaaddnk','knadfedaaddadnk',
  'knedfedraradadnk','ndeargrbrbadadnk','nargbsutnnnadadnk','aobsvwwt1nnadadnk','bbtuwwtvssnaddadk',
  'bstwvvuu1snnaaddk','k12332tt1snnadddk','k322ss11nnknadadk','sk11tsnnkksaadadk','ksnnnnkk..knaadak'
 ]);
 return paladinStamps.cels=[
  [...coat,...lift,...raised,...pommel],
  [...coat,...forward,...drop,...cross],
  [...cloak,...shield,...facets,...lower,...star]
 ];
}
function drawPaladin(g,u,v,frame){
 const m=COMBAT_IDLES.fastness_paladin,im=art[m.src];
 if(!im)return false;
 const cache=drawPaladin.cells??=new WeakMap();
 let cells=cache.get(im);
 if(!cells){cells=new Map();cache.set(im,cells);}
 const id=frame+v.height*3;
 let cel=cells.get(id);
 if(!cel){
  const f=m.frames[0],s=v.height/m.maxHeight,h=Math.round(f.h*s);
  cel=document.createElement('canvas');
  cel.width=cel.height=128;
  const c=cel.getContext('2d'),unit=v.height/110;
  c.imageSmoothingEnabled=false;
  c.drawImage(im,f.x,f.y,f.w,f.h,64+Math.round((f.x-f.anchorX)*s),128-h,Math.round(f.w*s),h);
  let y=0;
  for(const [l,r,b] of paladinLayer(frame).cuts){
   const end=b===1?128:128+Math.round(b*unit);
   if(l>-64)c.clearRect(0,y,64+Math.round(l*unit),end-y);
   if(r<64)c.clearRect(64+Math.round(r*unit),y,64,end-y);
   y=end;
  }
  drawTrim(c,paladinStamps()[frame],unit,64,128);
  cells.set(id,cel);
 }
 const pose=actionPose(u);
 g.save();g.imageSmoothingEnabled=false;
 g.translate(v.x+pose.dx,v.y+pose.dy);g.rotate(pose.tilt);
 g.drawImage(cel,-64,-128);
 g.restore();return true;
}
// The second guard rests a gloved wrist on the lowered hilt. Only the
// forearm and blade differ from the original open stance. These small
// runs are relative to the foot of the 110 px combat model.
function patrolSleeve(){
 if(patrolSleeve.ink)return patrolSleeve.ink;
 const dye={
  k:'#0d0809',n:'#1c1315',b:'#352321',c:'#563726',d:'#81553c',e:'#b1825b',f:'#e9c495',
  g:'#552707',h:'#985411',j:'#c68d39',y:'#f6d88c',
  1:'#2a2426',2:'#454041',3:'#676264',4:'#a89a8d',5:'#e7ded0',6:'#fff9e5'
 };
 const steel=stitch(dye,-52,-49,[
  '.........................k34321k',
  '........................k45432k',
  '.......................k454321k',
  '......................k453322k',
  '.....................k454232k',
  '....................k455231k',
  '...................k455332k',
  '..................k454332k',
  '.................k464332k',
  '................k464232k',
  '...............k454332k',
  '..............k454332k',
  '.............k454232k',
  '............k454231k',
  '...........k454231k',
  '..........k454232k',
  '.........k454232k',
  '........k464232k',
  '.......k464231k',
  '......k464231k',
  '.....k454231k',
  '.....k5421k',
  '....k5431k',
  '...k5542k',
  '...k541k',
  '..k531k',
  '..k4k',
  '..kk'
 ]);
 const hand=stitch(dye,-30,-62,[
  '.........kncfddbn',
  '.........kd4bcbnn',
  '........kbcdbbnkn',
  '........kd4cbnnkk',
  '.......kncbdcnkhj',
  '.......kbdcnkkjhk',
  '.......knnkbghgk',
  'kghk..kecbcbbnk',
  'khjgkkdfedcdbk',
  '.khjgkedcbbcbk',
  '..khjhgbeddcbk',
  '...khjhbbccnk',
  '....khyjhgnk',
  '.....kgjjhkk',
  '......kghghk',
  '.......kgjhbk',
  '........kgygk',
  '.........kkk'
 ]);
 return patrolSleeve.ink=[...steel,...hand];
}
// The church and the patrol share a source row. Only the patrol uses
// these stances. Keep the feet planted and stagger the breath by guard.
function patrolPose(u,t){
 let slot=0;
 for(const enemy of battle.enemies){
  if(enemy===u)break;
  if(enemy.id===u.id)slot++;
 }
 const rest=[0,3,1][slot%3],a=battle.animation;
 if(a?.actor===u&&a.type==='attack'){
  const p=CombatArt.phase(a);
  return {frame:reduce.matches?2:p<.36?1:p<.75?2:rest,breath:0};
 }
 const breath=!reduce.matches&&Math.floor((t+slot*.61)/.68)%3===1?1:0;
 return {frame:rest,breath};
}
function drawPatrolGuard(g,u,v,t){
 const m=COMBAT_IDLES.kantaria_guard,im=art[m.src];
 if(!im)return false;
 const {frame,breath}=patrolPose(u,t),f=m.frames[frame===3?0:frame];
 const cache=drawPatrolGuard.cells??=new WeakMap();
 let cells=cache.get(im);
 if(!cells){cells=new Map();cache.set(im,cells);}
 const id=frame+v.height*4;
 let cel=cells.get(id);
 if(!cel){
  cel=document.createElement('canvas');
  cel.width=cel.height=128;
  const c=cel.getContext('2d'),s=v.height/m.maxHeight;
  c.imageSmoothingEnabled=false;
  const height=Math.round(f.h*s);
  c.drawImage(im,f.x,f.y,f.w,f.h,64+Math.round((f.x-f.anchorX)*s),128-height,Math.round(f.w*s),height);
  if(frame===3){
   const unit=v.height/110,seam=128-Math.round(62*unit);
   c.clearRect(0,0,64+Math.round(-22*unit),seam);
   c.clearRect(0,seam,64+Math.round(-13*unit),Math.round(19*unit));
   drawTrim(c,patrolSleeve(),unit,64,128);
  }
  cells.set(id,cel);
 }
 const pose=actionPose(u),lift=u.lunge&&!reduce.matches?Math.sin(u.lunge/.22*Math.PI)*5:0;
 g.save();g.imageSmoothingEnabled=false;
 g.translate(v.x+pose.dx+(u.flash&&!reduce.matches?Math.sin(u.flash*60)*3:0),v.y+pose.dy-lift);
 if(pose.tilt)g.rotate(pose.tilt);
 if(u.flash>0&&!reduce.matches)g.globalAlpha=.65;
 if(breath){
  const seam=128-Math.round(40*v.height/110);
  g.drawImage(cel,0,0,128,seam+1,-64,-129,128,seam+1);
  g.drawImage(cel,0,seam,128,128-seam,-64,seam-128,128,128-seam);
 }else g.drawImage(cel,-64,-128);
 g.restore();
 return true;
}
// Cimri's short black hair, green sash and worn leathers at the church's
// 56 px scale. The rear boot is the pivot from guard to full extension.
function cimriPoses(){
 if(cimriPoses.frames)return cimriPoses.frames;
 const dye={
  k:'#0c080a',n:'#171519',s:'#252327',l:'#393435',r:'#5b5050',
  a:'#20130e',b:'#362019',c:'#513222',d:'#755239',e:'#9a7047',f:'#cc9957',g:'#e6c681',
  G:'#854d34',h:'#a97458',i:'#db9e7a',j:'#ffdfb9',
  u:'#242418',v:'#404125',t:'#626235',z:'#939053',y:'#c5ba68',
  1:'#44414b',2:'#726b74',3:'#abacb0',4:'#dedde1',5:'#fff7e8'
 };
 const ink=(x,y,...rows)=>stitch(dye,x,y,rows);
 function face(x,y,duck=false){
  return ink(x-5,y,
   '...knsnkk',
   '..knsllsnk',
   '.knsrrlssnk',
   '.ksllsnsslnk',
   'knlsnaijhhnk',
   'kssnkhiijjik',
   'nskkGigbhhik',
   duck?'knnnkhihGihk':'nknnkhijkihk',
   'kknkGhhijjk',
   '.nkskGihGhk',
   '..kkkGGhik',
   '....khGak');
 }
 const shoulder=ink(-11,-41,
  '...kcck',
  '..kdfebk',
  '.keddbck',
  'kbcegcbk',
  'kacbcak',
  '.khiga',
  '.kGhba');
 const pinArm=ink(-10,-34,
  '..kabcck......kekk',
  '.kdeeeck......kdhik',
  'kegcbbak......kGiik',
  'kbcecbk.......kedck',
  'kaGiihk......kkbcbk',
  '.khibk........kdbbk',
  '.kccbkk.....kbdaadk',
  '..kecdk.....kbcbak',
  '...kceck...kaddak',
  '....kbcdkkkbbcak',
  '.....kddbdcdbak',
  '......kbaccck');
 const vest=ink(-7,-43,
  '....kktvvuuk',
  '..katyzztvtvk',
  '.kebvvutyzuck',
  '.kfcbdtuvudcbk',
  'kcdeeedebcbcdk',
  'kccbhhdefcddck',
  'kabhihbbgfcbak',
  '.kbGhbccbgfbk',
  '..kbdbddcbeak',
  '..kcbbcbdebbk',
  '..kceebabbcak',
  '.kabdfdfgefck',
  '.kdbbbecfdabk',
  'kcdcuvtvzbcck',
  'kecavtttvkcdk',
  'kdabvtztvkcbk',
  'kbcvvtztuak',
  'kavvttzvuk',
  '.kvvztvuk',
  '..ktztvuk',
  '..ktvvuk',
  '..ktvuk',
  '..kzuk',
  '...kk');
 const boots=ink(-16,-26,
  '.........knsllllssnnkkk',
  '.........kslrlslsnslslnk',
  '........knllrllsssslsllk',
  '........knslrllssnksllrsk',
  '.......knslllsssnkkknlllk',
  '.......klslrllsnk..knsllsk',
  '.......knlslssnk....kssslk',
  '......knslsssnk.....knnllk',
  '......kssrssnk......knslsk',
  '.....knlllsnk.......knslsk',
  '.....kslssnk........kssnsk',
  '....knssnsk.........knsssk',
  '....kceccck.........kbdeek',
  '...kbcbbak..........kbccck',
  '...kbddcbk..........kacabk',
  '...kcdcbk...........kabcck',
  '..kaccbak............kddbk',
  '..kbddck.............kcbak',
  '..kcccbak............kbdcck',
  '..kdedbk.............kccbbk',
  '.kbcback.............kabcck',
  '.kcdccbk.............kbebbk',
  'kcdeddck.............kcdecak',
  'kbcabcck.............kaccddbk',
  'kabbbaak.............kkkbbbck',
  'kkkkkkk................kkkkk');
 const lead=ink(-16,-23,
  '..............knslsllsnnkk',
  '............knslrlllllsssskk',
  '...........knslrssnnsllrllsskk',
  '..........knsllssnkslllrrllslsk',
  '.........knsllssnkknsslsllrlllk',
  '........knsllssnk..kkknsslrllsk',
  '.......knsllsnk.......kkknsllsk',
  '......kslrllnk...........ksssnk',
  '.....knlllssk.............kbdedk',
  '.....kslssnk..............kabcbk',
  '....knsnnk.................kccck',
  '...kdeddck.................kdbbk',
  '...kccbak..................kbcdk',
  '..kbcdbk...................kacbk',
  '..kaccck...................kbeddk',
  '.kaddcbk...................kccbbk',
  '.kcbckk....................kbaadk',
  '.kddcbk....................kbccck',
  'kbcdcck....................kddebk',
  'kcccbak....................kbccbk',
  'kdedcbk....................kcedebk',
  'kbcabbk....................kbccddbk',
  'kkkkkkk....................kkkkkkkk');
 const drawBack=ink(-13,-38,
  '..kdebk',
  '..khihk',
  '..kghbk',
  '.kbecck',
  '.kfcbbk',
  '.kcddk',
  'kabbak',
  'kbedck',
  'kdcck',
  'kbacck',
  '.kdedbk',
  '..kccbk',
  '..kaddbk',
  '...kbbdbk',
  '....kcceck',
  '.....kbgbk');
 const low=ink(-13,-24,
  '.....kgk',
  '....k21k',
  '...k431k',
  '...k32k',
  '..k43k',
  '.k32k',
  '.k42k',
  'k32k',
  'k3k',
  'k2k',
  'kk');
 const guard=ink(3,-48,
  '...............kk',
  '..............k3k',
  '.............k42k',
  '............k43k',
  '...........k531k',
  '..........k432k',
  '.........k432k',
  '........k431k',
  '.......k321k',
  '......keg1k',
  '.kebk.kcbek',
  'kchihkdbbak',
  '.khhhkcbbk',
  '.kadccdek',
  '..kbdedk',
  '..kabcck',
  '...kkak');
 const scarf=ink(-12,-44,
  '........kkvtv',
  '.....kttzvvu',
  '...kvtztvvuk',
  '..kttvvukkk',
  'kvvukk',
  'kkk');
 const lean=ink(-6,-34,
  '........kkttvvukk',
  '......kbttyzzztvck',
  '.....keccvuvttccdk',
  '....kdfecdgfvbbdck',
  '...kacdcdhhdffbdbk',
  '...kbdccbGhicbggck',
  '..kcebbcbcdeebbbk',
  '..kdfecbcbedcdak',
  '.kbeeeegfdbcdbk',
  'kbcbeedbfgfecbk',
  'kdcbbbcctedcbck',
  'kebbbctttzdbeck',
  'kaccuvtztvkbcbk',
  'kbbuvtzztukakk',
  '.kuvtztvuk',
  '.kvtztvuk',
  'kvvztvuk',
  'kttvukk',
  'kuukk');
 const sweep=ink(6,-41,
  '......................kkk',
  '....................k342k',
  '..................k4532k',
  '................k54321k',
  '..............kg3221kk',
  '.............kddfkkk',
  '...........kdeccbck',
  '.........kdccbdack',
  '......kdcdbbdaakk',
  '...kdhhbcceakk',
  '.kedhihGgbkk',
  'kbefdeGakk',
  'kdbbcbak',
  '.kkakk');
 const behind=ink(-22,-33,
  '....................kkk',
  '..................keedck',
  '.................kdhhhbk',
  '...............kbeihhGk',
  '.............kbdebbbbk',
  '...........kecdcbbkkk',
  '..........kbccbakk',
  '.........kdebbkk',
  '.......kdbcckk',
  '......keedbk',
  '.....kgccbk',
  '....k21kkk',
  '...k432k',
  '..k431k',
  '.k421k',
  'k32kk',
  'k2k',
  'kk');
 const set=ink(-11,-36,
  '...kdhhik',
  '...kdfhGk',
  '..kbcdcbk',
  '..kdbeakk',
  '..kebbk',
  '.kacbbk',
  '.kddcak',
  '.kcbak',
  'kbdebk',
  'kdecck',
  '.kbdcck',
  '..kacdbk',
  '...kbddck',
  '....kbbak',
  '.....kgk');
 const forward=ink(3,-38,
  'kbdcbk',
  'kdhihk',
  'kchihk',
  '.kcGbbk',
  '.kdedck',
  '..kacdbk',
  '...kbdcbk',
  '....kdbbck',
  '.....kcecck',
  '......kdbdbk',
  '.......kcccbgk',
  '........kegbg1k',
  '.........kkk231k',
  '............k432k',
  '.............k431k',
  '..............k42k',
  '...............k32k',
  '................k3k',
  '.................kk');
 const lock=ink(-8,-35,
  '.........kkk.......kk',
  '........k21k......k2k',
  '.......k31k.......k3k',
  '......k32k.......k42k',
  '.....k321k......k431k',
  '....k421k......k432k',
  '.kkk431k......k431k',
  'keeg31k......k431k',
  'kcbcgk......k321k',
  'kbabbk.....kdgfk',
  '.kecbdk...kddbbk',
  '..kacbck.kdebck',
  '...kbdcecdcbak',
  '....kacdcbddck',
  '.....kcebkacbk',
  '......kkk.kkk');
 const tails=ink(-13,-30,
  '..........kde',
  '........kdeeb',
  '......ktztvuk',
  '.....ktztvuk',
  '....kvzttuk',
  '...kvtvtk',
  '...kvttk',
  '..kvtzvk',
  '.kvttvk',
  'ktztvk',
  '.kvtvk',
  '..kvuk',
  '...kk');
 const at=(spans,x,y)=>spans.map(([a,b,w,c])=>[a+x,b+y,w,c]);
 return cimriPoses.frames=[
  [...guard,...boots,...scarf,...vest,...at(tails,6,2),...face(0,-54),...drawBack,...shoulder,...low],
  [...lead,...behind,...at(scarf,4,9),...lean,...at(tails,3,6),...ink(4,-37,'..kGGhk','.kchhhk','kczvtvk','kzttuk'),...sweep,...face(8,-47)],
  [...forward,...boots,...at(scarf,1,2),...at(vest,1,2),...at(tails,7,4),...face(2,-52),...set,...at(shoulder,1,2),...at(low,2,1)],
  [...boots,...at(scarf,1,5),...at(vest,0,5),...at(tails,6,6),...face(2,-49,true),...pinArm,...lock]
 ];
}
// The Kuribu interrupts Cimri once. She braces instead of finishing
// the flank. The full reach lasts through the original 62% contact cue.
function cimriPose(u,v){
 const a=battle.animation,p=CombatArt.phase(a);
 if(a.target===u)return {frame:reduce.matches||p>=.52?3:0,left:false};
 return {frame:reduce.matches?1:p<.34?0:p<.75?1:2,left:battlePosition(a.target).x<v.x};
}
// At the jail Rhona already has her Court of Spears kit. Use the same
// red knot, high collar and split cloak, without loading the Court maps.
function rhonaPoses(){
 if(rhonaPoses.frames)return rhonaPoses.frames;
 const dye={
  k:'#10090c',a:'#26140f',n:'#21191a',b:'#37231e',c:'#543322',d:'#825137',e:'#a77a50',f:'#d5a060',
  s:'#2b2226',l:'#473638',r:'#725553',G:'#805345',h:'#b27962',i:'#eab591',j:'#f9e4bb',
  p:'#290f14',q:'#4b1917',t:'#72231e',v:'#963628',u:'#c96741',
  1:'#35323a',2:'#6e6367',3:'#a29ba0',4:'#d6cfc7',5:'#ffefdc'
 };
 const ink=(x,y,...rows)=>stitch(dye,x,y,rows);
 const at=(rows,x,y)=>rows.map(([a,b,w,c])=>[a+x,b+y,w,c]);
 const knot=ink(-8,-57,
  '...kkk',
  '..ktvtpk',
  '.kvuvvqpk',
  '.kttqqqpk',
  '..kqppcbk',
  '...kcevqtkk',
  '..kqtuvvvttk',
  '..ptvvqctqtpk',
  '.kqvtqtqpqttk',
  '.kqtpqpqpkGhk',
  '.kqpppkGhhijik',
  '..kqpGhjiiGhhk',
  '...pphGhbkGik',
  '...kpGGhhiijik',
  '..kqsGhhiijik',
  '..kpbshGhihGik',
  '..ppkGhihGGik',
  '.kqkksGGhiik',
  '.kpknkhGbGGkk',
  '....kbbGkk');
 const clasp=ink(-5,-38,
  'nsqtvvqn',
  'ksctfqsk',
  'lcktpksck',
  'dlssscefk');
 const mantle=ink(-16,-42,
  '..........knsllsnnkkk',
  '........knlsrlllssnnsk',
  '.......knrlsssnnnnkknk',
  '......kbccnnnkqttqtsnnk',
  '.....kbeecskpqvuvtqlskk',
  '.....kccbnlccketqpcksdk',
  '....knbbnklredcbdedbbdk',
  '....kctpksdbllrccbfccek',
  '...kptqpkdbbccclcdbbbbk',
  '...kttqpkbbdeddcdbdddek',
  '..kqtppkkcbeecbeeecbbk',
  '..kvtppkksbcllllcbbcck',
  '.kqvtqpkbbcecccbcdecck',
  '.ktqqpksnbeefdedfefebck',
  'kqvqpksllceebbbbefbccdk',
  'kqtpkklrsbcbcnkksbcccak',
  'ktqpklsrldcckkkkslcddck',
  'ktpknsslcdbckslnsllccdk',
  'kpknsnlsllbsklssnkcdcbk',
  'kpsnslsrcbnnsrllnkldcck',
  'kpsnlcbdcbsnslrlnkklck',
  'knlscbedcbnsscllbknkk',
  'knlbeedbnnssccdbbk',
  'kccedkbnnckcdbsnnk',
  'kdckknkceekcbkssnk',
  'kkkk..kcdbknnkskk',
  '......kkkknnk',
  '.........kkk');
 const tail=ink(-23,-39,
  '..............kttp',
  '.............kpvqkp',
  '............kttqqpk',
  '...........kpvttpkpk',
  '..........kqtqqpqktk',
  '..........kttqpqppqk',
  '.........kqtpqpqppqk',
  '.........ktqqppqpptk',
  '........kqttpqpqppqk',
  '.......kpvtqpqpqppqtk',
  '.......ktvpppqppqpqtk',
  '......kqtqpqpqppkqpqtk',
  '.....kpvqqpqpqpppkppqk',
  '.....kttpqptqppqpqppqtk',
  '....kqtpqptqppqpqqppqtk',
  '...kptqqptqppqpqtpqpkqtk',
  '...ktpqptqpptppqtppqpqtk',
  '..kqvqqptpqttppqtpqpqptk',
  '.kpvqqptqptqppqqtppkqptk',
  '.kvqqptqptqqptqvppqpkqpk',
  'ktqqptqkqqpptqvppqpkptpk',
  'kqqptqkkqpptvvqppqpktqpk',
  'kptqkkkqpptvqqppqkpktqpk',
  'ktkkk.kpqtqqppqpk.kkqpk',
  'kk...kpqtqppqpk....kkk',
  '.....kttqqpkkk',
  '.....kqpkkk',
  '.....kkk');
 const lining=ink(-9,-32,
  'kqtqpqqttppttpk',
  'kqqtqpttqppvvqk',
  'kqtqqpttppqvtpk',
  'kttppqtpqpvvtpk',
  'kttpptqpqvttppk',
  'ktpqttqpqtqtppk',
  'kqpqtqpptqqtppk',
  'kqpqtqpqtptqppk',
  'kppqtqpqtptpppk',
  'kpqtqpqvttppppk',
  'kpqtqpqvtqpppk',
  'kqtqppttqpppk',
  'kqqpqtvqqppk',
  'kqppttqqppk',
  'kpqttqqpk',
  'kqtvqppk',
  'kpqpppk',
  'kkkkk');
 const stance=ink(-16,-25,
  '........nksllrlsllnnkk',
  '........kslrrlslsnsllskk',
  '.......knlrlllslsnsllrlsk',
  '.......knlllsssnkkksllrlsk',
  '......knsllssnk...ksslrrsk',
  '......kslrllsk.....kssllrsk',
  '......kllssnk......knsllrsk',
  '.....knsllsk........knslrsk',
  '.....knllssk........kndecbk',
  '.....kssllsk........kceecbk',
  '.....kcdecbk.........kddcck',
  '....kncedck..........kbcbck',
  '....kbddcbk..........kdbcbk',
  '....kbcbbk...........kbdcbbk',
  '...kbddcbk...........kbdecbk',
  '...knbccbk...........kcbdcbk',
  '...kbcddck............kbbcdbk',
  '...kbddcbk............kbcccbk',
  '..kbccbbk.............kddcck',
  '..kbcbdck.............kbcbbk',
  '..kdedcbk.............kbdedbk',
  '..kddcbbk.............kbcddck',
  '.kbcdbbck.............kccdeedck',
  'kbcddccck.............kbbbccdbk',
  'kkkkkkkk..............kkkkkkkkk');
 const axe=ink(-6,-8,
  '....kk...kk',
  '..kdkk..k35k',
  '..k2edk24345k',
  '..k1db323234k',
  '..k12c121324k',
  '...kdck12315k',
  '...kebkk214k',
  '...kdbk.k34k',
  '...kcbk..k4k',
  '...kdbk',
  '...kcbk',
  '...kdbk',
  '...kebk',
  '....kk');
 const other=ink(-20,-32,
  '..........kdeecbk',
  '.........keccddbk',
  '.........kbcbdck',
  '........kdcccbbk',
  '.......kbebcdck',
  '......kdecbbck',
  '.....kebbcdek',
  '.....kcdccbk',
  '....kbdbbbk',
  '....kbecbck',
  '...kkdbcck',
  '..k14qbbk',
  '..k331bkk',
  '.k43keck',
  'k521kdck',
  'k321kebk',
  '.k432kbk',
  '.k5421k',
  '..k54322k',
  '...kk5542k',
  '.....kkkk');
 const ready=ink(3,-37,
  '.kdecbk',
  'kddeddk',
  'kbccbbck',
  '.kbdeebk',
  '.kccddbk',
  '..knbdcck',
  '...kbddck',
  '...knbcckk..kncbk',
  '....kcbddeekbecbk',
  '....kbcdccbcdcbk',
  '.....kkbbdbbcbk',
  '.......kkkkkkk');
 const reach=ink(3,-38,
  '..................kk',
  '.................kdecbk',
  '...............kddcbbck',
  '............kkbebcdbck',
  '..kkkkkkkbcedbcccdkk',
  '.kdeecbdcebcbbbdkk',
  'kdbccdeccbddbbkk',
  'kceddbccbbkkk',
  '.kbcccbbkk',
  '..kkkkk');
 const turn=ink(2,-35,
  'kbbbcdk',
  'kdceecbk',
  'kdccbbdk',
  'kbcdddck',
  '.knbdcek',
  '..kbcdck',
  '...kcbbdk',
  '...kdccck',
  '....kcdeek',
  '....knbcbck',
  '.....kddbbk',
  '......kcbcck',
  '.......kbddbk',
  '........kbcek',
  '.........kcbk');
 // Rhona carries Cimri across both arms. The pose faces left in the
 // jail. Draw the passenger as seen, then reflect into Rhona's sheet.
 const cradle=(x,y,...rows)=>stitch({...dye,
  N:'#171519',S:'#252327',L:'#393435',R:'#5b5050',
  o:'#242418',w:'#404125',T:'#626235',z:'#939053',Y:'#c5ba68'
 },x,y,rows).map(([a,b,w,c])=>[-a-w,b,w,c]);
 const knees=cradle(-3,-34,
  '................kkk',
  '...............kRLNkk',
  '............kkkLLSLLNk',
  '...........kLRLSSSLLSk',
  '.........kkLRLSSNSNLLSk',
  '.......kNRLLSSNSNkNSLSNk',
  '.....kkLRLSSNSNSk.kNSLSSk',
  '...knLLRSSNNSSNk...kNSLSSk',
  '..kLSLLSSNSNkNk.....kcbddck',
  '.kSRLSSLSSNkSkk.....kdbbbbk',
  'kSLLRSLLSNNNNk.......kcbbcdk',
  'kSRLLSSSSNNNk.........kbddcck',
  'kLLLLSSLSNNk..........kbcbdck',
  'kSLSLSNNNNk............kbcbcdk',
  'kSSSNNNkk...............kcbcck',
  '.kNNkkk..................kceccckk',
  '..kk......................kdbbdeek',
  '...........................kbbbcck',
  '............................kkkkk');
 const boots=cradle(-3,-32,
  '..............kkk',
  '............kNRRLkk',
  '...........kLRLLSLSk',
  '.........kkSRLLSLRLSk',
  '........kSLRLLSSSLRLSk',
  '.......kSRLLSNNNSLLLSk',
  '......kSLLLSNNkkNSLLLSk',
  '....kkSRLLSSNNk.kNSLLSSk',
  '...kLSRLSLSNNk...kNSLSSk',
  '..kSRLLSSLSSNk...kcdeecbk',
  '.kLSLLSRLLSNk.....kdcbbck',
  'kSLLRLSLLNNk......kbcddcbk',
  'kSRLSSLSNNk........kbcbbck',
  'kSLSSSSNNk.........kdecdcbk',
  '.kSSNSNkk...........kcbccdk',
  '..kkkkk.............kbdeccbk',
  '.....................kccbbck',
  '......................kdcbbck',
  '......................kccdedcck',
  '.......................kccbdddek',
  '........................kbbbbbck',
  '.........................kkkkkk');
 const tunic=cradle(-17,-36,
  '...kkkk',
  '..kfebckk',
  '.kdeefddbk',
  '.kcbbccdcbkk',
  'kGhibbeefdbck',
  'khhhGbcddbccbkk',
  'kbGacdebbceeedckk',
  'kbcddcbcedbbcecdck',
  '.kbcdbceeccbbbcbbck',
  '..kbcbdddccbddbcdbk',
  '...kccdbbcbccceeebbk',
  '....kbddcccbcbcbcbck',
  '......kceeedcbbbbcbk',
  '.......kkbccddcbbdk',
  '.........kbcbbcccbk',
  '..........kkbccbbk',
  '............kkkkk');
 const head=cradle(-26,-42,
  '.....kkkk',
  '...kNSSLLNk',
  '..kSLRLLSSNk',
  '.kSLRLSNNhhk',
  '.kSLLSNhjijik',
  'kNLSNSGiijiik',
  'kSSSNNhiabkjk',
  'kNSNNSGhhiijk',
  'kNSNShGihhGhk',
  'kSNNSNGhijik',
  'kSNNNkGGhhk',
  'kNNNSk.kGGk',
  '.kNSk...kk',
  '.kSNk',
  'kNNk',
  'kNk',
  'kk');
 const sash=cradle(-10,-31,
  '...........YzT',
  '..........zYTww',
  '..........TzwTw',
  '.........zTTwo',
  '........zTzTww',
  '........TYTww',
  '.......wzTTzw',
  '.......TzTww',
  '......wTzzTo',
  '......ozYTww',
  '......wTzTww',
  '......oTTzo',
  '.....owTzwTo',
  '....owzTTwwo',
  '...ozYTwoww',
  '...wTTwooTw',
  '..ozTwwowT',
  '.ozYTwoow',
  'ozTTwo',
  'wTww',
  'owo',
  'oo');
 const sling=cradle(-18,-32,
  '....knsllk',
  '...kbccdedk',
  '..kbddcbcbk',
  '..kbcdecdck',
  '.kceebbbbkk',
  '.kcbbccdck',
  '.kcdebbck',
  '.kbcddcbk',
  'kkcbbbck',
  'kdbddcbk',
  'kccbdbk',
  'kebbcbk',
  'kdbcck',
  'kcbbck',
  '.kcdck',
  '.kbbak',
  '.kdeek',
  '.kGihk',
  '.khiik',
  '.khibk',
  '.kGGk',
  '..kk');
 const clasped=cradle(-14,-28,
  '.........kk.............kk',
  '.......kdek............keek',
  '......kfdckk...........kcdfkk',
  '.....kdeekdk..........kdecdeek',
  '....kfcdecak..........kedcfdbk',
  '.kkedcedcbk..........kceccedbk',
  'kdfecddcbk...........kbcbdcbck',
  'kbedbcbck.............kdcdbcck',
  '.kbddcck...............keedcbk',
  '..kccbk.................kkccdk',
  '...kkk....................kkk');
 const carry=[...tail,...lining,...stance,...mantle,...clasp,...at(knot,2,0),
  ...knees,...boots,...tunic,...head,...sash,...sling,...clasped];
 return rhonaPoses.frames=[
  [...tail,...lining,...stance,...at(axe,17,-29),...ready,...mantle,...clasp,...knot,...other],
  [...at(tail,-3,1),...lining,...stance,...at(axe,24,-35),...reach,...at(mantle,2,2),...at(clasp,2,2),...at(knot,5,2),...at(other,0,-1)],
  [...tail,...lining,...stance,...at(axe,15,-22),...turn,...mantle,...knot,...other],
  carry
 ];
}
// The Night of the Pale. J'Mal drops to one knee, searches, then
// glances across the yard at the Queen. Coordinates follow his feet.
function paleLootPoses(){
 if(paleLootPoses.frames)return paleLootPoses.frames;
 const dye={
  k:'#080709',n:'#111114',a:'#1b181a',b:'#31282a',c:'#554440',d:'#755a4c',e:'#9d7d60',f:'#c0a382',
  h:'#391815',i:'#5c271c',j:'#893e24',l:'#b36435',y:'#f6c349',
  s:'#16161a',t:'#252327',u:'#39383b',v:'#515053',w:'#746e67',m:'#9f917c',z:'#dbd0b3'
 };
 const ink=(x,y,...rows)=>stitch(dye,x,y,rows);
 const at=(rows,x,y)=>rows.map(([a,b,w,c])=>[a+x,b+y,w,c]);
 const farBoot=ink(-13,-19,
  '.....knssttuukk',
  '...kttuuuvuttskk',
  '..ksuvuutssnsnsk',
  '..ktttssnkkknk',
  '..knstsnk',
  '..kbuubak',
  '..kdcebbk',
  '..kacbbak',
  '..kbacbk',
  '..knccbkk',
  '..kcdabk',
  '..kbbcck',
  '..kacbbk',
  '.kbcbdak',
  '.kccbbbk',
  '.kdbcbbk',
  'kdcbbbak',
  'kabbbaak',
  'kkkkkkkk');
 const leg=ink(-6,-17,
  '....knssnkk',
  '...kstuuttuk',
  '..kttuvuuttk',
  '..kutvuttstsk',
  '.kttuutssstsk',
  '.ktuttstssnsk',
  'ktuttssnnsnk',
  'ktutttsnnkk',
  'ktttssnsk',
  'ksuttssnnkkk.....kk',
  'kcdvuubccdddkkk.kcbk',
  'kbeedbcdbcbbccckccbk',
  'kcutcbbaccbdcccbbbck',
  'kbucbbccbdcbccdbbdck',
  '.kcbbaaaabbbabbacbck',
  '..kkkkkkkkkkkkkkbak',
  '................kkk');
 const waist=ink(-8,-22,
  '...kbcddcbakk',
  '..kbaaaabbcdck',
  '.kccdkbcccabbck',
  'kbebkdcbbcccbak',
  'kcckcbebacddcak',
  'kddkdcbkcdcbbak',
  'kcbkceckcbcbbk',
  '.kkkcdckkbbbk',
  '...kcebkkakk',
  '..kdebk.kk',
  '..kdek',
  '.kcddk',
  '.kcck',
  '.kbk',
  '..k');
 const body=ink(-10,-34,
  '....kkkuvkk',
  '...kbcduutskk',
  '..kcdcbbnutttk',
  '.ktdbbccbnsstsk',
  '.kstdbbcdbutssk',
  'knsstduunedcbak',
  'knssttcddusttbk',
  '.kttucdbcdttsak',
  '..kttcbsbbbttnk',
  '..kseutssbddsnk',
  '...ktttstsbbcck',
  '...ksnsstttsnak',
  '...knnbcdecbcbk',
  '....kecbbabbabk',
  '.....kdcbcccbak',
  '......kkkkkkkk');
 const hair=ink(-7,-39,
  '...ksukk',
  '..kbcttsk',
  '.knsuttsnk',
  'knstsstutsk',
  'kntusnsttnk',
  '.ksnstusnssk',
  '..knsntstsk',
  '..kstnssnnsk',
  '...knsnsskk',
  '....knnkk');
 const glance=ink(-10,-44,
  '...knssnk',
  '..ksuutsnsk',
  '.kntstssnnnk',
  'kksssihijik',
  'klhijljljjik',
  '.kmhiijlhihk',
  'knshhijhyik',
  'knsizhijjjk',
  '.ksihijiiik',
  '..knihihhk',
  '...khhhkk');
 const bent=ink(-15,-39,
  '....kkssk',
  '...kssutsk',
  '..ksuttssnk',
  '.knsssnstsk',
  '.khihhiiinkk',
  '.kjjiihijllk',
  '.khhihjhik',
  'klyjljhimk',
  '.kljhhihk',
  '..kihihk',
  '...kkhk',
  '.....k');
 const brace=ink(-17,-29,
  '........knbbk',
  '.......kjihk',
  '......klijk',
  '.....kijihk',
  '....khdcbk',
  '...kdcbbk',
  '..kbbcbbk',
  '.kdbccbk',
  'kbdbbak',
  'kccbbk',
  'kbehk',
  'khijk',
  'kiihk',
  'kkhk');
 const sleeve=ink(-8,-33,
  '..knuuvk',
  '.ktuwzmuk',
  'ktmzmwvusk',
  'knvuvvutsk',
  'ktuustttsk',
  'knuttssubk',
  '.kbcddcbk',
  '.kijiihk',
  '.khjjihk',
  '.kijjhk',
  'kbijihk',
  'kcecbk',
  '.kbbk');
 const reach=ink(-31,-29,
  '...kkk',
  '..kijdekk',
  '.kiijccbdkkk',
  'kijllidccecdkkk',
  '.kjihikbccbbcdekkk',
  '..kijhkadcbccbcdecckk',
  '...kkk.kkbabcbcbdbcbek',
  '.........kkkbbaccbcdcbk',
  '............kkkcbcbcbak',
  '...............kkcbbbk',
  '.................kkkk');
 const lift=ink(-21,-28,
  '...kk',
  '..kcbkk',
  '.khjibk',
  'kijhick',
  '.kchihkk',
  '..kbdbcbkk',
  '...kcbccdekk',
  '....kcebbcdcckkkk',
  '.....kbcbccdcedcbk',
  '......kkcbbbcbddck',
  '........kkkbcccbk',
  '...........kkkkk');
 const pause=ink(-22,-33,
  '..kk..k',
  '.khik.kk',
  'khihkkihk',
  '.kjiiijhk',
  '..khjjhhk',
  '...kbbcbk',
  '...kccdek',
  '....kbccbk',
  '....kdcbck',
  '.....kcbcbk',
  '......kcccbbkk',
  '.......kdedddcbk',
  '........kcbbccbk',
  '.........kkbbbk',
  '...........kkk');
 const base=[...farBoot,...leg];
 return paleLootPoses.frames=[
  [...base,...at(brace,1,0),...at(body,2,-3),...waist,...at(hair,2,-3),...at(bent,3,-4),...at(sleeve,2,-2),...at(lift,2,-2)],
  [...base,...brace,...body,...waist,...hair,...bent,...sleeve,...lift],
  [...base,...at(brace,-3,0),...at(body,-2,2),...waist,...at(hair,-3,2),...at(bent,-3,1),...at(sleeve,-2,2),...reach],
  [...base,...at(brace,1,1),...at(body,2,-3),...waist,...at(hair,-3,-4),...glance,...at(sleeve,3,-2),...pause]
 ];
}
// The Great Mysterio. The black frock coat, high plum collar and
// silver clasps keep the proportions of Draymus's 52 px field figure.
function paleShowPoses(){
 if(paleShowPoses.frames)return paleShowPoses.frames;
 const dye={
  k:'#080609',n:'#121017',a:'#211b24',b:'#332932',c:'#564651',
  d:'#76646e',e:'#b5a69d',f:'#f2e3c6',p:'#201229',q:'#40234e',v:'#7d548f',z:'#e0afed',
  g:'#95675f',h:'#ce8e83',i:'#f3c2b3',j:'#fff3df',r:'#bb1732'
 };
 const ink=(x,y,...rows)=>stitch(dye,x,y,rows);
 const at=(rows,x,y)=>rows.map(([a,b,w,c])=>[a+x,b+y,w,c]);
 const turn=rows=>rows.map(([x,y,w,c])=>[2-x-w,y,w,c]);
 const step=ink(-2,-21,
  'knbcck',
  'kacbcnk',
  'knbbak',
  'kacbnk',
  'knbabk',
  'kndcbk',
  'kbebak',
  'kncdak',
  'kacbbk',
  'knbdak',
  'kcdeak',
  'kncbnk',
  'kncbnk',
  'kacbak',
  'kcbdbk',
  'kncbck',
  'kacbak',
  'knbbnk',
  'knaank',
  'kkkkk');
 const skirt=ink(-10,-31,
  '......knbcezzecank',
  '......kabbdvqecbnk',
  '.....knabdbeedacckk',
  '.....knaebnpnbdacabk',
  '.....kabdanqancbbcpk',
  '....knacaabebacbacbk',
  '....kabcabcfcabdack',
  '....knbcabcvcabdbnk',
  '...knadabbcecabbdak',
  '...knacacabeababcak',
  '..knadabcabaabbncbk',
  '..knababcaceababcank',
  '..kacbabcabdababdbnk',
  '.knadabacbedcbabdbnk',
  '.knacabbcccvcbbacank',
  '.kadbabncececnaacbak',
  'knacanannedednknbcbak',
  'kacabnkbcccdbbkbacdbk',
  'kdbbqpkaceecdakkpdcbk',
  'kcecqpkknabbakkpqedck',
  '.kddvpk..kkk...kveek',
  '..kvepk.........kdk',
  '...kkk...........k');
 const bib=ink(-6,-43,
  'kdkkn.....kkedk',
  'kqvck.....kdvqk',
  '.kpqcn...ndvpk',
  'kbbcbdkhgkbcbck',
  'kabdbcbiicbdeak',
  'kaabcbbefbccbak',
  '.knabcdevcdabk',
  '.knaebcvzecbak',
  '..kabecqvcdbk',
  '..kabcbdebcbk',
  '..knbcbeabdbk',
  '..knnabbcabnk',
  '..kbbcezedbbk',
  '..knadczdcnnk');
 const head=ink(-3,-52,
  '...knkk',
  '..knbbnk',
  '.knabannk',
  '.knanknnk',
  '.khjhihgk',
  '.kijjjihk',
  '.ghrjhhrg',
  '..hjjiihk',
  '..khhihk',
  '...kihk',
  '....kk');
 const bowed=ink(-6,-48,
  '.....kkkk',
  '....knbabk',
  '...knabcbnk',
  '..knaabbank',
  '.khnnnannnk',
  '.khiiinnnhk',
  '..ijihiihk',
  '..griirgk',
  '...khihk',
  '....khk');
 const flourish=ink(-24,-51,
  '..k.k',
  '.khkik',
  '.kiijk.k',
  '..kjjiihk',
  '...khiik',
  '....kccnk',
  '...kdnqvdk',
  '...keqpedck',
  '...kdvdbbcbk',
  '....kdcbbabnk',
  '....kacdnkabnk',
  '.....kcecanbbbekk',
  '.....kacdbaabdabcakk',
  '......kpcnnnaabdbcdbkk',
  '.......kqdcabbcbaceebnk',
  '........keebbnnaabcdbbk',
  '.........kcckknnbacbbak',
  '..........kk..kkcaabdk',
  '................kkbbk',
  '..................kk');
 const invite=ink(-26,-41,
  '..................kkk',
  '.................kcebnk',
  '...............kkcdbcak',
  '...k.........kkbabbebank',
  '..kik......kkabccabbcbnk',
  'khiik....kkbdbbbacbbebk',
  '.kjjiihkkecabnnbaabccnk',
  '..kijikdvcnabbnbbcbcnk',
  '...kckqebbcbaabacbkkk',
  '.....kdvbacaabdkknk',
  '......kdcbenckk..k',
  '......kacccnk',
  '.......kcebck',
  '........kckk',
  '.........k');
 const heart=ink(-2,-41,
  '.........knkk',
  '........kecbak',
  '........kcbdbak',
  '......k.knadcak',
  '...kkkihkabbebk',
  '..kihijiknaccbk',
  '.khiijhkbknabbk',
  '..kijhkpqecbcbk',
  '...kkkevdbebcak',
  '......kccbbbbak',
  '.......kdbcbank',
  '.......kncbank',
  '........kaank',
  '.........kbk',
  '..........k');
 const coat=[...step,...skirt];
 return paleShowPoses.frames=[
  [...coat,...invite,...bib,...head,...heart],
  [...coat,...flourish,...turn(flourish),...bib,...head],
  [...coat,...at(invite,-2,5),...at(bib,-1,3),...at(heart,-2,3),...at(bowed,-1,2)]
 ];
}
// Applause at the stage. Keep both profiles and use the guest's
// actual sleeve colour to cover only the lowered forearm and hands.
function paleApplause(){
 if(paleApplause.frames)return paleApplause.frames;
 function hands(left,closed){
  const dye=left?{k:'#0c0b0b',a:'#1c1b1e',b:'#343033',c:'#484747',d:'#666361',e:'#ac9175'}:
   {k:'#0b0a09',a:'#202823',b:'#303a37',c:'#424d45',d:'#766e61',e:'#b8a686'};
  Object.assign(dye,{h:'#643a2a',j:'#a46a48',i:'#d89d76',f:'#ebc49c'});
  const cuff=stitch(dye,-5,-28,[
   'bccbk',
   'bcccbk',
   'bbccck',
   'abceebk',
   'abeddchk',
   'kabedjijk',
   '.kabbbjiaak',
   '.kabcbabckk',
   '.kaabbbcakk',
   '.kbbbaccbak',
   '.kcbabcbak',
   '.kbabcbba',
   '..abbbaa']);
  const palms=stitch(dye,0,-34,closed?[
   '.........k',
   '.......kijk',
   '.......kffk',
   '......kjfik',
   '......kiijh',
   '.....kifijk',
   '....kjifijh',
   '...kjiiijhk',
   '.kkjiiijkk',
   'kjijijhk',
   'khjjhk',
   '.kkk']:[
   '...........k',
   '..........kik',
   '..........kik',
   '....k.....kik',
   '...kjk...kjjk',
   '...kik..kjihk',
   '...kijhkhjhk',
   '..kjiihhhhk',
   '.kjfihkkk',
   'kjijjk',
   'khjhk',
   '.kkk']);
  return left?[...cuff,...palms]:[...cuff,...palms].map(([x,y,w,c])=>[-x-w,y-1,w,c]);
 }
 return paleApplause.frames=[hands(true,false),hands(true,true),hands(false,false),hands(false,true)];
}
// J’Mal is conscious enough to answer Freya, but cannot yet stand.
// Keep the heels, supporting elbow and hem fixed as he lifts his head.
function templeWoundPoses(){
 if(templeWoundPoses.frames)return templeWoundPoses.frames;
 const dye={
  k:'#080709',n:'#111114',a:'#1b181a',b:'#31282a',c:'#554440',d:'#755a4c',e:'#9d7d60',f:'#c0a382',
  h:'#391815',i:'#5c271c',j:'#893e24',l:'#b36435',y:'#f6c349',
  s:'#16161a',t:'#252327',u:'#39383b',v:'#515053',w:'#746e67',m:'#9f917c',z:'#dbd0b3'
 };
 const ink=(x,y,...rows)=>stitch(dye,x,y,rows);
 const at=(rows,x,y)=>rows.map(([a,b,w,c])=>[a+x,b+y,w,c]);
 const rearLeg=ink(-4,-18,
  '..........kkk',
  '........knsutsk',
  '......knstuvvutk',
  '....knsttuvvusvtk',
  '...ksttuuvtssnutk',
  '..knstuutsnkkksukk',
  '.knstttsnkk...kdbbk',
  'knsttsnnk......kecbk',
  'knsssskk.......kdcbakk',
  '.knsnk..........kbecbk',
  '...kk............kbddak',
  '..................kcdckkk',
  '...................kdcbcdkk',
  '...................kcbdbbcbk',
  '....................knnackkk',
  '.....................kkkk');
 const boot=ink(7,-10,
  'knukk..............kk',
  'kdbcbbkk..........kcek',
  'kddcccddkbkkkk....kcdbk',
  'kbcdebcbcddcbckkkkddcbk',
  'ksbcdbbcdbbddbdddcdbcbk',
  'ktacbcbcecbccbbbccbakk',
  'kbabccccbbdabbbcbbak',
  'kkbbaabaabbbababbbak',
  '..kkkkkkkkkkkkkkkkkk');
 const thigh=ink(-5,-12,
  '.......kkkkn',
  '....knsstuutsk',
  '..knsttuvvvuutk',
  '.kttuuvvuuuttuk',
  'kttuuvuttsnuuk',
  'knstuuttssnkk',
  'ksssttssnkk',
  'ksstssnnk',
  'knsnnkk',
  '.kkk');
 const tail=ink(-18,-10,
  '........knsntttsskknn',
  '......knsttuuuvvutttsnk',
  '....knsttstttuttttssnsk',
  '..knstsstnnssstsstnnnsk',
  '.kssttstsssnksnssssttnk',
  'kttttstssssttttttssnnk',
  'kntsttttuuuttssssnnnkk',
  '.knnnnnstttssssnnnkk',
  '...kkkkkkkkkkkkkk');
 const belt=ink(-9,-12,
  '...knbcbakk',
  '..kbecbabbdk',
  '..kddcbcebck',
  '.kcbckdebdck',
  '.kbcbdcbcbadk',
  'kaceebdabcdck',
  'knbdcbaabbak',
  '.kdcbacbbkk',
  'kdbcbaakk',
  'kcbakkk',
  '.kkk');
 const coat=ink(-17,-19,
  '....knssttuk',
  '...ksuuuuustk',
  '..ksnuvvsttstkk',
  '.kntvvussnnctttk',
  'knsttcbddbtbccbk',
  'kstvkssncccdcbcck',
  'knnsttsssdcbdecck',
  '.kstuutuutcckbcak',
  '.knnssttscbcbbak',
  '..kttssncdcbbakk',
  '...knstbcbakknk',
  '...knsdcbaktknk',
  '....knnskkknnk',
  '.....kkkkkkkk');
 const elbow=ink(-23,-15,
  '........kskk',
  '.......kutuk',
  '......kutssk',
  '.....kuvtunk',
  '....kcbdcbk',
  '...kdedbck',
  '..kbddccbk',
  '.kbcdbbak',
  '.kcdbabakk',
  'kdccdbbbbckk',
  'kcdbcbcedccbk',
  'knbaabcbbiijik',
  '.kkbbakijlljik',
  '...kkkkhhhihkk');
 const shoulder=ink(-20,-19,
  '...knuuvuk',
  '..ksuwmzwtk',
  '.ksvwmwmwutk',
  'knutvvtvtuk',
  'ktuvutsstnk',
  'knstssunnk',
  '.knnnnnnk',
  '..kijihik',
  '..khjihk',
  '...khhk');
 const hair=ink(-23,-21,
  '.....kntsk',
  '....ksuuttk',
  '...knsuttsk',
  '...knststnk',
  '..knstttssk',
  '.kntsssnk',
  '.ktsntnk',
  'kstnkk',
  'knsnk',
  '.ksk',
  '..k');
 const bowed=ink(-20,-25,
  '....knnntkk',
  '...knstuussk',
  '..knsstnnnnsk',
  'kkninijiilijik',
  'klhiijljljjihk',
  '.kjhhijjjjhkk',
  '...klihikhhjk',
  '...kmiijjjllik',
  '....kihhhjjhk',
  '.....kjjihhk',
  '......khhkk');
 const raised=ink(-17,-29,
  '...knssnk',
  '..ksuutsnsk',
  '.kntstssnnnk',
  'kksssihijik',
  'klhijljljjik',
  '.kmhiijlhihk',
  'knshhijhyik',
  'knsizhijjjk',
  '.ksihijiiik',
  '..knihihhk',
  '...khhhkk');
 const rest=ink(-10,-15,
  '....kkk',
  '..knuuuk',
  '.ksvuwuvkk',
  '.kstuuuuusk',
  '..ksstutstk',
  '...ksnddecbk',
  '....kbccdccbk',
  '.....kbcdbcabkk',
  '......kbccbjljik',
  '.......knajllijk',
  '........kkijhkk',
  '..........kkk');
 const stretch=ink(-9,-17,
  '..kkttukk',
  '.ksvwmwvtk',
  'knstuvuuutkk',
  'kssttttusstk',
  '.knnnntutttukk',
  '...kkkndbcccdck',
  '......kdcdeccbbckkk',
  '.......kkbccdbbcijlik',
  '.........kkbbbcjjljik',
  '...........kkkkijhkk',
  '................kk');
 const answer=ink(-9,-25,
  '.....................kk',
  '....................kilk',
  '.................kk.kijk',
  '.................kjklljk',
  '.................kjllijik',
  '................khjljjjk',
  '...............kbcihjik',
  '..............kdecbikk',
  '.............kdecbakk',
  '.....kkk....kcdccbkk',
  '...knuuvukkdcdbbkk',
  '..ktuwzmuttbbadkk',
  '.ktmzmwvutscdkk',
  '.knvuvvutskkk',
  '.ktuustttsk',
  '..kkkntnnk');
 const lips=ink(-10,-21,'ijik','chik');
 const fold=ink(7,-11,'kssk','knnttkk','ksssstsk','nttsnnnsk');
 const low=[...fold,...rearLeg,...tail,...thigh,...boot];
 const floor=[...low,...coat,...belt,...elbow];
 const high=[...low,...at(coat,1,-2),...belt,...elbow,...at(hair,1,-2),...at(shoulder,1,-1),...raised];
 return templeWoundPoses.frames=[
  [...floor,...hair,...shoulder,...bowed,...rest],
  [...high,...at(rest,1,-1)],
  [...high,...stretch],
  [...high,...lips,...answer]
 ];
}
// The shopkeeper lets the far corner give him away. Keep the hem, belt
// and boots planted as he turns, points out the danger, or cries out.
function shopkeeperPoses(){
 if(shopkeeperPoses.frames)return shopkeeperPoses.frames;
 const dye={
  k:'#08060d',a:'#15111d',b:'#211d2a',c:'#302b3c',d:'#443e52',e:'#605770',f:'#786977',
  o:'#241317',h:'#482b21',i:'#694331',j:'#956347',m:'#c5916c',l:'#f3c5a0',
  p:'#382831',s:'#817064',t:'#b4977b',u:'#d79f51',v:'#ffe2a5'
 };
 const ink=(x,y,...rows)=>stitch(dye,x,y,rows);
 const coat=[
  ...ink(-8,-12,
    '...kkk......kkk',
    '..kikok....koihk',
    '..hillk....khhjk',
    '..kohhk....kahhk',
    '..kiohk....kokhk',
    '..khokk....khhjk',
    '..kiohk....koijk',
    '..khihk....kohhk',
    '.koihok....khiihk',
    '.kijhok....kohijik',
    'kijhok......kkhohk',
    'kkkkk.........kkk'),
  ...ink(-9,-35,
    '...koihhiohojokkk',
    '...khoakihkkookhk',
    '...khihokihhkhbak',
    '...kbokaiabkikaaak',
    '...khhksajccaaikbk',
    '...khikjbhcbbbohak',
    '..kahoajbicbbbahak',
    '..kbkaasbhkcccahok',
    '..kbbkijakodbcakkk',
    '..kcckohbobdbckak',
    '..kbcakbchhcccabk',
    '..kccahbcoikdcbbk',
    '.kcccjibcohocbcbk',
    '.kbcckobcohhcbcbk',
    '.kbbccbbcohhaccak',
    '.kbcccbcckphbkdbak',
    'kacccccbckpibadcbk',
    'kacdcccbckhjaaaack',
    'kbcdbccbckhsabbaak',
    'kbabcccbkkiskccakk',
    'kkbbdccbohjskccabk',
    '.kcbcbckhhjsiccabk',
    '.kabccebhihtshcbak',
    '.kbkabahjjtssjdkk',
    '..kakikdisiijkak',
    '..kkhkksakkkkbkk',
    '...kkk.........k'),
  ...ink(-9,-47,
    '......kbbbbkk',
    '....kaccddcbakkk',
    '...kacdcbakabcckk',
    '..kabcbbahjkbabck',
    '.kbaabbcdasbccbkk',
    '.kcccbkabhukbaack',
    'kbccabccjjkaabbcak',
    'kbbbkcccjoicabbcbk',
    'kcbcabhcbiihcaacbk',
    'kcbckadbcokbdbkcbk',
    'kbabkcbcaadcbbkbak',
    '.kkbkakabaakakack',
    '...koijjihhujihok',
    '....kkohhhikkakk')
 ];
 const arm=ink(5,-43,
   'kkk',
   'bbdk',
   'accck',
   'abbdk',
   'kbbcbk',
   '.kabck',
   '.kacdk',
   '.kbcbk',
   '..kak',
   '..khk',
   '..kik',
   '..kok',
   '..khkk',
   '..kjik',
   '..koik',
   '..kjmk',
   '...klk',
   '...khk',
   '....k');
 const fold=ink(-11,-44,
   '....kkack',
   '...kcdbak',
   '...kdccck',
   '..kcdcbbk',
   '..kcbcack',
   '..kcbbaoik',
   '.kbbcakkhjk',
   '.kcacikjmlik',
   'kbcbdohjmmiok',
   'kabcdcbijhhk',
   'kabbaccbohk',
   '.kacbabkik',
   '..kaakkhk',
   '...kk');
 const cowl=ink(-6,-56,
   '.....bb',
   '....bcdb',
   '...acddck',
   '...abcdcbk',
   '..kcccbckk',
   '..kbdbkhock',
   '.kcbahjlhok',
   '.kdbkhiijok',
   '.kcbkotmok',
   'kaabkihihkak',
   'kbcbakhjhkabk',
   'kccccaakkabck',
   '.kabcbbhhkbkk',
   '..kaabccdhjk',
   '....kkabcck');
 const turn=ink(-5,-56,
   '......bb',
   '.....bcdb',
   '....kcddck',
   '...kccddcck',
   '..kccdcbabbk',
   '..kcdcbbbkakk',
   '.kcbcdcbkhiok',
   '.kdbbdckklhk',
   'kcbcdbakhjmlk',
   'kabcdbakotjk',
   'kbabccakohjk',
   'kcbabbbakommk',
   '.kcbbaccckok',
   '..kabcccddbbk',
   '.....kabbbkk');
 const gesture=ink(5,-45,
   '..........kh....',
   '.........khjlkkk',
   '..k...kkkhjmmllmk',
   '.kckkkiijijmmmkk',
   'kbcdbdcboijkhhkk',
   'kabcbbbaokkkk',
   'abccbbakk',
   'kbacckk',
   'kbbck',
   '.kkk');
 const hand=ink(3,-48,
   '..kkk',
   '.kllmk',
   '.kmmllk',
   '..kimmlk',
   '...kijmk',
   '...khijk',
   '...koiihk',
   '...kbhhhk',
   '..kacdbck',
   '.kabbdcbk',
   'kaabbccak',
   'kacdbcbk',
   'kabbback',
   'kabackk',
   'kbbak',
   '.kkk');
 const cry=ink(-6,-56,
   '.....bb',
   '....bcdb',
   '...acddck',
   '...abcdcbk',
   '..kcccbccck',
   '..kcdabkhook',
   '.kcbaomolhk',
   '.kdbkhijhmk',
   '.kcbkookkkk',
   'kaabkohikak',
   'kbcbakijhkabk',
   'kccccaakabcck',
   '.kabcbbhhkbkk',
   '..kaabccdhjk',
   '....kkabcck');
 return shopkeeperPoses.frames=[
  [...coat,...arm,...cowl,...fold],
  [...coat,...arm,...turn,...fold],
  [...coat,...gesture,...turn,...fold],
  [...coat,...cry,...hand,...fold]
 ];
}
// Build each little pose once. One draw per frame, even on a slow browser.
function drawStoryCel(g,rows,x,y,left=false){
 const cache=drawStoryCel.cache??=new WeakMap();
 let cel=cache.get(rows);
 if(!cel){
  cel=document.createElement('canvas');
  cel.width=cel.height=64;
  drawTrim(cel.getContext('2d'),rows,1,32,64);
  cache.set(rows,cel);
 }
 g.save();g.translate(Math.round(x),Math.round(y));
 if(left)g.scale(-1,1);
 g.drawImage(cel,-32,-64);
 g.restore();
}
function drawCimri(g,u,v){
 const {frame,left}=cimriPose(u,v);
 g.save();g.fillStyle='#0a060997';
 g.fillRect(v.x-16,v.y-2,33,3);g.restore();
 drawStoryCel(g,cimriPoses()[frame],v.x,v.y,left);
}
// At Pezzack the early costume stays on, but Guapo has come empty-handed.
// The crops follow his sleeves and sash. Complete each cuff with a closed
// leather glove. Both renderers use these same three 110px-scale poses.
function pezzackPoses(){
 if(pezzackPoses.frames)return pezzackPoses.frames;
 const leather={k:'#10090a',a:'#211210',b:'#321b14',c:'#4a2a1f',d:'#633a29',e:'#935b40',f:'#c18c61'};
 const high=stitch(leather,21,-91,[
  '.....kkkkkk',
  '...kkededebk',
  '..kefececedk',
  '.kceebcccbbk',
  '.kddcdcbbaak',
  'kddbefdbbaak',
  'kcececbaaak',
  'kbddccbbbak',
  '.kbcddccbak',
  '..kabccbbak',
  '..kbcbbbaak',
  '..kbaaaaaak',
  '.kabccccbbk',
  '.kcdeeddcbk',
  'kbedddcccck',
  'kddccccbbak',
  'kaaaabbbaak',
  '...kkabbbaak',
  '......kabbbbk'
 ]);
 const reach=stitch(leather,34,-78,[
  '.kkk....kkkkk',
  'kdbak.kkedfedk',
  'bdbakbdeedcedk',
  'ddcakceeecccdk',
  'eddbkcdcddbcck',
  'cdcbkcdddbddck',
  'bccbaccccbcbak',
  'acbaabbbbbbbbk',
  'kbbaabcedcbak',
  '.kaabcccbak',
  '..kkkaaaak',
  '.....kkkk'
 ]);
 const guard=stitch(leather,24,-79,[
  '...kkkkkk',
  '..kefdeedk',
  '.kdecedceck',
  '.kccbbcccbk',
  'kdddcbbcbak',
  'kbcfedcbbaak',
  'kceccbbbaaak',
  '.kbccccbbak',
  '..kbbddcbak',
  '...kabcbbaak',
  '...kbaaabbaak',
  '..kaceeddcbak',
  '.kbeedddccbak',
  '.kddcccccbbak',
  'kccbbbbbaaaak',
  '.kaaaabbbaak',
  '..kkkabbbaak',
  '.....kkabbbak'
 ]);
 return pezzackPoses.frames=[
  {x:169,y:709,pieces:[[40,424,180,288],[220,490,57,222]],glove:high},
  {x:543,y:709,pieces:[[399,439,252,273]],glove:reach},
  {x:905,y:709,pieces:[[794,427,186,285],[980,523,42,189]],glove:guard}
 ];
}
// Let the contact read through the 62% hit cue, then return to guard.
function pezzackFrame(u){
 const a=battle?.animation;
 if(a?.actor!==u)return 2;
 if(a.type==='guard')return 0;
 if(a.type!=='attack')return 2;
 const p=reduce.matches?.55:(performance.now()-a.start)/a.duration;
 return p<.32?0:p<.74?1:2;
}
function drawPezzackGuapo(g,u,v){
 const f=pezzackPoses()[pezzackFrame(u)],pose=actionPose(u),scale=v.height/110;
 const unit=n=>Math.round(n*scale/3);
 g.save();g.imageSmoothingEnabled=false;
 g.translate(Math.round(v.x+pose.dx),Math.round(v.y+pose.dy));
 if(pose.mirror)g.scale(-1,1);
 g.globalAlpha*=u.opacity??1;
 if(u.flash>0&&!reduce.matches)g.globalAlpha*=.65;
 for(const [x,y,w,h] of f.pieces){
  const left=unit(x-f.x),top=unit(y-f.y);
  g.drawImage(art['attack-party-v1.png'],x,y,w,h,left,top,unit(x+w-f.x)-left,unit(y+h-f.y)-top);
 }
 drawTrim(g,f.glove,scale);
 g.restore();
}
// The second ranger wears a hood, the third a rust scarf and headband.
// The prisoner and the patrols elsewhere keep the plain uniform.
// Coordinates follow three 110px poses and the 76px falls.
function armoryTrim(){
 if(armoryTrim.rows)return armoryTrim.rows;
 const dye={
  k:'#100d0e',a:'#141d1b',b:'#1e2b28',c:'#293c37',d:'#3a5146',e:'#536b59',f:'#78876b',
  g:'#74462b',h:'#c08b45',i:'#f6d694',r:'#301516',s:'#57201b',t:'#782c20',v:'#9c4127',w:'#c46335'
 };
 const hood=[
  '..........kkkkkk',
  '........kkbcccbbkkk',
  '......kkbdeeddcccbbkk',
  '.....kbdfeddcdddeedabk',
  '....kbedddccbbbcddddcbk',
  '....kdcddcbbaaaabcdddbk',
  '...kceccbbaaakkkkabcddbk',
  '...kedcbaakk.....kkacdbk',
  '..kcdcbbak.........kabcbk',
  '..kdcbbak...........kabck',
  '.kccbbak.............kack',
  '.kdbbak..............kabk',
  '.kcbak...............kabk',
  'kbbbak...............kabc',
  'kcbba.................kabk',
  'kabca.................kabk',
  '.kbcbak..............kacbk',
  '.kabdcak............kabdbk',
  '..kbddbak..........kacbbk',
  '..kabedcak........kbcbbak',
  '...kacdddbak.....kbcbbak',
  '....abceddcbak..kacdbba',
  '.....abbcdddcbaabddcca',
  '.......aabcddccbcbba',
  '.........aabccbbba'
 ];
 const turned=[
  '.........kkkkkkkk',
  '.......kkbcdddccbk',
  '......kbcdeeffedcbkk',
  '.....kcdeeddccdeeddckk',
  '....kcdedccbbccddeeccbk',
  '...kcedcbbbbabbbbccddcbk',
  '...kddcbbbaaaakkkkkabccbk',
  '..kbddcbbaakk......kkabcdk',
  '..kdccbbak...........kkabk',
  '.kbcccbak...............k',
  '.kcbcbak',
  'kacdbak',
  'kbcdbak',
  'kcdcbbak',
  'kbbcdcba',
  'kaabdecbak',
  '.kabbddcbak',
  '..abccdccbak',
  '..kabceddcba',
  '...kabcddedcb',
  '....kbbcddedcbak',
  '.....aabcddccbak',
  '......aaabcccba',
  '........aabbbba',
  '...........aaa'
 ];
 const mantle=stitch(dye,-13,-89,[
  '.abc.................abc',
  '..bbdca............acdcba',
  '...bdddcb........abcddba',
  '....bcdddccbaaacdedcba',
  '.....aabccddddddcbbaa',
  '........abbccccba',
  '..........aaabba'
 ]).concat(stitch(dye,3,-87,['.kkk','khhgk','kighk','kgggk','.kkk']));
 const scarf=[
  '....................kk',
  '..ksr.............ksvvsk',
  '..ktvsrk........kstvwtsk',
  '..ksvvtssrrrksstvvtsrrk',
  '...kssvtttttvwvvsrrsttk',
  '....krsssvvvvtssrstvtsk',
  '.....krrssssrrstvvttsrrk',
  '.......krsttttvtssrrtssk',
  '.........krrrssrrktvsrrk',
  '............krrkkkssrrk'
 ];
 const ends=stitch(dye,5,-86,[
  '..rttsr',
  '.kvggrtk',
  '.khivsrk',
  '.kggttsk',
  '..ksrrrsk',
  '..kstsvsk',
  '..ktsrvsk',
  '.kstrrtsk',
  '.kttrkttsk',
  '.ksrk.krsk',
  '.krk..krsk',
  '..k...krk',
  '.......k'
 ]);
 const brow=[
  stitch(dye,-11,-105,[
   '...........rrrrrr',
   '......rrssvtvwvttsk',
   '...rrstvwvtssstrrsk',
   '..ksvtttsrrr.....rr',
   'rttsrsrr',
   'skvrk',
   '.trt',
   '.s.r'
  ]),
  stitch(dye,-10,-104,[
   '.............rrrrr',
   '...........rstvwvtsk',
   '........rsttwttssssrk',
   '......stvwttssrr',
   '....kstvssrr',
   '..rtvtsrr',
   'rstvsvsk',
   '.rrstsr',
   '.sskr',
   '.rk.r'
  ]),
  stitch(dye,-9,-103,[
   '...rrrsrr',
   '.rstvwvvtsrr',
   '.rssttvwwttsr',
   '.....rsstttvtsrk',
   '.........rrsvttsr',
   '...........rrsttssrr',
   '..............rrsstr'
  ]),
  stitch(dye,26,-26,[
   '..rsr',
   '...svs',
   '....rvt',
   '.....rvs',
   '.....rvsk',
   '......tsk',
   '......stk',
   '.....rstk',
   '.....rtsk',
   '.....rsk'
  ])
 ];
 return armoryTrim.rows=[
  [stitch(dye,-13,-110,hood).concat(mantle),stitch(dye,-14,-109,turned).concat(mantle),
   stitch(dye,17,-108,turned,true).concat(mantle),stitch(dye,-36,-22,[
    '.....kkkkkkkk',
    '...kkcddeedcbkk',
    '..kbddddccddccbk',
    '.kbdecbbabbdedcbk',
    '.kdccbaakkkbcccbka',
    'kbccbakk...kabccba',
    'kcbck.......kabcba',
    'kcbak..........acb',
    'kbbak...........ba',
    'kbbak',
    'kak'
   ]).concat(stitch(dye,-22,-21,['..abcb','..acecb','.acddb','abcbba','abbka','aakghk','..khgk','..ak','..a']))],
  [stitch(dye,-12,-90,scarf).concat(ends,brow[0]),stitch(dye,-12,-89,scarf).concat(ends,brow[1]),
   stitch(dye,-12,-88,scarf).concat(ends,brow[2]),stitch(dye,13,-21,[
    '...krrk',
    '..kstvsk',
    '.ktvssstk',
    'ksvskgsssrk',
    'krskhgrvtssrk',
    '.rk.gk.svtvtsrk',
    '.........stvvtsk',
    '..........rstsrrk',
    '...........rrsk'
   ]).concat(brow[3])]
 ];
}
// Turn the individual folds into solid strips once at startup.
function stitch(dye,x,y,rows,mirror=false){
 const spans=[];
 for(let j=0;j<rows.length;j++){
  const row=rows[j];
  for(let i=0;i<row.length;){
   let end=i+1;while(row[end]===row[i])end++;
   const colour=dye[row[i]];
   if(colour)spans.push([mirror?x-end:x+i,y+j,end-i,colour]);
   i=end;
  }
 }
 return spans;
}
// The field lineup and battle lineup share the same order. The four pirates
// have three combat falls (1 repeats for 4), but four distinct field falls.
// Keep the original knots, folds and tie ends at both display sizes.
function pirateTrim(){
 const sea=['#142024','#1a3235','#26504e','#35706b','#589085','#91b9a1','#f9d78d'];
 const gold=['#332010','#52311a','#785026','#9e7236','#bd9555','#edcb84','#fff3c9'];
 const thread=['#271416','#493033','#765143','#a67c5e','#bfa082','#e3c495','#f4dbb4'];
 const slate=['#181927','#1f2941','#334863','#4d627d','#768aa2','#adc2c2','#dcd6c1'];
 const wine=['#22181f','#452939','#6b3e54','#8a5560','#b97276','#e39b8e','#f4bd96'];
 // The idle, forward step and recovery are the same cut on both coasts.
 const ready=[-11,-106,[
  '......2221111',
  '....244433211',
  '...345544333111',
  '..3445433233211',
  '.234444433211211',
  '.334433333221111',
  '2344433322332101.......122',
  '2333333333222110.....2343321',
  '1233322222121101.231233222212',
  '012222221111101101112311...12',
  '..................120',
  '....................122',
  '.....................2342',
  '......................2332',
  '......................2132',
  '.......................1.12',
  '...........................1'
 ]];
 const step=[-10,-98,[
  '.......1122211........134432',
  '.....244443221......244321',
  '...135554443311.....3322',
  '..13554433433211....211231.2',
  '..345544322232101..2213444321',
  '.244434433322211.211134443334432',
  '.344444443332210.1212321.2333321',
  '234444433222110.1100.........1',
  '23333332222110211',
  '133333332211.211',
  '122222211111'
 ]];
 const settle=[-11,-109,[
  '.......111',
  '....233333221',
  '...24444433321',
  '..344545444321',
  '.23544333233211',
  '1344443443222111',
  '1344443333222111',
  '233343333333211.......2332',
  '123322222222110..22133342321',
  '0233333322222121..21234311232',
  '..................12.1.....12',
  '...................1121.....1',
  '....................12321....1',
  '.....................2332',
  '.....................1321',
  '......................231',
  '.........................2'
 ]];
 const supine=[28,-13,[
  '.11',
  '.2342',
  '..3444',
  '..23443',
  '...54331',
  '...44443',
  '...33433',
  '...34323',
  '...23222',
  '...22222',
  '...12220',
  '...111212342',
  '.....01212332',
  '....22443223443',
  '.....2344322101',
  '.....2332321',
  '....2.11.2432',
  '.........1431',
  '.........131'
 ]];
 const side=[-41,-15,[
  '............2332',
  '...........3444432',
  '..........133312311',
  '..........43213432',
  '....24442.2121231',
  '...444332111.1',
  '..4554431231',
  '.45543443211',
  '.45534533211',
  '3444543221.12',
  '34555323222232',
  '3444322211.2441',
  '2444321221123431',
  '24332321..12344',
  '23232221...3344',
  '1221221....3241',
  '.222122....3241',
  '..211......3221',
  '...........321',
  '...........32',
  '...........22'
 ]];
 // Pirate 4 keeps the red cloth with a faded linen stripe.
 const front=[-39,-11,['...54','....54','.....43','.....34','......3']];
 const tinyReady=[-6,-52,[
  '...3432',
  '..454331',
  '.4544312',
  '144333221...21',
  '133343321123321',
  '..........12',
  '...........131',
  '............13'
 ]];
 const tinySettle=[-5,-53,['..34332','.4544332','35443221','23443321..232','112221..122..1','..........21','...........22','...........12']];
 const tinyBack=[17,-9,['.1','..34','.3443','..344','..132','..122','..231','..211232','...233132','...2332','..12..32','......12']];
 const tinySide=[-26,-10,[
  '........4431',
  '.......43221',
  '...23312221',
  '..4434211',
  '.4543432',
  '144433122',
  '1443322.32',
  '2432342243',
  '222121.133',
  '12322...43',
  '.221....32',
  '........3',
  '.......13'
 ]];
 const reach=[18,-7,['.54','.34','..34','..34','...3']];
 function cloth(dye,pose,offset=0){
  const [x,y,rows]=pose;
  const moving=pose===ready||pose===step||pose===settle;
  if(dye===thread){
   if(moving)return stitch(dye,x,y+(pose===step?7:6),['.4....4....3','2323333222211','4555544443321']);
   if(pose===tinyReady||pose===tinySettle)return stitch(dye,x+1,y+3,['4543321']);
  }
  // A woven edge for one wrap, diagonal folds for the other.
  const lined=dye===sea||dye===slate;
  const hem=pose===step?9:8;
  const art=moving?rows.map((r,j)=>r.replace(/\d/g,(k,x)=>{
   if(x>=16)return k;
   if(lined)return j===hem?+k+2:j===hem-2&&x%6===4?5:k;
   if((x+j)%6===0)return Math.min(5,+k+1);
   return (x+j)%6===1?Math.max(0,+k-2):k;
  })):rows;
  return stitch(dye,x,y+offset,art);
 }
 const combat=(dye,rest,dy)=>[ready,step,settle].map(p=>cloth(dye,p)).concat([cloth(dye,rest,dy)]);
 const field=(dye,rest)=>[cloth(dye,tinyReady),null,cloth(dye,tinySettle),cloth(dye,rest)];
 return {
  ruins:[null,combat(sea,supine),combat(gold,side),combat(thread,front)],
  watch:[null,field(sea,tinyBack),field(gold,tinySide),field(thread,reach)],
  // Pezzack uses the same 37px fallen crop aligned to the heels.
  brigands:[null,combat(slate,supine,-19),combat(wine,side,-19)]
 };
}

// One declaration for the browser and the native atlas bake. Slots use
// original formation order, independent of which fallen poses are shared.
function costumeTrims(){
 if(costumeTrims.data)return costumeTrims.data;
 const [hood,scarf]=armoryTrim(),sea=pirateTrim();
 return costumeTrims.data={
  armory_heist:{id:'heist_ranger',turn:2,minHeight:32,slots:[null,null,null,hood,scarf]},
  western_star_pezzack_ambush:{id:'western_star_boarder',slots:sea.brigands},
  rachikan_raid:{id:'rachikan_pirate',slots:sea.ruins},
  rachikan_ruins:{id:'rachikan_pirate',world:true,slots:sea.watch}
 };
}
function drawTrim(g,trim,scale,x=0,y=0){
 if(!trim)return;
 for(const [a,b,w,colour] of trim){
  const left=Math.round(a*scale),top=Math.round(b*scale);
  g.fillStyle=colour;
  g.fillRect(x+left,y+top,Math.round((a+w)*scale)-left,Math.round((b+1)*scale)-top);
 }
}
// Pixel rows instead of blurred ellipses keep the floor crisp on the 4:3 panel.
// The native generator extracts these functions alongside the combat rules.
function combatFooting(actor, pos, current, paint, focus) {
 if (actor.opacity === 0) return;
 const ally = units.includes(actor);
 const down = (ally ? hp[actor.id] : actor.hp) === 0;
 const target = actor===focus && (ally || !down);
 const acting = ally && actor === current && !down && !battle.reveal;
 const pose = !down && battle.animation ? actionPose(actor) : null;
 const x = Math.round(pos.x+(pose?.dx||0)), y = Math.round(pos.y+(pose?.dy||0)) - (ally ? 4 : 2);
 const radius = down ? 38 : Math.min(39, Math.max(23, Math.round(pos.height * .31)));
 paint(x-radius, y-2, radius*2, 4, '#06030b', .64);
 paint(x-radius+7, y-4, radius*2-14, 8, '#050309', .44);
 paint(x-radius+16, y-5, radius*2-32, 10, '#050309', .38);
 if (!acting && !target) return;
 const edge = target ? (ally ? '#92e3c0' : '#91dbe6') : '#efbd70';
 const glow = target ? (ally ? '#37745d' : '#306b80') : '#955030';
 paint(x-radius+3, y-2, radius*2-6, 4, glow, .58);
 paint(x-radius+10, y-4, radius*2-20, 8, glow, .38);
 for (const side of [-1,1]) {
  const rim = x + side*radius;
  paint(rim-1, y-1, 3, 3, edge, .95);
  paint(rim-side*4-3, y-3, 7, 2, edge, .76);
  paint(rim-side*4-3, y+2, 7, 1, edge, 1);
  paint(rim-side*11-4, y+3, 9, 1, edge, .82);
  paint(rim-side*19-4, y+4, 9, 1, glow, .95);
 }
}

// The native generator shares these drawing functions verbatim. Keep the
// source action clock, authored spell cels and the combat RNG independent.
function spellSchool(a) {
 const id=a.actor.id;
 if(a.phaseCast)return 'phase';
 switch(a.type){
  case 'special':
   if(id==='jason')return a.maximized?'dragon':'fire';
   if(id!=='draymus')return '';
   if(battle.kind==='senara_daggers')return battle.daggerSpell==='tentacles'?'bind':'dust';
   return battle.kind==='armory_heist'?'shock':'chill';
  case 'arcaneBolt':
   if(id==='barrow_druid')return 'thorn';
   if(id==='luthon_malix'&&(a.opening||a.actor.intent?.extra))return 'inferno';
   return (id==='fex'||id==='fastness_mage')&&a.actor.intent?.extra?'storm':'bolt';
  case 'channel':return 'sun';
  case 'mend':return 'mend';
  case 'potion':return 'potion';
  case 'purge':return 'purge';
  case 'dismissal':return 'exile';
  case 'arego_domination':return 'eye';
  case 'arego_confusion':return 'daze';
  case 'balisse_flame':return 'radiance';
  case 'parnoneryx_breath':return 'breath';
  default:return '';
 }
}

// Keep every cel. The core catches fire as the travelling lights arrive.
function spellBloom(p){
 const t=Math.min(1,Math.max(0,(p-.30)/.28));
 return .12+.88*t*t*(3-2*t);
}

function spellPalette(kind){
 switch(kind){
  case 'dragon':case 'fire':case 'breath':case 'inferno':return ['#ce2b16','#ff7625','#fff494'];
  case 'radiance':case 'purge':case 'sun':case 'dust':return ['#cc6322','#ffcb55','#fffee6'];
  case 'mend':case 'potion':return ['#117965','#59e6ae','#fff9ae'];
  case 'thorn':return ['#32562b','#bbe356','#fff9ae'];
  case 'chill':return ['#2b3797','#57d9ec','#cfffff'];
  case 'shock':case 'storm':return ['#3346b0','#64c8ff','#e5ffff'];
  case 'daze':return ['#b72a40','#ff8661','#ffeea9'];
  default:return ['#622b9f','#ca88ff','#fff2ff'];
 }
}

// Light the painting behind the figures, leaving the text layer untouched.
// One bounded radial pass travels across the field and dies with the spell.
function spellLight(g,a,p,height){
 if(!a||reduce.matches||p<=0||p>=1)return;
 const kind=spellSchool(a);
 if(!kind||kind==='potion')return;
 const [deep,bright]=spellPalette(kind);
 const from=battlePosition(a.actor),to=battlePosition(a.target||a.actor);
 const f=Math.min(1,Math.max(0,(p-.27)/.35));
 const t=f*f*(3-2*f),strong=kind==='dragon'||kind==='sun'||kind==='inferno';
 const u=from.x*(1-t)+to.x*t,v=(from.y-from.height*.55)*(1-t)+(to.y-to.height*.46)*t;
 const radius=(strong?127:96)+Math.round(12*Math.sin(f*Math.PI));
 const energy=Math.min(p/.23,1,(1-p)/.32)*(a.hit?1:1-t);
 if(energy<.01)return;
 g.save();g.globalCompositeOperation='lighter';
 const glow=g.createRadialGradient(u,v,2,u,v,radius);
 glow.addColorStop(0,bright);glow.addColorStop(.48,deep+'9c');glow.addColorStop(1,deep+'00');
 g.fillStyle=glow;g.globalAlpha=energy*(strong?.71:.46);
 const left=Math.max(3,u-radius),top=Math.max(height===282?46:0,v-radius);
 g.fillRect(left,top,Math.min(637,u+radius)-left,Math.min(height,v+radius)-top);
 g.restore();
}

function spellCrown(dot,x,y,spread,alpha) {
 // Half of the helm's dragon, from the bridge of its nose to the horn.
 const mask=[
  '                    c','         c         cb','        cb         cb',
  '       cba        cba','   b   cba       cbaa','  cb  ccba     ccbaa',
  '  cbbcbaab  cccbbbaa',' ccbbaaaabcbbbbbaaa','ccbaabbbaabbbbaaaa',
  'bbaabccbaaacccbaa   c','baabcbbaaaaaaabbbccc','aabcaaaaaaaabbbbbbba',
  'cbbaaaaaccbbbbbaaaa','aabbccccbbbaaaaaa','aaaabbbbbaadddaab',
  'caaabaaaadddcaaab','cbbbaaaaccaaaabb','acbbaaabaaaabbba',
  'bacbaaaaaabcbaa','bccbaaaaabbbaa','abaabbabbbaaa',
  'baaacaabbaa','aaacbaaaaa','bbcbaacaa','cccaaaca',
  'babaaac','aaaaa c','bbbaa','aaac','  c'
 ];
 const inks={a:'#3e1123',b:'#a62416',c:'#ff8523',d:'#fffeed'};
 const unit=1.5+.92*spread;
 for(let j=0;j<mask.length;j++){
  const row=mask[j],v=y+(j-14)*unit;
  for(let i=0;i<row.length;){
   const start=i,key=row[i++];
   while(i<row.length&&row[i]===key)i++;
   if(key===' ')continue;
   const reach=unit*start,w=(i-start)*unit;
   if(!start)dot(x-w,v,w*2,unit,inks[key],alpha);
   else{
    dot(x+reach,v,w,unit,inks[key],alpha);
    dot(x-reach-w,v,w,unit,inks[key],alpha);
   }
  }
 }
}

// Return true only for effects drawn in full here. Other spells still use
// their original authored core art, in front of the casting and light pass.
function drawSpellArt(g,a,p,bottom) {
 const kind=spellSchool(a);
 if(!kind||p<0||p>=1)return false;
 const still=reduce.matches;
 const replaces=['eye','daze','exile','sun','purge','thorn','storm','inferno'].includes(kind);
 if(still){
  if(kind!=='phase'&&!replaces)return false;
  p=.62;
 }
 const from=battlePosition(a.actor),to=battlePosition(a.target||a.actor);
 const party=units.includes(a.actor),self=a.actor===a.target;
 const fire=['dragon','fire','breath','inferno'].includes(kind),royal=kind==='dragon';
 const holy=['radiance','purge','sun','dust'].includes(kind);
 const [deep,bright,core]=spellPalette(kind);
 const sat=v=>Math.max(0,Math.min(1,v)), tau=Math.PI*2;
 const top=bottom>300?Math.max(65,...battle.enemies.map(e=>{const v=battlePosition(e);return v.y-v.height;})):60;
 const bound=(v,min,max)=>Math.max(min,Math.min(max,v));
 const dx=to.x<from.x?-1:1;
 const side=dx*(to.x===from.x&&from.x>500?-1:1);
 const x=to.x,y=to.y-to.height*.55;
 const build=sat(p/.29),fade=sat((1-p)/.22);
 const charge=still?0:build*sat((.59-p)/.21);
 const arrive=sat((p-.34)/.28),contact=sat((p-.62)/.38);
 const flare=still?.67:sat((p-.45)/.17)*fade;
 const origin=actionPose(a.actor);
 const extend=sat((p-.22)/.08);
 const hand=a.actor.id==='draymus'?(-.19*(1-extend)+side*.48*extend):
  a.actor.id==='jason'?side*(.33+.16*extend):side*.21;
 const ox=bound(from.x+origin.dx+from.height*hand,9,631);
 const oy=from.y+origin.dy-from.height*(party?.74+.09*extend:.51);
 const dot=(left,t,w,h,ink,opacity=1)=>{
  if(opacity<.025)return;
  const l=Math.max(3,Math.round(left)),r=Math.min(637,Math.round(left+w));
  const b=Math.min(bottom,Math.round(t+h)),u=Math.max(top,Math.round(t));
  if(r<=l||b<=u)return;
  g.globalAlpha=sat(opacity);g.fillStyle=ink;g.fillRect(l,u,r-l,b-u);
 };
 const stroke=(ax,ay,bx,by,ink,width,alpha)=>{
  if(alpha<.025||Math.min(ay,by)<top+2||Math.max(ay,by)>bottom-2||Math.min(ax,bx)<3||Math.max(ax,bx)>637)return;
  g.strokeStyle=ink;g.lineWidth=width;g.globalAlpha=sat(alpha);
  g.beginPath();g.moveTo(Math.round(ax)+.5,Math.round(ay)+.5);g.lineTo(Math.round(bx)+.5,Math.round(by)+.5);g.stroke();
 };
 const star=(xx,yy,r,o)=>{
  const size=Math.max(1,Math.round(r));
  dot(xx-size,yy-1,size*2+1,3,bright,o*.56);
  dot(xx-1,yy-size,3,size*2+1,bright,o*.56);
  dot(xx-size*.7,yy,size*1.4+1,1,core,o);
  dot(xx,yy-size,1,size*2+1,core,o);
  dot(xx-1,yy-1,3,3,'#fffde7',o);
 };
 const glow=(xx,yy,r,ink,o)=>{
  if(still||o<.015)return;
  r=Math.min(r,yy-top,bottom-yy);
  if(r<3)return;
  const l=Math.max(3,xx-r),t=Math.max(top,yy-r),w=Math.min(637,xx+r)-l,h=Math.min(bottom,yy+r)-t;
  if(w<=0||h<=0)return;
  const ramp=g.createRadialGradient(xx,yy,0,xx,yy,r);
  ramp.addColorStop(0,ink);ramp.addColorStop(1,ink+'00');
  g.globalCompositeOperation='lighter';g.fillStyle=ramp;g.globalAlpha=sat(o);
  g.fillRect(l,t,w,h);g.globalCompositeOperation='source-over';
 };
 // Broken rings, opposed diamonds and stepping lights form a seal.
 function seal(cx,cy,rx,ry,angle,o,spokes){
  if(o<.025)return;
  const count=spokes*4;
  let prevX,prevY;
  for(let i=0;i<=count;i++){
   const theta=i*tau/count+angle,c=Math.cos(theta),s=Math.sin(theta);
   const xx=cx+rx*c,yy=cy+ry*s;
   if(i&&i%4!==1)stroke(prevX,prevY,xx,yy,bright,1,o*.78);
   if(i%4===0&&i<count){
    const r=1.18;
    stroke(cx+rx*c*.77,cy+ry*s*.77,cx+rx*c*r,cy+ry*s*r,core,2,o);
    dot(xx-1,yy-1,3,3,core,o);
   }
   prevX=xx;prevY=yy;
  }
 }
 function ward(cx,cy,r,o){
  const n=fire?5:holy?4:6,spin=(fire?1:-1)*p*1.6;
  seal(cx,cy,r,r,spin,o,n);
  for(let i=0;i<n;i++){
   const a=i*tau/n-spin,b=a+2*tau/n;
   stroke(cx+r*.81*Math.cos(a),cy+r*.81*Math.sin(a),cx+r*.81*Math.cos(b),cy+r*.81*Math.sin(b),bright,1,o*.86);
  }
 }
 g.save();
 try{
  if(kind==='phase'){
   const f=still?.72:Math.sin(Math.PI*p),cx=from.x,cy=from.y-from.height*.49;
   if(!still)glow(cx,cy,61,deep,f*.7);
   for(const dir of [-1,1]){
    for(let i=0;i<21;i++){
     const t=i/20,z=Math.sin(t*Math.PI),width=2+4*z;
     const arc=(still?1:.34+.66*f)*Math.sin(t*2.8+.15);
     const px=cx+dir*(14+25*arc),py=cy+dir*(t-.5)*89;
     dot(px-width*.5,py,width,5,deep,f*.91);
     dot(px+dir*1.5-1,py,2,5,bright,f);
     if(i%5===1)star(px+dir*3,py,3,f);
    }
    if(!still)for(let i=0;i<8;i++){
     const trail=(i*.125+p*1.3)%1;
     dot(cx+dir*(9+25*trail),cy+dir*(i*11-38),3+trail*11,1,core,f*(1-trail));
    }
   }
   return true;
  }
  if(kind==='potion'){
   for(let i=0;i<6;i++){
    const t=sat((p-.34-i*.044)/.45);
    if(t>0&&t<1)star(x+Math.sin(i*2.4)*26,y+32-t*59,2+i%3,Math.sin(t*Math.PI));
   }
   return false;
  }
  if(charge>0){
   glow(ox,oy,38+build*23,bright,charge*.54);
   if(party&&a.hit){
    seal(from.x,from.y-11,23+18*build,7,p*2.8,charge,6);
    ward(ox,oy,9+14*build,charge);
   }
   for(let i=0;i<9;i++){
    const v=(i*.22+p*2.1)%1,r=3+(1-v)*32,angle=i*2.399+p*3;
    dot(ox+Math.cos(angle)*r,oy+Math.sin(angle)*r,2,3,i%3?bright:core,charge*v);
   }
   star(ox,oy,3+7*build,charge);
  }
  // Keep enemy casts readable even when the intent panel is hidden. The
  // druid sends barbed green shafts, and the ritual caster forks lightning.
  if(!still&&(kind==='thorn'||kind==='storm'||kind==='shock')){
   if(p>.28&&p<.87){
    const fadeAway=sat((.87-p)/.2);
    const tx=a.hit?x:x+(x>320?-50:50),ty=a.hit?y:y+18;
    const ux=tx-ox,uy=ty-oy,len=Math.hypot(ux,uy)||1;
    const along=ux/len,down=uy/len;
    if(kind==='thorn'||!a.hit){
     for(let i=-2;i<=2;i++){
      const t=sat((p-.29-Math.abs(i)*.035)/.33),curl=Math.sin(t*Math.PI)*i*16;
      const xx=ox+t*ux-down*curl,yy=oy+t*uy+along*curl,alpha=Math.sin(t*Math.PI);
      const point=(d,w)=>[xx-along*d-down*w,yy-down*d+along*w];
      if(a.hit){
       stroke(...point(0,0),...point(30,0),deep,4,alpha);
       stroke(...point(0,0),...point(26,0),core,1,alpha);
       for(const s of [-1,1])stroke(...point(4,0),...point(16,s*5),bright,2,alpha);
      }
      dot(xx-2,yy-2,4,4,core,alpha);
     }
    }else{
     const lead=sat((p-.28)/.34),pulse=Math.floor(p*13);
     let prev=[ox,oy];
     for(let i=1;i<=12;i++){
      const t=i/12;
      if(t>lead)break;
      const off=i===12?0:Math.sin(i*23+pulse)*11;
      const tip=[ox+t*ux-down*off,oy+t*uy+along*off];
      stroke(...prev,...tip,deep,6,fadeAway*.62);
      stroke(...prev,...tip,bright,3,fadeAway);
      stroke(...prev,...tip,core,1,fadeAway);
      if(i%3===0)stroke(...tip,tip[0]+off*2,tip[1]+12,bright,1,fadeAway);
      prev=tip;
     }
     star(...prev,6,fadeAway);
    }
   }
  }
  if(!still&&!self&&kind!=='shock'&&kind!=='storm'&&kind!=='thorn'&&p>.34&&p<.79&&kind!=='breath'&&kind!=='radiance'){
   // The leading point reaches the receiver at the damage callback.
   // A glancing miss flies clear and breaks up without lighting the target.
   const strength=sat((.79-p)/.18),tx=a.hit?x:x+(x>320?-46:46),ty=a.hit?y:y+12;
   const travel=(v,lane)=>{
    const curve=Math.sin(v*Math.PI),curl=Math.sin(v*11+lane*2.095);
    const radius=(fire?16:10)*curve;
    return [ox+(tx-ox)*v+radius*curl,oy+(ty-oy)*v-curve*25+Math.cos(v*11+lane*2.095)*radius];
   };
   const [headX,headY]=travel(arrive,0);
   glow(headX,headY,34,bright,strength*.45);
   for(let lane=0;lane<3;lane++){
    let last;
    for(let i=0;i<15;i++){
     const t=(p-.34)/.28-i*.038;
     if(t<0||t>1)continue;
     const [u,v]=travel(t,lane),o=(1-i/16)*strength;
     if(last&&a.hit){
      stroke(...last,u,v,deep,5,o*.82);
      stroke(...last,u,v,lane?bright:core,2,o);
     }else dot(u-1,v-1,3,3,core,o);
     if(i%3===0)dot(u-2,v-3-(i%4)*2,2,3,bright,o);
     last=[u,v];
    }
   }
   if(arrive<1)star(headX,headY,6,strength);
  }
  if(!a.hit)return replaces;
  if(flare>0){
   glow(x,y,royal?116:84,bright,flare*(royal?.48:.32));
   const r=Math.sin(contact*Math.PI*.5),z=sat((p-.5)/.12);
   if(kind==='fire'||royal||kind==='breath'||kind==='inferno'){
    if((royal||kind==='inferno')&&p>=.52){
     seal(x,to.y-16,45+17*r,10+3*r,-p*2.4,flare,8);
     for(const sign of [-1,1])for(let i=0;i<4;i++){
      const h=30+50*Math.sin(p*7+i*.7)**2;
      const base=x+sign*(12+i*8);
      dot(base-3,to.y-6-h,8,h,deep,flare*.49);
      dot(base,to.y-6-h,2,h,bright,flare*.78);
      dot(base,to.y-6-h*.5,1,h*.46,core,flare);
     }
    }
    for(let i=0;i<(royal?30:17)&&p>=.52;i++){
     const a=i*2.399,d=(14+i%6*5)*(z+r);
     const xx=x+Math.cos(a)*d,yy=y+Math.sin(a)*d*.71-r*r*(14+i%4*9);
     dot(xx-1,yy,3,6-i%4,bright,flare*.84);
     dot(xx,yy+1,1,2,core,flare);
    }
   }else if(kind==='eye'||kind==='daze'){
    const open=flare*(kind==='eye'?1:.57);
    for(let i=-16;i<=16;i++){
     const h=2+open*15*(1-(i/16)**2);
     dot(x+i*2,y-h,2,h*2,deep,flare*.9);
     dot(x+i*2,y-h,2,2,core,flare);dot(x+i*2,y+h,2,2,bright,flare);
    }
    dot(x-5,y-9*open,11,18*open,bright,flare);dot(x-1,y-6*open,3,12*open,'#260f37',flare);
    star(x+3,y-3,4,flare);
    seal(x,y,41,26,p*3,flare,6);
   }else if(kind==='exile'||kind==='purge'||kind==='sun'){
    ward(x,y,26+20*arrive+10*r,flare);
    const height=56*flare;
    for(let i=-3;i<=3;i++){
     const d=i?3:7,h=height*(1-Math.abs(i)*.13);
     dot(x+i*10-d*.5,y-h,d,h*2,i?bright:core,flare*(i?.37:.72));
    }
    star(x,y,17,flare);
   }else if(kind==='mend'||kind==='radiance'){
    // A pair of feathered fans unfolds around the rising thread of light.
    for(const sign of [-1,1])for(let i=0;i<6;i++){
     const span=Math.min(1.21,(sign<0?x-4:636-x)/64);
     const base=x+sign*span*(13+i),foot=y+13-i*5-r*7;
     const tip=x+sign*span*(34+5*i+4*z),end=y+16-8*i-(4+3*i)*z-r*11;
     const midX=base*.29+tip*.71,midY=foot*.58+end*.42+4-i*.85;
     stroke(base,foot,midX,midY,deep,8,flare*.86);
     stroke(base,foot-2,midX,midY-3,bright,4,flare*.98);
     for(let j=0;j<5;j++){
      const f=j/5,l=(j+1)/5,w=8-j*1.5;
      const xx=midX+(tip-midX)*f,yy=midY+(end-midY)*f;
      const xx2=midX+(tip-midX)*l,yy2=midY+(end-midY)*l;
      stroke(xx,yy,xx2,yy2,bright,w,flare*.97);
      stroke(xx,yy-w*.34,xx2,yy2-w*.34,core,1,flare);
     }
     if(i%2===1)star(tip,end-5*r,3,flare);
    }
   }else if(kind!=='dust'&&kind!=='bind'){
    const n=kind==='thorn'?7:9;
    for(let i=0;i<n;i++){
     const angle=i*tau/n+1.25,d=(19+i%3*3)*(1+r*.71);
     const u=Math.cos(angle),v=Math.sin(angle),l=8+z*(i%3*6+7);
     const xx=x+u*d,yy=y+v*d;
     stroke(xx,yy,xx+u*l,yy+v*l,deep,5,flare);
     stroke(xx+u*4,yy+v*4,xx+u*l,yy+v*l,bright,2,flare);
     dot(xx+u*l,yy+v*l,2,2,core,flare);
     if(i%2)star(xx+u*(l+6),yy+v*(l+6),3,flare);
    }
   }
  }
  if(royal&&p>.14&&p<.52){
   const rise=sat((p-.14)/.18),a=rise*sat((.52-p)/.1);
   spellCrown(dot,x,Math.max(top+36,y-11-9*rise),rise,a);
  }
  return replaces;
 }finally{g.restore();}
}

// The contact flash peaks as the existing damage callback fires at 62%.
// Integer facets fan away from contact without consuming the encounter RNG.
function impactPixels(action, phase, from, to, paint) {
 if (!action?.hit || reduce.matches || phase < .62 || phase >= .94) return;
 if (action.type === 'arego_cloud' || action.type === 'arego_chain') return;
 const q = (phase-.62)/.32, sweep = from.x > to.x ? -1 : 1;
 const x = Math.round(to.x), y = Math.round(to.y - to.height*.55);
 const tint = action.actor.id === 'reese' && inventory.equipped.reese==='silent_sentry' ? '#86e3ff' :
  action.actor.id === 'jason' && action.type === 'special' ? '#ff9764' :
  action.actor.id === 'draymus' && action.type === 'special' ? '#9edcfa' : '#f3b360';
 if (q < .42) {
  const r = Math.ceil(8*(1-q/.42));
  paint(x-r, y-1, r*2+1, 3, tint, .95);
  paint(x-1, y-r, 3, r*2+1, '#fff5c3', 1);
  paint(x-2, y-2, 5, 5, '#fffbe6', 1);
 }
 const spread = .18 + .82*(1-(1-q)*(1-q));
 for (const [dx,dy] of [[32,-19],[12,-29],[-12,-18],[-23,6],[-8,19],[14,22],[35,7]]) {
  const sx=x+Math.round(dx*sweep*spread), sy=y+Math.round(dy*spread+9*q*q);
  paint(sx-Math.sign(dx)*sweep*2,sy-Math.sign(dy)*2,3,3,tint,(1-q)*.75);
  paint(sx,sy,q<.65?3:2,2,'#fff3bc',1-q*q);
 }
}
function paintScenePixel(x,y,w,h,color,alpha) {
 ctx.fillStyle=color;
 ctx.globalAlpha=alpha;
 ctx.fillRect(x,y,w,h);
}
// Move just the excess red in the smoky portions of the combat painting.
// The original neutral shadows and gold tracery remain in place.
function battleTint(kind){
 switch(kind){
  case 'western_star_pezzack_ambush':case 'western_star_boarding':
  case 'disruption_docks':case 'rachikan_raid':case 'bellflower_boarding':return 0x124e9e;
  case 'whisperwood_webs':case 'whisperwood_giant':case 'whisperwood_bear':
  case 'whisperwood_unicorn_assault':case 'whisperwood_glade_retreat':
  case 'barrow_scouts':case 'barrow_guardians':case 'barrow_malix':return 0x285d26;
  case 'pale_vokadus_duel':case 'dinyar_watch':case 'dinyar_parnoneryx':return 0x722ecb;
  default:return 0;
 }
}
function tintSmoke(pixels,tint){
 const tr=tint>>16,tg=(tint>>8)&255,tb=tint&255;
 for(let i=0;i<pixels.length;i+=4){
  const r=pixels[i],g=pixels[i+1],b=pixels[i+2];
  const red=r-g-Math.max(0,g-b);
  if(red<=0)continue;
  pixels[i]=r-red+((red*tr)>>8);
  pixels[i+1]=g+((red*tg)>>8);
  pixels[i+2]=Math.min(255,b+((red*tb)>>8));
 }
}
// Keep a single 640 x 368 regional variant. Hosts that deny canvas
// readback still get the original painting, without retrying each frame.
const battlePaint=new WeakMap();
function combatPainting(source,tint){
 if(!tint)return source;
 const cached=battlePaint.get(source);
 if(cached===false)return source;
 if(cached?.tint===tint)return cached.canvas;
 try{
  const canvas=cached?.canvas||document.createElement('canvas');
  canvas.width=SCREEN.width;canvas.height=battlefieldHeight();
  const g=canvas.getContext('2d',{willReadFrequently:true});
  g.imageSmoothingEnabled=false;
  g.drawImage(source,0,0,canvas.width,canvas.height);
  const image=g.getImageData(0,0,canvas.width,canvas.height);
  tintSmoke(image.data,tint);
  g.putImageData(image,0,0);
  battlePaint.set(source,{tint,canvas});
  return canvas;
 }catch{
  battlePaint.set(source,false);
  return source;
 }
}
function drawCombatBackdrop(t){
 rect(0,0,SCREEN.width,battlefieldHeight(),'#14151f');
 const source=art['combat-void-v2.png'];
 if(source){
  const tint=battleTint(battle.kind);
  if(!window.LocalLighting?.battle(ctx,tint,battlefieldHeight()))
   ctx.drawImage(combatPainting(source,tint),0,0,640,battlefieldHeight());
 }
 // A quiet combat void: translucent drifting bands, no scenery or floor grid.
 ctx.save();ctx.fillStyle='#85323d';ctx.globalAlpha=.018;
 for(let i=0;i<4;i++){const shift=reduce.matches?0:Math.sin(t*.18+i*1.7)*18;ctx.beginPath();ctx.ellipse(105+i*155+shift,78+i%2*102,165,30+i*6,-.16,0,Math.PI*2);ctx.fill();}
 ctx.globalAlpha=.11;ctx.fillStyle='#bba783';for(let i=0;i<13;i++){const drift=reduce.matches?0:t*2;const x=(i*97+33)%640,y=(i*43+drift)%battlefieldHeight();ctx.fillRect(x,y,1,i%4===0?2:1);}ctx.restore();
}
// Shared with the native atlas compiler. Each crop is its own grounded pose.
// Companions and defenders lie left of their authored feet. Groups center on their marks.
const FALLEN_COMPANY={
 src:'fallen-company-v1.png',
 frames:{
  freya:[15,82,565,190],jamal:[646,88,593,177],
  jason:[15,352,586,253],draymus:[674,370,534,231],
  guapo:[23,679,581,228],reese:[653,663,560,234],
  freyaPlate:[15,1003,603,207],viggo:[662,1005,548,212]
 }
};
const FALLEN_DEFENDERS={
 src:'fallen-defenders-v1.png',
 // Keep low, dark silhouettes readable against the combat floor.
 opacity:{false_knight:.8,rioter1:.8,rioter2:.8,whisper_spider:.8,whisper_ettercap:.8,gray_man:.8,loranReach:.8,lacallBrace:.8,barrow_druid:.8,western_star_boarder:.8,western_star_captain:.8,heist_ranger:.8,lamashtu_sentry:.8,lamashtu_adept:.8,ovinnik:.8},
 combat:{kantaria_guard:90,fastness_paladin:94,fastness_cleric:92,
  fastness_mage:88,fastness_warpriest:94,lencia:92,
  armory_bo:76,armory_dent:76,heist_ranger:76,court_rhona:92,lamashtu_sentry:94,lamashtu_adept:94,egorian_bodyguard:90,efisio:90,
  false_knight:80,rioter1:56,rioter2:64,
  whisper_spider:64,whisper_ettercap:82,
  gray_man:64,angel_bro:94,fastness_archon:66,barrow_druid:88,loranReach:90,lacallBrace:90,lacallFallen:94,
  western_star_boarder:90,western_star_captain:94,south_road_knight:68,arego_bearded_devil:94,
  deputy1:48,deputy2:66,deputy3:53,deputy4:60,jonas:78,jalila:58,bolgart:94,ovinnik:84,sethic:90},
 variants:{
  heist_ranger:['rangerCloak','rangerBelt','rangerSlump'],lamashtu_sentry:['sentryProne','sentrySupine'],
  egorian_bodyguard:['guardBack','guardFold'],
  // Both rioters wear the deputy costumes. They flee after the charge.
  rioter1:['deputy3'],rioter2:['deputy4'],
  whisper_spider:['spiderFold','spiderRoll'],whisper_ettercap:['ettercapKneel'],
  gray_man:['grayLead','graySeated','grayBowed'],
  angel_bro:['angelSeated'],fastness_archon:['archonKneeling'],barrow_druid:['druidRest'],
  western_star_boarder:['pirateProne','pirateSupine','pirateSide'],
  south_road_knight:['knightSide','knightBack','knightReach','knightKnee'],
  arego_bearded_devil:['devilSide','devilBowed']
 },
 frames:{
  fastness_paladin:[45,63,522,190],fastness_cleric:[616,77,552,176],
  fastness_mage:[34,349,529,178],fastness_warpriest:[620,318,552,193],
  oppian:[14,598,556,152],fastness_archon:[635,553,533,201],
  lencia:[38,809,520,198],kantaria_guard:[617,822,549,159],
  cimri:[49,1089,492,168],bob:[624,1070,533,184]
 }
};
// Disarmed deputies and defenders who break away from battle alive.
const SUBDUED={
 src:'subdued-v1.png',
 frames:{
  deputy1:[106,43,340,453],deputy2:[504,72,502,434],deputy3:[1064,62,391,439],
  deputy4:[29,560,451,433],jonas:[516,541,518,453],jalila:[1075,537,420,460]
 }
};
// The Archon is driven back at the summit. Keep the hood and wings raised.
const FALLEN_WARDENS={
 src:'fallen-wardens-v1.png',
 frames:{
  angelSeated:[74,217,651,442],archonKneeling:[876,191,438,458],druidRest:[1501,205,638,450]
 }
};
// The Angel Knight keeps the disguise until Freya's charge.
const ANGEL_KNIGHT_BRACED={
 src:'angel-knight-braced-v1.png',
 frames:{false_knight:[55,42,1247,1036]}
};
// The two spiders and the ettercap are seen down only during the fight.
const WHISPERWOOD_WEBS={
 src:'whisperwood-webs-grounded-v1.png',
 frames:{
  spiderFold:[96,358,560,318],spiderRoll:[795,297,571,379],ettercapKneel:[1459,270,663,406]
 }
};
// Nicolo wounds the first Gray Man. The three are beaten back and leave the lane.
// A fifth crop value sets a wider silhouette while keeping the same body scale.
const GRAY_MEN_RETREAT={
 src:'egorian-gray-men-retreat-v1.png',
 frames:{
  grayLead:[31,111,560,559],graySeated:[640,123,846,551,94],grayBowed:[1535,151,605,517,68]
 }
};
// The brothers give ground together in the hall. Lacall falls in the sanctuary.
const FALLEN_TWINS={
 src:'fallen-allamar-twins-v1.png',
 frames:{
  loranReach:[25,195,649,469],lacallBrace:[736,238,634,419],lacallFallen:[1460,404,686,254]
 }
};
const FALLEN_ROAD={
 src:'fallen-road-v1.png',
 frames:{
  knightSide:[37,134,496,227],knightBack:[630,202,530,178],
  knightReach:[47,541,535,219],knightKnee:[649,498,494,269],
  devilSide:[27,909,553,320],devilBowed:[611,932,568,299]
 }
};
const FALLEN_ARMORY={
 src:'fallen-armory-v1.png',
 frames:{armory_bo:[81,85,1101,302],armory_dent:[50,472,1139,370],rangerSlump:[44,918,1167,272]}
};
const FALLEN_SHRINE={
 src:'fallen-shrine-v1.png',
 frames:{sentryProne:[78,107,1099,264],sentrySupine:[61,479,1111,319],lamashtu_adept:[50,895,1164,331]}
};
const FALLEN_PATROL={
 src:'fallen-patrol-v1.png',
 frames:{
  sethic:[37,62,745,278],ovinnik:[879,29,599,308],
  accuser:[22,439,698,216],riley:[785,388,734,266],
  rangerCloak:[16,766,722,215],rangerBelt:[778,738,732,261]
 }
};
const FALLEN_CROSSINGS={
 src:'fallen-crossings-v1.png',
 frames:{
  western_star_captain:[9,112,489,184],bolgart:[523,83,491,208],
  court_rhona:[11,389,485,203],egorian_assailant:[520,434,494,142],
  egorian_noble:[11,712,486,177],'citizen-discharge-thrower':[520,705,503,176],
  efisio:[7,978,489,204],guardReach:[519,1016,499,151],
  guardBack:[15,1316,482,155],guardFold:[526,1295,481,183]
 }
};
// These belong to a particular story beat. No change to combat or other
// states such as the stocks, the ghast, or Joe on his feet again.
const FALLEN_FIELD={
 western_star_captain:{world:58},bolgart:{world:48},ovinnik:{world:38},
 riley:{world:41,anchorRight:true,mirror:0},accuser:{world:46},
 heist_ranger:{world:48,poses:['rangerCloak','rangerBelt']},
 // Clear the party at the bridge and the spectators below the dais.
 court_rhona:{world:52,offsets:[-52]},egorian_assailant:{world:50},egorian_noble:{world:46,dy:-11},
 egorian_bodyguard:{world:48,poses:['guardBack','guardFold','guardReach','guardBack'],mirror:3,offsets:[-23,23,12,37]},
 'citizen-discharge-thrower':{world:43},efisio:{world:54},
 sethic:{world:59,anchorRight:true},sethicAltar:{world:54,poses:['sethic'],anchorRight:true}
};
const FALLEN_ADVERSARIES={
 src:'fallen-adversaries-v1.png',
 frames:{
  senara_balisse:[42,32,712,304],vokadus:[789,79,720,270],
  manticore:[36,386,686,282],fex:[782,442,707,218],
  arego_viona:[23,739,684,254],arego_champion:[780,725,729,251]
 }
};
const FALLEN_WILDS={
 src:'fallen-wilds-v1.png',
 frames:{
  unicornFolded:[15,52,589,233],unicornExtended:[635,64,603,225],
  unicornCurled:[27,339,573,266],direBear:[635,353,603,254],
  pirateProne:[18,687,591,219],pirateSupine:[641,671,597,246],
  pirateSide:[32,980,556,227],pirateReach:[642,998,584,222]
 }
};
const FALLEN_SANCTUARY={
 src:'fallen-sanctuary-v1.png',
 frames:{
  archonSide:[48,35,546,251],archonReach:[649,69,583,212],
  archonSupine:[23,368,583,244],archonWing:[652,354,568,246],
  giantProne:[9,692,606,227],giantSide:[672,659,569,284],
  giantSupine:[24,981,586,261],sylvestra:[651,1001,581,219]
 }
};
const FALLEN_GLADE={
 src:'fallen-glade-v1.png',
 frames:{
  gladeFolded:[35,36,813,345],gladeExtended:[897,45,791,336],
  gladeCurled:[61,469,775,377],archonRest:[930,467,811,372]
 }
};
// Keep each pose tied to its place in the encounter, independent of depth sorting.
// The first three variants also fit the three-column combat atlas.
const FALLEN_ENCOUNTERS={
 senara_balisse:{poses:['senara_balisse'],world:74,combat:118},
 vokadus:{poses:['vokadus'],world:74,combat:112},
 manticore:{poses:['manticore'],world:112,combat:124},
 fex:{poses:['fex'],world:62,combat:98},
 arego_viona:{poses:['arego_viona'],world:60,combat:98},
 arego_champion:{poses:['arego_champion'],world:62,combat:104},
 whisper_unicorn:{poses:['unicornFolded','unicornExtended','unicornCurled'],
  collected:['gladeFolded','gladeExtended','gladeCurled'],world:76,combat:126,scripted:108,
  // Compensate for the shorter crop after each horn is recovered.
  recoveredWidths:[70,68,72],offsets:[0,0,0,3,-5,2]},
 rachikan_pirate:{poses:['pirateProne','pirateSupine','pirateSide','pirateReach'],world:56,combat:90},
 // Ground these silhouettes on their existing combat shadows. Lift is in
 // pixels from the cell center, shared by every variant and its readout.
 tathlum_cave_giant:{poses:['giantProne','giantSide','giantSupine'],world:80,combat:116,offsets:[-14,0,14],proneLift:25},
 darkrain_bear:{poses:['direBear'],world:92,combat:122,proneLift:26},
 ilnius_archon_statue:{poses:['archonSide','archonReach','archonSupine','archonWing','archonRest'],world:60,combat:84,mirror:4,proneLift:18},
 // Sylvestra falls away from J’Mal’s strike. Keep her feet at the same
 // tile so the path to the basin and all collision checks stay unchanged.
 ilnius_sylvestra:{poses:['sylvestra'],world:64,combat:104,proneLift:20,offsets:[28]}
};
function fallenPose(id,combat,slot=0,collected=false,scripted=false){
 const group=FALLEN_ENCOUNTERS[id]||(!combat&&FALLEN_FIELD[id]);
 const variants=combat&&FALLEN_DEFENDERS.variants[id];
 const key=variants?variants[slot]:group?.poses?(collected?group.collected:group.poses)[slot]:id;
 const sheet=[FALLEN_COMPANY,FALLEN_DEFENDERS,FALLEN_WILDS,FALLEN_SANCTUARY,FALLEN_GLADE,FALLEN_ADVERSARIES,FALLEN_PATROL,FALLEN_CROSSINGS,FALLEN_SHRINE,FALLEN_ARMORY,SUBDUED,FALLEN_ROAD,FALLEN_WARDENS,FALLEN_TWINS,GRAY_MEN_RETREAT,WHISPERWOOD_WEBS,ANGEL_KNIGHT_BRACED].find(s=>s.frames[key]);
 if(!sheet)return null;
 const [x,y,w,h,combatWidth]=sheet.frames[key];
 let width=combat?(combatWidth||FALLEN_DEFENDERS.combat[id]||80):id==='bob'?46:54;
 if(group){
  width=scripted?group.scripted:combat?group.combat:group.world;
  if(collected)width=Math.round(width*group.recoveredWidths[slot]/group.world);
 }
 return {src:sheet.src,x,y,w,h,width,height:Math.round(h*width/w)};
}
// A new sash and shaded leggings fit the folds of Cimri's 54 × 18
// rescue pose. Leave the original Chapter 6 appearance untouched.
function cimriRescueTrim(){
 if(cimriRescueTrim.rows)return cimriRescueTrim.rows;
 const dye={u:'#242418',v:'#404125',t:'#626235',z:'#939053',y:'#b8a963',s:'#272429',l:'#423d40',r:'#675b59',w:'#8f7a68'};
 const sash=stitch(dye,25,1,[
  '...ztyt.zt',
  '..tvyvu.vutt',
  '.vut......tzt',
  '...v.......vtv',
  '............tvv',
  '.tv.........v.tv',
  '.uv..........vu',
  '.tt............v.utzt',
  '.uv..............uvuv',
  '.z',
  'tv']);
 const tail=stitch(dye,19,12,[
  '.....vt',
  '....uvv',
  '...vvt',
  '.ztvtz',
  'uuvytv']);
 const trousers=stitch(dye,27,5,[
  '.....lrr',
  '....lrwrl',
  '....lrrwls',
  '....lrwl',
  '....sll',
  '.ls..sl',
  'slwrs..s',
  '.rrll',
  'llrwls',
  '.lrs',
  '.sll']);
 return cimriRescueTrim.rows=[...sash,...tail,...trousers];
}
function drawFallenPose(g,id,x,y,combat,slot=0){
 if(id==='jason'&&window.EgorianDischarge?.drawFallenJason(g,x,y,combat))return;
 const plate=id==='freya'&&window.EgorianExecution?.freyaCombat();
 const scripted=combat&&id==='whisper_unicorn'&&battle.scripted;
 const collected=id==='whisper_unicorn'&&(combat?scripted&&battle.gladeStage>=2:quest.whisperwoodThreeHorns);
 const f=fallenPose(plate?'freyaPlate':id,combat,slot,collected,scripted),im=art[f.src];
 if(!im)return;
 const group=FALLEN_ENCOUNTERS[id]||(!combat&&FALLEN_FIELD[id]);
 if(combat&&group?.proneLift)y-=group.proneLift;
 if(!combat&&group?.dy)y+=group.dy;
 if(!combat&&group?.offsets)x+=group.offsets[slot+(collected?group.poses.length:0)];
 let left=combat||(group&&!group.anchorRight)?x-f.width/2:x-f.width;
 const top=combat&&!group?y-1-f.height:y-f.height/2;
 g.save();g.imageSmoothingEnabled=false;
 const defender=combat&&FALLEN_DEFENDERS.combat[id];
 if(defender)g.globalAlpha=FALLEN_DEFENDERS.opacity[id]??2/3;
 else if(combat&&group)g.globalAlpha=(scripted||group.proneLift||FALLEN_ADVERSARIES.frames[id])?2/3:.25;
 else if(combat&&id!=='viggo')g.globalAlpha*=.95;
 if(!combat&&group?.mirror===slot){
  g.translate(Math.round(x),0);g.scale(-1,1);left=group.anchorRight?0:-f.width/2;
 }
 // Give paired defenders opposing silhouettes on either side of the hall.
 if(defender&&slot===1&&!FALLEN_DEFENDERS.variants[id]){
  g.translate(Math.round(x),0);g.scale(-1,1);left=-f.width/2;
 }else if(!combat&&(id==='kantaria_guard'||id==='fastness_paladin')&&x>320&&scene.startsWith('fastness_')){
  g.translate(Math.round(x),0);g.scale(-1,1);left=0;
 }
 g.drawImage(im,f.x,f.y,f.w,f.h,Math.round(left),Math.round(top),f.width,f.height);
 if(!combat&&id==='cimri'&&(scene==='burning_jail'||scene==='heist_aftermath')){
  drawTrim(g,cimriRescueTrim(),1,Math.round(left),Math.round(top));
 }
 g.restore();
}
function fallenCombatSlot(u,count){
 // A mixed line can have matching guards at both ends. Count only their own rank.
 if(count===2){
  let ordinal=0;
  for(const enemy of battle.enemies){
   if(enemy===u)return ordinal%2;
   if(enemy.id===u.id)ordinal++;
  }
  return 0;
 }
 const index=u.id==='tathlum_cave_giant'?quest.tathlumDuels||0:battle.enemies.indexOf(u);
 return Math.max(0,index)%count;
}
function fallenCombatId(id,kind){
 // Loran can still reach for an acolyte. Lacall returns in the sanctuary.
 if(kind==='church_hall'&&id==='twin1')return 'loranReach';
 if(kind==='church_hall'&&id==='twin2')return 'lacallBrace';
 if(kind==='church_sanctuary'&&id==='twin2')return 'lacallFallen';
 // The hallway acolytes give ground. Lencia escapes on her feet at the Court.
 if(id==='lencia'&&kind!=='fastness_gallery')return null;
 if(id==='arego_bearded_devil'&&kind!=='arego_cell_devils'&&kind!=='arego_fex_rematch')return null;
 if(id==='church_acolyte')return kind==='church_entry'||kind==='church_sanctuary'?'kantaria_guard':null;
 // The Court uses the same ranger costume as the armory.
 return id==='court_ranger'?'heist_ranger':id;
}
// A newly downed actor lands on the existing, encounter-specific fallen
// pose. Leave scripted exits, old casualties and logical slots untouched.
function fallenLanding(u,v){
 const a=battle?.animation;
 if(!a?.hit||a.target!==u||reduce.matches||!physicalStyle(a))return v;
 const p=(performance.now()-a.start)/a.duration;
 if(p<.62||p>=.91)return v;
 const t=Math.min(1,(p-.62)/.15),settle=p<.77?0:Math.sin((p-.77)*Math.PI/.14);
 return {...v,y:v.y-Math.round(10*(1-t*t)+2*settle)};
}
function drawCombatFallen(g,u,v,id=u.id,trim){
 const group=FALLEN_ENCOUNTERS[id];
 const slot=group?fallenCombatSlot(u,Math.min(3,group.poses.length)):
  FALLEN_DEFENDERS.combat[id]?fallenCombatSlot(u,FALLEN_DEFENDERS.variants[id]?.length||2):0;
 drawFallenPose(g,id,v.x,v.y,true,slot);
 if(trim){
  g.save();g.globalAlpha=FALLEN_DEFENDERS.opacity[id]??.25;
  drawTrim(g,trim,1,v.x,v.y-(group?0:1));g.restore();
 }
}
function drawTargetBrackets(t=0,target=battle.enemies[battle.target]){
 if(battle.busy||battle.scripted||!target)return;
 const mode=units.includes(target)?'ally':'enemy';
 if(mode==='enemy'&&target.hp<=0)return;
 const v=battlePosition(target),down=mode==='ally'&&hp[target.id]===0;
 // Keep the corners inside each opponent's space. The tallest solo
 // enemies leave too little room for a diamond above the nameplate.
 const count=battle.enemies.length;
 const beside=mode==='enemy'&&count===1&&v.y-v.height-35<24;
 const radius=beside?76:count>=5?38:count===4?43:48;
 const half=Math.min(mode==='ally'?43:radius,v.x-2,638-v.x),bottom=v.y+3;
 // The five-enemy plan panel reaches y=215 at small sizes. Keep the left-hand
 // brackets and diamond on the open side of that edge.
 const leftAlly=mode==='ally'&&v.x-half<230&&!down;
 const top=down?v.y-42:Math.max(leftAlly?218:0,v.y-v.height-(mode==='enemy'?2:4));
 ctx.save();ctx.strokeStyle=mode==='ally'?'#a8d8a0':'#f0ca7e';ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=2;
 if(['enemy','ally'].includes(battle.control?.mode))for(const[x,sx]of [[v.x-half,1],[v.x+half,-1]])for(const[y,sy]of [[top,1],[bottom,-1]]){ctx.beginPath();ctx.moveTo(x,y+sy*9);ctx.lineTo(x,y);ctx.lineTo(x+sx*9,y);ctx.stroke();}
 const x=beside?v.x-67:leftAlly?v.x-32:v.x,lift=reduce.matches?0:Math.round(Math.sin(t*4)*2);
 const y=(beside?v.y-v.height-20:mode==='enemy'?Math.max(10,v.y-v.height-48):leftAlly?top+17:top-13)+lift;
 ctx.beginPath();ctx.moveTo(x,y-7);ctx.lineTo(x+6,y);ctx.lineTo(x,y+7);ctx.lineTo(x-6,y);ctx.closePath();ctx.fill();ctx.strokeStyle='#352a30';ctx.lineWidth=1;ctx.stroke();ctx.restore();
}
function renderBattle(t){
 const action=battle.animation,message=action?.message;
 if(message&&$('battle-message').textContent!==message){
  showCombatMessage(message);
  if(action.title){
   const heading=(battle.scripted?action.title:'R'+battle.round)+' · '+action.performer;
   setCombatHeading(heading,battle.scripted?action.title:action.performer);
   $('battle-title').title=heading;
   // Support acts between turns. Refresh the forecast without adding a turn.
   if(!battle.scripted)paintEnemyIntent();
  }
 }
 const field=battlefieldHeight();drawCombatBackdrop(t);
 if(action)spellLight(ctx,action,CombatArt.phase(action),field);
 ctx.save();
 const current = activeUnit(),control=battle.control;
 const command=control?.mode==='commands'?$('actions').children[control.index]?.dataset.action:null;
 const focus=combatFocus(current,command);
 for (const u of battle.enemies) combatFooting(u,battlePosition(u),current,paintScenePixel,focus);
 for (const u of units) combatFooting(u,battlePosition(u),current,paintScenePixel,focus);
 ctx.restore();
 ChurchArc.drawSupport(t);window.AregoReturn?.drawSupport(ctx,t);window.NicoloArc?.drawSupport(ctx);for(const enemy of battle.enemies){const v=battlePosition(enemy),m=window.FUTURE_NPCS?.[enemy.id],f=m?.frame||window.CHAPTER_NPCS[enemy.id],scale=v.height/f.h;ctx.save();ctx.globalAlpha=enemy.hp>0?(enemy.opacity??1):.22;if(enemy.id==='celestial_wolf'){ctx.shadowColor='#dce4ff';ctx.shadowBlur=9;}if(!drawCombatIdle(ctx,enemy,v,t))ctx.drawImage(m?art[m.source]:art.npcs,f.x,f.y,f.w,f.h,v.x-f.w*scale/2,v.y-v.height+(enemy.lunge?-5:0),f.w*scale,v.height);ctx.restore();if(enemy.hp>0)healthBadge(v.x,v.y-v.height-35,battle.enemies.length>=5?76:battle.enemies.length>=3?94:108,((enemy.shortName||enemy.name)+(enemy.resolve?' (R)':'')),enemy.hp,enemy.max,focus===enemy,true,battle.script?.enemyStatus?.(enemy)||'');}

 window.IlniusFountain?.drawSupport(ctx);
 const ordered=units.map(u=>({u,v:battlePosition(u)})).sort((a,b)=>a.v.y-b.v.y);
 for(const {u,v} of ordered){if(hp[u.id]===0)drawCombatFallen(ctx,u,fallenLanding(u,v));else if(!drawCombatIdle(ctx,u,v,t))drawActor(ctx,{...u,x:v.x,y:v.y,dir:'up',step:null},v.height);healthBadge(v.x,v.y+7,88,NAMES[u.id],hp[u.id],STATS[u.id].hp,(battle.control?.mode==='ally'?battle.ally===u.id:(action?.title?action.actor:current)===u),false,battle.script?.partyStatus?.(u)||'',defenseMark(u));}
 const rigid=ChurchArc.drawParalysis(ctx,t);
 if(rigid){
  ctx.save();ctx.font='11px FolkenPixel';ctx.textAlign='center';ctx.lineWidth=3;
  ctx.strokeStyle='#120d17';ctx.fillStyle='#b4dcff';
  ctx.strokeText('PARALYZED',rigid.x,rigid.y-106);
  ctx.fillText('PARALYZED',rigid.x,rigid.y-106);ctx.restore();
 }
 renderAction();CombatArt.impact(ctx,battle.animation);drawTargetBrackets(t,focus);
 for(const f of fx){ctx.font='16px FolkenPixel';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#111';ctx.fillStyle=f.color;ctx.strokeText(f.text,f.x,f.y-(reduce.matches?0:Math.round((.9-f.life)*15)));ctx.fillText(f.text,f.x,f.y-(reduce.matches?0:Math.round((.9-f.life)*15)));}
 $('prompt').hidden=true;
 markCombatPreview(control);
}
function finishDialog(value=0){
 if(!dialogOpen||performance.now()-dialogOpenedAt<180)return;
 GameAudio.effect($('close').hidden?'confirm':'page');
 const resolve=dialogResolve;dialogResolve=null;dialogOpen=false;$('dialog').hidden=true;keys.clear();canvas.focus({preventScroll:true});if(resolve)resolve(value);
}
function run(fn){if(taskBusy||battle?.busy)return;taskBusy=true;const token=epoch;Promise.resolve().then(fn).catch(e=>{if(e!==CANCEL){console.error(e);$('status').textContent='The scene could not continue. Restart from the checkpoint.';}}).finally(()=>{if(token===epoch){taskBusy=false;if(battle?.pendingInit)beginInitiative();if(!journeyOpen)$('journey').hidden=true;updateObjective();}});}
const ROSTER=[...CORE,'bruce'];
const BIOS={
 freya:{name:'Freya Kusanagi',role:'Half-elf · Samurai',bio:'An army captain raised by an officer father. Trained in swordsmanship, horsemanship, and tactics, Freya wants to earn a reputation beyond her family name. Her Hellknight induction lies ahead.',ability:'Challenge · Focused samurai strike against one foe.'},
 jamal:{name:'J’Mal',role:'Hobgoblin · Rogue',bio:'A sharp grin and sharper blades. J’Mal exploits openings while smoke keeps the enemy guessing.',ability:'Sneak Attack · +1D6 against a foe hit this round.'},
 jason:{name:'Jason',role:'Oni-spawn tiefling · Cleric of Asmodeus',bio:'An imposing servant of the Prince of Darkness. Jason brings divine authority and fire magic to the party.',ability:'Burning Hands · Fire spell. Mending · Restore an ally.'},
 draymus:{name:'Draymus Keshaal Mortiarum',role:'Dhampir · Necromancer',bio:'Pale, patient, and fascinated by what death leaves behind. Draymus wields cold necromantic touch magic.',ability:'Chill Touch · A close-range necromantic strike.'},
 guapo:{name:'El Guapo',role:'Sailor · Swashbuckler',bio:'A seasoned blade with a dry sense of humor. El Guapo fights dirty and keeps one eye on the nearest exit.',ability:'Panache Thrust · A daring attack with his rapier.'},
 reese:{name:'Reese',role:'Strix · Ranger / Archer',bio:'A strix archer exiled from his people for excessive violence while serving in their defense force. He comes down from the mountains with armor, a bow, and basic equipment; his magical arsenal comes later.',ability:'Reese joins the party in Longacre, after the Kintargo mission.'},
 bruce:{name:'Bruce',role:'Aasimar · Monk / Dragon Disciple',bio:'Blue scales, ivory horns, black hair and luminous eyes set Bruce apart even in plain monk’s clothing. His path as a Dragon Disciple combines unchained monk training with sorcery.',ability:'Bruce joins the party after the Night of Ashes.'}
};
function drawIntroArt(c,id,face=false){
 const g=c.getContext('2d'),f=window.PARTY_FRAMES[id].frames[0];
 g.clearRect(0,0,c.width,c.height);
 g.imageSmoothingEnabled=false;
 if(face){
  const side=Math.min(f.w,Math.round(f.h*.32));
  g.drawImage(sheets[id],f.x+Math.round((f.w-side)/2),f.y,side,side,0,0,c.width,c.height);
  return;
 }
 const scale=Math.min(c.width*.77/f.w,191/f.h);
 const w=Math.round(f.w*scale),h=Math.round(f.h*scale);
 g.fillStyle='#0d0911';
 g.fillRect(57,224,78,4);
 g.fillRect(69,228,54,2);
 g.drawImage(sheets[id],f.x,f.y,f.w,f.h,Math.round((c.width-w)/2),226-h,w,h);
}
function paintIntro(){
 const id=ROSTER[introIndex],bio=BIOS[id],playable=OPENING_ROSTER.includes(id);
 drawIntroArt($('intro-art'),id);
 $('intro-name').textContent=bio.name;
 $('intro-role').textContent=bio.role;
 $('intro-bio').textContent=bio.bio;
 $('intro-ability').textContent=bio.ability;
 $('intro-art').setAttribute('aria-label',bio.name+' character sprite');
 $('intro-start').disabled=!playable;
 $('intro-start').textContent=playable?'Play as '+NAMES[id]:'Joins later';
 Array.from($('intro-roster').children).forEach((b,i)=>{
  b.setAttribute('aria-pressed',String(i===introIndex));
  b.tabIndex=i===introIndex?0:-1;
 });
}
function setIntroHelp(){
 const help=document.querySelector('.intro-help');
 help.textContent=help.dataset.hint=introHelp();
}
function labelConfirm(button,verb){
 button.dataset.verb=verb;
 button.textContent=verb+' · '+GameInput.confirmLabel();
}
function refreshInputHints(){
 // Update text in place. Repainting menus can move focus or cancel a click.
 for(const id of ['close','level-continue'])labelConfirm($(id),'Continue');
 for(const id of ['journey-continue','initiative-start']){
  const button=$(id);
  if(button.dataset.verb)labelConfirm(button,button.dataset.verb);
 }
 canvas.setAttribute('aria-label',GameInput.hint('Game world. D-pad to move and A to interact.','Game world. Use arrow keys or WASD to move and E to interact.'));
 const help=document.querySelector('.intro-help');
 if(help.dataset.hint&&help.dataset.hint===help.textContent)setIntroHelp();
 if(!battle||battle.busy||battle.reveal)return;
 const actor=activeUnit(),preview=combatTargetInfo(battle.control,actor);
 if(preview)showTargetHeading(preview);
 else if(actor)showTurnHeading(actor,battle.script?.command());
}
function showIntro(){
 introOpen=true;
 document.body.classList.add('is-intro');
 setIntroHelp();
 canvas.height=SCREEN.height;
 ctx.imageSmoothingEnabled=false;
 $('intro').hidden=false;
 $('intro-resume').hidden=!readSave();
 $('intro-roster').replaceChildren();
 ROSTER.forEach((id,i)=>{
  const b=document.createElement('button'),c=document.createElement('canvas'),name=document.createElement('span');
  c.width=c.height=64;
  drawIntroArt(c,id,true);
  name.textContent=NAMES[id]||BIOS[id].name;
  b.append(c,name);
  b.setAttribute('aria-label',BIOS[id].name+(OPENING_ROSTER.includes(id)?'':', joins later'));
  if(!OPENING_ROSTER.includes(id)){
   const tag=document.createElement('small');
   tag.textContent='Later';
   b.append(tag);
  }
  b.onclick=()=>{introIndex=i;paintIntro();};
  $('intro-roster').append(b);
 });
 introIndex=OPENING_ROSTER.includes(lead)?ROSTER.indexOf(lead):0;
 paintIntro();
 const selected=$('intro-start').disabled?$('intro-roster').children[introIndex]:$('intro-start');
 selected.focus({preventScroll:true});
}
function reset(resume=false,selected=null,rallyKind=null,retry=false,pending=null){
 if(campaignLoading)return;
 let saved=resume?(pending||readSave(retry?"retry":"prepare")):null;
 if(resume&&!saved){
  if(retry)return retryUnavailable();
  $('save-file-status').textContent='No readable checkpoint. Load a slot or import a save.';
  return;
 }
 const stage=artStage(saved);
 const selecting=!resume&&!selected;
 if(!hasCampaignArt(stage,saved)&&!(selecting&&selectionReady)){
  return prepareCampaign(stage,selecting,resume&&introOpen,saved).then(loaded=>{
   if(loaded)return reset(resume,selected,rallyKind,retry,retry?null:saved);
   if(retry)return retryUnavailable();
  });
 }
 // Failed or cancelled artwork must not grant this tab the right to overwrite another save.
 if(resume&&!retry){
  saved=SaveFiles.latest('continue',saved.checkpointBytes);
  if(!saved){
   const message='Checkpoint changed or unavailable. Please try loading again.';
   $('save-file-status').textContent=message;
   if(introOpen){
    TitleScreen.show(true);
    $('title-detail').hidden=false;
    $('title-detail').textContent=message;
   }
   return;
  }
 }
 if(!resume&&selected&&!TitleScreen.confirmStart())return;
 if(!resume&&selected&&readSave()){
  try{
   const previous=readSave('new');
   if(!previous){document.querySelector('.intro-help').textContent='Continue to export this save, then reload the tab.';return;}
   localStorage.setItem(SAVE+'-before-import',JSON.stringify(previous));
   $('save-restore').hidden=false;
  }catch{
   document.querySelector('.intro-help').textContent='New game cancelled. Free browser storage to keep your previous save.';
   return;
  }
 }
 TitleScreen.hide();Handheld.close();
 citizenCache.clear();
 epoch++;$('initiative-reveal').hidden=true;cancelJourney();cancelLevel();briefingOpen=false;$('dice-panel').hidden=true;$('dice-panel').classList.remove('rolling');clearDialog();battle=null;$('combat-log').replaceChildren();showCombatMessage('');taskBusy=false;fx=[];path=[];keys.clear();$('battle').hidden=true;$('character').disabled=false;syncBattleView();
 if(!resume&&!selected){showIntro();return;}
 replayingSection=!!saved?.sectionReplay;
 introOpen=false;$('intro').hidden=true;document.body.classList.remove('is-intro');canvas.height=SCREEN.height;ctx.imageSmoothingEnabled=false;
 quest=saved?.quest||{briefed:false,ropeCut:false,bell:false,victory:false,scimitar:false,planted:false,burned:false,done:false};
 progression=saved?.progression||Progression.fresh();inventory=saved?.inventory||Inventory.fresh();applyProgression();
 hp=saved?.hp||Object.fromEntries(CORE.map(id=>[id,STATS[id].hp]));uses=saved?.uses||Object.fromEntries(CORE.map(id=>[id,0]));potions=saved?.potions??2;mendUses=saved?.mendUses??2;lead=saved?.lead||selected||'freya';$('character').value=lead;
 $('save-file-status').textContent='';
 const next=saved?.scene||'street',spawn=scenes[next].spawn||[312,next==='street'?248:next==='tavern'?280:312];setScene(next,saved?.position?.x??spawn[0],saved?.position?.y??spawn[1]);window.NextChapter.syncRoster();
 if(rallyKind)rallyParty(rallyKind,saved);
 canvas.focus({preventScroll:true});
 window.scrollTo(0,0);
 if(!saved||quest.briefed===false)run(deliverOpeningMission);else if(quest.burned&&!quest.done)run(finishTempleEscape);
}
$('intro-start').onclick=()=>{const id=ROSTER[introIndex];if(OPENING_ROSTER.includes(id))reset(false,id);};$('intro-resume').onclick=()=>reset(true);
$('intro-back').onclick=()=>{if(!TitleScreen.backFromSelection())TitleScreen.show(true);};
function drawQuestgiver(id,x,y,height=150,dir='front'){const model=window.QUESTGIVER_MODELS[id],f=model.frames[dir==='back'?2:dir==='right'||dir==='left'?1:0],scale=height/f.h;ctx.save();ctx.translate(x,y);if(dir==='left')ctx.scale(-1,1);ctx.drawImage(art[id],f.x,f.y,f.w,f.h,-f.w*scale/2,-height,f.w*scale,height);ctx.restore();}
function renderBriefing(t){
 // An interpreted clergy chamber. The exact briefing room is not recorded.
 ctx.drawImage(art.briefingRoom,0,-SCREEN.mapTop,SCREEN.width,SCREEN.height);
 rect(0,-SCREEN.mapTop,640,78,'#0e0a14df');
 rect(0,36,640,2,'#91643b');
 if(!reduce.matches){ctx.save();ctx.globalAlpha=.02+.012*Math.sin(t*2.3);ctx.fillStyle='#db9c58';ctx.fillRect(0,80,640,220);ctx.restore();}
 ctx.textAlign='center';ctx.font='17px FolkenPixel';ctx.fillStyle='#ffda92';
 ctx.fillText('KINTARGO · THE MISSION ORDERS',320,-7);
 ctx.font='12px FolkenPixel';ctx.fillStyle='#e2d4be';
 ctx.fillText('ASMODEAN CLERGY · CAPTAIN FREYA’S COMPANY',320,18);
 const cast=[['corrine',174],['freya',382],['jason',478]];
 for(const [id,x] of cast){
  rect(x-33,211,66,5,'#0d0810aa');
  rect(x-22,216,44,2,'#0d0810aa');
  if(id==='corrine')drawQuestgiver(id,x,214,155,'right');
  else drawActor(ctx,{id,x,y:214,dir:'left',step:null},150);
  const active=dialogOpen&&$('speaker').textContent===NAMES[id];
  const label=id.toUpperCase(),width=label.length*9+12,left=x-Math.floor(width/2);
  rect(left,221,width,21,active?'#e0bc74':'#795639');
  rect(left+1,222,width-2,19,active?'#50212b':'#13101bed');
  ctx.font='12px FolkenPixel';ctx.fillStyle=active?'#ffe394':'#f3e6d4';
  ctx.fillText(label,x,236);
 }
 $('prompt').hidden=true;
}
function drawBellRope(){
 if(scene!=='tavern')return;
 const x=point('rope').x;
 // Canvas-native overlay stays aligned to the existing interaction on the replacement map.
 rect(x-6,44,12,3,'#2c1d16');rect(x-4,47,8,8,'#b68a43');rect(x-7,55,14,3,'#dfb66b');rect(x-1,58,2,3,'#e3c38a');
 const end=quest.ropeCut?77:112;
 for(let y=61;y<end;y++){rect(x-1,y,2,1,y%4<2?'#e4c89b':'#9e7850');if(y%4===0)rect(x+1,y,1,2,'#563b27');}
 if(quest.ropeCut){rect(x-3,77,1,3,'#e4c89b');rect(x+2,76,1,4,'#ae8655');}
 else{rect(x-3,111,6,2,'#e4c89b');rect(x-4,113,2,5,'#c29d66');rect(x+2,113,2,5,'#c29d66');rect(x-2,117,4,2,'#e4c89b');}
}
async function deliverOpeningMission(){briefingOpen=true;keys.clear();path=[];
 await say('Chronicle','Martial law grips Kintargo. Its lord-mayor has disappeared, and Barzillai Thrune has taken command. Three days after his arrival, a covert operation is assigned to Captain Freya Kusanagi.');
 await say('Chronicle','Raised among soldiers by her officer father, Freya learned riding, swordsmanship, tactics, and leadership long before officer school. Family connections brought her the Kintargo and Longacre assignments. Success must be her own.');
 await say('corrine','There is a secret temple to Sarenrae beneath Shensen’s Silver Star music shop. The Asmodean clergy requires it dismantled. Carry out the operation quietly.');
 await say('freya','Understood. Jason and I will lead the operation together. We confirm the temple, remove its defenders, and dismantle its protections.');
 await say('jason','Shensen is the famous actress who owns the shop. She is not expected to be home. Beneath it, Viggo, the Dawnflower Swordmaster, guards the shrine.');
 await say('Chronicle','Freya, Jason, J’Mal, Draymus, and El Guapo form the company for this operation under the Asmodean banner. Jason serves Asmodeus as a cleric; the others bring steel, stealth, necromancy, and a sailor’s experience.');
 await say('freya','We leave misleading evidence behind. Take Viggo’s scimitar and put a rapier in its place.');
 await say('jason','Then we dismantle the sacred protections. Nothing below the shop is to remain.');
 await say('Chronicle','Their strike coincides with other operations across Kintargo on what becomes known as the Night of Ashes. Beyond Kintargo, Freya’s next assignment is to work against the rebellion in Longacre, under Archbaron Darellus Fex.');
 briefingOpen=false;quest.briefed=true;await journeyCard('Kintargo · Night of Ashes','Corrine’s mission: dismantle the hidden temple of Sarenrae beneath the Silver Star. Enter the shop, find the cellar, and carry out the covert operation.',undefined,null,{locationCard:true});save();}

function applyProgression(){for(const id of CORE){STATS[id]=Inventory.stats(Progression.stats(BASE_STATS[id],id,progression.levels[id]),inventory,id,quest);SPECIAL[id]=Inventory.skill(Progression.skill(BASE_SPECIAL[id],progression.levels[id],id),id,quest);if(['freya','jamal','reese'].includes(id))SPECIAL[id].dmg[1]=STATS[id].dmg[1];WEAPONS[id]=Inventory.weapon(inventory,id).name;ATTACKS[id]=Inventory.weapon(inventory,id).verb;}}
function cancelLevel(){const resolve=levelResolve;levelResolve=null;levelOpen=false;document.body.classList.remove('is-level');$('level-up').hidden=true;if(resolve)resolve();}
$('level-continue').onclick=()=>{const resolve=levelResolve;levelResolve=null;if(resolve)resolve();};
async function awardSermonMilestone(){
 if(progression.milestones.includes(Progression.milestone))return false;
 $('journey').hidden=true;
 const token=epoch;progression.milestones.push(Progression.milestone);for(const id of Progression.members)progression.levels[id]=2;applyProgression();
 for(const id of Progression.members){hp[id]=STATS[id].hp;uses[id]=0;}mendUses=2;save();paintParty();levelOpen=true;document.body.classList.add('is-level');canvas.height=SCREEN.height;ctx.imageSmoothingEnabled=false;keys.clear();path=[];$('dice-panel').hidden=true;$('level-rows').replaceChildren();
 for(const id of Progression.members){const row=document.createElement('div'),name=document.createElement('strong'),detail=document.createElement('div'),skill=document.createElement('small');row.className='level-row';name.textContent=NAMES[id]+' · Lv 2';detail.textContent='HP '+BASE_STATS[id].hp+' → '+STATS[id].hp+' · Hit +'+BASE_STATS[id].atk+' → +'+STATS[id].atk;skill.textContent=SPECIAL[id].name+' '+BASE_SPECIAL[id].uses+' → '+SPECIAL[id].uses+' uses';detail.append(skill);row.append(name,detail);$('level-rows').append(row);}
 $('level-up').hidden=false;$('level-continue').focus();await new Promise(resolve=>levelResolve=resolve);if(token!==epoch)throw CANCEL;$('level-up').hidden=true;levelOpen=false;document.body.classList.remove('is-level');canvas.height=SCREEN.height;ctx.imageSmoothingEnabled=false;keys.clear();canvas.focus();save();return true;
}
function readSave(source){return SaveFiles.latest(source);}
// Later Ash House interactions are exposed only by their chapter’s gated points() handler.
function storyPointAvailable(p){
 if(['western_star','western_star_corentyn','western_star_pezzack','remesiana'].includes(scene))return p.id===NextChapter.target()?.id;
 const completed={supplies:'supplied',cimri:'metCimri',guapoDeparture:'guapoAway',scout:'scouted',owner:'ownerDeal',payroll:'payroll',rest:'rested',bathStairs:'spiritCalmed',sermon:'sermonDispersed',noticeDecree:'noticePosted',tavernDecree:'tavernPosted',gateDecree:'gatePosted',jailDecree:'rhonaDismissed'};
 if(completed[p.id]&&quest[completed[p.id]])return false;
 if(['noticeDecree','tavernDecree','gateDecree','jailDecree'].includes(p.id)&&!quest.decreesIssued)return false;
 if(p.id==='tornDecree')return !!quest.deputiesReported&&!quest.tavernNoticeTorn&&!quest.compactSworn;
 if(p.id==='manorRoad')return !!quest.deputiesReported&&!!(quest.tavernNoticeTorn||quest.compactSworn);
 if(p.id==='manorGreeting')return !quest.manorWelcomed;
 if(p.id==='manorOffice')return !!quest.manorWelcomed;
 if(['jailCells','rileyQuestion','hospiceRoad','hillRoad','bolgartStocks','lastReport'].includes(p.id))return !!quest.chapter4;
 if(p.id==='lastStandRoad')return !!quest.chapter3Complete;
 return true;
}
function visiblePoints(){return storyPoints().concat(window.PresentationPolish?.captivePoints()||[]);}
function storyPoints(){const cover=window.BarleybridgeScout?.points()||window.IlniusFountain?.points()||window.DinyarRecon?.points()||window.MolthuneCoffin?.points()||window.SkadiParley?.points()||window.DarkRain?.points()||window.TathlumHunt?.points()||window.Menador?.points()||window.BarrowCovenant?.points()||window.BarrowTrail?.points()||window.VyreWish?.points()||window.SethicMansion?.points()||window.BellflowerBarn?.points()||window.BellflowerBarge?.points()||window.Pezzack?.points()||window.Rachikan?.points()||window.Ballerina?.points()||window.HinjiTavern?.points()||window.Belde?.points()||window.PaleBall?.points()||window.NicoloArc?.points()||window.SethicLedgers?.points()||window.SethicFarm?.points()||window.EgorianFeud?.points()||window.EgorianSting?.points()||window.EfisioArc?.points()||window.Hinji?.points()||window.Westcrown?.points()||window.RemesianaMarket?.points()||window.EgorianFountain?.points()||window.EgorianDischarge?.points()||window.AregoExit?.points()||window.AregoReturn?.points()||window.AregoAmbush?.points()||window.InfernoGate?.points()||window.FortArego?.points()||window.SenaraGraveyard?.points()||window.SenaraWagon?.points()||window.WhisperwoodGlade?.points()||window.WhisperwoodCamp?.points()||window.SenaraCitadel?.points()||window.SenaraDaggers?.points()||window.SenaraCover?.points();if(cover)return cover;const senara=window.SenaraArrival?.points();if(senara)return senara;const excruciation=window.EgorianExecution?.points();if(excruciation)return excruciation;const mort=window.EgorianMort?.points();if(mort)return mort;const trial=window.EgorianTrial?.points();if(trial)return trial;const night=window.EgorianNight?.points();if(night)return night;const egorian=window.EgorianArrival?.points();if(egorian)return egorian;const road=window.SouthRoad?.points();if(road)return road;const aftermath=window.KantariaAftermath?.points();if(aftermath)return aftermath;const fastness=window.FastnessArc?.points();if(fastness)return fastness;const fourteenth=window.SupplyArc?.points();if(fourteenth)return fourteenth;const thirteenth=window.CovertArc?.points();if(thirteenth)return thirteenth;const twelfth=DisruptionArc.points();if(twelfth)return twelfth;const eleventh=KantariaArc.points();if(eleventh)return eleventh;const tenth=CourtArc.points();if(tenth)return tenth;const ninth=FortArc.points();if(ninth)return ninth;const eighth=ArmoryArc.points();if(eighth)return eighth;const seventh=ChurchArc.points();if(seventh)return seventh;const sixth=PoliticalMovement.points();if(sixth)return sixth;const fifth=DebtsRumors.points();if(fifth)return fifth;if(quest.chapter3Complete&&!quest.chapter4)return [point('lastStandRoad')].filter(Boolean);const fourth=LastStand.points();if(fourth)return fourth.concat(townsfolk().map(u=>({id:u.id,x:u.x,y:u.y,label:'Speak to townsfolk'})));if(scene==='tannery')return [NextChapter.target()];if(quest.chapter2Complete&&!quest.chapter3)return [{id:'chapterThree',x:328,y:160,label:'Continue to Chapter Three'}];if(quest.done&&!quest.chapter2)return [{id:'nextChapter',x:608,y:184,label:'Continue to Chapter Two'}];return scenes[scene].points.filter(p=>storyPointAvailable(p)&&!['debtsRoad','movementRoad','feyReport','churchStandRoad','watchRoad'].includes(p.id)&&(p.id!=='longacreRoad'||quest.chapter3)&&!(quest.burned&&scene==='tavern'&&p.id==='stairs')&&!(quest.victory&&scene==='temple'&&p.id==='altar')) .concat(scene==='temple'&&quest.victory?[{id:'aftermath',x:312,y:120,label:!quest.scimitar?'Take Viggo’s scimitar':!quest.planted?'Plant the rapier':'Burn the temple'}]:[]).concat(townsfolk().map(u=>({id:u.id,x:u.x,y:u.y,label:'Speak to a townsfolk'})));}
function nearPoint(x=units[0]?.step?.tx??units[0]?.x,y=units[0]?.step?.ty??units[0]?.y){
 if(!units[0])return null;
 let chosen=null,best=INTERACTION_RADIUS;
 for(const p of visiblePoints()){
  // Riley’s optional chat follows the story points. Keep his clue in reach.
  if (p.id === 'rileyBanter' && chosen?.id === 'hillSearch') continue;
  const distance=interactionDistance(x,y,p);
  if(distance<best){best=distance;chosen=p;}
 }
 return chosen;
}
function interactionDistance(x,y,p){
 // The altar marker is above Viggo's head. As on Miyoo, measure from his feet.
 if(p.id==='altar'&&scene==='temple'&&!quest.victory)return Math.hypot(x-312,y-136);
 return Math.hypot(x-p.x,y-p.y);
}
const FIELD_SPEAKERS={
  smearReport: 'ingoe', visitAccuser: 'accuser', heistWarning: 'gerya',
  missingRemains: 'loyal_deputy', allamarFight: 'allamar',
  assassinBoon: 'mantis_master', churchConfront: 'allamar',
  cimriAccount: 'cimri', executionOrders: 'fex', arrestBo: 'bo_gramel',
  doctorTalk: 'gerya', ingoeTalk: 'ingoe', sermon: 'allamar',
  razelago: 'razelago', fexAudience: 'fex', jailDecree: 'rhona',
  owner: 'owner', cimri: 'cimri', guard: 'guard', barkeep: 'cultist', hillSearch: 'riley',
  altar: 'viggo', supplies: 'farmer', courtDebrief: 'fex',
  uskwoodBriefing: 'loredana', guildEntry: 'guild_clerk',
  corrineArrival: 'corrine', supplyBrief: 'corrine', supplyReport: 'corrine',
  fastnessOppianCapture: 'oppian', kantariaMayor: 'linton',
  uskwoodDeed: 'loredana', kantariaGifts: 'razelago',
  egorianHandover: 'guard', sewerRendezvous: 'jamal',
};
// Facing during a conversation is presentation only. Some encounters reuse
// the arrival direction when rebuilding the formation after battle.
const fieldTurns=new Map(),lineTurns=new Map();
// Hide only the marker for the person being addressed. Other destinations
// remain useful during a conversation, including multi-stop objectives.
const speakerMarker={id:null,leader:null};
// A cached chapter six script still supplies the square pose under its original name.
function politicalPose(unit){
 return (PoliticalMovement.fieldPose||PoliticalMovement.executionPose)(unit);
}
function showFieldMarker(p){
 // Scripted action owns the field between lines. During dialogue keep
 // other destinations visible, except during the staged rides and gate ambush.
 if(!dialogOpen&&taskBusy)return false;
 if(p.id==='bolgartStocks'&&LastStand.mountedFinish()||p.id==='executionStart'&&PoliticalMovement.mountedCharge?.())return false;
 if(p.id==='gateDisturbance'&&PoliticalMovement.gateActive?.())return false;
 return !dialogOpen||p.id!==speakerMarker.id||units[0]!==speakerMarker.leader;
}
function faceFieldSpeaker(p){
 speakerMarker.id=null;speakerMarker.leader=null;
 fieldTurns.clear();lineTurns.clear();
 // The host can be anywhere in the formation. Face the toast from the
 // current tiles, with El Guapo looking back towards the group.
 if(p.id==='guapoBanquet'){
  const host=units.find(u=>u.id==='guapo');
  if(!host)return;
  speakerMarker.id=p.id;speakerMarker.leader=units[0];
  turnListeners(fieldTurns,host);
  let dx=0,dy=0;
  for(const u of units){dx+=u.x-host.x;dy+=u.y-host.y;}
  fieldTurns.set(host,Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down');
  return;
 }
 const citizen=p.id.startsWith('citizen-'),id=p.speaker||FIELD_SPEAKERS[p.id];
 if(!id&&!citizen)return;
 const actor=citizen?townsfolk().find(n=>n.id===p.id):
  !quest.chapter2&&(p.id==='barkeep'||p.id==='guard')?p:worldActorFootprints().find(n=>n.id===id);
 if(actor){speakerMarker.id=p.id;speakerMarker.leader=units[0];}
 turnListeners(fieldTurns,actor);
}
// Give the near side of the counter room for the shopkeeper's hands.
// Spread crowded rows and leave headroom under his boots. Only the
// presentation changes, and only while the exchange is active.
function shopkeeperListeners(){
 const views=new Map();
 for(const side of [-1,1]){
  const row=units.filter(u=>(u.x<264?-1:1)===side).sort((a,b)=>side*(a.x-b.x));
  for(const u of row){
   let x=u.x;
   if(u.y<168)x=side===1?Math.max(x,300):Math.min(x,238);
   for(const v of views.values()){
    if(Math.abs(v.y-u.y)<56&&Math.abs(v.x-x)<30)x=v.x+side*30;
   }
   if(x!==u.x)views.set(u,{...u,x,dir:side===1?'left':'right',step:null});
   else if(Math.abs(x-264)<=16&&u.y<175)views.set(u,{...u,y:175,step:null});
  }
 }
 return views;
}
function shopkeeperCel(){
 const cue=shopkeeperCel.cue;
 if(!cue||cue.token!==epoch||scene!=='tavern')return;
 return !reduce.matches&&performance.now()-cue.start<110?cue.prev:cue.cel;
}

// The NPC answering may be across the room from the interaction marker.
// Narration and party replies retain the original conversation staging.
function faceDialogueSpeaker(name){
 if(scene==='temple'&&quest.victory){
  templeListener.focus={token:epoch,leader:units[0],
   reply:name==='jamal'&&quest.burned?performance.now():null};
 }
 lineTurns.clear();
 if(!quest.chapter2||battle||!name||name==='Chronicle'||units.some(u=>u.id===name))return;
 turnListeners(lineTurns,worldActorFootprints().find(n=>n.id===name));
}
function turnListeners(turns,actor){
 if(!actor||actor.hp===0||actor.pose==='prone'||actor.opacity===0)return;
 for(const u of units){
  if(u.step||u.pose||u.id===actor.id||hp[u.id]===0)continue;
  const dx=actor.x-u.x,dy=actor.y-u.y,range=Math.hypot(dx,dy);
  if(range<4||range>128)continue;
  const dir=Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down';
  turns.set(u,dir);
 }
}
// Keep the original leader at the interaction point. Viggo lies on the
// open side of the altar, fixed for this visit even if the party moves.
function templeListener(u){
 if(!units.length||!quest.victory||!quest.templeWound||hp.jamal!==0||quest.chapter2||quest.done||battle)return;
 const front=units[0];
 let view=templeListener.view;
 if(view?.front!==front||view.token!==epoch||dialogOpen&&view.tile!==trail[0]){
  const right=front.x<312,gap=front.id==='jamal'?34:20;
  const edge=right?Math.max(366,front.x+54+gap):Math.min(312,front.x-gap);
  view=templeListener.view={front,token:epoch,edge,tile:trail[0]};
 }
 if(u.id==='viggo')return {...u,x:view.edge};
 // Keep everyone in place between the three altar prompts. A new step
 // gives control back to the normal walking formation.
 if(!dialogOpen&&(front.step||view.tile!==trail[0]||Math.hypot(front.x-312,front.y-128)>=64))return;
 const lead=front.id;
 const low=lead==='jamal'?Math.max(218,front.y+60):218;
 const place=u.id===lead?[front.x,front.y,view.edge>312?'right':'left']:
  {jamal:[278,low,'right'],jason:[346,low+5,'left'],draymus:[230,201,'right'],guapo:[402,201,'left']}[u.id==='freya'?lead:u.id];
 if(!place)return;
 const [x,y,dir]=place,pose={...u,x,y,dir,step:null};
 if(u.id==='jamal'){
  let frame=quest.burned?1:0;
  const cue=templeListener.focus;
  if(quest.burned&&cue?.leader===front&&cue.token===epoch&&cue.reply!==null){
   const t=performance.now()-cue.reply;
   frame=reduce.matches?3:t<100?1:t<220?2:t<840?3:t<970?2:1;
  }
  pose.templeCel=frame;
 }
 return pose;
}
function listeningPose(u,holdToast=false){
 if(scene==='tavern'&&shopkeeperCel.cue?.token===epoch){
  const view=shopkeeperCel.cue.views.get(u);
  if(view)return view;
 }
 if(scene==='temple'){
  const pose=templeListener(u);
  if(pose)return pose;
 }
 if(!dialogOpen&&!holdToast)return u;
 if(dialogOpen&&scene==='egorian_pale_graveyard'){
  const view=window.PaleBall?.witness?.(u);
  if(view)return view;
 }
 // Keep Guapo in front of the doorway while he watches. The 55 px
 // listening pose clears both duelists, even on the closest porch tile.
 if(dialogOpen&&u.id==='guapo'&&scene==='burning_jail'&&quest.porchCleared&&!quest.jailDuelSeen&&u.y<240){
  const watch=point('watchJailDuel');
  if(watch&&interactionDistance(u.x,u.y,watch)<INTERACTION_RADIUS)return {...u,y:240,dir:'up',step:null};
 }
 if(dialogOpen&&scene==='burning_jail'&&quest.jailDuelSeen&&units.length>1){
  const watch=window.ArmoryArc?.rescueWitness?.(u);
  if(watch)return watch;
 }
 // A conversation can pause a follower halfway through a stride. Plant
 // both feet for the panel and keep the real step intact for the next tick.
 if(u.step)return !u.pose&&Number.isFinite(u.step.p)&&units.indexOf(u)>0?{...u,step:null}:u;
 const dir=(lineTurns.size?lineTurns:fieldTurns).get(u);
 return dir&&dir!==u.dir?{...u,dir}:u;
}
async function interact(requestedId=null){
 const leader=units[0];
 if(!leader||Handheld.isOpen()||introOpen||journeyOpen||levelOpen||dialogOpen||taskBusy||battle||finished())return;
 const x=leader.step?.tx??leader.x,y=leader.step?.ty??leader.y;
 const p=typeof requestedId==='string'?visiblePoints().find(p=>p.id===requestedId&&interactionDistance(x,y,p)<INTERACTION_RADIUS):nearPoint(x,y);
 if(!p)return;
 if(leader.step){
  // A pad can deliver a direction and confirm in the same frame. A direct
  // click names its target, but a changed key prompt must be seen first.
  if(!requestedId&&shownPrompt&&shownPrompt.id!==p.id)return;
  leader.step.interaction=p.id;
  path=[];
  return;
 }
 path=[];
 faceFieldSpeaker(p);
 if(p.id==='rileyBanter'){run(()=>PresentationPolish.banter());return;}
 run(async()=>{
  if(p.id.startsWith('citizen-')){await say(p.id,citizenLine(p.id));return;}
  const nextArtStage=ART_ENTRY_STAGES[p.id];
  if(nextArtStage&&!await prepareCampaign(nextArtStage))return;
  if(await window.BarleybridgeScout?.interact(p.id)||await window.IlniusFountain?.interact(p.id)||await window.DinyarRecon?.interact(p.id)||await window.MolthuneCoffin?.interact(p.id)||await window.SkadiParley?.interact(p.id)||await window.DarkRain?.interact(p.id)||await window.TathlumHunt?.interact(p.id)||await window.Menador?.interact(p.id)||await window.BarrowCovenant?.interact(p.id)||await window.BarrowTrail?.interact(p.id)||await window.VyreWish?.interact(p.id)||await window.SethicMansion?.interact(p.id)||await window.BellflowerBarn?.interact(p.id)||await window.BellflowerBarge?.interact(p.id)||await window.Pezzack?.interact(p.id)||await window.Rachikan?.interact(p.id)||await window.Ballerina?.interact(p.id)||await window.HinjiTavern?.interact(p.id)||await window.Belde?.interact(p.id)||await window.PaleBall?.interact(p.id)||await window.NicoloArc?.interact(p.id)||await window.SethicLedgers?.interact(p.id)||await window.SethicFarm?.interact(p.id)||await window.EgorianFeud?.interact(p.id)||await window.EgorianSting?.interact(p.id)||await window.EfisioArc?.interact(p.id)||await window.Hinji?.interact(p.id)||await window.Westcrown?.interact(p.id)||await window.RemesianaMarket?.interact(p.id)||await window.EgorianFountain?.interact(p.id)||await window.EgorianDischarge?.interact(p.id)||await window.AregoExit?.interact(p.id)||await window.AregoReturn?.interact(p.id)||await window.AregoAmbush?.interact(p.id)||await window.InfernoGate?.interact(p.id)||await window.FortArego?.interact(p.id)||await window.SenaraGraveyard?.interact(p.id)||await window.SenaraWagon?.interact(p.id)||await window.WhisperwoodGlade?.interact(p.id)||await window.WhisperwoodCamp?.interact(p.id)||await window.SenaraCitadel?.interact(p.id)||await window.SenaraDaggers?.interact(p.id)||await window.SenaraCover?.interact(p.id)||await window.SenaraArrival?.interact(p.id)||await window.EgorianExecution?.interact(p.id)||await window.EgorianMort?.interact(p.id)||await window.EgorianTrial?.interact(p.id)||await window.EgorianNight?.interact(p.id)||await window.EgorianArrival?.interact(p.id)||await window.SouthRoad?.interact(p.id)||await window.KantariaAftermath?.interact(p.id)||await window.FastnessArc?.interact(p.id)||await window.SupplyArc?.interact(p.id)||await window.CovertArc?.interact(p.id)||await DisruptionArc.interact(p.id)||await KantariaArc.interact(p.id)||await CourtArc.interact(p.id)||await FortArc.interact(p.id)||await ArmoryArc.interact(p.id)||await ChurchArc.interact(p.id)||await PoliticalMovement.interact(p.id)||await DebtsRumors.interact(p.id)||await LastStand.interact(p.id)||await window.NextArc.interact(p.id)||await window.NextChapter.interact(p.id))return;
  if(p.id==='silver'){await travel('tavern',312,280);if(!quest.entered){quest.entered=true;await say('The Silver Star','Lutes, horns, and instrument cases fill Shensen’s shop. The famous actress is away; a shopkeeper remains. Somewhere beneath the floorboards, chanting rises through the wood.');save();}}
  if(p.id==='outside'){await travel('street',152,152,'down');}
  if(p.id==='upstairs'){await travel('tavern',536,152,'down');}
  if(p.id==='guard'){await say('Dottari Guard',quest.burned?'The Western Star sails on the tide. Nobody is checking papers tonight.':'Fires on the north bank. Every Dottari in the city is up there. Keep off the streets.');if(!quest.burned)await say('Dottari Guard','...Unless you are who I think you are. Then I saw nothing.');}
  if(p.id==='ship'){if(!quest.burned){await say('Chronicle','The temple is unfinished business. Complete the operation beneath the Silver Star first.');return;}if(!quest.done)await finishTempleEscape();}
  if(p.id==='barkeep'){
   const cue=shopkeeperCel.cue={token:epoch,cel:0,prev:0,start:performance.now(),views:shopkeeperListeners()};
   const react=cel=>{cue.prev=cue.cel;cue.cel=cel;cue.start=performance.now();};
   try{
    await say('Shopkeeper','We are closed. The fires. Go home.');
    const choice=await say(null,'The shopkeeper waits.',['[Leave the shopkeeper alone]','[Ask about the cellar]','[Threaten the shopkeeper] Tell me, or burn with it.']);
    if(choice===0)await say('Shopkeeper','...Please.');
    if(choice===1){
     await say(lead,{freya:'Tell me what is beneath this shop.',jamal:'So, what are you keeping in the cellar?',jason:'What lies beneath this establishment?',draymus:'What exactly is down in your cellar?',guapo:'What have you got down in the cellar?'}[lead]);
     await say('Shopkeeper','There is no cellar.');
     react(1);
     await say(null,'His eyes go to the far corner of the room.');
     quest.stairsKnown=true;
    }
    if(choice===2){
     if(quest.victory){await say('Shopkeeper','...Please.');return;}
     if(quest.ropeCut||quest.bell){await say('Shopkeeper','I already told you everything.');return;}
     const mod={freya:4,jamal:1,jason:3,draymus:2,guapo:3}[lead],total=await rollDice('Intimidation',20,1,mod,'DC 10');
     react(total>=10?1:2);
     await say('Intimidation',total>=10?'Success. The shopkeeper gives way.':'Failed. The shopkeeper reaches for the alarm.');
     if(total>=10){
      quest.ropeCut=true;react(2);
      await say('Shopkeeper','The bell rope. By the stairs in the corner. Cut it or they will hear you coming.');
      react(1);
      await say(null,'You cut the rope. Whatever is below will not be warned.');
     }else{
      quest.bell=true;react(3);GameAudio.effect('alarm');
      await say(null,'He screams. Somewhere beneath the floor, a bell answers.');
     }
    }
    save();
   }finally{if(shopkeeperCel.cue===cue)shopkeeperCel.cue=null;}
  }
  if(p.id==='rope'){if(quest.victory){await say(null,quest.ropeCut?'The severed bell rope hangs loose.':'The bell rope hangs still. All is quiet below.');return;}if(quest.ropeCut){await say(null,'The severed bell rope hangs loose. Below, the chanting continues.');}else if(quest.bell){await say(null,'The bell has already sounded. Whoever is below knows you are coming.');}else{await say(null,'A bell rope, by the cellar stairs.');const c=await say(null,'Cut the rope before descending?',['[Cut the bell rope]','[Leave the rope intact]']);if(c===0){quest.ropeCut=true;await say(null,'You cut the rope. Whatever is below will not be warned.');save();}else if(!quest.stairsKnown){quest.stairsKnown=true;save();}}}
  if(p.id==='stairs'){await say('jason','The incense leads here. This is the entrance.');await say(null,'Jason finds the concealed way beneath the shop. Chanting rises from the hidden temple of Sarenrae.');quest.stairsKnown=true;await travel('temple',312,312);if(!quest.victory)await say(null,'A hidden temple. Candles, an altar, and a man in robes'+(quest.ropeCut?' still absorbed in prayer.':' who has heard you coming.'));}
  if(p.id==='altar')await encounter();
  if(p.id==='aftermath'){if(!quest.scimitar){quest.scimitar=true;await say(null,'Obtained: Viggo’s scimitar.');}else if(!quest.planted){quest.planted=true;await say(null,'You lay the rapier in its place. Viggo’s scimitar is gone; a rapier takes its place. The substitution leaves misleading evidence behind.');}else{await say(null,'Nothing about tonight is undecided.',['[Burn it.]','[Burn it anyways.]']);quest.burned=true;await say(null,'Braziers tip. Old wood catches fast. Nobody will pray here again.');await say('jamal','We should not be standing in a fire. Just saying.');await finishTempleEscape();}save();}
 });
}
async function finishTempleEscape(){
 await journeyCard('The Silver Star · Fire and false evidence','The temple’s sacred protections are dismantled. After his warning about the fire, J’Mal is stabilized. His wounds are still too severe to walk; the party carries him out on a stretcher as the burning shop collapses part of the tunnels below.\n\nOn the way out, the party takes musical instruments from the shop above. They will fence the stolen goods far from Kintargo.');
 await journeyCard('Kintargo · Nox’s payment','Captain Freya returns with Dottari guards. Her military standing and family connections lend weight to her words. She makes a show of trying to fight the fire, and declares it an unfortunate accident.\n\nThe contractor, known to the party only as Nox, appears human: a woman carrying a fine glaive, with an unsettling power about her. She pays each member one hundred gold pieces and sends them to a safehouse.');
 await journeyCard('Kintargo · The safehouse','From a lavish safehouse balcony, the team watches three fires burn across the city. They lie low for nearly twenty-four hours.\n\nAfter resting, a covered wagon takes them to the docks, where The Western Star awaits.',()=>{for(const id of CORE)hp[id]=STATS[id].hp;setScene('street',600,184,'left');},'transition-kintargo-safehouse-v1.png');
 await say('guapo','A pleasure cruiser? Now that is a proper escape.');quest.done=true;save();updateObjective();
}
async function templeStoryStrike(){
 if(!battle||battle.kind!=='temple')return;
 const token=epoch,enemy=battle.enemies.find(e=>e.id==='viggo')||livingEnemy(),target=units.find(u=>u.id==='jamal');if(!enemy||!target)return;
 battle.busy=true;paintBattle();
 await storyRoll(enemy.name+' → J’Mal',20,STATS[enemy.id].atk,'Critical blow · J’Mal is knocked out of the fight');
 if(token!==epoch||!battle)return;
 const lost=hp.jamal;
 await animateAction(enemy,target,'attack',true,()=>{
  GameAudio.effect('hit');
  hp.jamal=0;quest.templeWound=true;
  if(lost)flash(target,'−'+lost,'#ee9a88');
 },{title:'Critical blow',start:enemy.name+' · Critical blow\nJ’Mal',
    result:enemy.name+' · Critical blow\nJ’Mal'+(lost?' −'+lost+' HP':'')+' · Down'});
 if(token!==epoch||!battle)return;
 log(enemy.name+' catches J’Mal with a devastating strike. He collapses; the others must finish the fight.');paintParty();await delay(reduce.matches?120:650);
 while(battle&&battle.turn<units.length&&(hp[units[battle.turn].id]<=0||(battle.paralyzed===units[battle.turn].id&&battle.round===1)))battle.turn++;
 if(battle){planEnemyRound();battle.busy=false;paintBattle();}
}
async function encounter(){
 await say('viggo','You walk into a holy place with drawn steel. Then you are what the fires are for.');
 await say('viggo','The Silver Star will not kneel to Thrune.');
 const c=await say(null,'Your answer?',['“It will.”','[Intimidate Viggo] Everything kneels, eventually.','[Kneel before Viggo]']);
 if(c===2){await say(null,'You kneel. Viggo smiles, and the knife is already in his hand.');await fail('You knelt to the Silver Star. The crown does not record failures.');return;}
 let shaken=false,surprise=false;
 if(c===1){const mod={freya:4,jamal:1,jason:3,draymus:2,guapo:3}[lead],total=await rollDice('Intimidation',20,1,mod,'DC 12');await say('Intimidation',total>=12?'Success. Viggo’s resolve falters.':'Failed. Viggo stands firm.');shaken=total>=12;surprise=!shaken;await say(shaken?null:'viggo',shaken?'Viggo flinches. His hands are shaking. He will fight worse for it.':'Then kneel to this.');}
 else await say(lead,'It will.');
 const count=quest.ropeCut?1:quest.bell?3:2;
 await say(null,count===1?'A single zealot steps from behind a pillar. The others never heard the bell.':count===2?'Two zealots step from behind the pillars.':'Three zealots come down the stairs behind you. The bell did its work.');
 startBattle(count,shaken);await templeStoryStrike();if(surprise){battle.busy=true;await enemyStrike(battle.enemies[0],epoch);if(battle){battle.busy=false;paintBattle();}}
}
function planEnemyRound(){if(battle)EnemyTactics.plan(battle.enemies,units,hp,STATS,battle.round);}
function fitCombatLine(element, baseSize, minimumSize){
 const width=element.clientWidth;
 if(!width)return;
 const required=element.scrollWidth;
 if(required>width)element.style.fontSize=Math.max(minimumSize,baseSize*width/(required+1))+'cqw';
}
// Keep the target on screen in the five-enemy column. The title still
// carries the full actor name, move and target for each line.
function compactForecast(enemy,enemies,health){
 let line=EnemyTactics.preview(enemy,NAMES,true,enemies,health);
 if(line.length>28)line=line.replace('Archbaron Fex ·','Fex ·')
  .replace('El Guapo','Guapo').replace(' or attack → ',' / hit → ')
  .replace('Repeating crossbow','Crossbow');
 if(line.length>28)line=line.replace(' · ','·');
 if(line.length>28)line=line.replace(' → ','→');
 return line;
}
function paintEnemyIntent(){
 const panel=$('enemy-intents');
 panel.hidden=!battle||!!battle.scripted;
 if(panel.hidden)return;
 panel.replaceChildren();
 const turnName=entry=>entry?.side==='enemy'?(battle.enemies[entry.index]?.shortName||entry.name):entry?.name;
 const heading=document.createElement('strong');
 const current=battle.order?.[battle.turn];
 const performer=battle.animation?.title&&battle.animation.performer;
 const name=performer||turnName(current)||NAMES[activeUnit()?.id]||'Initiative';
 const smoke=battle.smoke&&!battle.busy&&!performer&&activeUnit();
 heading.textContent='R'+battle.round+(smoke?' '+name+' · SMOKE −4 '+smokeDuration(battle.smoke)+'R':' · NOW '+name);
 if(performer||current)heading.title=performer||current.name;
 panel.append(heading);
 // A scripted opening can remove the first actor before turn zero.
 if(battle.order&&!battle.animation?.opening){
  const turn=Math.min(battle.turn,battle.order.length-1);
  const hold=window.BellflowerBarge?.retreatReady(battle);
  const next=Initiative.next(battle.order,turn,units,battle.enemies,hp,battle.round,battle.paralyzed,hold);
  const line=document.createElement('div');
  line.className='turn-next';
  line.textContent='NEXT '+(turnName(next)||(hold?'End of round':'—'));
  if(next)line.title=next.name;
  panel.append(line);
  if(hold){
   const goal=document.createElement('div');
   goal.textContent='Hold one round';
   panel.append(goal);
  }
 }
 for(const enemy of battle.enemies.filter(enemy=>enemy.hp>0)){
  const row=document.createElement('div');
  row.textContent=compactForecast(enemy,battle.enemies,hp);
  row.title=EnemyTactics.preview(enemy,NAMES,false,battle.enemies,hp);
  row.className=enemy.intent&&enemy.actedRound===enemy.intent.round?'spent':enemy.intent?.heavy?'heavy':'';
  panel.append(row);
  fitCombatLine(row,1.5625,1.1875);
 }
}
function startBattle(count,shaken,config=null){
 // battlePosition lays out the arena. Retain each actor's last complete
 // exploration tile so the encounter cannot write arena coordinates to a save.
 for(const u of units){
  if(u.step){u.x=u.step.sx;u.y=u.step.sy;u.step=null;}
  u.guard=false;u.ethereal=false;
 }
 path=[];
 const enemies=config?.enemies||[{id:'viggo',name:'Viggo',x:312,y:136,hp:34,max:34,shaken:shaken?2:0},...Array.from({length:count},(_,i)=>({id:'cultist',name:'Zealot '+(i+1),x:[248,392,552][i],y:[152,152,280][i],hp:12,max:12}))];
 for(const e of enemies)e.idleOffset=Math.random()*2;
 battle={kind:config?.kind||'temple',returnPosition:config?.returnPosition,round:1,turn:0,target:0,ally:units.some(u=>u.id===lead)?lead:units[0].id,enemies,busy:false,smoke:0,pendingInit:!config?.scripted,scripted:!!config?.scripted,script:config?.script,scriptActor:config?.scriptActor};$('battle').hidden=false;$('character').disabled=true;$('combat-log').replaceChildren();battle.recent=[];battle.current='';showCombatMessage(battle.script?.opening||config?.opening||'Choose a command. Guard lasts until your next turn.');if(!battle.scripted)planEnemyRound();paintBattle();updateObjective();
}
function showCombatMessage(text){$('battle-message').textContent=text;}
function paintCombatHistory(){if(!battle)return;const panel=$('combat-log');panel.replaceChildren();for(const text of battle.recent.slice(0,2)){const e=document.createElement('div');e.className='combat-entry';const lines=text.split('\n');e.textContent=lines.length>1?lines[0].split(/ · | casts /)[0]+' → '+lines[1]:text;e.title=text;panel.append(e);fitCombatLine(e,1.40625,1.125);}}
function log(text){if(!battle)return;$('battle-message').classList.remove('command-preview');if(battle.current)battle.recent.unshift(battle.current);battle.recent=battle.recent.slice(0,2);battle.current=text;showCombatMessage(text);paintCombatHistory();}
function activeUnit(){if(!battle)return null;if(battle.scripted)return units.find(u=>u.id===battle.scriptActor);if(!battle.order)return units[battle.turn];const entry=battle.order[battle.turn];return entry?.side==='party'?Initiative.actor(entry,units,battle.enemies):null;}
function livingEnemy(){return battle?.enemies.find(e=>e.hp>0);}
function flash(target,value,color='#f0d5a0'){
 const position=battle?battlePosition(target):{x:target.x,y:target.y,height:55};
 let y=position.y-position.height;
 if(battle?.enemies.includes(target)){
  // The enemy badge occupies the usual space above the head. Use the lower
  // tunic instead, leaving the contact effect and the defeated pose visible.
  const id=fallenCombatId(target.id,battle.kind);
  const prone=target.hp===0&&(id==='viggo'||FALLEN_ENCOUNTERS[id]||FALLEN_DEFENDERS.combat[id]);
  // The curled legs of a spider reach almost to the original head height.
  y=prone?y+(id==='whisper_spider'?0:24):position.y-(position.height<90?14:24);
  // A support strike or heal can land while MISS is still rising.
  if(fx.some(f=>f.x===position.x&&f.y===y))y+=20;
 }
 if(battle&&units.includes(target)&&!$('enemy-intents').hidden){
  // A five-enemy panel can hide the left party members’ numbers. Allow
  // for the widest MISS label, its stroke and the full 14 px of rise.
  const panel=$('enemy-intents').getBoundingClientRect(),view=canvas.getBoundingClientRect();
  if(view.width&&view.height&&position.x-28<(panel.right-view.left)*SCREEN.width/view.width&&
     y-32<(panel.bottom-view.top)*SCREEN.height/view.height)y=position.y-18;
 }
 fx.push({x:position.x,y,text:String(value),color,life:.9});target.flash=.18;
}
function hitTarget(attacker,target,value,action){
 const id=attacker.id;
 let cue='hit';
 if(id==='jason'&&action==='maximize')cue='inferno-hit';
 else if(id==='jason'&&action==='special')cue='flare-hit';
 else if(id==='draymus'&&action==='special')cue=battle.kind==='armory_heist'?'spark-hit':'frost-hit';
 else if(id==='reese'&&typeof STATS!=='undefined'&&STATS[id]?.frostDice)cue='frost-hit';
 else if((action==='attack'||action==='special')&&!unarmedWeapon(id)&&!window.SouthRoad?.lance(id,battle.kind)){
  if(id==='freya')cue='sweep-hit';
  else if(id==='jamal'||id==='guapo'||id==='draymus'&&action==='attack')cue='point-hit';
  else if(id==='jason'&&action==='attack')cue='hammer-hit';
 }
 GameAudio.effect(cue);
 target.hp=Math.max(0,target.hp-value);attacker.lunge=.22;flash(target,'−'+value);return value;
}
function paintParty(){
 syncBattleView();
 $('party').replaceChildren();
 units.forEach(u=>{
  const b=document.createElement('button');b.className='party-card'+(hp[u.id]===0?' down':'')+(battle&&activeUnit()?.id===u.id?' current':'')+(battle?.ally===u.id?' selected':'');b.title=battle?'Select '+NAMES[u.id]+' as healing target':'Speak to '+NAMES[u.id];
  const c=document.createElement('canvas');c.width=32;c.height=48;drawActor(c.getContext('2d'),{...u,x:16,y:46,dir:'down',step:null},38);
  const text=document.createElement('span');
  text.className='party-summary';
  for(const value of [NAMES[u.id],'Lv '+progression.levels[u.id],hp[u.id]+'/'+STATS[u.id].hp]){
   const part=document.createElement('span');
   part.textContent=value;
   text.append(part);
  }
  const meter=document.createElement('i');meter.style.width=Math.max(0,hp[u.id]/STATS[u.id].hp*100)+'%';b.append(c,text,meter);b.onclick=()=>{if(battle){battle.ally=u.id;paintBattle();}else if(!taskBusy&&!finished())run(()=>say(u.id,lines[scene]?.[u.id]||'Your call.'));};$('party').append(b);});
}
const fieldAid={epoch:-1,shown:false,until:0,scene:''};
const signed=n=>(n>=0?'+':'−')+Math.abs(n);
const rollSummary=spec=>spec[0]+'D'+spec[1]+(spec[2]?' '+signed(spec[2]):'');
function combatAC(id){return STATS[id].ac+(battle?.kind==='execution'&&id==='jason'?2:0)-(battle?.kind==='armory_heist'&&['freya','jason'].includes(id)?1:0);}
function sneakCue(action,id){
 if(action!=='special'||id!=='jamal'||!battle||battle.scripted||battle.busy||uses[id]>=SPECIAL[id].uses)return null;
 const target=battle.enemies?.[battle.target];
 if(!target||target.hp<=0)return null;
 return target.hitRound===battle.round
  ? {label:' +1D6',reason:'Target hit this round'}
  : {label:' BASE',reason:'Target not hit this round'};
}

// The boarding hold ends before a second round can start.
function smokeDuration(rounds=2){
 return battle&&window.BellflowerBarge?.retreatReady(battle)?Math.min(1,rounds):rounds;
}
function commandSummary(action,id){
 const stat=STATS[id],skill=SPECIAL[id],hit='D20 '+signed(stat.atk+(action==='special'?(skill.bonus||0):0)),remaining=Math.max(0,skill.uses-uses[id]);
 if(action==='attack'){const move=(unarmedWeapon(id)||window.SouthRoad?.lance(id,battle?.kind)||Inventory.weapon(inventory,id)).move;return 'Attack | '+move+' · Hit '+hit+' vs AC · Damage '+rollSummary(unarmedWeapon(id)?.dmg||window.SouthRoad?.damageDice(id,battle?.kind,stat.dmg)||stat.dmg)+(stat.frostDice?' + 1D6 frost':'')+'.';}
 if(action==='special'){let effect='Damage '+rollSummary(window.SouthRoad?.damageDice(id,battle?.kind,skill.dmg)||skill.dmg)+(stat.frostDice?' + 1D6 frost':'');if(id==='jamal'){const cue=sneakCue(action,id);effect+='; +1D6 if target already hit this round'+(cue?' · '+cue.reason:'');}if(skill.drain)effect+='; heal self by damage dealt';if(id==='jason')effect+='; fire burst on selected foe';if(id==='draymus')effect+=skill.name==='Shocking Grasp'?'; electricity through Spectral Hand':'; necromantic touch, no self-healing';return 'Skill | '+skill.name+' ['+remaining+'/'+skill.uses+'] · '+(skill.auto?'Automatic hit':'Hit '+hit+' vs AC')+' · '+effect+'.';}
 if(action==='guard')return 'Guard | '+NAMES[id]+' braces · AC '+combatAC(id)+' → '+(combatAC(id)+4)+' until their next turn; halve damage from hits. Uses this turn.';

 if(action==='potion'||action==='mend'){
  const potion=action==='potion',stock=potion?potions:mendUses,ally=commandRecipient(action);
  const refusal=potion&&ally&&potionRefusal(ally);
  let effect;
  if(!stock)effect='No uses remaining';
  else if(!ally)effect='No eligible ally';
  else if(refusal)effect=refusal;
  else if(hp[ally]>=STATS[ally].hp)effect=NAMES[ally]+' is at full HP';
  else effect=NAMES[id]+(hp[ally]?' heals ':' revives ')+NAMES[ally];
  return (potion?'Potion | ':'Mend | Infernal Mending · ')+effect+' · '+
   (potion?'2D4 +2':'2D8 +3')+' HP (up to max) · ['+stock+'/2].';
 }
 if(action==='phase')return 'Phase | Mosswater Tunic · Avoid enemy attacks until next turn. ['+Inventory.giftCharges(quest,id)+'/5].';
 if(action==='maximize')return 'Maximize | Dragon Helm · Burning Hands deals full damage. Spends one spell use. ['+Inventory.giftCharges(quest,id)+'/3].';
 if(action==='smoke')return 'Smoke | Enemies −4 to hit this round'+(smokeDuration()>1?' and next':'')+' · ['+(quest.smokeUsed?0:1)+'/1].';
}
function commandCardSummary(action,id){
 const stat=STATS[id],skill=SPECIAL[id],roll=d=>rollSummary(d).replaceAll(' ',''),hit='D20'+signed(stat.atk+(action==='special'?(skill.bonus||0):0)),left=Math.max(0,skill.uses-uses[id]),ally=NAMES[commandRecipient(action)];
 const weapon=({freya:'Katana',jamal:'Daggers',masterwork_daggers:'Masterwork',jason:'Mace',draymus:'Dagger',guapo:'Rapier',reese:'Bow',naginata:'Naginata',lucerne:'Lucerne',kukri:'Kukri',mantis_blades:'Paired blades',scimitar:'Scimitar'})[inventory.equipped[id]]||WEAPONS[id];
 if(action==='attack'&&unarmedWeapon(id))return 'Unarmed\n'+hit+' '+roll(unarmedWeapon(id).dmg);
 if(action==='attack'&&window.SouthRoad?.lance(id,battle?.kind))return 'Lance charge\n'+hit+' '+roll(SouthRoad.damageDice(id,battle.kind,stat.dmg));
 if(action==='attack')return stat.frostDice?'Sentry +1D6\n'+hit+' '+roll(stat.dmg):weapon+'\n'+hit+' '+roll(stat.dmg);
 if(action==='special'&&window.SouthRoad?.lance(id,battle?.kind))return 'Challenge\n'+roll(SouthRoad.damageDice(id,battle.kind,skill.dmg))+' ['+left+'/'+skill.uses+']';
 if(action==='special'&&stat.frostDice)return 'Aim +1D6\n'+roll(skill.dmg)+' ['+left+'/'+skill.uses+']';
 if(action==='phase')return 'Tunic ['+Inventory.giftCharges(quest,id)+'/5]\nEvade attacks';
 if(action==='maximize')return 'Dragon ['+Inventory.giftCharges(quest,id)+'/3]\nFull damage';
 if(action==='special')return ({freya:'Challenge',jamal:'Sneak Attack',jason:'Burning Hands',draymus:skill.name==='Shocking Grasp'?'Shock Grasp':'Chill Touch',guapo:'Panache',reese:'Aimed Shot'})[id]+'\n'+roll(skill.dmg)+' ['+left+'/'+skill.uses+']';
 if(action==='guard')return 'AC '+combatAC(id)+' → '+(combatAC(id)+4)+'\nHalf damage';
 if(action==='potion'||action==='mend')return (ally==='El Guapo'?'Guapo':ally||(action==='mend'?'Mending':'Potion'))+' ['+(action==='mend'?mendUses:potions)+'/2]\n'+(action==='mend'?'2D8+3':'2D4+2')+' HP';
 return 'Foes: −4 hit\n'+(smokeDuration()>1?'2 rounds':'1 round')+' ['+(quest.smokeUsed?0:1)+']';
}
// Selection is read-only. Use the same current gear, intent and cover as the turn.
function combatTargetInfo(c, actor) {
 if (!actor || battle.scripted || !c || !['ally','enemy'].includes(c.mode)) return null;
 const id = actor.id, action = c.action;
 if (c.mode === 'ally') {
  const ally = battle.ally;
  if (!ally || !STATS[ally]) return null;
  const blocked = action === 'potion' && !!potionRefusal(ally);
  const missing = STATS[ally].hp - hp[ally];
  const note = blocked ? (ally === 'jason' ? 'A potion cannot revive Jason.' : 'Too badly injured to drink.')
   : missing ? 'Missing ' + missing + ' HP' + (hp[ally]===0?' · Can be revived':'') : 'Full HP · no healing needed';
  return {name:NAMES[ally], stat:hp[ally]+'/'+STATS[ally].hp+' HP',
   move:action === 'mend' ? 'Mending' : 'Potion',
   effect:action === 'mend' ? 'Heal 2D8+3 HP' : 'Heal 2D4+2 HP',
   note, blocked, warn:blocked || !missing};
 }
 const enemy = battle.enemies[battle.target];
 if (!enemy || enemy.hp <= 0 || !STATS[enemy.id]) return null;
 const skill = action === 'special' || action === 'maximize' ? SPECIAL[id] : null;
 const card = commandCardSummary(action,id).split('\n');
 const move = action === 'maximize' ? 'Maximize' : card[0].split(' +')[0];
 const hit = skill?.auto ? 'Auto hit' : 'D20'+signed(STATS[id].atk+(skill?.bonus||0))+' to hit';
 const dice = skill?.dmg || unarmedWeapon(id)?.dmg || STATS[id].dmg;
 const base = window.SouthRoad?.damageDice(id,battle.kind,dice) || dice;
 const extra = STATS[id].frostDice || (skill && id === 'jamal' && enemy.hitRound === battle.round);
 const damage = action === 'maximize' ? base[0]*base[1]+(base[2]||0) : rollSummary(base).replaceAll(' ','');
 const plan = EnemyTactics.preview(enemy,NAMES,true,battle.enemies,hp);
 const stat = enemy.hp+'/'+enemy.max+(enemy.resolve?' R':' HP')+' · AC '+EnemyTactics.defense(enemy,battle.enemies,STATS);
 return {name:enemy.shortName || enemy.name, stat, move,
  effect:hit+' · '+damage+(extra?'+1D6 dmg':skill&&id==='jamal'?' · No bonus':' dmg'),
  note:plan ? 'Plan · '+plan.slice(plan.indexOf(' · ')+3) : '', blocked:false, warn:false};
}
function combatButtons(){return Array.from($('actions').querySelectorAll('button'));}
function selectedCombatCommand(){
 const actor=activeUnit(),control=battle?.control;
 if(!actor||!control)return null;
 const button=combatButtons()[control.index];
 if(!button)return null;
 const heading=button.querySelector('.command-title')?.textContent;
 const description=button.getAttribute('aria-label')||'';
 const rows=description.replace(/^[^|]+\|\s*/,'').split(' · ');
 const target=control.mode==='enemy'?battle.enemies[battle.target]?.name:control.mode==='ally'?NAMES[battle.ally]:null;
 if(target)rows.push('Selected target · '+target);
 return {heading:heading+' · '+NAMES[actor.id],rows};
}
function setCombatHeading(text, compactText = text){
 const heading=$('battle-title');
 heading.textContent=text;
 heading.style.fontSize='';
 fitCombatLine(heading,1.72,1.35);
 if(heading.scrollWidth>heading.clientWidth && compactText!==text){
  heading.textContent=compactText;
  heading.style.fontSize='';
  fitCombatLine(heading,1.72,1.35);
 }
}
function showTurnHeading(actor,script){
 const turn=(script?.title||'R'+battle.round)+' · '+NAMES[actor.id];
 setCombatHeading(battle.busy?turn:turn+' · '+GameInput.hint('A','E')+': select',turn);
}
function showTargetHeading(preview){
 const hint=preview.warn?'Unavailable':GameInput.hint('A','E')+' Confirm';
 setCombatHeading('← → Choose target · '+hint,'← → Target · '+hint);
 $('target-back').textContent=GameInput.backLabel()+' Back';
}
function paintCombatSelection(){
 if(!battle)return;
 const c=battle.control, actor=activeUnit();
 const preview=!battle.busy&&!battle.reveal&&combatTargetInfo(c,actor);
 const dock=$('battle');
 dock.dataset.targeting=preview?c.mode:'';
 const buttons=combatButtons();
 if(c?.mode==='commands'&&actor&&!battle.busy){
  const recipient=commandRecipient(buttons[c.index]?.dataset.action);
  $('heal-target').textContent=(recipient&&recipient!==battle.ally?'Auto: ':'Aid: ')+NAMES[recipient||battle.ally];
 }
 buttons.forEach((button,i)=>{
  const chosen=!battle.busy&&!button.disabled&&i===c?.index;
  button.classList.toggle('is-chosen',chosen);
  button.setAttribute('aria-pressed',String(!!preview&&chosen));
 });
 if(!preview)return;
 const panel=$('command-preview');
 panel.classList.toggle('warning',preview.warn);
 $('preview-action').textContent=NAMES[actor.id]+' · '+preview.move;
 $('preview-name').textContent=preview.name;
 $('preview-stat').textContent=preview.stat;
 $('preview-effect').textContent=preview.blocked?'Cannot use a potion':preview.effect;
 $('preview-note').textContent=preview.note;
 for(const line of [$('preview-name'),$('preview-effect'),$('preview-note')]){
  line.style.fontSize='';
  fitCombatLine(line,1.71875,1.375);
 }
 showTargetHeading(preview);
 canvas.focus({preventScroll:true});
}
function cancelCombatChoice(){
 if(!battle||battle.busy||taskBusy)return;
 const c=battle.control;
 c.mode='commands';
 c.action=null;
 paintBattle();
 combatButtons()[c.index]?.focus({preventScroll:true});
}
// A queued second key may arrive before the player sees the recipient.
function markCombatPreview(c){
 if(!c||c.mode==='commands'&&!c.commandMoved)return;
 const covered=battle.busy||Handheld.isOpen()||dialogOpen||journeyOpen||document.hidden||!document.hasFocus();
 if(c.mode==='commands'){if(!covered)c.commandMoved=false;return;}
 c.previewedTarget=covered?null:c.mode==='ally'?battle.ally:battle.target;
}
function beginCombatChoice(action,confirmKey=false){
 if(!battle||battle.busy)return;const c=battle.control;
 if(battle.scripted||['guard','smoke','phase'].includes(action)){
  // A single gamepad sample can skip a disabled cell and spend a turn.
  // Clicks and number shortcuts already name the requested action.
  if(confirmKey&&!battle.scripted&&c.commandMoved)return;
  performAction(action);return;
 }
 c.previewedTarget=null;
 c.action=action;c.mode=['potion','mend'].includes(action)?'ally':'enemy';
 if(c.mode==='ally'){chooseHealingAlly(action);paintBattle();}else paintCombatSelection();
}
function cycleCombatTarget(mode,delta){
 const choices=mode==='enemy'?battle.enemies.flatMap((e,i)=>e.hp>0?[i]:[]):units.map(u=>u.id);if(!choices.length)return;
 const current=mode==='enemy'?battle.target:battle.ally,index=choices.indexOf(current),next=choices[(Math.max(0,index)+delta+choices.length)%choices.length];if(mode==='enemy')battle.target=next;else battle.ally=next;
}
function handleCombatKey(e){
 if(e.target?.id==='combat-target'&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return false;
 const key=e.key.toLowerCase(),direction=KEY[e.key],confirm=['enter','e',' '].includes(key),cancel=['escape','b'].includes(key);
 if(!direction&&!confirm&&!cancel&&!['q','h'].includes(key)&&! /^[1-9]$/.test(key))return false;
 e.preventDefault();keys.clear();if(battle.reveal){if((confirm||cancel)&&!e.repeat)startInitiative();return true;}if(battle.busy||taskBusy||e.repeat&&!direction)return true;
 if(confirm&&e.target?.id==='target-back'){cancelCombatChoice();return true;}
 if(confirm&&e.target?.id==='heal-target'){$('heal-target').click();return true;}
 const c=battle.control,buttons=combatButtons();
 if(cancel){cancelCombatChoice();return true;}
 if(c.mode!=='commands'){
  if(direction){cycleCombatTarget(c.mode,['left','up'].includes(direction)?-1:1);paintBattle();}
  else if(confirm&&c.previewedTarget===(c.mode==='ally'?battle.ally:battle.target))performAction(c.action);
  return true;
 }
 if(direction){
  const cols=$('actions').classList.contains('has-aux')?3:2,rows=Math.ceil(buttons.length/cols),start=c.index;
  let row=Math.floor(start/cols),col=start%cols;
  for(let i=0;i<buttons.length+cols;i++){if(direction==='left')col=(col-1+cols)%cols;else if(direction==='right')col=(col+1)%cols;else row=(row+(direction==='up'?-1:1)+rows)%rows;const index=row*cols+col;if(buttons[index]&&!buttons[index].disabled){c.index=index;break;}}
  if(c.index!==start)c.commandMoved=true;
  buttons[c.index]?.focus({preventScroll:true});paintCombatSelection();
 }else if(confirm){const button=buttons[c.index];if(button&&!button.disabled)beginCombatChoice(button.dataset.action,true);}
 else if(/^[1-9]$/.test(key)){const button=buttons[Number(key)-1];if(button&&!button.disabled){c.index=Number(key)-1;beginCombatChoice(button.dataset.action);}}
 else if(key==='h')$('heal-target').click();else if(key==='q'){cycleCombatTarget('enemy',-1);paintBattle();}
 return true;
}
function paintBattle(){
 if(!battle)return;paintEnemyIntent();const acting=activeUnit();
 // An action can change HP before the next repaint of the options. While it
 // plays the badges carry live values and the dock gives the result more room.
 $('battle').dataset.resolving=(!acting||battle.reveal||battle.busy)?'yes':'';
 if(!acting||battle.reveal){$('battle').dataset.targeting='';$('actions').replaceChildren();$('heal-target').disabled=true;$('combat-target').disabled=true;setCombatHeading(battle.reveal?'Initiative · Battle order':'R'+battle.round+' · '+(battle.order?.[battle.turn]?.name||'Resolving turn'));paintParty();return;}
 if(battle.enemies[battle.target]?.hp<=0)battle.target=battle.enemies.findIndex(e=>e.hp>0);
 const actor=activeUnit(),script=battle.script?.command();if(!battle.control||battle.control.actor!==actor.id||battle.control.round!==battle.round)battle.control={actor:actor.id,round:battle.round,mode:'commands',index:0,action:null};$('heal-target').textContent='Aid: '+NAMES[battle.ally];$('heal-target').disabled=battle.busy||!!script;showTurnHeading(actor,script);$('battle-title').title='Round '+battle.round+' · '+NAMES[actor.id]+'’s turn';
 const selector=$('combat-target');
 selector.replaceChildren();
 battle.enemies.forEach((e,i)=>{
  const option=document.createElement('option');
  const status=battle.script?.enemyStatus?.(e);
  option.value=i;
  option.textContent=(e.shortName||e.name)+' '+(status||e.hp+'/'+e.max+(e.resolve?' resolve':''));
  option.title=e.name;
  option.disabled=e.hp<=0;
  selector.append(option);
 });
 selector.value=battle.target;
 selector.disabled=battle.busy||!!script;
 $('actions').replaceChildren();const commands=[['attack','Attack'],['special',SPECIAL[actor.id].name+' ('+Math.max(0,SPECIAL[actor.id].uses-uses[actor.id])+')'],['guard','Guard'],['potion','Potion ('+potions+')']];
 if(script)commands.splice(0,commands.length,['special',script.name]);
 else if(unarmedWeapon(actor.id)||(actor.id==='jason'&&quest.egorianJasonBack))commands.splice(1,1);
 if(!script&&actor.id==='jason'&&!quest.egorianJasonBack)commands.splice(2,0,['mend','Mending ('+mendUses+')']);
 if(!script&&actor.id==='jamal')commands.splice(2,0,['smoke','Smoke Bomb']);
 if(!script&&quest.kantariaGiftsReceived&&actor.id==='jamal')commands.push(['phase','Phase']);
 if(!script&&quest.kantariaGiftsReceived&&actor.id==='jason'&&!quest.egorianJasonBack)commands.push(['maximize','Maximize']);
 $('actions').classList.toggle('has-aux',commands.length>4);
 commands.forEach(([action,label],i)=>{const b=document.createElement('button');const remaining=Math.max(0,SPECIAL[actor.id].uses-uses[actor.id]);const detail=script?script.name+' · '+script.description:commandSummary(action,actor.id);const title=document.createElement('span'),subtitle=document.createElement('span');title.className='command-title';subtitle.className='command-subtitle';title.textContent=script?.label||({attack:'ATTACK',special:'SKILL'+(sneakCue(action,actor.id)?.label||''),guard:'GUARD',potion:'POTION',mend:'MEND',smoke:'SMOKE',phase:'PHASE',maximize:'MAXIMIZE'})[action];subtitle.textContent=script?script.name:commandCardSummary(action,actor.id);if(script)subtitle.classList.add('scripted-command');b.append(title,subtitle);b.dataset.action=action;b.onfocus=()=>{if(battle.control.mode==='commands'){battle.control.index=i;paintCombatSelection();}};b.title=detail;b.setAttribute('aria-label',detail);b.disabled=battle.busy||(!script&&action==='special'&&uses[actor.id]>=SPECIAL[actor.id].uses)||(action==='potion'&&potions<=0)||(action==='mend'&&mendUses<=0)||(action==='smoke'&&quest.smokeUsed)||(action==='phase'&&!Inventory.giftCharges(quest,actor.id))||(action==='maximize'&&(!Inventory.giftCharges(quest,actor.id)||!remaining));b.onclick=()=>{if(battle.control.mode!=='commands'&&battle.control.action===action)performAction(action);else{battle.control.index=i;beginCombatChoice(action);}};$('actions').append(b);});
 paintParty();const buttons=combatButtons();if(buttons[battle.control.index]?.disabled)battle.control.index=Math.max(0,buttons.findIndex(b=>!b.disabled));paintCombatSelection();
}
async function performAction(action){try{await performActionImpl(action);}catch(e){if(e!==CANCEL){console.error(e);if(battle){battle.busy=false;paintBattle();}}}}
function fieldAidVisible(clear){
 // Once per emergency, in free exploration only. No prediction of the next event.
 if(fieldAid.epoch!==epoch){fieldAid.epoch=epoch;fieldAid.shown=false;}
 if(units.length<4||quest.guapoBanquetComplete)return false;
 let standing=0,canHeal=false;
 for(const {id} of units){
  if(hp[id]>0)standing++;
  else if(hp[id]===0&&!potionRefusal(id))canHeal=true;
 }
 if(standing>2){fieldAid.shown=false;return false;}
 if(fieldAid.shown&&fieldAid.scene!==scene)fieldAid.until=0;
 if(!clear||!standing||!canHeal||potions<=0||scenes[scene].name.length>37)return false;
 const now=performance.now();
 if(!fieldAid.shown){fieldAid.shown=true;fieldAid.scene=scene;fieldAid.until=now+5000;}
 return fieldAid.scene===scene&&now<fieldAid.until;
}
function potionRefusal(id){
 if(battle?.covenantJasonKilled&&id==='jason')return 'Jason is dead. A potion cannot bring him back.';
 // The manticore opening caps J’Mal at half HP, even after a field potion.
 if(!battle&&id==='jamal'&&quest.archerAmbushed&&!quest.manticoreDrivenOff&&!quest.manticoreDefeated&&
    scene==='fort_assault'&&hp.jamal>=Math.floor(STATS.jamal.hp/2))return 'J’Mal starts at half HP. Heal him in battle.';
 // The party can open Inventory between Viggo's defeat and the safehouse.
 if(id!=='jamal'||!quest.templeWound)return '';
 if(!battle&&quest.victory&&!quest.done&&!quest.chapter2&&hp.jamal===0)return 'J’Mal is too badly injured to drink.';
 return battle?.kind==='temple'?'J’Mal is too badly injured to swallow a potion. He cannot consume it.':'';}
function initiativeOpening(){
 // An opening scene resolves before the first turn at the stone and the shrine.
 // Do not promise a first actor while the scene can still change the lineup.
 const scripted=battle.scripted||window.BarrowCovenant?.isCovenantBattle(battle.kind)||battle.kind==='ilnius_archons';
 let first=-1;
 const status=battle.order.map((entry,i)=>{
  if(Initiative.eligible(entry,units,battle.enemies,hp,battle.round,battle.paralyzed)){
   if(!scripted&&first<0)first=i;
   return '';
  }
  if(entry.side==='enemy')return battle.enemies[entry.index]?.hp>0?'acted':'down';
  return hp[units[entry.index]?.id]>0?'paralyzed':'down';
 });
 return {first,status};
}
function chooseHealingAlly(action){
 const best=suggestedHealingAlly(action);
 if(best)battle.ally=best;
}
// Share the proposed recipient with the card and cursor. Only opening
// target selection may change the player's chosen ally.
function suggestedHealingAlly(action){
 const eligible=id=>hp[id]<STATS[id].hp&&(action!=='potion'||!potionRefusal(id));
 if(units.some(u=>u.id===battle.ally&&eligible(u.id)))return battle.ally;
 let best=null;
 for(const {id} of units)if(eligible(id)&&(!best||hp[id]*STATS[best].hp<hp[best]*STATS[id].hp))best=id;
 return best;
}
function commandRecipient(action){
 if(action!=='potion'&&action!=='mend')return null;
 return battle.control?.mode==='ally'&&battle.control.action===action?battle.ally:suggestedHealingAlly(action);
}
function combatFocus(actor,command){
 if(!actor||battle.busy||battle.reveal||battle.scripted)return null;
 const mode=battle.control?.mode;
 if(mode==='ally')return units.find(u=>u.id===battle.ally)||null;
 if(mode==='commands'){
  if(command==='guard'||command==='phase')return actor;
  if(command==='smoke')return null;
  if(command==='potion'||command==='mend'){
   const id=commandRecipient(command);
   return id?units.find(u=>u.id===id):null;
  }
 }
 return battle.enemies[battle.target];
}
function unarmedWeapon(id){return window.NextChapter?.unarmed?.(id,battle?.kind);}
function combatOutcome(actor,target,skill,value,roll,bonus){
 const move=skill?(actor.id==='draymus'&&battle.kind==='armory_heist'?'Shocking Grasp':skill.name):(unarmedWeapon(actor.id)||window.SouthRoad?.lance(actor.id,battle.kind)||Inventory.weapon(inventory,actor.id)).move;
 const caster=skill&&['jason','draymus'].includes(actor.id);
 const first=NAMES[actor.id]+(caster?' casts ':' · ')+move;
 const outcome=target.name+': '+(value===null?'miss':'−'+value+(target.resolve?' resolve':' HP'));
 const usesLeft=skill?'['+Math.max(0,skill.uses-uses[actor.id])+'/'+skill.uses+'] uses':'';
 const detail=value===null?'D20 '+roll+' '+(bonus>=0?'+':'−')+Math.abs(bonus)+(usesLeft?' · '+usesLeft:''):actor.id==='draymus'&&battle.kind==='armory_heist'&&skill?'Spectral Hand · '+usesLeft:usesLeft;
 return [first,outcome,detail].filter(Boolean).join('\n');
}
async function performActionImpl(action){
 if(Handheld.isOpen()||!battle||battle.busy||dialogOpen||taskBusy)return;const token=epoch,actor=activeUnit();if(!actor)return;if(battle.scripted)return battle.script.act(action,actor);const target=battle.enemies[battle.target]?.hp>0?battle.enemies[battle.target]:livingEnemy();if(!target)return;
 if(action==='special'&&uses[actor.id]>=SPECIAL[actor.id].uses||action==='potion'&&potions<=0||action==='mend'&&mendUses<=0||action==='smoke'&&quest.smokeUsed)return;
 if(action==='phase'&&(actor.id!=='jamal'||!Inventory.giftCharges(quest,actor.id)))return;
 if(actor.id==='jason'&&quest.egorianJasonBack&&['special','mend','maximize'].includes(action))return;
 if(action==='maximize'&&(actor.id!=='jason'||!Inventory.giftCharges(quest,actor.id)||uses[actor.id]>=SPECIAL[actor.id].uses))return;
 if(action==='special'&&unarmedWeapon(actor.id))return;
 const refusal=action==='potion'?potionRefusal(battle.ally||actor.id):'';if(refusal){battle.control.mode='commands';battle.control.action=null;log(refusal);paintBattle();return;}
 if(action==='potion'||action==='mend'){
  const id=battle.ally||actor.id;
  if(hp[id]>=STATS[id].hp)return;
 }
 battle.control.mode='commands';battle.control.action=null;battle.busy=true;$('battle-message').classList.remove('command-preview');paintBattle();
 if(action==='guard'){await animateAction(actor,actor,'guard',true,null,{start:NAMES[actor.id]+' · Guard'});actor.guard=true;log(NAMES[actor.id]+' guards · AC +4, half damage.');}
 else if(action==='potion'||action==='mend'){
  const id=battle.ally||actor.id,recipient=units.find(u=>u.id===id),potion=action==='potion';
  const title=NAMES[actor.id]+' · '+(potion?'Healing potion':'Infernal Mending');
  const value=await damage(potion?[2,4,2]:[2,8,3],title),before=hp[id];
  const caption={start:title+'\n'+NAMES[id]};
  await animateAction(actor,recipient,action,true,()=>{
   hp[id]=Math.min(STATS[id].hp,hp[id]+value);
   if(potion)potions--;else mendUses--;
   const healed=hp[id]-before;
   flash(recipient,'+'+healed,'#a8d8a0');
   caption.result=caption.start+' +'+healed+' HP ['+(potion?potions:mendUses)+'/2]';
  },caption);
  log(caption.result);
 }
 else if(action==='phase'){await animateAction(actor,actor,'guard',true,null,{start:NAMES[actor.id]+' · Phase',phaseCast:true});actor.ethereal=true;quest.mosswaterSpent=(quest.mosswaterSpent||0)+1;log('J’Mal phases until his next turn. ['+Inventory.giftCharges(quest,actor.id)+'/5].');}
 else if(action==='smoke'){await animateAction(actor,target,'smoke',true,null,{start:NAMES[actor.id]+' · Smoke bomb'});quest.smokeUsed=true;battle.smoke=2;log('J’Mal throws a smoke bomb. Enemies take −4 to hit this round'+(smokeDuration()>1?' and next':'')+'. [0/1 remaining]');}
 else{
  const maximized=action==='maximize';
  const skill=action==='special'||maximized?SPECIAL[actor.id]:null;if(skill)uses[actor.id]++;
  if(maximized)quest.dragonHelmSpent=(quest.dragonHelmSpent||0)+1;
  const defense=EnemyTactics.defense(target,battle.enemies,STATS);
  const bonus=STATS[actor.id].atk+(skill?.bonus||0),total=skill?.auto?null:await rollDice(NAMES[actor.id]+' · Attack',20,1,bonus,'AC '+defense),roll=total===null?null:total-bonus,hit=skill?.auto||roll===20||roll!==1&&total>=defense;
  let value=null;
  if(hit){
   const baseDice=skill?.dmg||unarmedWeapon(actor.id)?.dmg||STATS[actor.id].dmg;
   const dice=window.SouthRoad?.damageDice(actor.id,battle.kind,baseDice)||baseDice;
   const fixed=maximized?Array(dice[0]).fill(dice[1]):null;
   value=await damage(dice,NAMES[actor.id]+' · '+(maximized?'Maximized Burning Hands':skill?.name||'Damage'),fixed);
   if(STATS[actor.id].frostDice)value+=await damage([1,6,0],'Silent Sentry · Frost');
   if(skill&&actor.id==='jamal'&&target.hitRound===battle.round)value+=await damage([1,6,0],'J’Mal · Sneak attack bonus');
  }
  const result=combatOutcome(actor,target,skill,value,roll,bonus);
  const caption={start:result.split('\n',1)[0]+'\n'+target.name,result,maximized,critical:roll===20};
  await animateAction(actor,target,maximized?'special':action,hit,hit?()=>hitTarget(actor,target,value,action):null,caption);
  if(hit){
   target.hitRound=battle.round;
   if(skill?.drain)hp[actor.id]=Math.min(STATS[actor.id].hp,hp[actor.id]+value);
  }else{
   actor.lunge=.22;
   flash(target,'MISS','#bfc1d1');
  }
  log(result);
 }
 paintBattle();await delay(280);if(token!==epoch||!battle)return;
 if(window.NextChapter?.surrenderReady(battle)){
  const position=battle.returnPosition;
  battle=null;
  $('battle').hidden=true;$('enemy-intents').hidden=true;$('character').disabled=false;
  run(()=>NextChapter.afterBoarding(position));
  return;
 }
 ChurchArc.dismissSummons(battle);
 ArmoryArc.resolvePorchFlight(battle);
 if(!livingEnemy()&&window.NextChapter?.isAmbush?.(battle.kind)){
  const position=battle.returnPosition;
  battle=null;
  $('battle').hidden=true;$('enemy-intents').hidden=true;window.NextChapter?.syncRoster();
  run(()=>NextChapter.afterPezzackAmbush(position));
  return;
 }
 if(!livingEnemy()){if(finishBellflowerBoarding())return;const {kind,returnPosition}=battle;battle=null;$('dice-panel').hidden=true;$('battle').hidden=true;window.NextChapter?.syncRoster();if(window.IlniusFountain?.isBattle(kind)){$('enemy-intents').hidden=true;run(()=>IlniusFountain.afterBattle(kind,returnPosition));return;}if(window.DinyarRecon?.isDinyarBattle(kind)){$('enemy-intents').hidden=true;run(()=>DinyarRecon.afterBattle(kind,returnPosition));return;}if(window.DarkRain?.isBearBattle(kind)){$('enemy-intents').hidden=true;run(()=>DarkRain.afterBattle(returnPosition));return;}if(window.TathlumHunt?.isHuntBattle(kind)){$('enemy-intents').hidden=true;run(()=>TathlumHunt.afterBattle(returnPosition));return;}if(window.BarrowCovenant?.isCovenantBattle(kind)){$('enemy-intents').hidden=true;run(()=>BarrowCovenant.afterBattle(returnPosition));return;}if(window.BarrowTrail?.isTrailBattle(kind)){$('enemy-intents').hidden=true;run(()=>BarrowTrail.afterBattle(kind,returnPosition));return;}if(window.SethicMansion?.isMansionBattle(kind)){$('enemy-intents').hidden=true;run(()=>SethicMansion.afterBattle(kind,returnPosition));return;}if(kind==='rachikan_raid'){$('enemy-intents').hidden=true;run(()=>Rachikan.afterBattle(returnPosition));return;}if(kind==='belde_watch'){$('enemy-intents').hidden=true;run(()=>Belde.afterBattle(returnPosition));return;}if(kind==='pale_vokadus_duel'){$('enemy-intents').hidden=true;run(()=>PaleBall.afterBattle(returnPosition));return;}if(kind==='nicolo_gray_men'){$('enemy-intents').hidden=true;run(()=>NicoloArc.afterBattle(returnPosition));return;}if(kind==='sethic_hogs'){$('enemy-intents').hidden=true;run(()=>SethicFarm.afterBattle(returnPosition));return;}if(kind.startsWith('efisio_')){$('enemy-intents').hidden=true;run(()=>EfisioArc.afterBattle(kind,returnPosition));return;}if(kind==='arego_fex_rematch'){$('enemy-intents').hidden=true;run(()=>AregoReturn.afterBattle(returnPosition));return;}if(kind==='arego_cell_devils'){$('enemy-intents').hidden=true;run(()=>InfernoGate.afterBattle(returnPosition));return;}if(kind.startsWith('arego_')){$('enemy-intents').hidden=true;run(()=>FortArego.afterBattle(kind,returnPosition));return;}if(kind==='senara_graveyard_angel'){$('enemy-intents').hidden=true;run(()=>SenaraGraveyard.afterBattle(returnPosition));return;}if(kind==='senara_wagon_escort'){$('enemy-intents').hidden=true;run(()=>SenaraWagon.afterBattle(returnPosition));return;}if(kind==='whisperwood_unicorn_assault'){$('enemy-intents').hidden=true;run(()=>WhisperwoodGlade.afterBattle(returnPosition));return;}if(kind.startsWith('whisperwood_')){$('enemy-intents').hidden=true;run(()=>WhisperwoodCamp.afterBattle(kind,returnPosition));return;}if(kind==='egorian_bodyguards'){$('character').disabled=true;$('enemy-intents').hidden=true;run(()=>EgorianExecution.afterBattle(returnPosition));return;}if(kind.startsWith('south_road_')){$('character').disabled=true;$('enemy-intents').hidden=true;run(()=>SouthRoad.afterBattle(kind,returnPosition));return;}if(kind.startsWith('fastness_')){$('enemy-intents').hidden=true;run(()=>FastnessArc.afterBattle(kind,returnPosition));return;}if(kind.startsWith('supply_')){updateObjective();paintParty();run(()=>SupplyArc.afterBattle(kind));return;}if(kind.startsWith('covert_')){updateObjective();paintParty();run(()=>CovertArc.afterBattle(kind));return;}if(kind.startsWith('disruption_')){updateObjective();paintParty();run(()=>DisruptionArc.afterBattle(kind));return;}if(kind.startsWith('kantaria_')){updateObjective();paintParty();run(()=>KantariaArc.afterBattle(kind));return;}if(kind.startsWith('court_')){updateObjective();paintParty();run(()=>CourtArc.afterBattle(kind));return;}if(kind.startsWith('fort_')){updateObjective();paintParty();run(()=>FortArc.afterBattle(kind));return;}if(kind.startsWith('armory_')){updateObjective();paintParty();run(()=>ArmoryArc.afterBattle(kind));return;}if(kind.startsWith('church_')){updateObjective();paintParty();run(()=>ChurchArc.afterBattle(kind));return;}if(['ovinnik','execution'].includes(kind)){updateObjective();paintParty();run(()=>PoliticalMovement.afterBattle(kind));return;}if(['bolgart','wereboar'].includes(kind)){updateObjective();paintParty();run(()=>LastStand.afterBattle(kind));return;}if(kind==='deputies'){updateObjective();paintParty();run(()=>window.NextArc.afterBattle(returnPosition));return;}quest.victory=true;updateObjective();paintParty();save();run(async()=>{await say(null,'Viggo is dead at his own altar.');await say('freya','Clean. Now the rapier.');});return;}
 await advanceInitiative(true,token);
}
function beginInitiative(){
 if(!battle?.pendingInit)return;const current=battle,token=epoch;current.pendingInit=false;current.busy=true;current.reveal=true;
 current.order=Initiative.roll(units,current.enemies,NAMES,()=>1+Math.floor(Math.random()*20));current.turn=0;
 const {first,status}=initiativeOpening();
 const list=$('initiative-results');list.replaceChildren();current.order.forEach((entry,i)=>{
  const row=document.createElement('li');row.className='init-'+entry.side+(i===first?' init-first':status[i]?' init-wait':'');row.style.setProperty('--rank',i);const rank=document.createElement('span'),die=document.createElement('span'),copy=document.createElement('span'),name=document.createElement('strong'),math=document.createElement('small');
  rank.textContent=i+1;die.className='init-die';die.innerHTML=dieMarkup(20,entry.die);name.className='init-name';name.textContent=entry.name+(status[i]==='paralyzed'?' · Paralyzed':status[i]==='down'?' · Down':'');
  const note=i===first?' · First turn':status[i]==='paralyzed'?' · Skips round 1':status[i]==='acted'?' · Already acted':'';
  math.textContent='D20 '+entry.die+' '+signed(entry.modifier)+' = '+entry.total+note;copy.append(name,math);row.append(rank,die,copy);list.append(row);
 });
 window.PresentationPolish?.paintDice();$('initiative-reveal').hidden=false;$('dice-panel').hidden=true;labelConfirm($('initiative-start'),reduce.matches?'Start battle':'Skip reveal');$('initiative-start').focus({preventScroll:true});paintBattle();
 delay(reduce.matches?0:1500).then(()=>{if(epoch===token&&battle===current&&current.reveal)labelConfirm($('initiative-start'),'Start battle');});
}
async function startInitiative(){
 if(!battle?.reveal)return;const token=epoch;battle.reveal=false;$('initiative-reveal').hidden=true;keys.clear();
 try{if(window.BarrowCovenant?.isCovenantBattle(battle.kind))await BarrowCovenant.openingStrike(battle);if(window.IlniusFountain?.isBattle(battle?.kind))await IlniusFountain.openingStrike(battle);await advanceInitiative(false,token);}catch(e){if(e!==CANCEL){console.error(e);if(battle){battle.busy=false;paintBattle();}}}
}
// Ten linked encounters run from the cave rest to Oppian. A severely
// depleted checkpoint can leave no practical way to win or retreat.
function canRally(kind,saved){
 if(!kind||!saved||saved.scene!==scene||!saved.quest.chapter14||saved.quest.chapter15Complete)return false;
 const supply={supply_mines:'kantaria_mines',supply_cult:'lamashtu_grotto',supply_fort:'kantaria_perimeter'};
 const tower=['fastness_gate','fastness_hall','fastness_chapel','fastness_study','fastness_landing','fastness_gallery','fastness_summit'];
 if(supply[kind]!==scene&&!(kind===scene&&tower.includes(kind)))return false;
 let total=0,maximum=0;
 for(const {id} of units){total+=saved.hp[id];maximum+=STATS[id].hp;}
 return total*4<maximum;
}
function rallyParty(kind,saved){
 if(!canRally(kind,saved))return;
 // Leave the loaded checkpoint intact until the next ordinary save.
 hp={...hp};
 for(const {id} of units)hp[id]=Math.max(hp[id],Math.ceil(STATS[id].hp/4));
 paintParty();
}
function defeatOptions(kind,saved=kind&&readSave()){
 const rally=!!kind&&canRally(kind,saved);
 const prompt=rally?'Return to the checkpoint? Rally raises each companion to at least 25% HP. Supplies stay spent.':'Return to the last checkpoint?';
 const labels=['Retry the encounter','Return to main menu'];
 if(rally)labels.splice(1,0,'Rally and retry');
 return {rally,prompt,labels};
}
function initiativeDefeat(){
 if(!battle||!units.every(u=>hp[u.id]<=0))return false;
 const kind=battle.kind;
 battle=null;
 $('battle').hidden=true;
 $('initiative-reveal').hidden=true;
 $('enemy-intents').hidden=true;
 $('character').disabled=false;
 run(()=>fail('The party is overwhelmed. Return to the checkpoint before this encounter.',kind));
 return true;
}
function finishBellflowerBoarding(){
 if(!battle||!window.BellflowerBarge?.retreatReady(battle))return false;
 const position=battle.returnPosition;
 battle=null;
 $('battle').hidden=true;
 $('enemy-intents').hidden=true;
 window.NextChapter?.syncRoster();
 run(()=>BellflowerBarge.afterBattle(position));
 return true;
}
async function advanceInitiative(increment,token){
 if(!battle||token!==epoch)return;if(increment)battle.turn++;
 while(battle&&token===epoch){
  if(initiativeDefeat())return;
  if(battle.turn>=battle.order.length){
   if(finishBellflowerBoarding())return;
   await ChurchArc.support();if(!battle||token!==epoch)return;
   window.AregoReturn?.support();window.NicoloArc?.support();
   battle.round++;battle.turn=0;battle.smoke=Math.max(0,battle.smoke-1);battle.enemies.forEach(e=>e.shaken=Math.max(0,(e.shaken||0)-1));
   if(battle.paralyzed&&battle.round===2){battle.paralyzed=null;log('J’Mal shakes off paralysis.');}planEnemyRound();
  }
  const entry=battle.order[battle.turn];if(!Initiative.eligible(entry,units,battle.enemies,hp,battle.round,battle.paralyzed)){battle.turn++;continue;}
  const actor=Initiative.actor(entry,units,battle.enemies);
  if(entry.side==='party'){actor.guard=false;actor.ethereal=false;battle.busy=false;paintBattle();canvas.focus({preventScroll:true});return;}
  battle.busy=true;paintBattle();await enemyStrike(actor,token);if(!battle||token!==epoch)return;if(initiativeDefeat())return;battle.turn++;
 }
}
$('initiative-start').onclick=startInitiative;

async function enemyStrike(enemy,token){
 if(!battle||token!==epoch||enemy.actedRound===battle.round)return;
 enemy.actedRound=battle.round;
 if(!enemy.intent)planEnemyRound();
 if(await window.FastnessArc?.enemySupport(enemy))return;
 if(token!==epoch||!battle)return;
 const intent=enemy.intent,target=units.find(u=>u.id===intent?.target);
 // Keep the announced target: a fallen target costs the enemy this action.
 if(!target||hp[target.id]<=0){log(enemy.name+' · Target down.');return;}
 if(target.ethereal){log(enemy.name+' cannot strike J’Mal while he is phased.');return;}
 await window.ChurchArc?.enemyPreparation?.(enemy);if(token!==epoch||!battle)return;
 // The last roll decides the pace, even if the setting changed during the attack.
 const quick=()=>battle.order?.[battle.turn]?.side==='enemy'&&!battle.scripted&&!battle.reveal&&Handheld.quickDice?.()&&!reduce.matches;
 let atImpact=quick();
 // At full motion the 600 ms strike has 228 ms of follow-through after
 // contact. In Quick dice that doubles as the 220 ms result hold.
 const strike=async(hit,line,impact)=>{
  if(atImpact&&reduce.matches)atImpact=false;
  const report=()=>{if(!hit)flash(target,'MISS','#bfc1d1');log(line);};
  await animateAction(enemy,target,intent.effect||'attack',hit,()=>{
   impact?.();if(atImpact)report();
  },{start:enemy.name+' · '+intent.move+'\n'+NAMES[target.id],result:line,critical:roll===20});
  if(!atImpact)report();
 };
 const penalty=(battle.smoke?4:0)+(enemy.shaken?2:0),bonus=STATS[enemy.id].atk-penalty,ac=combatAC(target.id)+(target.guard?4:0),total=await rollDice(enemy.name+' · '+intent.move+' → '+NAMES[target.id],20,1,bonus,'AC '+ac),roll=total-bonus;
 if(token!==epoch||!battle)return;
 if(roll===20||roll!==1&&total>=ac){
  atImpact=quick();
  const rolled=await damage(STATS[enemy.id].dmg,enemy.name+' · Damage');
  const raw=rolled+intent.extra;
  const armor=intent.physical===false?0:(STATS[target.id].physicalDR||0);
  const absorbed=Math.min(raw,armor);
  const value=EnemyTactics.damage(raw,target.guard,armor);
  const protection=[];
  if(absorbed)protection.push('Zara Geitta −'+absorbed);
  if(target.guard)protection.push('Guard −'+(raw-absorbed-value));
  const line=[enemy.name+' · '+intent.move,NAMES[target.id]+': −'+value+' HP',protection.join(' · ')].filter(Boolean).join('\n');
  await strike(true,line,()=>{
   hp[target.id]=Math.max(0,hp[target.id]-value);
   const style=typeof physicalStyle==='function'?physicalStyle(battle.animation):'';
   let cue='hit';
   if(intent.effect==='parnoneryx_breath')cue='inferno-hit';
   else if(intent.effect==='balisse_flame')cue='banish';
   else if(intent.effect==='arcaneBolt')cue='spark-hit';
   else if(target.guard)cue='brace';
   else if(style==='claw'||style==='fang')cue='maul-hit';
   else if(style==='crush')cue='hammer-hit';
   else if(style==='thrust'||style==='knife'||style==='lance')cue='point-hit';
   else if(style==='cut'||style==='crescent')cue='sweep-hit';
   GameAudio.effect(cue);
   flash(target,'−'+value,'#ee9a88');
  });
 }else{
  await strike(false,enemy.name+' misses '+NAMES[target.id]+(target.guard?'’s guard.':'.'));
 }
 paintParty();
 if(!atImpact)await delay(220);
}
async function retryUnavailable(){
 await say('Checkpoint','The checkpoint changed or could not be read. Review your saves at the main menu.');
 reset();TitleScreen.show(true);
}
async function fail(text,kind=null){
 await say('Defeat',text);
 const saved=readSave('retry');
 if(!saved)return retryUnavailable();
 const {rally,prompt,labels}=defeatOptions(kind,saved);
 const choice=await say(null,prompt,labels.map(label=>'['+label+']'));
 if(choice===0||(rally&&choice===1))return reset(true,null,choice===0?null:kind,true);
 reset();TitleScreen.show(true);
}
function stepUnit(u,gx,gy){if(!passable(gx,gy))return false;const tx=gx*T+8,ty=gy*T+8,dx=tx-u.x,dy=ty-u.y;u.dir=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';u.step={sx:u.x,sy:u.y,tx,ty,p:0};return true;}

const heardFire=new WeakSet();
function fireStep(s){
 // One approach per visit. A restored position and idle frames are silent.
 if(heardFire.has(units))return;
 const camp=scene==='whisperwood_night_camp';
 if(camp ? quest.whisperwoodWatchSet : quest.porchCleared||quest.cimriRecovered)return;
 const x=camp?150:448,y=camp?216:154;
 if(Math.hypot(s.sx-x,s.sy-y)>140&&Math.hypot(s.tx-x,s.ty-y)<=140){
  heardFire.add(units);
  GameAudio.effect(camp?'camp-embers':'embers');
 }
}

// Record actual departures from snow, never the synthetic follower trail
// used to set up a new formation. Reseeding the party leaves no old tracks.
const snowTracks=new WeakMap();
function snowStep(s){
 if(!units.length)return;
 const dx=(s.tx-s.sx)/16,dy=(s.ty-s.sy)/16;
 if(Math.abs(dx)+Math.abs(dy)!==1)return;
 const side=s.foot?3:-3;
 const x=s.sx+dy*side,y=s.sy-dx*side;
 let prints=snowTracks.get(units[0]);
 if(!prints){prints=[];snowTracks.set(units[0],prints);}
 // A follower may put a boot in a print the leader just made.
 const old=prints.findIndex(p=>p.x===x&&p.y===y);
 if(old!==-1)prints.splice(old,1);
 if(prints.length>=32)prints.shift();
 prints.push({x,y,dx,dy});
}
function winterField(paint,t,top=0){
 const yard=scene==='frost_giant_yard',slope=scene==='molthune_remorhaz_slope';
 if(!yard&&!slope&&scene!=='molthune_waystation')return;
 const prints=(yard||slope)&&snowTracks.get(units[0]);
 if(prints){
  const span=units.length===1?22:32;
  for(let i=0;i<prints.length;i++){
   const fade=1-(prints.length-i-1)/span;
   if(fade<=0)continue;
   const {x,y,dx,dy}=prints[i],px=x+dx,py=y+dy+top;
   // A toe, separate heel and a bright lip of displaced snow.
   const ink=yard?'#344573':'#46639e',a=.64*fade;
   paint(px-2,py+2,5,1,'#ffffff',a);
   paint(px-(dx?2:1),py-1,dx?5:4,3,ink,a);
   paint(x-4*dx-1,y+top-3*dy-1,dx?2:3,2,ink,a*.8);
  }
 }
 if(reduce.matches)return;
 // Light snow against the roofs. A low gust carries powder across
 // exposed ground, leaving the mountain shelter in the lee.
 const shelter=!yard&&!slope;
 for(let i=0;i<(shelter?27:39);i++){
  const close=i%4===0,age=(i*.618034+t*(close?.147:.087))%1;
  const x=Math.floor((i*107+45+age*(slope?218:73)+7*Math.sin(i+age*7))%637);
  const y=Math.floor(age*396);
  const alpha=Math.min(1,age*8,(1-age)*6)*(close?.86:.6);
  paint(x,y+top,close?3:2,close?2:1,'#fffefa',alpha);
 }
 if(!shelter){
  const gust=t%(yard?8:5.6);
  if(gust<3.5)for(let i=0;i<19;i++){
   const p=(gust-(i*17%19)*.046)/2.6;
   if(p<=0||p>=1)continue;
   const x=Math.round(80+475*p);
   const y=Math.round((yard?255:292)+i*7%33-39*p+Math.sin(i+5*p)*3);
   paint(x,y+top,4+i%9,1,'#ffffff',Math.sin(p*Math.PI)*.66);
  }
 }
}
function advance(u,dt,speed){
 const s=u.step;
 if(!s)return false;
 // Each tile carries one footfall. Remember the foot at the start so
 // changing speed or carrying a partial frame cannot skip a contact.
 if(s.foot===undefined)s.foot=Math.round((u.anim||0)*5)&1;
 s.p=Math.min(1,s.p+dt*speed);
 u.x=s.sx+(s.tx-s.sx)*s.p;
 u.y=s.sy+(s.ty-s.sy)*s.p;
 // Existing four-pose sheets use tenths of a second. Center the leading
 // foot in the middle eight pixels and meet the neutral pose at each seam.
 const phase=(3+2*s.foot+Math.floor(s.p*2+.5000001))%4;
 u.anim=(phase+.5)/10;
 if(s.p>=1){
  if(scene==='frost_giant_yard'||scene==='molthune_remorhaz_slope')snowStep(s);
  if((scene==='whisperwood_night_camp'||scene==='burning_jail')&&u===units[0])fireStep(s);
  u.x=s.tx;u.y=s.ty;u.step=null;return true;
 }
 return false;
}
function walkTo(gx,gy){if(!ready||introOpen||journeyOpen||levelOpen||dialogOpen||taskBusy||battle)return;const u=units[0],from=u.step?cell(u.step.tx,u.step.ty):cell(u.x,u.y),p=findPath(from,[gx,gy]);if(p){if(u.step)delete u.step.turn;path=p;return true;}return false;}
function beginWalkTap(d){
 if(!ready||introOpen||journeyOpen||levelOpen||dialogOpen||taskBusy||battle||!DIR[d])return false;
 const u=units[0];
 path=[];
 if(u.step){
  // Remember just the most recent turn. A confirmed interaction takes precedence.
  if(!u.step.interaction)u.step.turn=d;
  return false;
 }
 const a=cell(u.x,u.y),v=DIR[d];
 u.dir=d;
 return stepUnit(u,a[0]+v[0],a[1]+v[1]);
}
function nextWalkStep(u){
 // D-pad diagonals prefer the newer direction, then slide along a blocked edge.
 for(const d of [...keys].reverse())if(d!=='run'&&beginWalkTap(d))return true;
 if(!path.length)return false;
 const to=path.shift();
 if(stepUnit(u,...to))return true;
 // A patrol can cross a click route. Never skip a newly blocked cell.
 const goal=path.at(-1);
 path=goal?findPath(cell(u.x,u.y),goal)||[]:[];
 return false;
}
function followTrail(f,i){
 const next=fieldFormation?.(i);
 if(next===false)return false;
 if(next)return stepUnit(f,...cell(...next));
 const desired=trail[Math.min(i*2,trail.length-1)];
 if(!desired)return false;
 const from=cell(f.x,f.y),distance=Math.abs(from[0]-desired[0])+Math.abs(from[1]-desired[1]);
 if(!distance)return false;
 if(distance===1)return stepUnit(f,...desired);
 const p=findPath(from,desired);
 return !!p?.length&&stepUnit(f,...p[0]);
}
function update(dt){if(campaignLoading||Handheld.isOpen()||$('save-import-dialog').open)return;if(ready&&!introOpen&&!journeyOpen&&!levelOpen&&!briefingOpen&&!dialogOpen&&!taskBusy&&!battle)updateCitizens(dt,null,path.length>0);
 for(const u of units){u.flash=Math.max(0,(u.flash||0)-dt);u.lunge=Math.max(0,(u.lunge||0)-dt);}for(const e of battle?.enemies||[]){e.flash=Math.max(0,(e.flash||0)-dt);e.lunge=Math.max(0,(e.lunge||0)-dt);}
 fx=fx.filter(f=>(f.life-=dt)>(f.superseded ? .5 : 0));if(!ready||introOpen||journeyOpen||levelOpen||dialogOpen||taskBusy||battle)return;
 const u=units[0],speed=keys.has('run')?8:5;
 // Carry the fraction of a frame left after a tile into the next tile.
 let remaining=dt;
 while(remaining>1e-7){
  if(!u.step&&!nextWalkStep(u))break;
  const {interaction,turn,p}=u.step,spent=Math.min(remaining,(1-p)/speed);
  if(!advance(u,spent,speed))break;
  remaining-=spent;
  trail.unshift(cell(u.x,u.y));
  trail=trail.slice(0,64);
  if(interaction){void interact(interaction);return;}
  if(window.DinyarRecon?.canSensePostern())break;
  if(turn)beginWalkTap(turn);
 }
 for(let i=1;i<units.length;i++){
  const f=units[i];
  let left=dt;
  while(left>1e-7){
   if(!f.step&&!followTrail(f,i))break;
   const spent=Math.min(left,(1-f.step.p)/speed);
   if(!advance(f,spent,speed))break;
   left-=spent;
  }
 }
 if(!u.step&&window.DinyarRecon?.canSensePostern()){
  run(()=>DinyarRecon.sensePostern());
  return;
 }
}
// Tiny catches of lamplight on Freya's plate and Jason's travel cloak.
// Each row anchors the crown and both shoulders on an actual 55 px field
// pose: passing, first step, second step. Side frames mirror as a unit.
const LAMPLIGHT={
 rooms:new Set(['hinji_tavern','egorian_sethic_mansion','egorian_hotel_barato',
  'pezzack_egorian','egorian_efisio_apartment','egorian_bellflower_barge','guapo_party_boat']),
 plate:{
  up:[[-2,-8,8],[-1,-9,10],[-1,-8,9]],
  down:[[-2,-9,10],[-3,-9,10],[-2,-8,11]],
  side:[[-3,-8,2],[-3,-10,1],[-2,-9,2]]
 },
 cloak:{
  up:[[-2,-7,7],[-3,-8,7],[-2,-7,7]],
  down:[[0,-6,7],[-2,-7,7],[-2,-7,8]],
  side:[[-2,-5,3],[-3,-6,2],[-4,-8,1]]
 }
};
function walkingGlints(u,paint,handheld=false){
 const plate=u.id==='freya';
 if((!plate&&u.id!=='jason')||!LAMPLIGHT.rooms.has(scene)||u.pose||u.flash>0||
    u.lunge||u.opacity<1||hp[u.id]===0||!(plate?Inventory.hasFreyaPlate(quest):quest.egorianJasonBack))return;
 const flip=u.dir==='left',side=flip||u.dir==='right',up=u.dir==='up';
 const phase=u.step?Math.floor(u.anim*10)%4:1;
 const frame=!plate&&reduce.matches?0:phase===0?1:phase===2?2:0;
 const [crown,near,far]=LAMPLIGHT[plate?'plate':'cloak'][side?'side':up?'up':'down'][frame];
 let x=Math.round(u.x),y=Math.round(u.y)+(handheld?SCREEN.mapTop:0);
 if(plate)y-=(side?50:up?53:51)+(handheld?3:0);
 else{
  y-=up&&frame===2?55:54;
  if(!up&&!side&&u.step&&phase%2)y+=phase===1?1:-1;
  if(handheld&&(up&&frame||u.dir==='right'&&frame!==2))x++;
 }
 if(!handheld)ctx.save();
 const mark=(dx,dy,w,h,a)=>paint(x+(flip?-dx-w:dx),y+dy,w,h,plate?'#ffc47d':'#f2c698',a);
 mark(crown,0,3,1,.54);
 mark(crown-1,1,2,1,.43);
 mark(crown-2,2,1,2,.31);
 mark(near,11,3,1,plate ? .76 : .45);
 mark(near-1,12,2,1,plate ? .61 : .4);
 mark(near-1,13,1,2,.35);
 mark(far-1,13,2,1,plate ? .57 : .33);
 mark(far,14,1,2,.32);
 if(!handheld)ctx.restore();
}
// A low contact shadow and a short cast shadow follow a walking companion.
// Use the nearest authored lamp and leave airborne, hidden and staged poses alone.
function walkingShadow(u, lights, paint, top=0) {
 if (u.opacity===0 || u.pose || !Number.isFinite(u.x) || !Number.isFinite(u.y)) return;
 const x=Math.round(u.x),y=Math.round(u.y)+top;
 const opacity=u.opacity??1;
 let offset=2, reach=0, best=128*128;
 if (lights) for(const light of lights){
  const dx=x-light[0],dy=y-24-top-light[1],distance=dx*dx+dy*dy;
  if(distance>=best)continue;
  best=distance;
  reach=1-distance/(128*128);
  offset=Math.round(dx*reach*.22);
 }
 paint(x+offset-10,y-3,20,4,'#0c0716',(.21+.12*reach)*opacity);
 paint(x+Math.round(offset*.5)-12,y-2,24,4,'#0b0814',.26*opacity);
 paint(x-8,y-3,16,6,'#080715',.43*opacity);
 if(reach>.2)paint(x-offset-4,y,8,1,'#ffc87b',.4*reach*opacity);
}
function drawActor(g,u,height=55){
 const inField=!battle && g===ctx && height===55;
 if(inField){
  g.save();
  walkingShadow(u,scenes[scene]?.lights,paintScenePixel);
  g.restore();
 }
 if(window.EgorianDischarge?.drawActor(g,u,height))return;
 g.imageSmoothingEnabled=false;
 const variant=u.id==='freya'?window.EgorianTrial?.movement():u.id==='draymus'?window.EgorianMort?.movement():null;
 const meta=variant?.meta||window.PARTY_FRAMES[u.id];let im=variant?.image||sheets[u.id];if(!im)return;
 const row=u.dir==='up'?2:u.dir==='down'?0:1,col=u.step?meta.walkCycle[Math.floor(u.anim*10)%4]:0,f=col===3?meta.oppositeStep.frames[row]:meta.frames[row*3+col],scale=height/(f.scaleBasis||meta.maxHeight);if(col===3)im=sheets[u.id+'-opposite'];
 const x=Math.round(u.x),y=Math.round(u.y);
 if(!inField){g.fillStyle='#02060c66';g.fillRect(x-8,y-2,16,4);}
 g.save();g.translate(x,y+2-(u.lunge?Math.sin(u.lunge/.22*Math.PI)*5:0));if((u.dir==='left')!==!!f.flipX)g.scale(-1,1);g.globalAlpha*=u.opacity??(hp[u.id]===0?.38:1);
 g.drawImage(im,f.x,f.y,f.w,f.h,Math.round((f.x-f.anchorX)*scale),-Math.round(f.h*scale),Math.round(f.w*scale),Math.round(f.h*scale));g.restore();
}
function drawNPC(u){
 if(u.jailCarried)return;
 if(u.pose==='prone'&&u.jailShift)u={...u,x:u.x+u.jailShift};
 if(u.jailCel!==undefined&&u.pose!=='prone'){
  const i=u.jailCel,rows=i>=4?cimriPoses()[i-4]:rhonaPoses()[i];
  drawStoryCel(ctx,rows,u.x+(u.jailShift||0),u.y,i>=3);
  return;
 }
 if(window.TathlumHunt?.drawPatrol(ctx,u))return;
 const family=u.fallenSlot!==undefined&&window.costumeTrims?.()[scene];
 const trim=family?.id===u.id&&family.slots[u.fallenSlot];
 if(u.pose==='prone'||u.hp!==undefined&&u.hp<=0){
  ctx.save();ctx.globalAlpha*=u.opacity??(u.pose==='prone'||FALLEN_FIELD[u.id]?1:.65);
  const key=u.id==='sethic'&&scene==='barrow_covenant'?'sethicAltar':u.id;
  if(FALLEN_COMPANY.frames[key]||FALLEN_DEFENDERS.frames[key]||FALLEN_ENCOUNTERS[key]||FALLEN_FIELD[key]){
   drawFallenPose(ctx,key,u.x,u.y,false,u.fallenSlot);
   if(trim)drawTrim(ctx,trim[3],1,u.x,u.y);
  }
  else{
   ctx.translate(u.x,u.y);ctx.rotate(-Math.PI/2);
   drawNPC({...u,x:0,y:0,hp:undefined,pose:null});
  }
  ctx.restore();return;
 }
 if(u.id==='bruce'){drawActor(ctx,{...u,step:null,anim:0},55);return;}if(u.id==='reese'){drawActor(ctx,{...u,dir:'up',step:null,anim:0},55);return;}if(u.pose==='stocks'&&art.bolgartStocks){const im=art.bolgartStocks;ctx.drawImage(im,104,137,1046,1100,u.x-35,u.y-74,70,74);return;}
 if(u.id==='krenshar')return;
  if(u.id.startsWith('citizen-')||u.id.startsWith('execution-citizen-')){drawCitizen(u);return;}
 if(u.id==='tria'||u.id==='corrine'){drawQuestgiver(u.id,u.x,u.y,u.height||58);return;}
 if(window.FastnessArc?.drawNPC(u))return;
 if(window.SupplyArc?.drawNPC(u))return;if(window.CovertArc?.drawNPC(u))return;
 if(PoliticalMovement.drawNPC(u))return;
 // The silhouette belongs behind the Ash House screens. Later visitors
 // keep their dialogue and collision identity but use the revealed sprite.
 if(u.id==='razelago'&&scene!=='ash_house')u={...u,id:'razelago_revealed'};
 if((u.id==='tathlum_cave_giant'||u.id==='bob')&&u.opacity<1){
  ctx.save();ctx.globalAlpha*=u.opacity;window.NextArc.drawNPC(u);ctx.restore();return;
 }
 if(window.NextArc.drawNPC(u)){
  if(trim){
   // The desktop NPC uses the crop center. Field stamps use the foot anchor.
   const f=FUTURE_NPCS[u.id].frame;
   const dx=Math.round((f.anchorX-f.x-f.w/2)*u.height/f.h);
   ctx.save();drawTrim(ctx,trim[0],1,u.x+dx,u.y);ctx.restore();
  }
  return;
 }
 if(window.NextChapter.drawNPC(u))return;
 if(u.id==='guard'){const im=art.guard;ctx.drawImage(im,u.x-17,u.y-54,34,56);return;}
 const f=window.CHAPTER_NPCS[u.id],im=art.npcs;if(!f||!im)return;const scale=55/f.h;ctx.save();
 ctx.drawImage(im,f.x,f.y,f.w,f.h,Math.round(u.x-f.w*scale/2),Math.round(u.y-55),Math.round(f.w*scale),55);ctx.restore();
 if(battle&&u.hp>0){rect(u.x-16,u.y-64,32,3,'#151522');rect(u.x-16,u.y-64,Math.max(0,32*u.hp/u.max),3,'#c46652');}
}
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function buildFlicker(){
 flicker=[];
 const image=art[scene],lights=scenes[scene].lights;
 if(!image||!lights?.length)return;
 const sample=document.createElement('canvas');
 sample.width=640;sample.height=400;
 const g=sample.getContext('2d',{willReadFrequently:true});
 SceneLayers.foreground(g,image,{contain:MAP_LAYERS[scene]?.contain});
 let pixels;
 try{pixels=g.getImageData(0,0,640,400).data;}catch{return;}
 flicker=lights.map(([x,y],index)=>{
  const mask=document.createElement('canvas');
  mask.width=33;mask.height=49;
  const mg=mask.getContext('2d'),data=mg.createImageData(mask.width,mask.height);
  for(let yy=0;yy<mask.height;yy++)for(let xx=0;xx<mask.width;xx++){
   const wx=x-16+xx,wy=y-24+yy;
   const distance=((xx-16)/16)**2+((yy-24)/24)**2;
   if(distance>=1||wx<0||wy<0||wx>=640||wy>=400)continue;
   const pixel=(wy*640+wx)*4;
   const [r,green,b,alpha]=pixels.subarray(pixel,pixel+4);
   if(alpha===0||r<=125||green<=65||r<=green*1.12||green<=b*1.2)continue;
   const offset=(yy*mask.width+xx)*4;
   data.data.set([r,green,b,Math.round(alpha*Math.min(1,(r-110)/120)*(1-distance))],offset);
  }
  mg.putImageData(data,0,0);
  return {mask,x:x-16,y:y-24,index};
 });
}
// Two paths of violet light and the fire in both palms on the right.
// Store the original 640 x 480 pixel coordinates once.
const TITLE_SPARKS=[
 [62,170,65,168,68,163,70,159,68,156,73,153,75,150,80,149,83,150,83,144,84,141,81,136,78,132,74,130,70,130,65,124],
 [50,179,44,181,39,179,37,179,31,176,28,178,23,181,21,185,22,189,24,191],
 [596,184,598,179,599,175,601,170,600,168,598,162,595,159,593,158,588,161,585,158,582,154,579,150,576,149,572,148,567,148,563,143,562,141],
 [456,218,457,215,454,212,452,210,450,205,452,200,456,198,457,197,459,194,460,190]
];
// Follow the two painted spells without moving the figures or the lettering.
function titleFire(paint,t){
 const beat=Math.floor(t*16);
 function arc(path,phase,ink,glow){
  const len=path.length/2;
  if(phase>=len+3)return;
  for(let trail=3;trail>=0;trail--){
   const n=phase-trail;
   if(n<0||n>=len)continue;
   const x=path[n*2],y=path[n*2+1],a=(1-trail*.25)*Math.min(1,(len-n)*.25);
   paint(x-2,y-1,5,3,glow,.36*a);
   paint(x-1,y-1,3,2,ink,.80*a);
   if(!trail){
    paint(x,y-2,1,5,ink,.63*a);
    paint(x-3,y,7,1,ink,.45*a);
   }
  }
 }
 arc(TITLE_SPARKS[0],(beat+3)%46,'#fff0ff','#e17aff');
 arc(TITLE_SPARKS[1],(beat+26)%46,'#fff0ff','#e17aff');
 arc(TITLE_SPARKS[2],(beat+20)%43,'#ffffc6','#ffab19');
 arc(TITLE_SPARKS[3],(beat+41)%43,'#ffffc6','#ffab19');
 function torch(x,dir,n){
  const f=Math.floor(n/2);
  const h=[7,10,13,11,8,7,9,12,10,8,6][f%11];
  const lean=[0,-1,-2,-1,1,0,-1,1,2][f%9]*dir;
  const y=252-h;
  paint(x-2,242,5,8,'#ff5009',.040*(14-h));
  paint(x-1,y+4,3,h-3,'#ff9619',.62);
  paint(x+lean-1,y+1,2,6,'#ffcb37',.68);
  paint(x+lean,y-1,1,4,'#ffec8b',.79);
  paint(x,248,1,5,'#fff8cb',.89);
  paint(x-6*dir,250-(f%5),2,5,'#ffe567',.66);
  // A single lit edge on the iron basket.
  paint(dir>0?29:616,261,5,1,'#ffb854',.053*(h-5));
  const spark=n%27;
  if(spark<15){
   const side=Math.round(3*Math.sin(spark*.36))*dir;
   paint(x+side,241-2*spark,1,2,'#ffab34',.86-.055*spark);
  }
 }
 torch(29,1,beat);
 torch(620,-1,beat+13);
}

// Anchor each fire to its painted grate. Other rooms need no animation.
function fieldHearth(paint,t,top=0){
 if(reduce.matches)return;
 const inn=scenes[scene]?.image==='uskwood-inn-v1.png';
 const tavern=scene==='last_stand',home=scene==='accuser_home'||scene==='fort_rest';
 if(!inn&&!tavern&&!home)return;
 if(inn&&quest.uskwoodBurned)return;
 const tick=Math.floor(t*(home?6:8));
 // Different lengths let the three tips rise and fall independently.
 const high=[8,10,12,11,8,7,9,11,13,11,9,7,6,8,10,9][tick%16];
 const left=[3,4,4,6,7,9,7,6,5,4,7,5,4][tick%13];
 const right=[6,7,5,3,4,6,7,8,6,5,4][tick%11];
 const glow=(high+left+right-12)/18;
 function tip(x,y,h,lean){
  y+=top;
  const peak=y-h,shoulder=y-Math.ceil(h*.55),bend=x+lean;
  paint(x-2,shoulder,5,y-shoulder,'#ff870a',.36);
  paint(bend-1,peak+1,3,shoulder-peak+1,'#ff9910',.52);
  paint(bend+lean,peak,1,2,'#ffbf34',.69);
  paint(x-1,shoulder+1,3,y-shoulder,'#ffce36',.62);
  paint(bend,shoulder-1,1,3,'#ffe988',.77);
  paint(x-1,y-1,2,2,'#fff6b0',.8);
 }
 if(tavern){
  // The firebox recedes to the left. Stagger the feet of the flames
  // and send an occasional cinder up the flue, below the stone lintel.
  paint(561,169+top,4,7,'#a43b06',.043*(14-high));
  tip(558,177,left,1);
  tip(563,180,high,high>=10?-1:1);
  tip(568,182,right,-1);
  const drift=tick%23;
  if(drift<5)paint(560-(drift>>1),172+top-2*drift,1,1,'#ffd278',.79-.14*drift);
  paint(557,185+top,3,1,'#ffb239',.53*glow);
  paint(562,189+top,3,1,'#ffdc65',.60*glow);
  paint(552,194+top,4,1,'#ffb036',.32*glow);
  return;
 }
 if(home){
  // A cooler, smaller flame behind the iron grate. Light only the
  // broken edge of the stone hearth below the bars.
  paint(192,87+top,5,6,'#7a280c',.046*(14-high));
  tip(188,97,Math.max(3,left-1),1);
  tip(194,96,high-2,high>=10?-1:0);
  tip(201,97,Math.max(3,right-1),-1);
  paint(188,103+top,2,1,'#ff9d31',.31*glow);
  paint(197,104+top,2,1,'#ff9d31',.35*glow);
  paint(190,110+top,6,1,'#ee9239',.19*glow);
  paint(193,111+top,3,1,'#ffe093',.12*glow);
  return;
 }
 paint(172,99+top,6,8,'#9f3706',.055*(14-high));
 tip(169,110,left,1);
 tip(175,109,high,high>=10?1:high<8?-1:0);
 tip(181,111,right,-1);
 // An answering glint on the coals, stone lip and floorboards.
 paint(175,116+top,3,1,'#ffd446',.35+.45*glow);
 paint(166,125+top,14,1,'#ffad42',.24*glow);
 paint(169,126+top,8,1,'#ffd586',.33*glow);
 paint(171,137+top,6,1,'#ffbc57',.21*glow);
 paint(172,140+top,3,1,'#ffd477',.15*glow);
}
// Broken reflections beneath Kintargo’s two quay lamps. Each stroke starts
// on a painted highlight. A cool trough crosses it, then a shorter amber
// crest catches the light a row away. Keep the rigging and stonework dry.
function harborReflections(paint,t,top=0){
 if(scene!=='street'||reduce.matches)return;
 const tide=Math.floor(t*8)*.25;
 function ripple(x,y,w,phase,row){
  const drift=Math.round(Math.cos(phase)*3),lift=.5+.5*Math.sin(phase);
  paint(x-w,y+top,2*w,1,'#052346',.54*lift);
  const width=w+Math.round(3*lift),left=x-w+drift;
  paint(left,y+top+row,width,1,'#ffb958',.59*lift);
  if(lift>.35)paint(left+width+1,y+top+row*2,2,1,'#ffe8ac',.76*(lift-.35));
 }
 ripple(484,302,5,tide,-1);
 ripple(485,309,6,tide-1.4,-1);
 ripple(481,318,7,tide-3,1);
 ripple(485,329,5,tide-4.8,-1);
 ripple(487,334,8,tide-5.3,1);
 ripple(483,345,5,tide-7.2,-1);
 ripple(486,355,4,tide-8.7,1);
 const wake=tide*1.17;
 ripple(536,336,5,wake+1.1,-1);
 ripple(535,343,5,wake-.4,1);
 ripple(534,352,6,wake-2,-1);
 ripple(535,358,4,wake-3,1);
 ripple(535,365,6,wake-4.5,-1);
 ripple(537,374,5,wake-6,1);
 ripple(535,383,4,wake-7.7,-1);
}
// Small swells reach the market steps from the left and wrap around
// the pilings. Centers and depths follow the painted waterline.
function remesianaTide(paint,t,top=0){
 if(reduce.matches||scene!=='remesiana'&&scene!=='remesiana_return')return;
 const tick=Math.floor(t*8),phase=tick*Math.PI/20;
 function wash(x,y,width,lag){
  const p=phase-lag,light=Math.max(0,Math.sin(p)),lean=Math.round(Math.cos(p)*2);
  const left=x-(width>>1);
  y+=top;
  paint(left,y,width,2,'#061220',.58);
  paint(left+1+lean,y+2,width-1,1,'#081823',.43);
  paint(left+4-lean,y+4,width-6,1,'#071823',.23);
  if(!light)return;
  const edge=left-1+lean,run=3+Math.round((width-3)*light*.58);
  paint(edge,y+1,run,1,'#69a5a8',.59*light);
  paint(edge+run+1,y,3,1,'#447788',.65*light);
  paint(edge-3,y+4,3,1,'#508397',.39*light);
  if(light>.68)paint(edge+2,y+1,3,1,'#a9c4b6',(light-.68)*1.6);
 }
 wash(68,291,29,.2);
 wash(137,304,23,1.9);
 wash(217,304,20,3.1);
 wash(297,306,21,4.2);
 wash(396,310,13,6.5);
 wash(463,315,13,7.4);
 wash(511,348,15,8.2);
 wash(551,379,12,9.3);
 wash(627,372,14,10.2);
 // Broken bands of sunlit stone reflected below the last step.
 const p=phase-2.4,glint=.5+.5*Math.sin(p),dx=Math.round(Math.cos(p)*3);
 paint(154,302+top,48,2,'#081624',.6);
 paint(156+dx,303+top,12,1,'#c39059',.15+.3*glint);
 paint(171+dx,303+top,15,1,'#deb166',.15+.36*glint);
 paint(179+dx,303+top,3,1,'#ffdb92',.48*glint);
 paint(189+dx,304+top,10,1,'#875e4e',.29);
 paint(161-dx,306+top,14,1,'#deb473',.12+.34*glint);
 paint(177-dx,306+top,6,1,'#bb885a',.4*glint);
 paint(155+dx,309+top,8,1,'#9f7954',.16+.2*glint);
 paint(171+dx,312+top,8,1,'#bb9161',.3*(1-glint));
 paint(163-dx,311+top,4,1,'#75a6af',.44*glint);
}
function drawMapLights(t){
 if(reduce.matches)return;
 const lamps=flicker.length?flicker:window.LocalLighting?.lamps(scene);
 if(!lamps)return;
 ctx.save();
 ctx.globalCompositeOperation='screen';
 for(const light of lamps){
  const {mask,x,y,index}=light;
  const phase=t+index*1.31;
  ctx.globalAlpha=.085+.04*Math.sin(phase*1.9)+.025*Math.sin(phase*3.7);
  if(mask)ctx.drawImage(mask,x,y);
  else window.LocalLighting.lamp(ctx,light);
 }
 ctx.restore();
}
// Use the two 40px margins outside the world. Never leave a stale
// interaction or active Menu control over dialogue, travel or a modal.
function fieldHUDBlocked(){
 return !ready||introOpen||dialogOpen||journeyOpen||levelOpen||briefingOpen||
  taskBusy||!!battle||campaignLoading||Handheld.isOpen()||!!$('save-import-dialog').open;
}
const touchPrompt=matchMedia('(pointer: coarse)');
let shownPrompt=null,pressedPrompt=null;
// Both controls confirm the displayed field action on release.
for(const button of [$('prompt'),$('interact')]){
 button.onpointerdown=()=>{pressedPrompt=path.length?null:shownPrompt;};
 button.onpointercancel=()=>{pressedPrompt=null;};
 button.onclick=e=>{
  // Activate on release. A moving party can change the nearest target while the
  // button is held, and a journey can replace it with a different control.
  const target=e.detail?pressedPrompt:shownPrompt;
  pressedPrompt=null;
  if(!target||target!==shownPrompt||target.scene!==scene||target.epoch!==epoch||
     $('prompt').hidden||fieldHUDBlocked()||finished()||path.length||nearPoint()?.id!==target.id)return;
  canvas.focus();
  interact(target.id);
 };
}
function updateFieldHUD(){
 const blocked=fieldHUDBlocked();
 const menu=$('pause-toggle'),task=$('quest-task'),prompt=$('prompt');
 const hideTask=blocked||finished();
 if(menu.hidden!==blocked)menu.hidden=blocked;
 if(task.hidden!==hideTask)task.hidden=hideTask;
 if(prompt.hidden!==hideTask)prompt.hidden=hideTask;
 const action=$('interact');
 if(hideTask){
  shownPrompt=pressedPrompt=null;
  if(!action.disabled)action.disabled=true;
 }
 if(blocked)return;
 const set=(id,value)=>{const el=$(id);if(el.textContent!==value)el.textContent=value;};
 set('pause-key',GameInput.backLabel());
 if(hideTask)return;
 // Keep passing interactions out of the footer on the way to a clicked point.
 const point=path.length?null:nearPoint(),key=$('prompt-key');
 if(key.hidden!==!point)key.hidden=!point;
 if(prompt.disabled!==!point)prompt.disabled=!point;
 if(action.disabled!==!point)action.disabled=!point;
 if(!point)shownPrompt=null;
 else{
  if(shownPrompt?.id!==point.id||shownPrompt.scene!==scene||shownPrompt.epoch!==epoch)shownPrompt={id:point.id,scene,epoch};
  set('prompt-key',GameInput.hint('A',touchPrompt.matches?'Tap':'E'));
 }
 const person=point?.id?.startsWith('citizen-')&&townsfolk().find(u=>u.id===point.id);
 const aid=fieldAidVisible(!point&&!path.length),hint=$('field-aid');
 if(hint.hidden!==!aid)hint.hidden=!aid;
 if(aid)set('field-aid',GameInput.hint('X','I')+' · Potions in bag');
 set('prompt-text',person?'Speak to the '+citizenLabels[person.variant].toLowerCase():point?.label||scenes[scene].name);
}
function fieldBackdrop(){return window.BarleybridgeScout?.mapImage()||window.IlniusFountain?.mapImage()||window.DinyarRecon?.mapImage()||window.MolthuneCoffin?.mapImage()||window.SkadiParley?.mapImage()||window.DarkRain?.mapImage()||window.TathlumHunt?.mapImage()||window.Menador?.mapImage()||window.BarrowCovenant?.mapImage()||window.BarrowTrail?.mapImage()||window.VyreWish?.mapImage()||window.SethicMansion?.mapImage()||window.BellflowerBarn?.mapImage()||window.BellflowerBarge?.mapImage()||window.Pezzack?.mapImage()||window.Rachikan?.mapImage()||window.Ballerina?.mapImage()||window.HinjiTavern?.mapImage()||window.Belde?.mapImage()||window.PaleBall?.mapImage()||window.NicoloArc?.mapImage()||window.SethicLedgers?.mapImage()||window.SethicFarm?.mapImage()||window.EgorianFeud?.mapImage()||window.EgorianSting?.mapImage()||window.EfisioArc?.mapImage()||window.Hinji?.mapImage()||window.Westcrown?.mapImage()||window.RemesianaMarket?.mapImage()||window.EgorianFountain?.mapImage()||window.EgorianDischarge?.mapImage()||window.AregoExit?.mapImage()||window.AregoAmbush?.mapImage()||window.InfernoGate?.mapImage()||window.FortArego?.mapImage()||window.SenaraGraveyard?.mapImage()||window.SenaraWagon?.mapImage()||window.WhisperwoodGlade?.mapImage()||window.WhisperwoodCamp?.mapImage()||window.SenaraCitadel?.mapImage()||window.SenaraDaggers?.mapImage()||window.SenaraCover?.mapImage()||window.SenaraArrival?.mapImage()||window.EgorianExecution?.mapImage()||window.EgorianMort?.mapImage()||window.EgorianTrial?.mapImage()||window.EgorianNight?.mapImage()||window.EgorianArrival?.mapImage()||window.SouthRoad?.mapImage()||window.KantariaAftermath?.mapImage()||window.FastnessArc?.mapImage()||window.SupplyArc?.mapImage()||window.CovertArc?.mapImage()||DisruptionArc.mapImage()||KantariaArc.mapImage()||CourtArc.mapImage()||FortArc.mapImage()||ArmoryArc.mapImage()||ChurchArc.mapImage();}
function render(t){if(!journeyOpen&&!taskBusy)$('journey').hidden=true;GameAudio.tick();t=Handheld.time(t);
 updateFieldHUD();
 rect(0,0,640,canvas.height,'#0b1018');if(ready&&TitleScreen.draw(ctx,t))return;if(!ready||introOpen)return;if(battle){renderBattle(t);return;}ctx.save();ctx.translate(0,SCREEN.mapTop);try{if(briefingOpen){renderBriefing(t);return;}window.SceneLayers.draw(ctx,window.MAP_LAYERS[scene],fieldBackdrop(),t,{area:scene,reduced:reduce.matches,top:-SCREEN.mapTop,bottom:SCREEN.height-SCREEN.mapTop});if(scene==='frost_giant_yard'||scene==='molthune_remorhaz_slope'||scene==='molthune_waystation'){ctx.save();winterField(paintScenePixel,t);ctx.restore();}if(scene==='senara_graveyard'){ctx.save();SenaraGraveyard.wind(paintScenePixel);ctx.restore();}window.AregoAmbush?.effects(ctx,t);window.InfernoGate?.effects(ctx,t);window.AregoExit?.effects(ctx);window.EgorianDischarge?.effects(ctx);window.RemesianaMarket?.effects(ctx,t);window.SethicFarm?.effects(ctx,t);window.PaleBall?.effects(ctx,t);window.Pezzack?.effects(ctx,t);window.BellflowerBarge?.effects(ctx);window.BellflowerBarn?.effects(ctx,t);window.VyreWish?.effects(ctx);window.BarrowTrail?.effects(ctx,t);window.BarrowCovenant?.effects(ctx,t);window.DarkRain?.effects(ctx,t);window.MolthuneCoffin?.effects(ctx,t);window.DinyarRecon?.drawPostern(ctx);window.DinyarRecon?.drawCellVision(ctx);window.IlniusFountain?.drawWater(ctx,t);window.EgorianFountain?.drawWater(ctx,t);window.IlniusFountain?.drawRite(ctx,t);window.FortArego?.effects(ctx,t);window.SenaraWagon?.effects(ctx);window.WhisperwoodCamp?.effects(ctx,t);window.CovertArc?.effects(ctx,t);window.SupplyArc?.effects(ctx);window.SouthRoad?.effects(ctx);DisruptionArc.effects(ctx,t);ArmoryArc.effects(ctx,t);FortArc.effects(ctx,t);CourtArc.effects(ctx,t);KantariaArc.drawCell(ctx);
 window.SkadiParley?.drawDiversion(ctx,t);
 window.NextChapter?.drawTanneryEffects(ctx);
 NextArc.drawTornDecree(ctx);
 NextArc.drawCompactOffice(ctx);
 LastStand.drawPan(ctx);
 LastStand.drawJailAction(ctx);
 PoliticalMovement.drawWatch(ctx);
 PoliticalMovement.drawArrest(ctx);
 DebtsRumors.drawChurchBreach(ctx);
 drawBellRope();window.PresentationPolish?.world(ctx,t);ChurchArc.effects?.(ctx,t);
 drawMapLights(t);
 if(scene==='last_stand'||scene==='accuser_home'||scene==='fort_rest'||scenes[scene]?.image==='uskwood-inn-v1.png'){
  ctx.save();fieldHearth(paintScenePixel,t);ctx.restore();
 }
 if(scene==='remesiana'||scene==='remesiana_return'){
  ctx.save();remesianaTide(paintScenePixel,t);ctx.restore();
 }
 if(scene==='street'&&!reduce.matches){
  ctx.save();harborReflections(paintScenePixel,t);ctx.restore();
  for(let i=0;i<30;i++){const p=(t*.05+i*.177)%1,x=(i*71+t*(2+i%3))%640,y=30+p*90;rect(x,y,2,1,'#b8aa9044');}
 }
 if(!$('journey').hidden&&$('journey').classList.contains('location-card'))return;
 if(showPaths){ctx.fillStyle='#83bdb23b';for(let y=0;y<25;y++)for(let x=0;x<40;x++)if(passable(x,y))ctx.fillRect(x*T+1,y*T+1,14,14);}
 if(path.length){ctx.fillStyle='#d9b86a77';path.forEach(([x,y])=>ctx.fillRect(x*T+7,y*T+7,2,2));}
 let npcs=window.BarleybridgeScout?.npcs()||window.IlniusFountain?.npcs()||window.DinyarRecon?.npcs()||window.MolthuneCoffin?.npcs()||window.SkadiParley?.npcs()||window.DarkRain?.npcs()||window.TathlumHunt?.npcs()||window.Menador?.npcs()||window.BarrowCovenant?.npcs()||window.BarrowTrail?.npcs()||window.VyreWish?.npcs()||window.SethicMansion?.npcs()||window.BellflowerBarn?.npcs()||window.BellflowerBarge?.npcs()||window.Pezzack?.npcs()||window.Rachikan?.npcs()||window.Ballerina?.npcs()||window.HinjiTavern?.npcs()||window.Belde?.npcs()||window.PaleBall?.npcs()||window.NicoloArc?.npcs()||window.SethicLedgers?.npcs()||window.SethicFarm?.npcs()||window.EgorianFeud?.npcs()||window.EgorianSting?.npcs()||window.EfisioArc?.npcs()||window.Hinji?.npcs()||window.Westcrown?.npcs()||window.RemesianaMarket?.npcs()||window.EgorianFountain?.npcs()||window.EgorianDischarge?.npcs()||window.AregoExit?.npcs(t)||window.AregoReturn?.npcs(t)||window.AregoAmbush?.npcs(t)||window.InfernoGate?.npcs(t)||window.FortArego?.npcs()||window.SenaraGraveyard?.npcs()||window.SenaraWagon?.npcs()||window.WhisperwoodGlade?.npcs()||window.WhisperwoodCamp?.npcs()||window.SenaraCitadel?.npcs()||window.SenaraDaggers?.npcs()||window.SenaraCover?.npcs()||window.SenaraArrival?.npcs()||window.EgorianExecution?.npcs()||window.EgorianMort?.npcs()||window.EgorianTrial?.npcs()||window.EgorianNight?.npcs()||window.EgorianArrival?.npcs()||window.SouthRoad?.npcs()||window.KantariaAftermath?.npcs()||window.FastnessArc?.npcs()||window.SupplyArc?.npcs()||window.CovertArc?.npcs()||DisruptionArc.npcs()||KantariaArc.npcs()||CourtArc.npcs()||FortArc.npcs()||ArmoryArc.npcs()||ChurchArc.npcs()||PoliticalMovement.npcs()||DebtsRumors.npcs()||LastStand.npcs()||(quest.chapter3?window.NextArc.npcs():quest.chapter2?window.NextChapter.npcs():scene==='street'?[{id:'guard',x:472,y:184}]:scene==='tavern'?[{id:'cultist',x:264,y:120,shopCel:shopkeeperCel()}]:battle?battle.enemies:quest.victory?[listeningPose({id:'viggo',x:312,y:136,hp:0})]:[{id:'viggo',x:312,y:136}]);
 const captivePoint=PresentationPolish.captivePoints()[0];
 if(captivePoint&&!npcs.some(n=>n.id==='riley'))npcs=npcs.concat({id:'riley',x:captivePoint.x,y:captivePoint.y});
  const freyaMounted=PoliticalMovement.mountedVisible()||LastStand.mountedFinish();
  const partyDrawables=units.filter(u=>(!battle||hp[u.id]>0)&&!(freyaMounted&&u.id==='freya'));
  const drawables=[...partyDrawables.map(u=>listeningPose(window.VyreWish?.stagePose(u)||window.MolthuneCoffin?.scoutPose(u)||window.IlniusFountain?.stagePose(u)||u)),...npcs,...townsfolk()].map(u=>DebtsRumors.doorPose(LastStand.jailPose(LastStand.tavernPose(NextArc.compactPose(NextArc.sermonPose(politicalPose(ChurchArc.ritualPose(FortArc.scoutPose(u)))))))));
  const foregroundY=scenes[scene]?.foregroundY;
  if(foregroundY!=null)drawables.push({y:foregroundY,foreground:true});
  drawables.sort((a,b)=>a.y-b.y);
 for(const u of drawables){
  if(u.foreground){window.FieldLight?.foreground(ctx,scene);continue;}
  const airborne=window.MolthuneCoffin?.flightPose(u)||window.DinyarRecon?.departurePose(u);
  const pose=airborne||window.SkadiParley?.feastPose(u,t)||CourtArc.escapePose(u);
  if(pose){
   ctx.save();ctx.translate(pose.x,pose.y);ctx.globalAlpha=pose.opacity;
   if(pose.tilt){ctx.translate(u.x,u.y);ctx.rotate(pose.tilt);ctx.translate(-u.x,-u.y);}
  }
  if(u.shopCel!==undefined){
   drawStoryCel(ctx,shopkeeperPoses()[u.shopCel],u.x,u.y);
  }else if(u.templeCel!==undefined){
   drawStoryCel(ctx,templeWoundPoses()[u.templeCel],u.x,u.y);
  }else if(u.paleCel!==undefined){
   const poses=u.paleCel>=4?paleShowPoses():paleLootPoses();
   drawStoryCel(ctx,poses[u.paleCel%4],u.x,u.y+u.paleDrop);
  }else if(CORE.includes(u.id)&&u.pose!=='prone'){
   if(!window.NextChapter?.drawTanneryScout(ctx,u)&&!window.NextChapter?.drawBathScout(ctx,u)){
    drawActor(ctx,airborne?{...u,pose:'airborne'}:u);
    if(!pose)walkingGlints(u,paintScenePixel);
   }
  }else drawNPC(u);
  if(pose)ctx.restore();
 }
 window.MolthuneCoffin?.drawCarry(ctx);
 if(foregroundY==null)window.FieldLight?.foreground(ctx,scene);
 NextArc.drawSermonHelm(ctx);
 ChurchArc.drawAssassinStrike(ctx);
 LastStand.drawCellBars(ctx);
 KantariaArc.drawCell(ctx,true);
 LastStand.drawMountedFinish(ctx);
 window.DinyarRecon?.drawDeparture(ctx);
 window.IlniusFountain?.drawStrike(ctx);
 window.EgorianExecution?.effects(ctx);
 window.EgorianMort?.effects(ctx);
 const guide=QuestGuide.current();if($('quest-task-text').textContent!==guide.text)$('quest-task-text').textContent=guide.text;
 if(scene==='church_watch'&&quest.watchStarted||scene==='execution_square'){ctx.fillStyle='#121a3c55';ctx.fillRect(0,0,640,400);}
 if(!finished())for(const rawTarget of guide.targets??(guide.target?[guide.target]:[])){if(!showFieldMarker(rawTarget))continue;const target=fieldMarkerPosition(rawTarget,npcs,reduce.matches?0:Math.round(Math.sin(t*2.5)*2)),y=target.y;ctx.save();ctx.globalAlpha=.8;ctx.fillStyle='#f2cf7e';ctx.strokeStyle='#31202a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(target.x,y-9);ctx.lineTo(target.x+9,y);ctx.lineTo(target.x,y+10);ctx.lineTo(target.x-9,y);ctx.closePath();ctx.fill();ctx.stroke();ctx.globalAlpha=1;ctx.fillStyle='#492a2a';ctx.font='bold 13px monospace';ctx.textAlign='center';ctx.beginPath();ctx.moveTo(target.x,y-5);ctx.lineTo(target.x+4,y);ctx.lineTo(target.x,y+5);ctx.lineTo(target.x-4,y);ctx.closePath();ctx.fill();ctx.restore();}

 if(quest.burned&&scene==='tavern'){ctx.fillStyle='rgba(80,55,38,.1)';ctx.fillRect(0,0,640,400);if(!reduce.matches)for(let i=0;i<12;i++){const y=350-(t*35+i*47)%320,x=490+Math.sin(i+t)*60;rect(x,y,1,2,'#ffb97377');}}
 for(const f of fx){ctx.save();ctx.globalAlpha=Math.min(1,f.life*2);ctx.font='11px FolkenPixel';ctx.textAlign='center';ctx.lineWidth=3;const y=f.y-(.9-f.life)*18;ctx.strokeStyle='#0b1018';ctx.strokeText(f.text,f.x,y);ctx.fillStyle=f.color;ctx.fillText(f.text,f.x,y);ctx.restore();}
}finally{ctx.restore();}
}
$('target-back').onclick=cancelCombatChoice;
$('combat-target').onchange=e=>{if(battle&&!battle.busy){battle.target=Number(e.target.value);paintBattle();}};
$('close').onclick=()=>finishDialog();$('reset').onclick=()=>reset();$('retry').onclick=()=>reset(true);
$('paths').onclick=()=>{showPaths=!showPaths;$('paths').textContent=showPaths?'Hide paths':'Show paths';$('paths').setAttribute('aria-pressed',String(showPaths));};
$('heal-target').onclick=()=>{if(!battle||battle.busy)return;cycleCombatTarget('ally',1);paintBattle();};
$('character').onchange=e=>{if(battle||taskBusy||dialogOpen){e.target.value=lead;return;}const old=lead;if(units[0].step){units[0].x=units[0].step.sx;units[0].y=units[0].step.sy;}lead=e.target.value;const displaced=units.find(u=>u.id===lead);if(displaced)displaced.id=old;units[0].id=lead;units[0].step=null;path=[];keys.clear();paintParty();save();canvas.focus();};
// Physical key repeats can outlast a download. Wait for a new press before
// moving a loaded party or changing the selection in the restored menu.
const loadingKeys=new Set();
// A held direction can repeat in its own list. It must not choose a target,
// a new actor's command or a different menu entry after the screen changes.
const directionOwners=new Map();
// A pad can report a direction and A in one poll. Only confirm a replacement
// from the keyboard or pad after its focused button was in a visible frame.
let shownSaveAction=null;
function saveReviewButtons(){
 if($('save-import-dialog').open)return [$('import-cancel'),$('import-confirm')];
 if(Handheld.isOpen())return $('pause-panel').dataset.view==='slot-confirm'?$('pause-options').children:null;
 const state=introOpen&&TitleScreen.state();
 return state==='slot-confirm'||state==='new-confirm'?$('title-options').children:null;
}
function markSaveReview(){
 const action=saveReviewButtons()?.[1];
 shownSaveAction=action&&action===document.activeElement&&!document.hidden&&document.hasFocus()?action:null;
}
function directionOwner(){
 if($('save-import-dialog').open)return 'import';
 if(Handheld.isOpen())return 'pause:'+$('pause-panel').dataset.view;
 if(dialogOpen)return dialogResolve;
 if(introOpen)return 'intro:'+TitleScreen.state();
 if(!battle?.control||battle.reveal||battle.busy||taskBusy)return null;
 const c=battle.control;
 return c.actor+':'+c.round+':'+c.mode;
}
document.addEventListener('keydown',e=>{
 if(!e.repeat)loadingKeys.delete(e.key);
 if(!ready){
  if(['Enter',' ','e','E','a','A'].includes(e.key)){
   e.preventDefault();
   loadingKeys.add(e.key);
   if(!e.repeat&&!$('load-retry').hidden)load();
  }
  return;
 }
 if(campaignLoading){
  e.preventDefault();
  loadingKeys.add(e.key);
  if(!e.repeat&&['Escape','b','B','Enter',' ','e','E'].includes(e.key))cancelCampaignLoad?.();
  return;
 }
 if(loadingKeys.has(e.key)){e.preventDefault();return;}
 if(e.target.id==='section-search')return;
 // Diagonal input can leave and revisit the very same button in one poll.
 if(shownSaveAction&&!e.repeat&&(e.key==='Tab'||DIR[KEY[e.key]]))shownSaveAction=null;
 if(['Enter',' ','e','E'].includes(e.key)){
  const review=saveReviewButtons();
  if(review&&document.activeElement!==review[0]){
   if(document.activeElement!==review[1]){
    e.preventDefault();if(!e.repeat)review[0].focus({preventScroll:true});return;
   }
   if(shownSaveAction!==review[1]){e.preventDefault();return;}
  }
 }
 if(DIR[KEY[e.key]]){
  const key=e.code||e.key,owner=directionOwner();
  if(!e.repeat)directionOwners.set(key,owner);
  else if(directionOwners.get(key)!==owner){
   directionOwners.delete(key);
   e.preventDefault();
   return;
  }
 }
 if(e.repeat&&dialogOpen&&(['Enter',' ','e','E','Escape','b','B'].includes(e.key)||/^[1-9]$/.test(e.key))){e.preventDefault();return;}if(Handheld.importKey(e)||TitleScreen.key(e)||Handheld.key(e)||Handheld.dialogKey(e))return;
 if(!introOpen&&!levelOpen&&!journeyOpen&&!dialogOpen&&['i','o','F1'].includes(e.key)){e.preventDefault();if(!e.repeat)Handheld.show(e.key==='i'?'inventory':e.key==='o'?'character':battle?'combat-command':'quest');return;}
 if(!introOpen&&!levelOpen&&!journeyOpen&&!dialogOpen&&(e.key.toLowerCase()==='p'||['Escape','b','B'].includes(e.key)&&(!battle||!battle.reveal&&battle.control?.mode==='commands'))){e.preventDefault();if(!e.repeat)Handheld.show();return;}
 if(levelOpen){e.preventDefault();if(['Enter',' ','e','E'].includes(e.key)&&!e.repeat)$('level-continue').click();else if(e.key==='Tab')$('level-continue').focus();return;}
 if(journeyOpen){e.preventDefault();if(['Enter',' ','e','E'].includes(e.key)&&!e.repeat)$('journey-continue').click();else if(e.key==='Tab')$('journey-continue').focus();return;}
 if(introOpen){const d=KEY[e.key],actions=[$('intro-start'),$('intro-resume'),$('intro-import'),$('intro-back')].filter(b=>!b.hidden&&!b.disabled);if(['left','right'].includes(d)){e.preventDefault();introIndex=(introIndex+(d==='left'?-1:1)+ROSTER.length)%ROSTER.length;paintIntro();const start=$('intro-start');(start.disabled?$('intro-roster').children[introIndex]:start).focus({preventScroll:true});}else if(['up','down'].includes(d)){e.preventDefault();Handheld.navigate(actions,d,1);}else if(['Enter','e','E',' '].includes(e.key)){e.preventDefault();if(!e.repeat)(actions.includes(document.activeElement)?document.activeElement:$('intro-start')).click();}else if(['b','B','Escape'].includes(e.key)){e.preventDefault();$('intro-back').click();}return;}
 if(battle&&!dialogOpen&&!['INPUT','TEXTAREA'].includes(e.target.tagName)&&handleCombatKey(e))return;
 if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;
 const menu=dialogOpen&&$('choices').children.length?$('choices'):battle&&!battle.busy?$('actions'):null;
 if(menu&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const buttons=Array.from(menu.querySelectorAll('button')).filter(b=>!b.disabled),index=buttons.indexOf(document.activeElement),delta={ArrowUp:-2,ArrowDown:2,ArrowLeft:-1,ArrowRight:1}[e.key];buttons[index<0?0:(index+delta+buttons.length*2)%buttons.length]?.focus();return;}
 if(dialogOpen){if(['Escape','Enter',' '].includes(e.key)&&!$('close').hidden){e.preventDefault();finishDialog();}if(/^[1-9]$/.test(e.key)){const b=$('choices').children[Number(e.key)-1];if(b){e.preventDefault();b.click();}}if(e.key==='Tab'){e.preventDefault();const focusable=Array.from($('dialog').querySelectorAll('button')).filter(b=>!b.hidden);const index=focusable.indexOf(document.activeElement),next=(index+(e.shiftKey?-1:1)+focusable.length)%focusable.length;focusable[next]?.focus({preventScroll:true});}return;}
 if(KEY[e.key]){
  e.preventDefault();
  if(!e.repeat&&!battle&&!taskBusy){
   const d=KEY[e.key];
   if(DIR[d])focusFieldInput();
   keys.add(d);beginWalkTap(d);
  }
 }
 else if(['e','E'].includes(e.key)||['Enter',' '].includes(e.key)&&(e.target.tagName!=='BUTTON'||e.target===$('prompt'))){
  // Match the passive footer while a click route passes other interactions.
  e.preventDefault();
  if(!e.repeat&&!path.length&&!battle&&!taskBusy){focusFieldInput();interact();}
 }
 else if(battle&&/^[1-9]$/.test(e.key)){const b=$('actions').children[Number(e.key)-1];if(b&&!b.disabled)b.click();}
});
document.addEventListener('keyup',e=>{keys.delete(KEY[e.key]);loadingKeys.delete(e.key);directionOwners.delete(e.code||e.key);});window.addEventListener('blur',releaseWalkInput);document.addEventListener('visibilitychange',()=>{releaseWalkInput();last=0;});
// A field command takes control back from the toolbar. Otherwise Enter
// can still activate Load checkpoint or Restart after the party moves.
function focusFieldInput(){
 if(document.activeElement!==canvas)canvas.focus({preventScroll:true});
 if(window.scrollY>0)canvas.scrollIntoView({block:'nearest'});
}
function releaseWalkInput(){
 shownSaveAction=null;
 directionOwners.clear();
 pressedPrompt=null;
 keys.clear();
 const step=units[0]?.step;
 if(step){delete step.turn;delete step.interaction;}
 path=[];
}
function bindWalkButton(button){
 const direction=button.dataset.dir;
 button.onpointerdown=e=>{
  e.preventDefault();
  if(fieldHUDBlocked()||finished())return;
  button.setPointerCapture(e.pointerId);
  keys.add(direction);
  // A short press can end before the next animation frame.
  beginWalkTap(direction);
 };
 for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,()=>keys.delete(direction));
}
document.querySelectorAll('[data-dir]').forEach(bindWalkButton);
// A clear first step can lead into a pocket. A marker can hang over a wall
// or an actor, so finish at a tile that offers that exact interaction.
function fieldDetour(actor,point,canStand){
 const x=actor.step?.tx??actor.x,y=actor.step?.ty??actor.y;
 if(x%16!==8||y%16!==8||nearPoint(x,y)?.id===point.id)return null;
 const dx=point.x-x,dy=point.y-y;
 const h=Math.abs(dx)>Math.abs(dy)*.4142?Math.sign(dx):0;
 const v=Math.abs(dy)>Math.abs(dx)*.4142?Math.sign(dy):0;
 const feet=worldActorFootprints();
 const open=(!h||canStand(x+16*h,y,feet))&&(!v||canStand(x,y+16*v,feet));

 // One bounded breadth-first search on the 40 by 25 field. Backtrack
 // to the first two steps without changing the player's walking queue.
 const queue=new Uint16Array(1000),parent=new Int16Array(1000);
 const start=(x-8)/16+(y-8)/16*40;
 parent.fill(-1);parent[start]=start;queue[0]=start;
 const dirs=[[1,0,'Right'],[-1,0,'Left'],[0,1,'Down'],[0,-1,'Up']];
 // Prefer a direct step on equally short paths, keeping ordinary bearings.
 const toward=([a,b])=>a*h+b*v;
 if(open)dirs.sort((a,b)=>toward(b)-toward(a));
 const direction=delta=>dirs.find(([a,b])=>a+40*b===delta);
 let size=1;
 for(let i=0;i<size;i++){
  const at=queue[i],sx=at%40*16+8,sy=Math.floor(at/40)*16+8;
  for(let d=0;d<4;d++){
   const px=sx+16*dirs[d][0],py=sy+16*dirs[d][1];
   if(px<8||px>=640||py<8||py>=400)continue;
   const index=at+dirs[d][0]+40*dirs[d][1];
   if(parent[index]!==-1)continue;
   parent[index]=at;
   if(!canStand(px,py,feet))continue;
   if(interactionDistance(px,py,point)<INTERACTION_RADIUS&&nearPoint(px,py)?.id===point.id){
    let next=index,then=null;
    while(parent[next]!==start){then=next;next=parent[next];}
    const first=direction(next-start),second=then===null?null:direction(then-next);
    if(open&&toward(first)>0)return null;
    return {dx:first[0],dy:first[1],label:first[2]+(second&&first!==second?' then '+second[2]:'')};
   }
   queue[size++]=index;
  }
 }
 return null;
}

function fieldMarkerPosition(rawTarget,npcs,lift=0){
 const speaker=rawTarget.speaker||FIELD_SPEAKERS[rawTarget.id],actor=npcs.find(n=>n.id===speaker);
 const target=rawTarget.marker||(actor?{x:actor.x,y:actor.y-(actor.height||(speaker==='fex'?62:speaker==='corrine'?58:55))-12}:{x:rawTarget.x,y:rawTarget.y-53});
 // Leave the active leader's head clear at the two upper altar rows.
 // The same position is used for painting and pointer selection.
 const atAltar=rawTarget.id==='aftermath'&&scene==='temple'&&units.length&&Math.abs(units[0].x-target.x)<30;
 const y=atAltar?Math.min(target.y,units[0].y-72):target.y;
 return {x:target.x,y:Math.max(12,Math.min(387,y+lift-(rawTarget.id==='churchWatch'?32:0)))};
}
function pointerObject(x,y){
 const points=visiblePoints(),guide=QuestGuide.current(),npcs=worldActorFootprints();
 // A diamond can float over a wall. Hit the live marker (including its two-pixel
 // bob) before looking for feet, then approach the actual interaction as usual.
 if(!finished())for(const raw of guide.targets??(guide.target?[guide.target]:[])){
  const marker=fieldMarkerPosition(raw,npcs);
  if(Math.hypot(x-marker.x,y-marker.y)<=14){
   const point=points.find(p=>p.id===raw.id);
   if(point)return point;
  }
 }
 let object=null,best=25;
 for(const p of points){
  const d=Math.hypot(x-p.x,y-p.y);
  if(d<best){best=d;object=p;}
 }
 // On the hill his chat point overlaps his coat. Let the speaker hit test
 // handle his upper body and keep the point at his feet for optional chat.
 if(object?.id==='rileyBanter'&&guide.target?.id==='hillSearch'&&Math.abs(x-object.x)<=10&&y<object.y-8)object=null;
 if(object)return object;
 if(quest.chapter2){
  // A speaker's face can sit over furniture or a wall. Keep direct hits on
  // other points first, then route a visible speaker through the same action.
  if(finished())return null;
  let hit=null;
  for(const target of guide.targets??(guide.target?[guide.target]:[])){
   const role=target.speaker||FIELD_SPEAKERS[target.id];
   if(!role)continue;
   const actors=npcs.filter(n=>n.id===role);
   if(actors.length!==1)continue;
   const actor=actors[0],height=actor.height||(role==='razelago'?45:role==='corrine'?58:role==='fex'?62:55);
   if(actor.pose||actor.hp===0||actor.opacity===0||Math.abs(x-actor.x)>10||y<actor.y-height+2||y>actor.y)continue;
   const point=points.find(p=>p.id===target.id);
   if(!point||interactionDistance(actor.x,actor.y,point)>=INTERACTION_RADIUS)continue;
   if([...units,...npcs,...townsfolk()].some(u=>u.y>actor.y&&Math.abs(x-u.x)<16&&y>u.y-(u.height||55)))continue;
   if(hit)return null;
   hit=point;
  }
  return hit;
 }
 // The tall opening sprites and hanging rope extend above their foot targets.
 return points.find(p=>{
  if(scene==='tavern'&&p.id==='rope')return Math.abs(x-p.x)<=9&&y>=44&&y<=(quest.ropeCut?80:p.y);
  if((scene==='street'&&p.id==='guard')||(scene==='tavern'&&p.id==='barkeep'))
   return Math.abs(x-p.x)<=13&&y>=p.y-52&&y<=p.y;
 });
}
function approachPoint(x,y){
 const object=pointerObject(x,y);
 if(!object)return walkTo(...cell(x,y));
 const u=units[0],sx=u.step?.tx??u.x,sy=u.step?.ty??u.y;
 if(interactionDistance(sx,sy,object)<INTERACTION_RADIUS)return interact(object.id);
 // Aim for a tile where the confirmation prompt actually names the clicked point.
 // At the Silver Star the nearest tile in reach of the rope is also on the stairs.
 const people=fieldPeople();
 const candidates=[];
 for(let gy=0;gy<ROWS;gy++)for(let gx=0;gx<COLS;gx++){
  const px=gx*T+8,py=gy*T+8;
  if(interactionDistance(px,py,object)>=INTERACTION_RADIUS||!passable(gx,gy)||nearPoint(px,py)?.id!==object.id)continue;
  const obscures=people.some(n=>Math.abs(n.x-px)<24&&Math.abs(n.y-py)<52);
  candidates.push({gx,gy,score:Math.hypot(px-sx,py-sy)+(obscures?90:0)});
 }
 candidates.sort((a,b)=>a.score-b.score);
 for(const c of candidates)if(walkTo(c.gx,c.gy))return true;
 return false;
}
function pointAtCombatant(x,y){
 if(battle.busy||battle.reveal||battle.scripted)return;
 const c=battle.control;
 if(c?.mode!=='ally'){
  const i=battle.enemies.findIndex(a=>{
   const v=battlePosition(a);
   return a.hp>0&&Math.abs(x-v.x)<39&&y>=v.y-v.height-35&&y<=v.y+8;
  });
  if(i>=0){
   battle.target=i;
   if(c?.mode==='enemy')performAction(c.action);
   else paintBattle();
   return;
  }
 }
 if(c?.mode==='enemy')return;
 const ally=units.find(a=>{
  const v=battlePosition(a);
  return Math.abs(x-v.x)<44&&y>v.y-(hp[a.id]?v.height:42)&&y<v.y+38;
 });
 if(!ally)return;
 // Show the recipient and cost before spending a limited healing use.
 if(c?.mode==='ally'&&battle.ally===ally.id)performAction(c.action);
 else{battle.ally=ally.id;paintBattle();}
}
canvas.onpointerdown=e=>{
 if(battle&&(e.button>0||e.isPrimary===false))return;
 if(campaignLoading||Handheld.isOpen()||!ready||introOpen||journeyOpen||levelOpen||dialogOpen||taskBusy)return;canvas.focus();const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*640/r.width,y=(e.clientY-r.top)*SCREEN.height/r.height-(battle?0:SCREEN.mapTop);if(battle){pointAtCombatant(x,y);return;}approachPoint(x,y);
};
const citizenCache=new Map(),CITIZEN_FRAMES=[{"frames":[{"x":96,"y":27,"w":137,"h":256},{"x":96,"y":307,"w":136,"h":260},{"x":96,"y":582,"w":137,"h":255},{"x":95,"y":852,"w":141,"h":247},{"x":120,"y":1113,"w":89,"h":259}],"maxHeight":260},{"frames":[{"x":365,"y":30,"w":117,"h":254},{"x":370,"y":306,"w":116,"h":261},{"x":367,"y":580,"w":118,"h":259},{"x":369,"y":854,"w":114,"h":247},{"x":370,"y":1118,"w":102,"h":254}],"maxHeight":261},{"frames":[{"x":623,"y":23,"w":129,"h":261},{"x":620,"y":300,"w":131,"h":270},{"x":624,"y":578,"w":133,"h":261},{"x":625,"y":851,"w":130,"h":257},{"x":644,"y":1113,"w":82,"h":263}],"maxHeight":270},{"frames":[{"x":896,"y":32,"w":118,"h":251},{"x":897,"y":310,"w":118,"h":259},{"x":899,"y":584,"w":124,"h":255},{"x":902,"y":854,"w":114,"h":247},{"x":903,"y":1119,"w":99,"h":253}],"maxHeight":259}];
function townsfolk(){const egorian=window.EgorianExecution?.crowd();if(egorian)return egorian;if(scene==='execution_square')return PoliticalMovement.crowd();
 const plans={street:[[384,184],[424,184]],remesiana:[[280,184],[328,216],[168,232]],longacre_jail:[[232,280],[440,296]],last_stand:quest.bolgartSubdued?[]:[[200,256],[456,232],[240,288]],longacre_square:quest.sermonDispersed?(quest.decreesIssued?[[200,280],[472,312],[376,296],[176,232],[456,264],[248,296],[424,232]]:[[176,280],[488,304],[448,224],[216,216]]):[[192,224],[240,232],[288,248],[344,248],[392,232],[448,224],[208,280],[424,288]]};
 if(!plans[scene]?.length)return [];const key=scene+':'+(scene==='longacre_square'?(!quest.sermonDispersed?'crowd':quest.decreesIssued?'quiet':'dispersed'):'quiet');
 if(!citizenCache.has(key))citizenCache.set(key,plans[scene].map(([x,y],i)=>({id:'citizen-'+scene+'-'+i,x,y,homeX:x,homeY:y,dir:key.endsWith('crowd')?'up':'down',variant:({street:[2,3],remesiana:[4,5,6],longacre_jail:[0,7],last_stand:[1,4,6]})[scene]?.[i]??(key.endsWith('crowd')?i%8:key.endsWith('dispersed')?i+4:i<3?i:i+1),crowd:key.endsWith('crowd'),wait:6+i*2,step:null,anim:0})));
 return citizenCache.get(key);
}
function citizenLine(id){
 const i=Number(id.split('-').at(-1))||0;
 const lines=scene==='street'?['Keep your head down. The guards have enough trouble tonight.','I saw smoke across the river. I’m going home.']:scene==='remesiana'?['Ships bring news from everywhere. Most of it is bad.','Mind your purse in the market.','The tide will turn before evening.']:scene==='longacre_square'&&!quest.sermonDispersed?['Quiet, please. Allamar is speaking.','I came to hear what she has to say.','That helm has everyone talking.']:['I have work to finish. I don’t want trouble.','Things were quieter before all these orders.','Best keep moving.'];
 return lines[i%lines.length];
}
function updateCitizens(dt,canStand=null,routing=false){
 if(reduce.matches||!units.length||!['street','remesiana','longacre_jail','last_stand','longacre_square'].includes(scene))return;
 const people=townsfolk(),lead=units[0];
 for(const u of people){
  if(u.crowd||!Number.isFinite(u.homeX))continue;
  if(u.step){
   const st=u.step;
   st.progress=Math.min(1,st.progress+dt/.4);
   u.x=st.sx+(st.tx-st.sx)*st.progress;
   u.y=st.sy+(st.ty-st.sy)*st.progress;
   u.anim=st.progress;
   if(st.progress===1){u.step=null;u.wait=9+u.variant*3;}
   continue;
  }
  const dx=lead.x-u.x,dy=lead.y-u.y,range=Math.hypot(dx,dy);
  if(!lead.step&&range>4&&range<56){
   u.dir=Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down';
  }
  // Do not change a target while the party is approaching. The pause
  // also covers the short stationary gap between directional taps.
  if(lead.step||routing){u.wait=Math.max(u.wait,1);continue;}
  u.wait-=dt;
  if(u.wait>0)continue;
  // Leave the entire speaking radius clear even at a sprint. A selected
  // resident stays put while the desktop player is following a click route.
  u.wait=2;
  if(range<112)continue;
  const returning=u.x!==u.homeX||u.y!==u.homeY;
  const options=returning?[[u.homeX,u.homeY]]:[[u.x+16,u.y],[u.x-16,u.y],[u.x,u.y+16],[u.x,u.y-16]];
  const markers=visiblePoints().filter(p=>!p.id.startsWith('citizen-'));
  const dest=options.find(([x,y])=>
   Math.hypot(x-lead.x,y-lead.y)>=112&&
   units.every(p=>Math.hypot(x-p.x,y-p.y)>24)&&
   people.every(p=>p===u||Math.hypot(x-(p.step?.tx??p.x),y-(p.step?.ty??p.y))>=32)&&
   markers.every(p=>Math.hypot(x-p.x,y-p.y)>36)&&
   (canStand?canStand(x,y):passable(...cell(x,y))));
  u.wait=8;
  if(!dest)continue;
  u.dir=dest[0]>u.x?'right':dest[0]<u.x?'left':dest[1]<u.y?'up':'down';
  u.step={sx:u.x,sy:u.y,tx:dest[0],ty:dest[1],progress:0};
 }
}
function citizenFooting(u,paint,top=0){
 if(!Number.isFinite(u.homeX)||u.crowd||u.pose)return 0;
 const x=Math.round(u.x),y=top+Math.round(u.y);
 paint(x-9,y-2,18,3,'#0b0814',.27);
 paint(x-6,y-2,12,3,'#080715',.4);
 const p=u.step?.progress;
 return !reduce.matches&&p>=.25&&p<.75?1:0;
}
function drawCitizen(u){
 const cue=u.paleStep;
 if(cue)u={...u,x:u.x+cue.dx,y:u.y+cue.dy,dir:cue.dir};
 if(!art.citizens)return;const meta=PresentationPolish.citizenMeta(u.variant),row=u.dir==='up'?3:['left','right'].includes(u.dir)?4:u.step?1+Math.floor(u.anim*2)%2:0,f=meta.frames[row],scale=(u.height??43)/meta.maxHeight;
 ctx.save();const lift=citizenFooting(u,paintScenePixel);ctx.restore();
 ctx.save();ctx.globalAlpha*=u.sermonOpacity??1;ctx.imageSmoothingEnabled=false;ctx.translate(Math.round(u.x),Math.round(u.y)-lift);if(u.dir==='left')ctx.scale(-1,1);ctx.drawImage(u.variant<4?art.citizens:art['townsfolk-sheet-v2.png'],f.x,f.y,f.w,f.h,Math.round(-f.w*scale/2),-Math.round(f.h*scale),Math.round(f.w*scale),Math.round(f.h*scale));ctx.restore();
 if(cue?.clap!==undefined)drawTrim(ctx,paleApplause()[cue.clap],1,u.x,u.y);
}
const REPLAY_BACKUP=SAVE+'-before-section-replay';
let replayingSection=false;
function replaySections(){
 const q={briefed:false},list=[];
 const add=(id,name,map,position,flags='')=>{for(const k of flags.split(' ').filter(Boolean))q[k]=true;list.push({id,name,scene:map,position,quest:structuredClone(q)});};
 add('mission','01 · The mission orders','street',[312,248]);q.briefed=true;
 add('streets','02 · Kintargo streets','street',[312,248]);add('tavern','03 · The Silver Star','tavern',[312,280],'entered');add('temple','04 · Viggo’s temple','temple',[312,312],'ropeCut');
 add('ship','05 · The Western Star','western_star',[360,248],'victory scimitar planted burned done chapter2');
 add('ship-pezzack-market','05A1 · The Pezzack market','western_star_pezzack',[552,168],'voyagePezzackReached');
 add('ship-pezzack-smith','05A2 · The Pezzack blacksmith','western_star_pezzack',[104,200],'voyageGoodsSold');
 add('ship-pezzack-night','05A3 · Return to the ship for the night','western_star_pezzack',[360,168],'voyageBladeDisguised');
 add('ship-pezzack-ambush','05A4 · The Pezzack ambush','western_star_pezzack',[552,168],'voyagePezzackDawn');
 add('ship-pezzack-return','05A5 · Leave Pezzack','western_star_pezzack',[472,248],'voyagePezzackWon');
 add('ship-lookout','05A · The pursuing sail','western_star',[360,144],'voyagePezzack');
 add('ship-boarding','05B · The pirate boarding','western_star',[104,144],'voyageBoardingReady');
 add('ship-prize','05C · Take both ships to Corentyn','western_star',[520,232],'voyageBoardingWon');
 add('ship-blade','05D · Plant the disguised scimitar','western_star_corentyn',[552,200],'voyageCorentynReached');
 add('ship-prize-sale','05E · Hand over the prize','western_star_corentyn',[504,216],'scimitarDisposed');
 add('ship-refit','05F · Refit at Corentyn','western_star_corentyn',[280,168],'voyagePrizeTurnedIn');
 add('market','06 · Remesiana harbor','remesiana',[520,280],'voyageCorentynSupplied');
 add('market-contact','06A · Meet Cimri in Remesiana','remesiana',[200,200],'supplied');
 add('market-farewell','06B · See El Guapo off','remesiana',[424,200],'metCimri');
 add('market-road','06C · Ride to Longacre','remesiana',[520,280],'guapoAway');
 q.activeRoster=OPENING_ROSTER.filter(id=>id!=='guapo');list.at(-1).quest=structuredClone(q);
 add('tannery','07 · J’Mal scouts the tannery','tannery',[136,280]);q.activeRoster=OPENING_ROSTER.filter(id=>id!=='guapo');list.at(-1).quest=structuredClone(q);
 add('employer','08 · Ash House employer','ash_house',[328,328],'scouted ownerDeal payroll');q.goldReward=100;add('rest','09 · Rest at Ash House','ash_house',[328,296],'reward');add('bath','10 · The upstairs bath','bathroom',[328,328],'rested');
 add('sermon','11 · Allamar’s sermon','longacre_square',[328,296],'bathStarted jamalRescued spiritCalmed chapter2Complete chapter3');
 add('decrees','12 · Posting the decrees','ash_house',[328,296],'sermonDispersed decreesIssued');add('dismissal','13 · Rhona’s dismissal','longacre_jail',[328,312],'noticePosted tavernPosted gatePosted');add('ambush','14 · Former deputies’ ambush','longacre_jail',[328,312],'jailPosted rhonaDismissed');
 add('manor-decree','14A · The torn decree','longacre_square',[328,296],'deputiesDefeated deputiesReported');
 add('manor-grounds','14B · The grounds of Scarlet Manor','scarlet_manor_approach',[328,360],'tavernNoticeTorn');
 add('compact','15 · The Hellfire Compact','scarlet_manor',[328,312],'manorWelcomed');add('last-stand','16 · The Last Stand','scarlet_manor',[328,312],'compactSworn chapter3Complete');add('riley-cells','16A · Riley in the jail cells','longacre_cells',[328,344],'chapter4 bolgartSubdued rileyCaptured prisonersJailed');add('hospice','17 · Gerya’s intercepted letter','rohalendi_hospice',[328,344],'chapter4 bolgartSubdued rileyCaptured prisonersJailed rileyQuestioned');add('first-church-doors','17A · The locked church doors','longacre_church_front',[328,288],'doctorAlliance');add('hill','18 · The predawn hill search','angel_hill',[328,344],'doctorAlliance churchEntered churchDoorsRepaired');add('debts','19 · Ingoe’s dockside rumors','ash_house',[328,296],'hillSearched bolgartSecured chapter4Complete');add('movement','20 · Political Movement','ash_house',[328,296],'chapter5 doctorAlliance churchEntered churchDoorsRepaired ingoeAgreement chapter5Complete');q.guapoReturned=true;q.guapoAway=false;q.activeRoster=[...CORE];add('church-watch','21 · Church standoff and watch','ash_house',[328,296],'chapter6 gateOpened ovinnikSubdued ovinnikReported');add('jailbreak','22 · Jailbreak investigation','escape_jail',[328,312],'churchStandoff watchStarted jailbreakHeard');add('execution','23 · Dusk execution','execution_square',[328,296],'jailbreakInspected escapeTrailLost bolgartReleased executionOrdered boCaptured');add('missing-dead','24 · The missing dead','execution_square',[328,296],'executionPrepared boExecuted executionResolved chapter6Complete');add('church-breach','25 · The church breach','church_approach',[328,312],'chapter7 bodiesMissing churchTrail');add('church-entry','26 · The entrance defenders','church_entry',[328,312],'churchBreach churchLoadout');add('church-hall','27 · The Allamar twins','church_hall',[328,312],'entryCleared');add('church-ritual','28 · Riley’s resurrection','church_sanctuary',[328,312],'hallCleared');add('church-final','29 · Allamar’s final stand','church_sanctuary',[328,312],'resurrectionBroken sanctuaryCleared');add('church-altar','30 · The imprisoned assassin','church_ruins',[328,312],'allamarDefeated ghastDestroyed');add('mantis-training','31 · J’Mal’s training','mantis_training',[328,312],'altarBroken assassinKnowledge');add('church-conversion','32 · The new pastor','church_asmodeus',[328,312],'mantisTraining');add('smear-campaign','33 · The accusation against Cimri','church_asmodeus',[328,312],'churchConverted chapter7Complete');add('accuser','34 · J’Mal visits the accuser','accuser_home',[328,312],'chapter8 smearHeard');add('river','35 · Two hours to the river','river_disposal',[328,312],'accuserSilenced');add('heist-warning','36 · Rohalendi’s warning','heist_church',[328,312],'bodyDisposed');add('armory-trap','37 · The armory trap','longacre_armory',[264,312],'heistTip');add('armory-battle','38 · Bo and Dent return','longacre_armory',[264,312],'ambushPrepared');add('jail-fire','39 · El Guapo at the jail','burning_jail',[328,312],'armoryCleared jailReached');add('rhona-escape','40 · Rhona and Cimri','burning_jail',[328,312],'porchCleared');add('fort-lead','41 · The fort’s location','heist_aftermath',[328,312],'cimriRecovered');add('fort-start','42 · Fort Estazano reconnaissance','heist_aftermath',[328,312],'prisonersQuestioned chapter8Complete');add('fort-scout','43 · The silent whistle','fort_scout',[328,344],'chapter9');add('fort-retreat','44 · Retreat to Longacre','fort_scout',[328,344],'fortScouted');add('fort-plan','45 · The second approach','fort_rest',[328,344],'scoutRetreated');add('fort-return','46 · The invisible ambush','fort_assault',[328,344],'fortPrepared');add('fort-battle','47 · The manticore','fort_assault',[328,344],'archerAmbushed');add('fort-tracks','48 · The hidden trail','fort_search',[328,344],'manticoreDefeated');add('fort-woods','49 · The canopy settlement','whisperwood_trail',[328,344],'fortSearched');add('fort-patrol','50 · The returning patrol','fort_patrol',[328,344],'forestMarked');add('fort-end','51 · The Court of Spears lead','fort_patrol',[328,344],'patrolQuestioned');add('court-start','52 · The Court of Spears assault','fort_patrol',[328,344],'chapter9Complete');add('court-approach','53 · The company regroups','court_approach',[328,344],'chapter10');add('court-lower','54 · The lower crossing','court_lower',[328,344],'courtBriefed');add('court-rhona','55 · Rhona’s last stand','court_lower',[328,344],'lowerCleared');add('court-bridge','56 · The upper bridge','court_lower',[328,344],'rhonaDefeated');add('court-lencia','57 · The Angel of Longacre','court_upper',[328,344],'upperReached');add('court-escape','58 · Feather-fall','court_upper',[328,344],'lenciaDefeated');add('court-report','59 · The Longacre report','court_report',[328,344],'lenciaEscaped courtSecured');add('court-furlough','60 · Furlough and Kantaria','court_report',[328,344],'courtReported');add('kantaria-start','61 · The road to Kantaria','court_report',[328,344],'chapter10Complete');add('uskwood-briefing','62 · The Uskwood employment','uskwood_inn',[328,344],'chapter11');add('kantaria-intel','63 · Assessing the occupation','kantaria_streets',[328,344],'uskwoodBriefed');add('kantaria-patrol','64 · An isolated patrol','kantaria_streets',[328,344],'kantariaAssessed');add('hardship-observe','65 · Hardship’s Hearth','hardship_yard',[328,344],'patrolsThinned');add('hardship-yard','66 · The prison work yard','hardship_yard',[328,344],'prisonObserved');add('hardship-hall','67 · The warden’s hall','hardship_hall',[328,344],'prisonYardCleared');add('zara-identity','68 · The captive Hellknight','hardship_hall',[328,344],'prisonHallCleared');add('zara-gear','69 · Zara’s confiscated gear','hardship_hall',[328,344],'zaraIdentified');add('zara-release','70 · Freeing Zara','hardship_hall',[328,344],'zaraGearRecovered');add('zara-hideout','71 · Concealment at the Uskwood','uskwood_hideout',[328,344],'zaraFreed');add('kantaria-end','72 · The next Kantaria targets','uskwood_hideout',[328,344],'zaraHidden');add('disruption-start','73 · Supply lines','uskwood_hideout',[328,344],'chapter11Complete');add('disruption-plan','74 · The dock operation','disruption_briefing',[328,344],'chapter12');add('dock-observe','75 · Dockside collections','kantaria_docks',[328,344],'disruptionBriefed');add('dock-battle','76 · Jonas Reikman','kantaria_docks',[328,344],'docksObserved');add('dock-fires','77 · Burning the docks','kantaria_docks',[328,344],'dockDefendersCleared');add('dock-withdraw','78 · Jonas escapes','kantaria_docks',[328,344],'dockPierBurned dockStoresBurned dockOfficeBurned docksBurned');add('north-assault','79 · North guard tower','kantaria_north_tower',[328,344],'jonasEscaped southTowerDamaged');add('north-cleared','80 · The next tower','kantaria_north_tower',[328,344],'northTowerCleared');add('angel-defender','81 · The angel defender','kantaria_west_tower',[328,344],'westTowerReached');add('west-burn','82 · West tower burns','kantaria_west_tower',[328,344],'angelBroDefeated');add('disruption-return','83 · Return under cover','kantaria_west_tower',[328,344],'westTowerBurned');add('disruption-report','84 · The operation report','disruption_report',[328,344],'');add('disruption-end','85 · Supply lines broken','disruption_report',[328,344],'disruptionReported');add('covert-start','86 · Quiet Knives','disruption_report',[328,344],'chapter12Complete');add('covert-plan','87 · Covert operations','covert_briefing',[328,344],'chapter13');add('market-listen','88 · Kantaria market','kantaria_market',[328,344],'covertBriefed');add('market-riot','89 · Stirring unrest','kantaria_market',[328,344],'marketSurveyed');add('covert-patrol','90 · Militia ambush','kantaria_patrol_lane',[328,344],'marketRiot');add('covert-blame','91 · The false account','kantaria_patrol_lane',[328,344],'patrolAmbushed');add('guild-entry','92 · The labor guild','kantaria_guild',[328,344],'falseBlame');add('guild-records','93 · Compromised ledgers','kantaria_guild',[328,344],'guildEntered');add('manor-entry','94 · Narikopolus Manor','kantaria_manor',[328,344],'guildRecordsTampered');add('manor-artifacts','95 · The gallery theft','kantaria_manor',[328,344],'manorObserved');add('uskwood-return','96 · Return to the Uskwood','kantaria_manor',[328,344],'manorArtifactsTaken');add('uskwood-fight','97 · The Uskwood fight','uskwood_last_night',[328,344],'uskwoodReturned');add('uskwood-fire','98 · The burning inn','uskwood_last_night',[328,344],'uskwoodBurned');add('caves-withdraw','99 · No shelter left','uskwood_last_night',[328,344],'escapeOpened');add('caves-rest','100 · The Fungus Caves','fungus_shelter',[328,344],'cavesReached');add('caves-liaison','101 · Corrine’s assignment','fungus_shelter',[328,344],'caveRested');add('covert-end','102 · The next targets','fungus_shelter',[328,344],'corrineAssigned');add('supply-start','103 · Stranglehold','fungus_shelter',[328,344],'chapter13Complete');add('supply-plan','104 · The remaining targets','supply_caves',[328,344],'chapter14');add('mine-scout','105 · The ore workings','kantaria_mines',[328,344],'supplyBriefed');add('mine-battle','106 · The mine defenders','kantaria_mines',[328,344],'mineObserved');add('mine-secure','107 · Income and equipment','kantaria_mines',[328,344],'mineDefendersCleared');add('cult-scout','108 · The hidden cult','lamashtu_grotto',[328,344],'minesSecured');add('cult-battle','109 · The shrine defenders','lamashtu_grotto',[328,344],'cultLocated');add('cult-destroy','110 · The cult destroyed','lamashtu_grotto',[328,344],'cultDefeated');add('trade-watch','111 · Rebel suppliers','kantaria_supply_wharf',[328,344],'cultDestroyed');add('merchant-strike','112 · The merchant suppliers','kantaria_supply_wharf',[328,344],'tradeObserved');add('captain-strike','113 · Shipping contacts','kantaria_supply_wharf',[328,344],'merchantStruck');add('perimeter-scout','114 · The perimeter forts','kantaria_perimeter',[328,344],'captainStruck');add('perimeter-isolate','115 · Cut off support','kantaria_perimeter',[328,344],'fortObserved');add('perimeter-battle','116 · The isolated garrison','kantaria_perimeter',[328,344],'fortIsolated');add('supply-report','117 · The remaining stronghold','supply_report',[328,344],'perimeterCleared');add('supply-end','118 · Valor’s Fastness awaits','supply_report',[328,344],'supplyReported');
 add('fastness-start','119 · The road to Valor’s Fastness','supply_report',[328,344],'chapter14Complete');
 add('fastness-muster','120 · The dead assemble','fastness_gate',[328,344],'chapter15');
 add('fastness-charge','121 · The outer gate assault','fastness_gate',[328,264],'fastnessMustered');
 add('fastness-threshold','122 · The breach','fastness_gate',[328,216],'fastnessGateCleared');
 add('fastness-hall-road','123 · Through the breach','fastness_gate',[328,152],'fastnessGateComplete');
 add('fastness-hall','124 · The mustering hall','fastness_hall',[328,344]);
 add('fastness-chapel-road','125 · The chapel passage','fastness_hall',[328,216],'fastnessHallCleared');
 add('fastness-chapel','126 · The inner chapel','fastness_chapel',[328,344]);
 add('fastness-stairs','127 · The tower stairs','fastness_chapel',[328,216],'fastnessChapelCleared');
 add('fastness-ascent','128 · Climb the tower stairs','fastness_chapel',[440,168],'fastnessInteriorComplete');
 add('fastness-study','129 · The tower mage','fastness_study',[328,344]);
 add('fastness-study-exit','130 · Above the study','fastness_study',[328,216],'fastnessMageCleared');
 add('fastness-landing','131 · The warpriest','fastness_landing',[328,344]);
 add('fastness-landing-exit','132 · The gallery passage','fastness_landing',[328,216],'fastnessWarpriestCleared');
 add('fastness-gallery','133 · Lencia returns','fastness_gallery',[328,344]);
 add('fastness-last-stair','134 · The last stair','fastness_gallery',[328,216],'fastnessLenciaSlain');
 add('fastness-summit-road','135 · Climb to the summit','fastness_gallery',[328,152],'fastnessAscentComplete');
 add('fastness-summit','136 · Oppian and the Archon','fastness_summit',[328,344]);
 add('fastness-rescue','137 · Over the parapet','fastness_summit',[472,168],'fastnessSummitWon');
 add('fastness-capture','138 · Oppian alive','fastness_tower_base',[328,344],'fastnessOppianRescued');
 add('fastness-report','139 · Kantaria secured','fastness_tower_base',[328,344],'fastnessOppianCaptured');
 add('kantaria-aftermath','140 · Return to Kantaria','fastness_tower_base',[328,344],'chapter15Complete');
 add('kantaria-mayor','141 · The new mayor','kantaria_council',[328,344]);
 add('kantaria-deed','142 · The Uskwood deed','kantaria_council',[328,216],'kantariaMayorMet');
 add('kantaria-gifts','143 · Fex’s rewards','kantaria_council',[328,216],'uskwoodDeedSigned');
 add('kantaria-departure','144 · The South Road awaits','kantaria_council',[328,344],'kantariaGiftsReceived');
 add('south-road-depart','145 · Take the South Road','kantaria_council',[328,344],'kantariaDepartureReady');
 add('south-road-scout','146 · Reese’s warning','south_road',[328,344]);
 add('south-road-infantry','147 · Fire on the road','south_road',[328,232],'roadScouted');
 add('south-road-knights','148 · The Sword Knights charge','south_road',[328,192],'roadInfantryCleared');
 add('south-road-clerics','149 · Reese and the clerics','south_road',[328,160],'roadKnightsCleared');
 add('south-road-heal','150 · Treat Draymus','south_road',[328,176],'roadClericsCleared');
 add('south-road-rest','151 · The night camp','south_road_camp',[328,344],'roadDraymusTreated');
 add('south-road-dawn','152 · Egorian ahead','south_road_camp',[328,344],'roadRested');
 add('egorian-approach','153 · Approach Egorian','south_road_camp',[328,344],'southRoadComplete');
 add('egorian-escort','154 · The West Bridge escort','egorian_bridge',[328,360]);
 add('egorian-handover','155 · Deliver Oppian','egorian_square',[328,360],'egorianBridgeMet');
 add('egorian-temple','156 · The Midnight Temple','egorian_temple',[328,360],'oppianDelivered');
 add('egorian-thorntown','157 · Follow Corrine to Thorntown','egorian_square',[488,160],'egorianTempleSupplied');
 add('egorian-welcome','158 · Lady Tria Falco','egorian_manor',[328,312]);
 add('egorian-watch','159 · Set the night watch','egorian_manor',[328,264],'triaWelcomed');
 add('egorian-night-out','160 · Slip out of Falco Manor','egorian_manor',[328,312],'egorianArrivalComplete');
 add('egorian-svetlana','161 · Find Svetlana','egorian_lantern_lane',[328,344],'egorianNightStarted');
 add('egorian-guard-trail','162 · Follow the guard’s trail','egorian_lantern_lane',[184,216],'egorianSvetlanaMet');
 add('egorian-neighbor','163 · The neighbor’s house','egorian_guard_lane',[328,344]);
 add('egorian-jaquen','164 · Jaquen’s contract','egorian_guard_lane',[120,152],'egorianGuardLeadChecked');
 add('egorian-before-dawn','165 · Back before dawn','egorian_guard_lane',[344,88],'egorianContractAccepted');
 add('egorian-summons','166 · Answer the court summons','egorian_manor',[328,312],'egorianNightReturned');
 add('egorian-zara-court','167 · Zara at the court','egorian_court',[328,344],'egorianTrialStarted');
 add('egorian-freya-testimony','168 · Freya’s testimony','egorian_court',[328,272],'egorianZaraMet');
 add('egorian-jason-testimony','169 · Jason’s testimony','egorian_court',[168,184],'egorianFreyaTestified');
 add('egorian-verdict','170 · The verdict','egorian_court',[168,184],'egorianJasonTestified');
 add('egorian-thumbtown','171 · Zara’s commission','egorian_court',[328,184],'egorianVerdict');
 add('egorian-plate','172 · Zara Geitta','egorian_forge',[328,344],'egorianSmithMet');
 add('egorian-plate-return','173 · The evening before','egorian_forge',[328,200],'zaraGeitta');
 add('egorian-draymus-out','174 · Draymus slips out','egorian_manor',[328,312],'egorianPlateReturned');
 add('egorian-draymus-ambush','175 · A knife in the dark','egorian_lower_lane',[328,344],'egorianDraymusStarted');
 add('egorian-flesh-puppet','176 · Flesh Puppet','egorian_lower_lane',[328,248],'egorianAmbushResolved');
 add('egorian-chair','177 · An antique wheelchair','egorian_lower_lane',[328,216],'egorianJoeRaised');
 add('egorian-disguise','178 · An elderly gentleman','egorian_lower_lane',[472,168],'egorianChairBought');
 add('egorian-draymus-dawn','179 · Egorian wakes','egorian_lower_lane',[456,200],'egorianDisguiseReady');
 add('egorian-excruciation-start','180 · Oppian’s excruciation','egorian_manor',[328,312],'egorianDraymusReturned');
 add('egorian-excruciation-charges','181 · Hear the charges','egorian_excruciation',[328,344],'egorianExcruciationStarted');
 add('egorian-excruciation-follow','182 · Through the crowd','egorian_excruciation',[328,216],'egorianChargesRead');
 add('egorian-excruciation-noble','183 · The young noble','egorian_excruciation',[416,216],'egorianTracked');
 add('egorian-excruciation-duel','184 · Defend J’Mal','egorian_excruciation',[464,224],'egorianAssassination');
 add('egorian-excruciation-hold','185 · The last bodyguard','egorian_excruciation',[456,264],'egorianDuelWon');
 add('egorian-excruciation-heal','186 · Stabilize J’Mal','egorian_excruciation',[480,224],'egorianLastGuardDown');
 add('egorian-excruciation-dottari','187 · The Dottari inquiry','egorian_excruciation',[448,248],'egorianJmalEscaped');
 add('egorian-excruciation-resume','188 · The ceremony resumes','egorian_excruciation',[400,216],'egorianDottariHeard');
 add('egorian-inquiry','189 · The inquiry ends','egorian_excruciation',[328,216],'egorianExcruciated');
 add('egorian-ruling','190 · The judges’ ruling','egorian_inquiry',[328,344],'egorianInquiryVisited');
 add('senara-briefing','191 · Razelago’s orders','egorian_inquiry',[328,184],'egorianChargesDropped');
 add('senara-depart','192 · Leave Egorian','egorian_inquiry',[424,248],'senaraOrders');
 add('senara-approach','193 · The Senara garrison','senara_waterfront',[360,344]);
 add('senara-residence','194 · Fex’s residence','senara_waterfront',[360,168],'senaraGarrisonSeen');
 add('senara-talisman','195 · The empty coffer','senara_fex_villa',[328,344]);
 add('senara-party','196 · El Guapo’s house party','senara_fex_villa',[536,216],'senaraTalismanMissing');
 add('senara-toast','197 · The garrison guests','senara_party',[328,344],'senaraPartyStarted');
 add('senara-slip-out','198 · Slip out of the reception','senara_party',[328,216],'senaraPartyPlayed');
 add('senara-orphan-approach','199 · The orphanage yard','senara_orphan_yard',[328,344],'senaraOrphanApproach');
 add('senara-orphan-search','200 · The old guild records','senara_orphanage',[328,344],'senaraOrphanEntered');
 add('senara-orphan-witnesses','201 · Three witnesses','senara_orphanage',[512,184],'senaraOrphanClue');
 add('senara-orphan-return','202 · A route below Senara','senara_orphanage',[200,216],'senaraWitnessesSeen');
 add('senara-sewer-lead','203 · Follow the sewer lead','senara_fex_villa',[328,312],'senaraOrphanageComplete');
 add('senara-sewer-rendezvous','204 · A figure in the sewer','senara_sewers',[328,344],'senaraSewersEntered');
 add('senara-sewer-hideout','205 · Follow J’Mal','senara_sewers',[328,248],'senaraJmalFound');
 add('senara-daggers-scout','206 · Scout the Black Daggers','senara_daggers_hideout',[328,344],'senaraGuildEntered');
 add('senara-daggers-strike','207 · The surprise round','senara_daggers_hideout',[328,264],'senaraGuildScouted');
 add('senara-daggers-terms','208 · The guild surrenders','senara_daggers_hideout',[328,240],'senaraGuildSurrendered');
 add('senara-citadel-visit','209 · The Hellknight citadel','senara_fex_villa',[328,312],'senaraTalismanRecovered');
 add('senara-citadel-greet','210 · The local chapter','senara_hellknight_citadel',[328,264],'senaraCitadelVisited');
 add('senara-citadel-study','211 · Draymus studies a spell','senara_hellknight_citadel',[104,184],'senaraChapterGreeted');
 add('senara-citadel-intel','212 · The old patrol reports','senara_hellknight_citadel',[536,120],'senaraDraymusTrained');
 add('senara-citadel-depart','213 · Take the carriage','senara_hellknight_citadel',[104,184],'senaraForestIntel');
 add('whisperwood-road','214 · Bob and the warhorses','whisperwood_road',[296,344],'senaraCarriageDeparted');
 add('whisperwood-camp-road','215 · Enter the Whisperwood','whisperwood_road',[424,280],'senaraWhisperwoodReady');
 add('whisperwood-night-watch','216 · Make camp','whisperwood_night_camp',[328,344],'whisperwoodCampReached');
 add('whisperwood-night-webs','217 · Webs in the trees','whisperwood_night_camp',[312,248],'whisperwoodWatchSet');
 add('whisperwood-night-giant','218 · The forest giant','whisperwood_night_camp',[296,184],'whisperwoodWebsCleared');
 add('whisperwood-night-bear','219 · Bob and the bear','whisperwood_night_camp',[408,168],'whisperwoodGiantCleared');
 add('whisperwood-night-rescue','220 · Pull Bob clear','whisperwood_night_camp',[424,264],'whisperwoodBobMauled whisperwoodBearDrivenOff');
 add('whisperwood-night-dawn','221 · Dawn in the Whisperwood','whisperwood_night_camp',[424,288],'whisperwoodBobRescued');
 add('whisperwood-glade-trail','222 · The unicorn trail','whisperwood_night_camp',[328,168],'whisperwoodNightComplete');
 add('whisperwood-glade-assault','223 · The Blessing of Unicorns','whisperwood_unicorn_glade',[328,344],'whisperwoodGladeReached');
 add('whisperwood-glade-horns','224 · Three fallen unicorns','whisperwood_unicorn_glade',[328,224],'whisperwoodUnicornsDefeated');
 add('whisperwood-glade-camp','225 · Camp by the creek','whisperwood_unicorn_glade',[328,192],'whisperwoodThreeHorns');
 add('whisperwood-glade-retreat','226 · The counterattack','whisperwood_unicorn_glade',[264,264],'whisperwoodGladeCamped');
 add('senara-wagon-depart','227 · Return to Senara','whisperwood_night_camp',[328,168],'whisperwoodFourthHorn whisperwoodGladeComplete');
 add('senara-wagon-stop','228 · The prison wagon','senara_prison_road',[328,344],'senaraWagonReached');
 add('senara-wagon-escort','229 · Jason’s Dismissal','senara_prison_road',[328,224],'senaraWagonChallenged');
 add('senara-wagon-prisoner','230 · Open the prison wagon','senara_prison_road',[328,224],'senaraEscortDefeated');
 add('senara-wagon-orn','231 · Orn of Nidal','senara_prison_road',[552,152],'senaraPrisonerFreed');
 add('senara-wagon-quay','232 · The road to the quay','senara_prison_road',[552,152],'senaraOrnRecruited');
 add('senara-return-patrols','233 · Reclamation patrols','senara_patrolled_quay',[360,344],'senaraWagonReturned');
 add('senara-grave-slip','234 · Beneath the patrols','senara_patrolled_quay',[360,184],'senaraReturnPatrolsSeen');
 add('senara-grave-tip','235 · Black Daggers’ intelligence','senara_daggers_return',[328,344],'senaraGuildRevisited');
 add('senara-grave-road','236 · The graveyard lead','senara_daggers_return',[328,216],'senaraGraveTip');
 add('senara-grave-fight','237 · The balisse angel','senara_graveyard',[328,344],'senaraGraveReached');
 add('senara-grave-heart','238 · The angel’s heart','senara_graveyard',[328,224],'senaraBalisseDefeated');
 add('senara-grave-lockdown','239 · Senara under lockdown','senara_locked_quay',[360,344],'senaraAngelHeart');
 add('arego-depart','240 · Leave Senara for Fort Arego','senara_locked_quay',[360,200],'senaraLockdownObserved');
 add('arego-devils','241 · Devils on the road','arego_forest_approach',[328,344],'aregoApproachReached');
 add('arego-betrayal','242 · Fex’s betrayal','arego_forest_approach',[328,216],'aregoBetrayalKnown');
 add('arego-prison-approach','243 · The prison yard','arego_forest_approach',[328,176],'aregoFexOpposed');
 add('arego-viona-line','244 · Viona Kadarius','arego_outer_yard',[328,344],'aregoYardReached');
 add('arego-door-fight','245 · The second champion','arego_outer_yard',[328,232],'aregoVionaFell');
 add('arego-secure-yard','246 · The dungeon threshold','arego_outer_yard',[328,200],'aregoChampionsDefeated');
 add('arego-dungeon-entry','247 · Descend into Fort Arego','arego_outer_yard',[328,136],'aregoExteriorSecured');
 add('arego-cell-devils','248 · The prison cells','arego_prison_cells',[328,344],'aregoDungeonEntered');
 add('arego-devil-parley','249 · The devil at the stair','arego_prison_cells',[328,240],'aregoCellDevilsDefeated');
 add('arego-gate-stair','250 · The lowest stair','arego_prison_cells',[400,192],'aregoStairParley');
 add('arego-inferno-gate','251 · The Inferno Gate','arego_inferno_gate',[328,344],'aregoGateReached');
 add('arego-visperthul','252 · Visperthul of Malebolge','arego_inferno_gate',[328,288],'aregoGateSurveyed');
 add('arego-first-pact','253 · Visperthul’s terms','arego_inferno_gate',[472,264],'aregoTalismanExposed');
 add('arego-fex-arrival','254 · Fex at the Inferno Gate','arego_inferno_gate',[472,264],'aregoFirstPact');
 add('arego-fex-ambush','255 · The unseen attackers','arego_inferno_gate',[472,264],'aregoFexArrived');
 add('arego-malebolge-landing','256 · Reese in Malebolge','arego_malebolge_ledge',[312,296],'aregoReeseCrossed');
 add('arego-reese-bargain','257 · Reese’s bargain','arego_malebolge_ledge',[448,168],'aregoReeseSheltered');
 add('arego-bone-devils','258 · Visperthul’s aid','arego_malebolge_ledge',[488,168],'aregoReeseContract');
 add('arego-return-crossing','259 · Back through the gate','arego_malebolge_ledge',[488,168],'aregoBoneDevilsSummoned');
 add('arego-company-rescue','260 · Free the company','arego_inferno_gate',[328,344],'aregoReeseReturned');
 add('arego-fex-rematch','261 · The battle with Fex','arego_inferno_gate',[280,328],'aregoCompanyFreed');
 add('arego-fex-aftermath','262 · The price of the bargain','arego_inferno_gate',[328,312],'aregoFexSlain');
 add('arego-corrine','263 · The Queen’s envoy','arego_inferno_gate',[472,264],'aregoFexAftermath');
 add('arego-negotiation','264 · Contessa’s terms','arego_inferno_gate',[328,304],'aregoCorrineArrived');
 add('arego-seal','265 · Close the Inferno Gate','arego_inferno_gate',[288,320],'aregoExitTerms');
 add('arego-teleport','266 · Escape to Egorian','arego_inferno_gate',[328,304],'aregoGateSealed');
 add('arego-barato','267 · Hotel Barato','egorian_hotel_barato',[328,328],'aregoEgorianEscaped');
 add('egorian-jason-return','268 · Jason’s return','egorian_hotel_barato',[328,280],'aregoReportsSent');
 add('egorian-discharge-rumor','269 · News of the discharge','egorian_hotel_barato',[328,280],'egorianJasonBack');
 add('egorian-discharge-keep','270 · The public discharge','egorian_hotel_barato',[328,280],'egorianDischargeRumor');
 add('egorian-discharge-walk','271 · The walk past the crowd','egorian_discharge_square',[328,144],'egorianFreyaDischarged');
 add('egorian-zara-intervention','272 · Zara enters the lane','egorian_discharge_square',[328,192],'egorianWalkBegan');
 add('egorian-discharge-exit','273 · The silent square','egorian_discharge_square',[328,256],'egorianZaraStoppedCrowd');
 add('egorian-discharge-meal','274 · Dinner at Hotel Barato','egorian_hotel_barato',[328,328],'egorianDischargeHome');
 add('egorian-fountain-vision','275 · Reese’s vision','egorian_hotel_barato',[328,248],'egorianDischargeComplete');
 add('egorian-fountain-meeting','276 · The man by the fountain','egorian_fountain',[328,344],'egorianVisionSeen');
 add('egorian-tailor-watch','277 · The tailor’s routine','egorian_fountain',[360,216],'egorianFountainOrders');
 add('egorian-tailor-shop','278 · The display window','egorian_tailor_street',[328,344],'egorianTailorStreetReached');
 add('egorian-tailor-home','279 · The family’s home','egorian_tailor_street',[136,296],'egorianTailorShopSeen');
 add('egorian-tailor-schools','280 · The schools','egorian_tailor_street',[376,296],'egorianTailorHomeSeen');
 add('egorian-tailor-report','281 · The Thursday deadline','egorian_tailor_street',[536,248],'egorianTailorSchoolsSeen');
 add('egorian-tailor-orders','282 · The stranger’s assignment','egorian_hotel_barato',[328,328],'egorianTailorScouted');
 add('egorian-dapper-street','283 · The Dapper Street Murders','egorian_tailor_street',[328,344],'egorianTailorOrdersCarriedOut');
 add('egorian-tailor-departure','284 · Leave for Remesiana','egorian_tailor_street',[152,328],'egorianTailorAftermathSeen');
 add('remesiana-return','285 · Return to Remesiana','remesiana_return',[520,280],'remesianaReturned');
 add('remesiana-florio','286 · Florio Cento','remesiana_return',[424,184],'remesianaFlorioLead');
 add('remesiana-market-road','287 · The rival market','remesiana_return',[424,184],'remesianaFlorioMet');
 add('remesiana-market-bays','288 · The holding bays','remesiana_rival_market',[328,344],'remesianaMarketReached');
 add('remesiana-market-clear','289 · Clear the market','remesiana_rival_market',[136,152],'remesianaMarketBaysOpen');
 add('remesiana-market-destroy','290 · The empty yard','remesiana_rival_market',[328,344],'remesianaMarketEvacuated');
 add('remesiana-market-withdraw','291 · Leave the ruined market','remesiana_rival_market',[368,168],'remesianaMarketDestroyed');
 add('remesiana-florio-report','292 · A favor repaid','remesiana_return',[424,184],'remesianaMarketWithdrawn');
 add('hinji-road','292a · Leave for Hinji','remesiana_return',[424,184],'remesianaFlorioReported');
 add('hinji-barksdale','292b · Barksdale’s refusal','hinji_shipyard',[328,312],'hinjiReached');
 add('hinji-docket','292c · The promotion docket','hinji_shipyard',[120,184],'hinjiDeclined');
 add('hinji-lebeau','292d · LeBeau’s appointment','hinji_shipyard',[416,152],'hinjiPapersSent');
 add('westcrown-road','293 · Leave for Westcrown','hinji_shipyard',[552,184],'hinjiComplete');
 add('westcrown-brado','294 · Brado Pachia','westcrown_quay',[328,264],'westcrownReached');
 add('westcrown-freight','295 · The freight ledger','westcrown_quay',[280,232],'westcrownHired');
 add('westcrown-note','296 · The sealed note','westcrown_quay',[72,184],'westcrownManifestChecked');
 add('westcrown-berth','297 · The canal berth','westcrown_quay',[368,184],'westcrownNoteDelivered');
 add('westcrown-report','298 · Three favors','westcrown_quay',[576,344],'westcrownBerthChecked');
 add('efisio-road','299 · Return to Egorian','westcrown_quay',[328,264],'westcrownComplete');
 add('efisio-arrest','300 · Attempt to arrest Efisio','egorian_efisio_apartment',[328,328],'efisioApartmentReached');
 add('efisio-contract','301 · Reese’s contract','egorian_efisio_apartment',[328,216],'efisioContractInvoked');
 add('efisio-guards','302 · Efisio’s guards','egorian_efisio_apartment',[328,216],'efisioReeseRestrained');
 add('efisio-window','303 · The fifth-story window','egorian_efisio_apartment',[328,200],'efisioGuardsDefeated');
 add('efisio-duel','304 · Freya and Efisio','egorian_efisio_street',[328,200],'efisioWindowFollowed');
 add('sting-road','305 · Go to Corrine’s debrief','egorian_efisio_street',[328,264],'efisioDefeated');
 add('sting-briefing','306 · Corrine’s sting','egorian_sting_hall',[328,344],'egorianStingReached');
 add('sting-reports','307 · Reports across Cheliax','egorian_sting_hall',[328,272],'egorianStingBriefed');
 add('sting-standing','308 · Standing restored','egorian_sting_hall',[328,200],'egorianStingComplete');
 add('sting-orders','309 · The Queen’s next assignment','egorian_sting_hall',[328,272],'egorianStandingRestored');
 add('feud-road','310 · The first reception','egorian_sting_hall',[328,272],'egorianStingDebriefed');
 add('feud-sethic','311 · Sethic’s offer','egorian_feud_salon',[328,344],'egorianFeudReached');
 add('feud-vasvion','312 · Vasvion’s offer','egorian_feud_salon',[120,224],'egorianSethicHeard');
 add('feud-urgency','313 · The Queen’s patience','egorian_feud_salon',[520,224],'egorianVasvionHeard');
 add('feud-choice','314 · Back Vasvion','egorian_feud_salon',[328,272],'egorianFeudPressure');
 add('sethic-farm-road','315 · Sethic’s devil-hog farm','egorian_feud_salon',[520,224],'egorianVasvionChosen');
 add('sethic-farm-survey','316 · Survey the pens','sethic_devil_hog_farm',[328,344],'sethicFarmReached');
 add('sethic-farm-hogs','317 · The devil-hogs','sethic_devil_hog_farm',[328,264],'sethicFarmSurveyed');
 add('sethic-farm-destroy','318 · Destroy the farm','sethic_devil_hog_farm',[328,224],'sethicHogsDriven');
 add('sethic-farm-withdraw','319 · Leave the ruined farm','sethic_devil_hog_farm',[328,192],'sethicFarmDestroyed');
 add('sethic-records-road','320 · Sethic’s payments to the judges','egorian_feud_salon',[328,344],'sethicFarmComplete');
 add('sethic-payment-ledger','321 · The payment ledger','egorian_judicial_records',[328,344],'sethicRecordsReached');
 add('sethic-court-register','322 · The court register','egorian_judicial_records',[88,168],'sethicPaymentsFound');
 add('sethic-judges','323 · The judges indicted','egorian_judicial_records',[552,168],'sethicRegisterMatched');
 add('sethic-loan-road','324 · Sethic’s foreign loan','egorian_judicial_records',[328,240],'sethicJudgesIndicted');
 add('sethic-loan-dispatch','325 · The strongroom dispatch','egorian_loan_strongroom',[328,344],'sethicLoanReached');
 add('sethic-loan-vault','326 · The attempted theft','egorian_loan_strongroom',[104,200],'sethicLoanTraced');
 add('sethic-loan-withdraw','327 · Empty-handed','egorian_loan_strongroom',[328,168],'sethicLoanFailed');
 add('nicolo-road','328 · Go to meet Nicolo','egorian_feud_salon',[328,344],'sethicFinanceComplete');
 add('nicolo-meet','329 · Nicolo Alazario','egorian_nicolo_lane',[328,344],'nicoloLaneReached');
 add('nicolo-gray-men','330 · The Gray Men','egorian_nicolo_lane',[328,232],'nicoloAmbushed');
 add('nicolo-after','331 · The attempt foiled','egorian_nicolo_lane',[328,216],'nicoloGrayMenDriven');
 add('nicolo-withdraw','332 · Leave the lane','egorian_nicolo_lane',[328,232],'nicoloChecked');
 add('pale-road','333 · The Night of the Pale','egorian_feud_salon',[328,344],'nicoloRescueComplete');
 add('pale-guests','334 · The invited guests','egorian_pale_graveyard',[328,344],'paleBallReached');
 add('pale-show','335 · The Great Mysterio','egorian_pale_graveyard',[232,256],'paleGuestsMet');
 add('pale-queen','336 · Queen Abrogail II','egorian_pale_graveyard',[328,184],'paleShowSeen');
 add('pale-challenge','337 · Vokadus Fex','egorian_pale_graveyard',[440,208],'paleQueenMet');
 add('pale-armor','338 · Freya summons the plate','egorian_pale_graveyard',[328,304],'paleChallenged');
 add('pale-duel','339 · The Hellknight duel','egorian_pale_graveyard',[328,272],'paleArmorSummoned');
 add('pale-loot','340 · Goblins Be Lootin','egorian_pale_graveyard',[328,272],'paleDuelWon');
 add('pale-close','341 · The ball ends','egorian_pale_graveyard',[328,272],'paleLootSeen');
 add('belde-road','342 · Travel to Belde','egorian_feud_salon',[328,344],'paleBallComplete');
 add('belde-watch','343 · The Reclamation watch','belde_square',[328,344],'beldeReached');
 add('belde-fight','344 · Liberate Belde','belde_square',[328,264],'beldeWatchSeen');
 add('belde-yunero','345 · Meet Yunero','belde_square',[328,216],'beldeLiberated');
 add('belde-trivia-one','346 · Chelaxian Noble Trivia','belde_square',[520,216],'beldeTriviaStarted');
 add('belde-trivia-two','347 · The Battle of a Hundred Kings','belde_square',[520,216],'beldeTriviaFirst');
 add('belde-trivia-three','348 · The capital of Cheliax','belde_square',[520,216],'beldeTriviaSecond');
 add('belde-result','349 · Yunero’s concession','belde_square',[520,216],'beldeTriviaWon');
 add('hinji-tavern-road','350 · Leave Belde for Hinji','belde_square',[520,216],'beldeComplete');
 add('hinji-tavern-toast','351 · Meet Titus Vel','hinji_tavern',[328,328],'hinjiTavernReached');
 add('hinji-tavern-watch','352 · The watch arrives','hinji_tavern',[328,184],'hinjiTavernToast');
 add('corentyn-road','353 · Travel to Corentyn','hinji_tavern',[328,248],'hinjiTavernArrested');
 add('corentyn-quay','354 · Sign on to the Ballerina','corentyn_quay',[328,344],'corentynReached');
 add('ballerina-cargo','355 · Check the lashings','ballerina_deck',[328,232],'ballerinaBoarded');
 add('ballerina-watch','356 · Take the coastal watch','ballerina_deck',[184,168],'ballerinaCargoChecked');
 add('rachikan-road','357 · Land at Rachikan','ballerina_deck',[456,200],'ballerinaWatchTaken');
 add('rachikan-scout','358 · Scout the pirate storehouse','rachikan_ruins',[328,344],'rachikanReached');
 add('rachikan-raid','359 · Break the pirate operation','rachikan_ruins',[328,272],'rachikanSurveyed');
 add('rachikan-dead','360 · Draymus and forty corpses','rachikan_ruins',[328,216],'rachikanRaidWon');
 add('pezzack-road','361 · Continue to Pezzack','rachikan_ruins',[328,248],'rachikanComplete');
 add('pezzack-dragon','362 · The dragon over Pezzack','pezzack_manse',[328,344],'pezzackReached');
 add('pezzack-prisoners','363 · Free the prisoners','pezzack_manse',[328,264],'pezzackManseBurned');
 add('pezzack-strix','364 · Strix over the rooftops','pezzack_manse',[552,184],'pezzackPrisonersFreed');
 add('pezzack-escape','365 · Teleport home','pezzack_manse',[328,232],'pezzackStrixSeen');
 add('bellflower-brief','366 · Corrine’s Bellflower assignment','pezzack_egorian',[328,328],'pezzackComplete');
 add('bellflower-prep','367 · Rig the party barge','egorian_bellflower_barge',[328,248],'bellflowerReached');
 add('bellflower-host','368 · Draymus hosts the party','egorian_bellflower_barge',[328,184],'bellflowerPrepared');
 add('bellflower-boarders','369 · Bellflower boarders','egorian_bellflower_barge',[328,232],'bellflowerPartyStarted');
 add('bellflower-recall','370 · Jason’s word of recall','egorian_bellflower_barge',[248,216],'bellflowerHeld');
 add('bellflower-barn-lead','371 · Follow the Bellflower lead','egorian_migos_hideaway',[328,296],'bellflowerBargeComplete');
 add('bellflower-barn-scout','372 · Scout the safehouse','egorian_bellflower_barn',[328,344],'bellflowerBarnReached');
 add('bellflower-barn-summon','373 · Summon the earth elementals','egorian_bellflower_barn',[328,264],'bellflowerBarnScouted');
 add('bellflower-barn-ruins','374 · Search the leveled barn','egorian_bellflower_barn',[328,232],'bellflowerBarnLeveled');
 add('sethic-mansion-orders','375 · A choice from the Crown','egorian_bellflower_barn',[328,232],'bellflowerBarnComplete');
 add('sethic-mansion-guards','376 · Secure the mansion','egorian_sethic_mansion',[328,344],'sethicMansionReached');
 add('sethic-mansion-cellar','377 · Search the cellar','egorian_sethic_mansion',[328,248],'sethicMansionGuardsDown');
 add('sethic-mansion-bob','378 · Find Bob Applewood','egorian_sethic_cellar',[328,344],'sethicMansionCellarEntered');
 add('sethic-mansion-wait','379 · Wait for Sethic','egorian_sethic_cellar',[552,168],'sethicMansionBobFreed');
 add('sethic-mansion-duel','380 · Confront Sethic','egorian_sethic_mansion',[328,296],'sethicMansionWaited');
 add('sethic-mansion-bind','381 · Stabilize and restrain Sethic','egorian_sethic_mansion',[328,216],'sethicMansionSethicDown');
 add('sethic-mansion-pack','382 · Prepare the prisoner','egorian_sethic_mansion',[328,216],'sethicMansionBound');
 add('vyre-wish-road','383 · Follow the lead to Vyre','egorian_sethic_mansion',[328,312],'sethicMansionComplete');
 add('vyre-wish-request','384 · Ask Manticce for a Wish','vyre_wish_room',[328,344],'vyreWishReached');
 add('vyre-wish-cast','385 · El Guapo’s Wish','vyre_wish_room',[264,200],'vyreWishGranted');
 add('vyre-wish-bob','386 · Bob Applewood recovers','vyre_wish_room',[504,216],'vyreBobHealed');
 add('barrow-road','387 · Depart for the Barrowood','vyre_wish_room',[504,216],'vyreWishComplete');
 add('barrow-stones','388 · The first standing stones','barrow_road',[328,344],'barrowRoadReached');
 q.barrowStones=3;
 add('barrow-scouts','389 · Reclamation advance scouts','barrow_road',[328,224]);
 add('barrow-road-rest','390 · Continue the pilgrim road','barrow_road',[328,192],'barrowScoutsDefeated');
 q.barrowStones=6;
 add('barrow-grove','391 · Enter the old grove','barrow_road',[328,152]);
 add('barrow-grove-stones','392 · Stones in the grove','barrow_grove',[328,344],'barrowGroveReached');
 q.barrowStones=9;
 add('barrow-guardians','393 · The paladins and the druid','barrow_grove',[400,264]);
 add('barrow-final-stones','394 · Mark the remaining trail stones','barrow_grove',[328,216],'barrowGuardiansDefeated');
 q.barrowStones=13;
 add('barrow-final-approach','395 · Approach the final stone','barrow_grove',[328,144]);
 add('covenant-road','396 · Enter the final stone clearing','barrow_grove',[328,144],'barrowTrailComplete');
 add('covenant-parley','397 · The rogue Asmodeans','barrow_covenant',[328,344],'covenantReached');
 add('covenant-battle','398 · Defend the covenant','barrow_covenant',[328,240],'covenantLoyal');
 add('covenant-sacrifice','399 · The fourteenth stone','barrow_covenant',[328,224],'covenantBattleWon');
 q.barrowStones=14;
 add('covenant-fiend','400 · Gorthoklekk’s claim','barrow_covenant',[328,208],'covenantSacrificeMade');
 add('covenant-audience','401 · The Queen at the stone','barrow_covenant',[328,224],'covenantTrueForm covenantClaimed');
 add('covenant-raise','402 · Raise Jason','barrow_covenant',[408,224],'covenantQueenArrived');
 add('covenant-promotion','403 · Bound Agents of Thrune','barrow_covenant',[264,264],'covenantJasonRaised');
 add('menador-brief','404 · The Queen’s demand','barrow_covenant',[408,224],'covenantComplete');
 add('menador-road','405 · Travel to Menador','barrow_covenant',[216,232],'menadorBriefed');
 add('menador-meeting','406 · Meeting of the Twins','menador_pass',[328,344],'menadorReached');
 add('tathlum-return','407 · Return to Egorian','menador_pass',[328,144],'menadorComplete');
 add('tathlum-orders','408 · The Tathlum assignment','tathlum_orders',[328,344],'tathlumOrdersReached');
 add('tathlum-nidal-road','409 · Leave for Nidal','tathlum_orders',[328,272],'tathlumBriefed');
 add('tathlum-patrol','409A · The Gheistano patrol','gheistano_road',[328,344],'tathlumBorderReached');
 add('tathlum-cover','409B · Slip past the patrol','gheistano_road',[296,248],'tathlumPatrolSpotted');
 add('tathlum-village','410 · Investigate the giant attacks','nidal_hunt_village',[328,344],'tathlumNidalReached');
 add('tathlum-track','411 · Follow the thrall','nidal_hunt_village',[216,200],'tathlumThrallMade');
 add('tathlum-attack-site','411A · The last cave-giant attack','nidal_giant_attack_site',[328,344],'tathlumAttackReached');
 add('tathlum-trail-found','411B · The trail uphill','nidal_giant_attack_site',[216,248],'tathlumAttackExamined');
 add('tathlum-bait','412 · The cave-giant lair','nidal_giant_lair',[328,344],'tathlumLairReached');
 add('tathlum-duels','413 · Freya’s cave-giant duels','nidal_giant_lair',[328,248],'tathlumBaitSet');
 q.tathlumDuels=3;
 add('tathlum-runes','414 · The cave-giant rune','nidal_giant_lair',[328,216]);
 add('darkrain-road','415 · Turn south for Dark Rain','nidal_giant_lair',[328,216],'tathlumHuntComplete');
 add('darkrain-mother','416 · Parley with the Wight Mother','darkrain_pass',[328,344],'darkrainReached');
 add('darkrain-climb','417 · Climb into the snow','darkrain_pass',[328,208],'darkrainPact');
 add('darkrain-cold','418 · Shelter on the slope','darkrain_skull_slope',[328,344],'darkrainSlopeReached');
 add('darkrain-bear','419 · Reese’s dire bear hunt','darkrain_skull_slope',[328,272],'darkrainColdSeen');
 add('darkrain-hide','420 · Make winter clothing','darkrain_skull_slope',[440,240],'darkrainBearWon');
 add('darkrain-skull','421 · Examine the dragon’s skull','darkrain_skull_slope',[440,240],'darkrainClothed');
 add('darkrain-jaws','422 · Through the dragon’s jaws','darkrain_skull_slope',[328,192],'darkrainSkullSeen');
 add('skadi-road','423 · Frost Giant territory','darkrain_skull_passage',[328,344],'darkrainInsideSkull');
 add('skadi-scout','424 · Scout the settlement','frost_giant_yard',[328,344],'darkrainComplete skadiYardReached');
 add('skadi-cover','425 · Draymus’s diversion','frost_giant_yard',[216,264],'skadiScouted');
 add('skadi-meet','426 · Cross under cover','frost_giant_yard',[328,288],'skadiCovered');
 add('skadi-approach','426A · Ask for a hearing','frost_giant_yard',[456,248],'skadiApproached');
 add('skadi-feast','427 · Skadi’s feast','frost_giant_hall',[328,344],'skadiFeastReached');
 q.skadiArguments=3;
 add('skadi-terms','428 · Skadi’s terms','frost_giant_hall',[328,216]);
 add('molthune-road','429 · Descend toward Molthune','frost_giant_hall',[328,216],'skadiComplete');
 add('molthune-scout','430 · Reese scouts the coffin','molthune_remorhaz_slope',[328,344],'molthuneReached');
 add('molthune-bait','431 · The animated bear','molthune_remorhaz_slope',[328,312],'molthuneScouted');
 add('molthune-lift','432 · Retrieve the travel coffin','molthune_remorhaz_slope',[200,256],'molthuneBaitSet');
 add('molthune-breach','433 · Beyond the dragon’s ward','molthune_remorhaz_slope',[464,216],'molthuneCoffinLifted');
 add('molthune-escape','434 · Escape the Wight Mother','molthune_remorhaz_slope',[328,336],'molthuneBreach');
 add('molthune-fly-out','434A · Fly clear of the lower pass','molthune_remorhaz_slope',[440,232],'molthuneFlightReady');
 add('molthune-violetta','435 · Meet Lady Violetta Pavel','molthune_waystation',[328,344],'molthuneEscaped');
 add('molthune-papers','436 · Violetta’s papers','molthune_waystation',[456,224],'molthuneIntroduced');
 add('dinyar-split','437 · The company splits','molthune_waystation',[456,224],'molthuneComplete');
 add('dinyar-nidal','438 · Draymus in Nidal','nidal_arrival_court',[328,344],'nidalOperationSought');
 add('dinyar-view','439 · Survey Citadel Dinyar','dinyar_ridge',[328,344],'dinyarReached');
 add('dinyar-postern','440 · Search for the hidden entrance','dinyar_ridge',[456,272],'dinyarSurveyed');
 add('dinyar-plan','441 · Plan the lower approach','dinyar_ridge',[152,248],'dinyarEntranceFound');
 add('dinyar-descent','442 · Open the hidden entrance','dinyar_ridge',[216,280],'dinyarReconComplete');
 add('dinyar-open-postern','442A · Enter the lower works','dinyar_ridge',[184,264],'dinyarPosternOpen');
 add('dinyar-watch','443 · The Reclamation watch','dinyar_lower_works',[328,344],'dinyarLowerReached');
 add('dinyar-cells','444 · Search the Godclaw cells','dinyar_lower_works',[328,248],'dinyarWatchCleared');
 add('dinyar-stairs','445 · Climb to the bridge ward','dinyar_lower_works',[184,184],'dinyarCellsChecked');
 add('dinyar-dragon','446 · Parnoneryx','dinyar_bridge_ward',[328,344],'dinyarBridgeReached');
 add('dinyar-trophy','447 · The gold dragon’s head','dinyar_bridge_ward',[328,256],'dinyarDragonSlain');
 add('westcrown-egorian','448 · Return to Egorian','dinyar_bridge_ward',[328,232],'dinyarCleared');
 add('westcrown-commission','449 · Field Marshal Freya','egorian_westcrown_orders',[328,344],'westcrownOrdersReached');
 add('dinyar-dispatch','449A · The Dinyar dispatch','egorian_westcrown_orders',[216,264],'freyaFieldMarshal');
 add('westcrown-deployment','450 · Orders for Westcrown','egorian_westcrown_orders',[328,264]);
 add('ilnius-cutaway','451 · Expedition to St. Ilnius','egorian_westcrown_orders',[328,344],'westcrownDeployed');
 add('ilnius-bruce','452 · Rendezvous with Bruce','ilnius_forest',[328,344],'ilniusForestReached');
 add('ilnius-cross','453 · Follow the creek','ilnius_forest',[456,272],'ilniusBruceMet');
 add('ilnius-statues','454 · Five archon statues','ilnius_shrine',[328,344],'ilniusShrineReached');
 add('ilnius-ward','455 · The inner entrance','ilnius_shrine',[328,240],'ilniusStatuesCleared');
 add('ilnius-temple','456 · Enter the inner temple','ilnius_shrine',[328,224],'ilniusWardChecked');
 add('ilnius-paladin','457 · Sylvestra Hanel','ilnius_inner_temple',[328,344],'ilniusTempleReached');
 add('ilnius-rite','458 · Parnoneryx at the basin','ilnius_inner_temple',[328,248],'ilniusPaladinSlain');
 add('ilnius-library','459 · The last Tathlum component','ilnius_inner_temple',[328,200],'ilniusDefiled');
 add('barleybridge-cutaway','460 · El Guapo scouts ahead','ilnius_inner_temple',[424,272],'ilniusTempleComplete');
 add('barleybridge-crossing','461 · The Barleybridge crossing','barleybridge_approach',[328,344],'barleybridgeReached');
 add('barleybridge-gate','462 · The Barleybridge gate','barleybridge_approach',[168,216],'barleybridgeCrossingSeen');
 add('barleybridge-report','463 · Mark the approach','barleybridge_approach',[456,224],'barleybridgeGateSeen');
 add('barleybridge-plan','464 · Review the Tathlum plan','barleybridge_approach',[328,344],'barleybridgeScoutComplete');
 add('guapo-invite','465 · El Guapo’s invitation','barleybridge_approach',[328,344],'barleybridgePlanReviewed');
 add('guapo-banquet','466 · The party boat','guapo_party_boat',[328,344]);
 return list;
}
function replaySearchText(value){
 return value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
}
function matchingReplaySections(sections,query){
 const terms=replaySearchText(query);
 if(!terms)return sections;
 if(/^\d+$/.test(terms))return sections.filter(section=>Number(section.name.match(/^\d+(?=\s*·)/)?.[0])===Number(terms));
 const words=terms.split(' ');
 return sections.filter(section=>{
  const entry=replaySearchText(section.name+' '+(scenes[section.scene]?.name||'')+' '+section.scene);
  return words.every(word=>entry.includes(word));
 });
}
function replayAllowed(){return !campaignLoading&&ready&&!introOpen&&!dialogOpen&&!battle&&!taskBusy&&!journeyOpen&&!levelOpen;}
function replayCheckpoint(section){
 const q=structuredClone(section.quest),p=Progression.migrate(q),chosen=(q.guapoAway&&lead==='guapo'||lead==='reese'&&!q.chapter3Complete)?'freya':lead;
 const replayHealth=Object.fromEntries(CORE.map(id=>[id,Progression.stats(BASE_STATS[id],id,p.levels[id]).hp]));
 if(section.scene==='egorian_excruciation'&&q.egorianAssassination)replayHealth.jamal=q.egorianJmalEscaped?12:0;
 if(section.scene==='egorian_excruciation'&&q.egorianJmalEscaped)q.mosswaterSpent=1;
 if(q.aregoReeseCrossed&&!q.aregoCompanyFreed){
  replayHealth.jason=replayHealth.draymus=0;
  if(!q.aregoBoneDevilsSummoned)replayHealth.reese=Math.max(1,replayHealth.reese-12);
 }
 return SaveFiles.validate({version:2,scene:section.scene,position:{x:section.position[0],y:section.position[1]},lead:chosen,quest:q,progression:p,hp:replayHealth,uses:Object.fromEntries(CORE.map(id=>[id,0])),potions:2,mendUses:q.egorianJasonBack?0:2});
}
function installSectionReplay(){
 const sections=replaySections(),sectionsById=new Map(sections.map(section=>[section.id,section]));
 const search=$('section-search'),picker=$('section-replay'),go=$('section-go');
 function showResults(){
  const previous=picker.value,matches=matchingReplaySections(sections,search.value);
  const options=matches.map(section=>{
   const option=document.createElement('option');
   option.value=section.id;
   option.textContent=section.name;
   return option;
  });
  picker.replaceChildren(...options);
  if(matches.some(section=>section.id===previous))picker.value=previous;
  picker.disabled=go.disabled=matches.length===0;
  $('section-count').textContent=matches.length===0?'No matching sections':matches.length+' of '+sections.length+' sections';
 }
 search.oninput=showResults;
 search.onkeydown=event=>{
  if(event.key==='Enter'&&!picker.disabled){event.preventDefault();picker.focus();}
 };
 showResults();
 $('section-restore').hidden=!SaveFiles.hasBackup(REPLAY_BACKUP);
 $('section-go').onclick=async()=>{if(!replayAllowed()){$('save-file-status').textContent='Finish the conversation, journey or fight before replaying a section.';return;}
 const section=sectionsById.get(picker.value);
 if(!section)return;
 try{
  const checkpoint=replayCheckpoint(section);
  if(!save())throw Error('Replay needs browser storage to preserve your progress.');
  await SaveFiles.activate(checkpoint,{backup:REPLAY_BACKUP,keepExisting:replayingSection,sectionReplay:true});
  $('section-restore').hidden=false;
  $('save-file-status').textContent='Replaying '+section.name+'. Your previous progress is preserved.';
 }catch(error){$('save-file-status').textContent=error.message;}
 };
 $('section-restore').onclick=async()=>{
  if(!replayAllowed()){$('save-file-status').textContent='Finish the current conversation or fight first.';return;}
  try{
   const checkpoint=SaveFiles.decode(localStorage.getItem(REPLAY_BACKUP)||'');
   await SaveFiles.activate(checkpoint,{backup:REPLAY_BACKUP,keepExisting:true});
   localStorage.removeItem(REPLAY_BACKUP);
   $('section-restore').hidden=true;
   $('save-file-status').textContent='Your previous progress is restored.';
  }catch(error){$('save-file-status').textContent=error.message;}
 };
}
const imageRequests=new Map(),pendingImages=new Set();
let artworkTimer=null;
// Measure inactivity across the entire download, so a large chapter can keep
// loading as long as images arrive. A stalled batch can be retried.
function watchArtwork(){
 clearTimeout(artworkTimer);
 if(pendingImages.size)artworkTimer=setTimeout(()=>{
  for(const abort of pendingImages)abort();
 },30000);
}
function releaseArtwork(keep){
 for(const abort of pendingImages)if(!keep?.has(abort))abort();
}
function imageLoad(src){
 collectingArt?.add(src);
 if(!imageRequests.has(src))imageRequests.set(src,new Promise((resolve,reject)=>{
  const im=new Image();
  function finish(error){
   if(!pendingImages.delete(abort))return;
   watchArtwork();
   im.onload=im.onerror=null;
   if(!error){
    if(trimBackdrops)imageSource.set(im,src);
    artworkCount++;
    resolve(im);
    return;
   }
   imageRequests.delete(src);
   im.removeAttribute('src');
   reject(error);
  }
  const abort=()=>finish(Error('Could not load '+src));
  pendingImages.add(abort);
  watchArtwork();
  im.onload=()=>finish();
  im.onerror=abort;
  im.src='art-test/'+src;
 }));
 return imageRequests.get(src);
}
const loadedArtStages=new Set();
// A hosted game may have to download an entire chapter again on a distant replay.
const trimBackdrops=globalThis.location?.protocol==='file:';
const imageSource=new WeakMap(),stageSources=new Map();
let collectingArt=null,activeArtStage=0;
let artworkCount=0,artworkStart=0;
function showLoading(message){
 artworkStart=artworkCount;
 $('loadingCount').textContent='';
 $('loadingText').textContent=message;
 $('loading').hidden=false;
 $('load-retry').hidden=true;
}
function paintLoading(now){
 if($('loading').hidden)return;
 window.LoadingHarbor?.paint($('harbor'),reduce.matches?0:Math.floor(now/166));
 // A later stage can discover additional sheets. Count completed images
 // since opening this panel, without guessing a percentage or a deadline.
 const n=artworkCount-artworkStart;
 const counter=$('loadingCount');
 const text=n&&$('load-retry').hidden?n+(n===1?' image loaded':' images loaded'):'';
 if(counter.textContent!==text)counter.textContent=text;
}
let campaignLoading=false,failedWarmup=false;
const ART_ENTRY_STAGES={
 nextChapter:1,chapterThree:2,fortArcRoad:3,egorianApproach:4,aregoEscape:5,barrowDepart:6,
 tathlumReturn:7,skadiCrossFromSkull:8,dinyarSplit:9,ilniusCutaway:10,barleybridgeCutaway:11
};
function artStage(saved){
 const q=saved?.quest;
 if(q?.barleybridgeReached)return 11;
 if(q?.ilniusForestReached)return 10;
 if(q?.nidalOperationSought)return 9;
 if(q?.skadiYardReached)return 8;
 if(q?.tathlumOrdersReached)return 7;
 if(q?.barrowRoadReached)return 6;
 if(q?.aregoEgorianEscaped)return 5;
 if(q?.egorianBridgeMet||saved?.scene==='egorian_bridge')return 4;
 if(q?.chapter9)return 3;
 if(q?.chapter3)return 2;
 return q?.chapter2?1:0;
}

async function loadCastArt(cast){
 const sources=new Set(cast.flatMap(id=>[LORE_CAST[id]?.src,COMBAT_IDLES[id]?.src].filter(Boolean)));
 await Promise.all([...sources].map(async src=>{art[src]=await imageLoad(src);}));
}

let selectionReady=false,prologueRequest=null;
async function loadSelectionArt(){
 await Promise.all(ROSTER.map(async id=>{
  sheets[id]=await imageLoad(PARTY_FRAMES[id].src||id+'-sheet.png');
 }));
 selectionReady=true;
}
function loadOppositeSteps(){
 return Promise.all(ROSTER.map(async id=>{
  sheets[id+'-opposite']=await imageLoad(PARTY_FRAMES[id].oppositeStep.src);
 }));
}
// No battles at Barleybridge or on the boat, but inventory potions still roll dice.
async function loadFinaleParty(){
 const dice='dice-atlas-v1.png';
 await Promise.all([loadSelectionArt(),loadOppositeSteps(),imageLoad(dice).then(im=>{art[dice]=im;})]);
}
// Some older records can still enter the briefing or temple escape in reset().
function canResumeFinale(saved){
 return saved?.quest?.briefed&&saved.quest.done&&saved.quest.barleybridgeReached&&
  (saved.scene==='barleybridge_approach'||saved.scene==='guapo_party_boat');
}
function hasCampaignArt(stage,saved){
 return loadedArtStages.has(stage)&&(loadedArtStages.has(0)||canResumeFinale(saved));
}
function ensurePrologue(){
 if(!prologueRequest)prologueRequest=loadPrologueArt().then(()=>loadedArtStages.add(0),error=>{
  prologueRequest=null;
  throw error;
 });
 return prologueRequest;
}
async function loadPrologueArt(){
 const maps={briefingRoom:'kintargo-briefing-v1.png',citizens:'townsfolk-sheet-v1.png',
  street:'kintargo-map.png',tavern:'silver-star-music-shop-v2.png',temple:'chapter-temple.png',
  npcs:'chapter-npcs.png',guard:'dottari.png',[FALLEN_COMPANY.src]:FALLEN_COMPANY.src};
 const openingCast=[...OPENING_ROSTER,'viggo','cultist','nox','corrine','barzillai'];

 await Promise.all([
  loadSelectionArt(),
  ...Object.entries(maps).map(async ([id,src])=>{art[id]=await imageLoad(src);}),
  loadCastArt(openingCast),
  loadOppositeSteps(),
  ...Object.entries(QUESTGIVER_MODELS).map(async ([id,model])=>{art[id]=await imageLoad(model.src);}),
  CombatArt.load(imageLoad),PresentationPolish.load(imageLoad)
 ]);
}
async function loadVoyageArt(){
 const cast=['farmer','cimri','owner','dog','razelago','krenshar','spirit','western_star_captain','western_star_boarder'];
 await Promise.all([window.NextChapter.load(imageLoad),loadCastArt(cast),loadFallenSheet(FALLEN_CROSSINGS),loadFallenSheet(FALLEN_WILDS)]);
}
// Dinyar can be loaded directly from a late save with no Longacre art resident.
async function loadFallenDefenders(){
 return loadFallenSheet(FALLEN_DEFENDERS);
}
async function loadFallenSheet({src}){
 if(!art[src])art[src]=await imageLoad(src);
}
async function loadLongacreArt(){
 const cast=['reese','cimri','fex','allamar','rhona','twin1','twin2','deputy1','deputy2','deputy3','deputy4',
  'razelago_revealed','bolgart','bolgart_wereboar','riley','gerya','ingoe','false_knight','church_acolyte','kuribu',
  'ghast_riley','mantis_master','celestial_wolf','accuser','armory_bo','armory_dent','heist_ranger'];
 const chapters=[window.NextArc,LastStand,DebtsRumors,PoliticalMovement,ChurchArc,ArmoryArc];
 await Promise.all([
  loadFallenDefenders(),loadFallenSheet(FALLEN_PATROL),loadFallenSheet(FALLEN_ARMORY),loadFallenSheet(SUBDUED),loadFallenSheet(FALLEN_TWINS),loadFallenSheet(ANGEL_KNIGHT_BRACED),
  ...chapters.map(chapter=>chapter.load(imageLoad)),
  loadCastArt(cast),
  (async()=>{art['reese-portrait']=await imageLoad('reese-early-portrait.png');})()
 ]);
}
// Overlap independent chapter downloads in small groups. A chapter that
// aliases an earlier map must still wait until its owner has loaded it.
function loadChapters(...chapters){
 return Promise.all(chapters.map(chapter=>chapter.load(imageLoad)));
}
async function loadKantariaArt(){
  // A direct arrival skips the voyage and Longacre maps. Keep the Court
  // rangers' three fallen poses, Rhona and the captured tower defenders.
  await Promise.all([
   loadFallenDefenders(),loadFallenSheet(FALLEN_CROSSINGS),loadFallenSheet(FALLEN_PATROL),
   loadFallenSheet(FALLEN_ARMORY),loadFallenSheet(SUBDUED),
   imageLoad('reese-early-portrait.png').then(im=>{art['reese-portrait']=im;})
  ]);
  await Promise.all([...new Set(Object.values(LORE_CAST).map(m=>m.src))].map(async src=>{art[src]=await imageLoad(src);}));
  await Promise.all([
   FortArc.load(imageLoad),loadFallenSheet(FALLEN_ADVERSARIES),
   loadChapters(CourtArc,KantariaArc,DisruptionArc,CovertArc,SupplyArc),
   loadFallenSheet(FALLEN_WARDENS),loadFallenSheet(FALLEN_SHRINE)
  ]);
  await Promise.all([loadChapters(FastnessArc,KantariaAftermath,SouthRoad),loadFallenSheet(FALLEN_ROAD)]);
  await Promise.all([...new Set(Object.values(COMBAT_IDLES).filter(model=>!model.deferred).map(model=>model.src))].map(async src=>{art[src]=await imageLoad(src);}));
}
async function loadAregoArt(){
  // The escort, trial and Arego reuse earlier portraits and poses.
  await Promise.all([
   loadCastArt(['south_road_knight','oppian','zara','fex','razelago_revealed','fastness_paladin','kantaria_guard']),
   loadFallenDefenders(),loadFallenSheet(FALLEN_CROSSINGS),loadFallenSheet(FALLEN_ADVERSARIES),loadFallenSheet(FALLEN_ROAD),
   imageLoad('reese-early-portrait.png').then(im=>{art['reese-portrait']=im;})
  ]);
  await loadChapters(EgorianArrival,EgorianNight,EgorianTrial,EgorianMort,EgorianExecution);
  // Senara needs the court first, then the villa and waterfront.
  await Promise.all([loadChapters(SenaraArrival,SenaraDaggers,SenaraCitadel,WhisperwoodCamp),loadFallenSheet(WHISPERWOOD_WEBS)]);
  await Promise.all([
   loadChapters(SenaraCover,WhisperwoodGlade,SenaraWagon),
   loadFallenSheet(FALLEN_WILDS),loadFallenSheet(FALLEN_GLADE)
  ]);
  // The graveyard reuses both the Daggers' hideout and the patrolled quay.
  await loadChapters(SenaraGraveyard,FortArego,InfernoGate,AregoAmbush,AregoReturn,AregoExit);
}
async function loadCheliaxArt(){
  // The return to Remesiana, Pezzack and the sting reuse earlier maps.
  // The court must be ready before EgorianSting.load aliases its image.
  await Promise.all([
   loadLateSharedArt(['kantaria_guard','egorian_bodyguard','bob','zara'],{
    remesiana:scenes.remesiana.image,egorian_hotel_barato:scenes.egorian_hotel_barato.image,
    egorian_court:scenes.egorian_court.image
   }),
   loadFallenDefenders(),loadFallenSheet(FALLEN_CROSSINGS),loadFallenSheet(FALLEN_ADVERSARIES),
   loadFallenSheet(FALLEN_WILDS),loadFallenSheet(FALLEN_PATROL)
  ]);
  await loadChapters(EgorianDischarge,EgorianFountain,RemesianaMarket,Hinji,Westcrown,EfisioArc);
  EgorianSting.load();
  await Promise.all([loadChapters(EgorianFeud,SethicFarm,SethicLedgers,NicoloArc),loadFallenSheet(GRAY_MEN_RETREAT)]);
  await loadChapters(PaleBall,Belde,HinjiTavern,Ballerina,Rachikan);
  await Promise.all([
   loadChapters(Pezzack,BellflowerBarge,BellflowerBarn,SethicMansion,VyreWish),
   imageLoad('bruce-foundry-portrait.webp').then(im=>{art['bruce-portrait']=im;})
  ]);
}
// Direct late saves skip the Egorian chapters. Keep the walking costumes
// available even on the party boat, which has no combat art of its own.
async function loadLateWalkingArt(){
 const src='freya-zara-geitta-walk-v1.png';
 await Promise.all([EgorianDischarge.loadDisguise(imageLoad),imageLoad(src).then(im=>{art[src]=im;})]);
}
async function loadLateSharedArt(cast=[],images={}){
 const spriteSources=new Set(['reese',...cast].flatMap(id=>[
  LORE_CAST[id]?.src,FUTURE_NPCS[id]?.source,COMBAT_IDLES[id]?.src
 ]).filter(Boolean));
 const files={
  'reese-portrait':'reese-early-portrait.png',
  'freya-zara-geitta-combat-v1.png':'freya-zara-geitta-combat-v1.png',
  ...Object.fromEntries([...spriteSources].map(src=>[src,src])),
  ...images
 };
 await Promise.all([loadLateWalkingArt(),...Object.entries(files).map(async ([id,src])=>{art[id]=await imageLoad(src);})]);
}
async function loadBarrowoodArt(){
 await Promise.all([
  loadFallenSheet(FALLEN_PATROL),loadFallenDefenders(),loadFallenSheet(FALLEN_WARDENS),
  ...[BarrowTrail,BarrowCovenant,Menador].map(chapter=>chapter.load(imageLoad)),
  loadLateSharedArt(['kantaria_guard','fastness_paladin','fastness_cleric','sethic','bob','abrogail','contessa'])
 ]);
}
async function loadDarkRainArt(){
 await Promise.all([
  TathlumHunt.load(imageLoad),DarkRain.load(imageLoad),
  loadFallenSheet(FALLEN_WILDS),loadFallenSheet(FALLEN_SANCTUARY),
  loadLateSharedArt([],{egorian_court:scenes.egorian_court.image})
 ]);
}
async function loadMolthuneArt(){
 await Promise.all([SkadiParley.load(imageLoad),MolthuneCoffin.load(imageLoad),loadLateSharedArt()]);
}
async function loadDinyarArt(){
 await Promise.all([
  loadFallenDefenders(),
  DinyarRecon.load(imageLoad),
  loadLateSharedArt(['violetta','fastness_paladin','kantaria_guard'],{egorian_court:scenes.egorian_court.image})
 ]);
}
async function loadIlniusArt(){
 await Promise.all([IlniusFountain.load(imageLoad),loadFallenSheet(FALLEN_SANCTUARY),loadFallenSheet(FALLEN_GLADE),
  loadLateSharedArt(['bruce'],{'bruce-portrait':'bruce-foundry-portrait.webp'})]);
}
const ART_STAGES=[
 null,
 [loadVoyageArt,'Loading the Western Star and Longacre…'],
 [loadLongacreArt,'Loading the Longacre operations…'],
 [loadKantariaArt,'Loading Fort Estazano and Kantaria…'],
 [loadAregoArt,'Loading Egorian, Senara and Fort Arego…'],
 [loadCheliaxArt,'Loading the operations across Cheliax…'],
 [loadBarrowoodArt,'Loading the Barrowood and Menador…'],
 [loadDarkRainArt,'Loading Nidal and the Pass of Dark Rain…'],
 [loadMolthuneArt,'Loading the Frost Giant settlement and Molthune…'],
 [loadDinyarArt,'Loading Citadel Dinyar…'],
 [loadIlniusArt,'Loading St. Ilnius…'],
 [()=>Promise.all([
  BarleybridgeScout.load(imageLoad),loadLateWalkingArt(),
  imageLoad('reese-early-portrait.png').then(im=>{art['reese-portrait']=im;})
 ]),'Loading Barleybridge…']
];
function requiredArtStages(stage){
 // Longacre still revisits the Ash House from the voyage.
 return stage===0?[]:stage===2?[1,2]:[stage];
}
// Keep the prologue and the two most recent art stages. A prepared save can still
// be cancelled or refused, so release old maps only after entering a new scene.
function retireOldBackdrops(){
 if(!trimBackdrops)return;
 const stage=artStage({scene,quest});
 if(stage===activeArtStage||!loadedArtStages.has(stage))return;
 const keep=new Set([...requiredArtStages(stage),...requiredArtStages(activeArtStage)]);
 activeArtStage=stage;
 // Western Star locations return in Cheliax. Illustrated transfers can also reuse maps.
 const retired=new Set(),retained=new Set([scenes.remesiana.image,scenes.corentyn_quay.image,...Object.values(JOURNEY_ART)]);
 for(const [n,sources] of stageSources){
  const use=keep.has(n);
  for(const src of sources)(use?retained:retired).add(src);
  if(!use){stageSources.delete(n);loadedArtStages.delete(n);}
 }
 // A shared image can back several scene aliases. Leave the cast and menus alone.
 const maps=new Set(Object.values(scenes).map(s=>s.image).filter(src=>retired.has(src)&&!retained.has(src)));
 for(const [id,im] of Object.entries(art))if(maps.has(imageSource.get(im)))delete art[id];
 for(const src of maps)imageRequests.delete(src);
}
let cancelCampaignLoad=null;
async function prepareCampaign(stage,selectOnly=false,cancellable=false,saved=null){
 if(hasCampaignArt(stage,saved))return true;
 if(campaignLoading)return false;
 campaignLoading=true;
 keys.clear();
 showLoading(ART_STAGES[stage]?.[1]||'Gathering the party…');
 const button=$('load-cancel'),priorFocus=cancellable?document.activeElement:null;
 let cancelled=false;
 async function prepare(){
  if(selectOnly){await loadSelectionArt();return true;}
  if(canResumeFinale(saved)&&!prologueRequest)await loadFinaleParty();
  else await ensurePrologue();
  for(const required of requiredArtStages(stage)){
   if(cancelled)return null;
   if(loadedArtStages.has(required))continue;
   // Only one campaign load can run at a time. An aborted batch may settle
   // after a retry, so only clear the collector we started.
   const sources=collectingArt=trimBackdrops?new Set():null;
   try{await ART_STAGES[required][0]();}
   finally{if(collectingArt===sources)collectingArt=null;}
   if(cancelled)return null;
   if(sources)stageSources.set(required,sources);
   loadedArtStages.add(required);
  }
  return true;
 }
 try{
  if(!cancellable)return await prepare();
  // A shared prologue may already be warming. Only abort this load's own
  // requests. Returning null prevents activation even if a download finishes later.
  const warming=new Set(pendingImages);
  const stop=new Promise(resolve=>{
   cancelCampaignLoad=()=>{
    cancelled=true;
    resolve(null);
    releaseArtwork(warming);
   };
  });
  button.hidden=false;
  button.onclick=cancelCampaignLoad;
  button.focus({preventScroll:true});
  const result=await Promise.race([prepare(),stop]);
  if(cancelled&&introOpen){
   $('title-detail').hidden=false;
   $('title-detail').textContent='Load cancelled. Checkpoint unchanged.';
  }
  return cancelled?null:result;
 }catch(error){
  if(cancelled)return null;
  // A failed batch can leave a sibling stalled. A fresh attempt must not
  // wait on that old promise. Completed images stay in the cache.
  releaseArtwork();
  console.error(error);
  $('loading').hidden=true;
  campaignLoading=false;
  $('save-file-status').textContent='Campaign artwork could not load. Try opening the chapter or checkpoint again.';
  if(introOpen){
   TitleScreen.show(true);
   $('title-detail').hidden=false;
   $('title-detail').textContent='Artwork could not load. Please try again.';
  }
  else if(!Handheld.isOpen())await say('Artwork unavailable','Campaign artwork could not load. Try opening the chapter again.');
  return false;
 }finally{
  if(failedWarmup){
   releaseArtwork();
   failedWarmup=false;
  }
  button.hidden=true;
  button.onclick=cancelCampaignLoad=null;
  $('loading').hidden=true;
  campaignLoading=false;
  if(cancelled)priorFocus?.focus({preventScroll:true});
 }
}
async function load(){
 // Retry a missing script by reloading the page, not just the artwork.
 if($('loading').dataset?.scriptFailed)return document.location.reload();
 showLoading('Gathering the party…');
 try{
  await TitleScreen.load(imageLoad);
  ready=true;
  $('loading').hidden=true;
  TitleScreen.show();
 }
 catch(e){
  releaseArtwork();
  console.error(e);
  $('loadingText').textContent=document.location?.protocol==='file:'?
   'Title art missing. Keep the art-test folder beside index.html.':
   'Title art unavailable. Check your connection and try again.';
  $('loadingCount').textContent='';
  $('load-retry').hidden=false;
  $('load-retry').focus({preventScroll:true});
  return;
 }
 // A direct finale resume only needs the party before its own stage loads.
 // New game, replay and earlier saves still wait for a complete prologue.
 try{
  if(canResumeFinale(readSave()))await loadFinaleParty();
  else await ensurePrologue();
 }catch(error){
  // Party selection can still be using a portrait. Let the active
  // load finish with shared images before releasing stalled siblings.
  if(campaignLoading)failedWarmup=true;
  else releaseArtwork();
  console.warn(error);
 }
}
$('load-retry').onclick=load;
function loop(now){const dt=last?Math.min((now-last)/1000,.05):0;last=now;update(dt);render(now/1000);if(!ready||campaignLoading)paintLoading(now);else markSaveReview();requestAnimationFrame(loop);}
window.__chapter={state:()=>({title:TitleScreen.state(),ready,introOpen,briefingOpen,journeyOpen,levelOpen,progression:structuredClone(progression),scene,lead,quest:{...quest},hp:{...hp},potions,uses:{...uses},mendUses,interaction:nearPoint()?.id,guide:window.QuestGuide.current(),dialogOpen,taskBusy,party:units.map(u=>({id:u.id,x:u.x,y:u.y,dir:u.dir,moving:!!u.step})),pathLength:path.length,battle:battle?{round:battle.round,turn:battle.turn,actor:activeUnit()?.id,busy:battle.busy,enemies:battle.enemies.map(e=>({name:e.name,hp:e.hp})),smoke:battle.smoke}:null}),passable,findPath};
window.NextChapter.install();window.NextArc.install();LastStand.install();DebtsRumors.install();PoliticalMovement.install();ChurchArc.install();ArmoryArc.install();FortArc.install();CourtArc.install();KantariaArc.install();DisruptionArc.install();CovertArc.install();SupplyArc.install();FastnessArc.install();KantariaAftermath.install();SouthRoad.install();EgorianArrival.install();EgorianNight.install();EgorianTrial.install();EgorianMort.install();EgorianExecution.install();SenaraArrival.install();SenaraCover.install();SenaraDaggers.install();SenaraCitadel.install();WhisperwoodCamp.install();WhisperwoodGlade.install();SenaraWagon.install();SenaraGraveyard.install();FortArego.install();InfernoGate.install();AregoAmbush.install();AregoReturn.install();AregoExit.install();EgorianDischarge.install();EgorianFountain.install();RemesianaMarket.install();Hinji.install();Westcrown.install();EfisioArc.install();EgorianSting.install();EgorianFeud.install();SethicFarm.install();SethicLedgers.install();NicoloArc.install();PaleBall.install();Belde.install();HinjiTavern.install();Ballerina.install();Rachikan.install();Pezzack.install();BellflowerBarge.install();BellflowerBarn.install();SethicMansion.install();VyreWish.install();BarrowTrail.install();BarrowCovenant.install();Menador.install();TathlumHunt.install();DarkRain.install();SkadiParley.install();MolthuneCoffin.install();DinyarRecon.install();IlniusFountain.install();BarleybridgeScout.install();PresentationPolish.install();window.SaveFiles.install({scenes,core:CORE,stats:BASE_STATS,special:BASE_SPECIAL,names:NAMES,key:SAVE,replayBackup:REPLAY_BACKUP,capture:save,safeToCapture:replayAllowed,inCampaign:()=>ready&&!introOpen,canImport:()=>ready&&!campaignLoading&&!battle&&!dialogOpen&&!taskBusy&&!journeyOpen&&!levelOpen,prepare:data=>prepareCampaign(artStage(data),false,true,data),resume:()=>reset(true)});installSectionReplay();Handheld.install();GameInput.install({
 context:()=>{
  if(!ready&&!$('load-retry').hidden)return 'retry';
  if(cancelCampaignLoad)return 'loading';
  if(!ready||campaignLoading)return 'blocked';
  if(saveReviewButtons())return 'review';
  if(Handheld.isOpen()||introOpen||dialogOpen||journeyOpen||levelOpen||$('save-import-dialog').open||battle?.reveal)return 'menu';
  if(taskBusy||battle?.busy)return 'blocked';
  return battle?'menu':'world';
 },
 emit:event=>canvas.dispatchEvent(new KeyboardEvent(event.type,{key:event.key,repeat:!!event.repeat,bubbles:true,cancelable:true}))
});
document.addEventListener('controlhintschange',refreshInputHints);
function introHelp(){return GameInput.hint(
 '← → Lead   ↑ ↓ Action   A Confirm   B Back',
 '← → Lead   ↑ ↓ Action   Enter Confirm   Esc Back');}
refreshInputHints();
if(!$('loading').dataset?.scriptFailed){
 TitleScreen.install();GameAudio.install();load();requestAnimationFrame(loop);
 window.LocalLighting?.warm(scenes);
}
