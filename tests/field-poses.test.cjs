'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('art-test/chapter-engine.js','utf8');
const crossings='fallen-crossings-v1.png',patrol='fallen-patrol-v1.png';
function fragment(a,b){
 const i=source.indexOf(a),j=source.indexOf(b,i+1);
 assert(i>=0&&j>i,a);
 return source.slice(i,j);
}
function harness(){
 const draws=[],stack=[],loads=[];
 const ctx={
  globalAlpha:1,imageSmoothingEnabled:true,mirror:false,tx:0,fillRect(){},
  save(){stack.push([this.globalAlpha,this.imageSmoothingEnabled,this.mirror,this.tx]);},
  restore(){[this.globalAlpha,this.imageSmoothingEnabled,this.mirror,this.tx]=stack.pop();},
  scale(x){this.mirror=x===-1;},translate(x){this.tx=x;},
  drawImage(src,x,y,w,h,left,top,width,height){
   if(this.mirror)left=this.tx-left-width;
   draws.push({src,crop:[x,y,w,h],left,top,width,height,alpha:this.globalAlpha,mirror:this.mirror});
  }
 };
 const w={ctx,art:{},scene:'street',loadCastArt:async()=>{},loadLateSharedArt:async()=>{},
  imageLoad:async name=>{loads.push(name);return name;}};
 for(const id of ['NextChapter','NextArc','LastStand','DebtsRumors','PoliticalMovement','ChurchArc','ArmoryArc','BarrowTrail','BarrowCovenant','Menador'])w[id]={load:async()=>{}};
 w.window=w;
 vm.runInNewContext(fragment('const FALLEN_COMPANY=','function drawTargetBrackets(')+
  fragment('function drawNPC(u)','const reduce=matchMedia(')+
  fragment('async function loadVoyageArt(','async function loadKantariaArt(')+
  fragment('async function loadBarrowoodArt(','async function loadDarkRainArt(')+
  fragment('function requiredArtStages(','let cancelCampaignLoad='),w);
 const draw=(id,props={})=>{
  w.drawNPC(Object.freeze({id,x:320,y:180,pose:'prone',...props}));
  assert.equal(draws.length,1,id);
  return draws.pop();
 };
 return {w,draw,loads,draws};
}
test('first voyage, Longacre and direct Barrowood entry load only their required pose sheets',async()=>{
 const {w,draw,loads}=harness();
 await w.loadVoyageArt();
 assert.deepEqual(loads,[crossings,'fallen-wilds-v1.png']);
 assert.equal(draw('western_star_captain').src,crossings);
 await w.loadLongacreArt();
 assert.equal(draw('ovinnik').src,patrol);
 assert.equal(draw('bolgart').src,crossings);
 assert.deepEqual(Array.from(w.requiredArtStages(2)),[1,2]);
 for(const stage of [3,4,5])assert.deepEqual(Array.from(w.requiredArtStages(stage)),[stage]);
 const late=harness();
 assert.deepEqual(Array.from(late.w.requiredArtStages(6)),[6]);
 late.w.scene='barrow_covenant';
 await late.w.loadBarrowoodArt();
 assert.deepEqual(late.loads,[patrol,'fallen-defenders-v1.png','fallen-wardens-v1.png']);
 const mansion=draw('sethic'),altar=late.draw('sethic');
 assert.deepEqual(mansion.crop,altar.crop);
 assert.deepEqual([mansion.width,altar.width],[59,54]);
 for(const f of [mansion,altar])assert.equal(f.left+f.width,320);
});
test('fallen defenders keep their own costumes on the combat line and in direct Barrowood saves',async()=>{
 const {w,draw,loads}=harness();
 const sheet='fallen-defenders-v1.png';
 await w.loadBarrowoodArt();
 assert(loads.includes(sheet));
 vm.runInNewContext(fragment('function drawCombatIdle(','// Pixel rows instead'),w);
 const captured=[],ctx={globalAlpha:.22,save(){},restore(){this.globalAlpha=.22;this.flip=false;},translate(){},
  scale(){this.flip=true;},drawImage(src,...args){captured.push({src,crop:args.slice(0,4),alpha:this.globalAlpha,flip:!!this.flip});}};
 Object.assign(w,{CORE:[],scene:'fastness_chapel',unarmedWeapon:()=>false,CombatArt:{actor:()=>false}});
 const line=['fastness_paladin','fastness_cleric','fastness_paladin','fastness_mage','fastness_warpriest','kantaria_guard'];
 const enemies=line.map(id=>({id,hp:0}));
 w.battle={kind:'fastness_chapel',enemies};
 for(const [i,u] of enemies.entries()){
  assert(w.drawCombatIdle(ctx,u,{x:300+i*20,y:180},0));
  const pose=captured.at(-1);
  assert.equal(pose.src,sheet);assert.deepEqual(pose.crop,draw(u.id).crop);
  assert.equal(pose.alpha,2/3);assert.equal(pose.flip,i===2);
 }
 const lencia={id:'lencia',hp:0},pos={x:480,y:180};
 w.battle={kind:'court_lencia',enemies:[lencia]};
 assert.equal(w.drawCombatIdle(ctx,lencia,pos,0),false,'Lencia retreats on foot at the Court');
 w.battle.kind='fastness_gallery';
 assert(w.drawCombatIdle(ctx,lencia,pos,0));
 assert.deepEqual(captured.at(-1).crop,draw('lencia').crop);
});

test('the armory, Court, shrine and church keep distinct fallen costumes without marking withdrawals as falls',async()=>{
 const {w,draw,loads}=harness();
 const armory='fallen-armory-v1.png',shrine='fallen-shrine-v1.png';
 await w.loadVoyageArt();await w.loadLongacreArt();
 assert(loads.includes(armory));assert(!loads.includes(shrine));
 vm.runInNewContext(fragment('function drawCombatIdle(','// Pixel rows instead')+
  fragment('async function loadKantariaArt(','async function loadAregoArt('),w);
 Object.assign(w,{CORE:[],LORE_CAST:{},COMBAT_IDLES:{},unarmedWeapon:()=>false,CombatArt:{actor:()=>false}});
 function line(kind,ids){
  w.battle={kind,enemies:ids.map(id=>({id,hp:0}))};
  return w.battle.enemies.map((u,i)=>{
   const pos={x:275+80*i,y:180};
   let pose;
   const trim=new Set();
   const ctx={globalAlpha:.25,save(){},restore(){},translate(){},scale(){},fillRect(){trim.add(this.fillStyle);},
    drawImage(src,x,y,w,h,left,top,width,height){
     assert.equal(top+height,pos.y-1,u.id);
     assert(left>=0&&left+width<=640,u.id);
     pose={src,crop:[x,y,w,h],alpha:this.globalAlpha,left,right:left+width};
    }};
   assert.equal(w.drawCombatIdle(ctx,u,pos,0),!!pose,u.id);
   if(kind==='armory_heist'&&i>=3)assert.ok(trim.has(i===3?'#536b59':'#9c4127'));
   else assert.equal(trim.size,0);
   return pose;
  });
 }
 const raid=line('armory_heist',['armory_dent','armory_bo','heist_ranger','heist_ranger','heist_ranger']);
 assert.deepEqual(raid.map(p=>p.src),[armory,armory,armory,patrol,patrol]);
 assert.equal(new Set(raid.map(p=>p.crop.join())).size,5);
 assert(raid.every((p,i)=>!i||p.left>raid[i-1].right));
 assert.deepEqual(raid.map(p=>p.alpha),[2/3,2/3,.8,.8,.8]);
 for(const kind of ['church_entry','church_sanctuary']){
  assert.deepEqual(line(kind,['church_acolyte'])[0].crop,draw('kantaria_guard').crop);
 }
 assert.deepEqual(line('church_hall',['church_acolyte']),[undefined]);
 for(const key of ['FortArc','CourtArc','KantariaArc','DisruptionArc','CovertArc','SupplyArc','FastnessArc','KantariaAftermath','SouthRoad'])w[key]={load:async()=>{}};
 w.SouthRoad.drawCombat=()=>false;
 await w.loadKantariaArt();
 assert(loads.includes(shrine));
 const court=line('court_lencia',['lencia','court_ranger','court_ranger']);
 assert.equal(court[0],undefined);
 assert.deepEqual(court[1].crop,raid[4].crop);
 assert.deepEqual(court[2].crop,raid[2].crop);
 const cult=line('supply_cult',['lamashtu_sentry','lamashtu_sentry','lamashtu_adept']);
 assert(cult.every(p=>p.src===shrine&&p.alpha===.8));
 assert.equal(new Set(cult.map(p=>p.crop.join())).size,3);
});

test('the Western Star, South Road and Fort Arego use grounded poses only for the fallen',async()=>{
 const {w,draw,loads,draws}=harness(),road='fallen-road-v1.png',wilds='fallen-wilds-v1.png';
 vm.runInNewContext(fragment('function drawCombatIdle(','// Pixel rows instead')+
  fragment('async function loadKantariaArt(','async function loadAregoArt('),w);
 Object.assign(w,{CORE:[],LORE_CAST:{},COMBAT_IDLES:{},unarmedWeapon:()=>false,CombatArt:{actor:()=>false}});
 function line(kind,ids){
  w.battle={kind,enemies:ids.map(id=>({id,hp:0}))};
  return w.battle.enemies.map((u,i)=>{
   const pos={x:275+105*i,y:180};
   assert(w.drawCombatIdle(w.ctx,u,pos,0),kind);
   const f=draws.pop();
   assert.equal(f.top+f.height,pos.y-1);
   assert.equal(f.left+f.width/2,pos.x);
   assert(f.left>=0&&f.left+f.width<=640);
   assert.equal(f.alpha,u.id.startsWith('western_star_')?.8:2/3);
   u.hp=1;
   assert.equal(w.drawCombatIdle(w.ctx,u,pos,0),false,'the live actor keeps its normal art');
   assert.equal(draws.length,0);
   return f;
  });
 }
 await w.loadVoyageArt();
 assert(loads.includes(wilds));assert(!loads.includes(road));
 const pirate='western_star_boarder',captain='western_star_captain';
 const brigands=line('western_star_pezzack_ambush',[pirate,pirate,pirate]);
 assert(brigands.every(f=>f.src===wilds));
 assert.equal(new Set(brigands.map(f=>f.crop.join())).size,3);
 const deck=line('western_star_boarding',[pirate,captain,pirate]);
 assert.deepEqual(deck[1].crop,draw(captain).crop);
 for(const i of [0,2])assert.deepEqual(deck[i].crop,brigands[i].crop);
 for(const key of ['FortArc','CourtArc','KantariaArc','DisruptionArc','CovertArc','SupplyArc','FastnessArc','KantariaAftermath','SouthRoad'])w[key]={load:async()=>{}};
 w.SouthRoad.drawCombat=()=>false;
 await w.loadKantariaArt();
 assert(loads.includes(road));
 const knights=line('south_road_knights',Array(4).fill('south_road_knight'));
 const guard='arego_bearded_devil',pair=line('arego_cell_devils',[guard,guard]);
 const figures=knights.concat(pair);
 assert(figures.every(f=>f.src===road));
 assert.equal(new Set(figures.map(f=>f.crop.join())).size,6);
 assert.deepEqual(line('arego_fex_rematch',[guard,guard]),pair);
 assert.equal(w.fallenCombatId(guard,'arego_fex_ambush'),null);
});

test('subdued survivors keep their costumes, and the tavern, gate and mansion rest poses match the field',async()=>{
 const {w,draw,loads,draws}=harness(),sheet='subdued-v1.png';
 await w.loadVoyageArt();assert(!loads.includes(sheet));
 await w.loadLongacreArt();assert(loads.includes(sheet));
 vm.runInNewContext(fragment('function drawCombatIdle(','// Pixel rows instead'),w);
 Object.assign(w,{CORE:[],unarmedWeapon:()=>false,CombatArt:{actor:()=>false}});
 const seen=new Set();
 for(const [kind,ids] of [
  ['deputies',['deputy1','deputy2','deputy3','deputy4']],
  ['kantaria_hall',['jalila']],['disruption_docks',['jonas']],
  ['bolgart',['bolgart']],['ovinnik',['ovinnik']],['sethic_mansion_duel',['sethic']]
 ]){
  w.battle={kind,enemies:ids.map(id=>Object.freeze({id,hp:0}))};
  for(const [i,u] of w.battle.enemies.entries()){
   const pos={x:275+105*i,y:180};
   assert(w.drawCombatIdle(w.ctx,u,pos,0));
   assert.equal(draws.length,1);
   const f=draws.pop();
   assert.equal(f.top+f.height,pos.y-1);
   assert(Math.abs(f.left+f.width/2-pos.x)<=.5);
   assert(f.left>=0&&f.left+f.width<=640);
   assert.equal(f.alpha,u.id==='ovinnik'?.8:2/3);
   assert.equal(w.ctx.globalAlpha,1);
   if(['sethic','ovinnik','bolgart'].includes(u.id)){
    const field=draw(u.id);
    assert.deepEqual(f.crop,field.crop);assert.equal(f.src,field.src);
    assert.equal(field.alpha,1);
   }else{
    assert.equal(f.src,sheet);
    seen.add(f.crop.join());
   }
   assert.equal(w.drawCombatIdle(w.ctx,{id:u.id,hp:1},pos,0),false);
  }
 }
 assert.equal(seen.size,6);
 w.battle={kind:'wereboar',enemies:[{id:'bolgart_wereboar',hp:0}]};
 assert.equal(w.drawCombatIdle(w.ctx,w.battle.enemies[0],{x:480,y:180},0),false);
});

test('field variants preserve the river fade and use clear, distinct placements on the bridge and at the dais',async()=>{
 const {w,draw}=harness();await w.loadVoyageArt();await w.loadLongacreArt();
 const ids=['western_star_captain','bolgart','ovinnik','riley','accuser','court_rhona','egorian_assailant','egorian_noble','citizen-discharge-thrower','efisio','sethic'];
 const fields=ids.map(id=>draw(id)),rangers=[0,1].map(fallenSlot=>draw('heist_ranger',{fallenSlot}));
 const guards=[0,1,2,3].map(fallenSlot=>draw('egorian_bodyguard',{pose:null,hp:0,fallenSlot}));
 const poses=[...fields,...rangers,...guards];
 assert.equal(new Set(poses.map(p=>p.src+p.crop)).size,16);
 assert.equal(new Set(guards.map(p=>p.crop+':'+p.mirror)).size,4);
 assert(poses.every(p=>p.alpha===1&&p.height<p.width&&p.width<=62));
 const river=draw('accuser',{opacity:.35});
 assert.equal(river.alpha,.35);assert.equal(w.ctx.globalAlpha,1);
 assert.deepEqual(river.crop,draw('accuser').crop);
 const riley=draw('riley');
 assert(riley.mirror);assert.equal(riley.left+riley.width,320);
 const rhona=draw('court_rhona',{x:312,y:168});
 assert(rhona.left+rhona.width<288);
 const noble=draw('egorian_noble',{x:480,y:208,pose:null,hp:0});
 assert(noble.top+noble.height<208);
});

test('the Angel Knight stays masked and both rioters can still flee after the charge',async()=>{
 const {w,loads,draws}=harness(),helm='angel-knight-braced-v1.png';
 await w.loadVoyageArt();assert(!loads.includes(helm));
 await w.loadLongacreArt();assert(loads.includes(helm));
 vm.runInNewContext(fragment('function drawCombatIdle(','// Pixel rows instead'),w);
 Object.assign(w,{CORE:[],unarmedWeapon:()=>false,CombatArt:{actor:()=>false}});
 w.battle={kind:'execution',enemies:['false_knight','rioter1','rioter2'].map(id=>Object.freeze({id,hp:0}))};
 const cases=[[helm,80],['subdued-v1.png',56],['subdued-v1.png',64]];
 for(const [i,u]of w.battle.enemies.entries()){
  assert(w.drawCombatIdle(w.ctx,u,{x:300+140*i,y:180},0));
  const f=draws.pop();
  assert.deepEqual([f.src,f.width,f.top+f.height,f.alpha],[...cases[i],179,.8]);
  assert.equal(f.left+f.width/2,300+140*i);
  if(i){
   const deputy=w.fallenPose(i===1?'deputy3':'deputy4',true);
   assert.deepEqual(f.crop,[deputy.x,deputy.y,deputy.w,deputy.h]);
  }
  assert.equal(w.ctx.globalAlpha,1);
 }
});

test('Armory trim follows each head turn without changing the Court uniform',()=>{
 const {w}=harness();
 Object.assign(w,{CORE:[],LORE_CAST:{},FUTURE_NPCS:{},DIALOGUE_FACE_CROPS:{},COMBAT_IDLES:{},
  hp:{},reduce:{matches:false},unarmedWeapon:()=>false,CombatArt:{actor:()=>false},actionPose:()=>({dx:0,dy:0,tilt:0})});
 vm.runInNewContext(fs.readFileSync('art-test/armory-cast.js','utf8')+fragment('function drawCombatIdle(','// Pixel rows instead'),w);
 const m=w.COMBAT_IDLES.heist_ranger;
 w.COMBAT_IDLES.court_ranger=m;w.art[m.src]={};
 for(const id of ['heist_ranger','court_ranger']){
  const heist=id==='heist_ranger';
  w.battle={kind:heist?'armory_heist':'court_rhona',enemies:Array.from({length:5},()=>({id,hp:8}))};
  for(const [j,phase] of m.cycle.entries())for(let i=2;i<5;i++){
   let facing=1,pose;const dyes=new Set();
   const g={save(){},restore(){},translate(){},rotate(){},scale(x){facing*=x;},
    drawImage(im,x){pose=[x,facing];},fillRect(){assert.equal(facing,1);dyes.add(this.fillStyle);}};
   assert.ok(w.drawCombatIdle(g,w.battle.enemies[i],{x:320,y:180,height:82},j*.52+.01));
   assert.deepEqual(pose,[m.frames[phase].x,heist&&phase===2?-1:1]);
   if(!heist||i===2)assert.equal(dyes.size,0);
   else assert.ok(dyes.has(i===3?'#536b59':'#c46335'));
  }
 }
});

test('kerchief colours follow stable crew order across the two coasts and both field poses',()=>{
 const {w}=harness();
 Object.assign(w,{CORE:[],LORE_CAST:{},COMBAT_IDLES:{},FUTURE_NPCS:{},DIALOGUE_FACE_CROPS:{},STATS:{},NAMES:{},
  MAP_LAYERS:{},JOURNEYS:{},scenes:{ballerina_deck:{points:[]}},quest:{},hp:{},reduce:{matches:false},
  unarmedWeapon:()=>false,CombatArt:{actor:()=>false},actionPose:()=>({dx:0,dy:0,tilt:0})});
 vm.runInNewContext(fs.readFileSync('art-test/rachikan.js','utf8')+fragment('function drawCombatIdle(','// Pixel rows instead'),w);
 w.Rachikan.install();
 const m=w.COMBAT_IDLES.western_star_boarder=w.Rachikan.pirateModel;
 w.art[m.src]={};w.art['fallen-wilds-v1.png']={};
 const dye=new Set();
 w.ctx.fillRect=function(){dye.add(this.fillStyle);};w.ctx.rotate=()=>{};
 const check=(fn,colour)=>{dye.clear();fn();if(colour)assert(dye.has(colour),colour);else assert.equal(dye.size,0);};
 const watch=[null,'#589085','#bd9555','#e3c495'];
 for(const [kind,colours] of [['rachikan_raid',watch],['western_star_pezzack_ambush',[null,'#768aa2','#b97276']],['western_star_boarding',[null,null,null]]]){
  const id=kind==='rachikan_raid'?'rachikan_pirate':'western_star_boarder';
  w.battle={kind,enemies:colours.map(()=>({id,hp:10}))};
  for(const [i,u] of w.battle.enemies.entries()){
   const draw=()=>assert(w.drawCombatIdle(w.ctx,u,{x:320,y:180,height:96},0));
   check(draw,colours[i]);u.hp=0;check(draw,colours[i]);
  }
 }
 w.battle=null;w.scene='rachikan_ruins';
 w.PoliticalMovement.drawNPC=()=>false;w.NextArc.drawNPC=()=>true;
 for(const won of [false,true]){
  w.quest.rachikanRaidWon=won;
  for(const u of w.Rachikan.npcs().reverse())check(()=>w.drawNPC(u),watch[u.fallenSlot]);
 }
});

test('only Cimri at the burning jail and recovery wears her olive sash over the rescue pose',()=>{
 const {w,draw}=harness(),detail=[];
 vm.runInNewContext(fragment('function stitch(', '// The field lineup')+fragment('function drawTrim(', '// Pixel rows'),w);
 w.art['fallen-defenders-v1.png']='fallen-defenders-v1.png';
 w.ctx.fillRect=(x,y,width,height)=>detail.push({x,y,width,height});
 for(const scene of ['escape_jail','burning_jail','heist_aftermath','escape_jail']){
  w.scene=scene;
  detail.length=0;
  const pose=draw('cimri');
  assert.deepEqual(pose.crop,[49,1089,492,168]);
  assert.deepEqual([pose.left,pose.top,pose.width,pose.height],[266,171,54,18]);
  if(scene==='escape_jail')assert.equal(detail.length,0);
  else{
   assert.equal(detail.reduce((n,s)=>n+s.width,0),119);
   assert.ok(detail.every(s=>s.x>=pose.left+19&&s.x+s.width<=pose.left+pose.width&&s.y>=pose.top&&s.y<pose.top+pose.height&&s.height===1));
  }
 }
});
