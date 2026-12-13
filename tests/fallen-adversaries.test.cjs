'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const engine=fs.readFileSync('art-test/chapter-engine.js','utf8');
const sheet='fallen-adversaries-v1.png';
function fragment(start,end){
 const i=engine.indexOf(start),j=engine.indexOf(end,i);
 assert(i>=0&&j>i,start);
 return engine.slice(i,j);
}

test('the six adversaries share their distinct field and combat crops at the authored anchors',()=>{
 const calls=[],stack=[],ctx={
  globalAlpha:1,imageSmoothingEnabled:true,
  save(){stack.push([this.globalAlpha,this.imageSmoothingEnabled]);},
  restore(){[this.globalAlpha,this.imageSmoothingEnabled]=stack.pop();},
  drawImage(image,...bounds){calls.push({image,bounds,alpha:this.globalAlpha,smooth:this.imageSmoothingEnabled});}
 };
 const world={art:{[sheet]:sheet},ctx,scene:'fort_assault'};
 world.window=world;
 vm.runInNewContext(fragment('const FALLEN_COMPANY=','function drawTargetBrackets(')+
  fragment('function drawNPC(u)','const reduce=matchMedia(')+
  fragment('function drawCombatIdle(','// Pixel rows instead'),world);
 const file=fs.readFileSync('art-test/'+sheet),w=file.readUInt32BE(16),h=file.readUInt32BE(20);
 assert.equal(file[25],6,'RGBA sheet');
 assert.match(engine,/FortArc\.load\(imageLoad\),loadFallenSheet\(FALLEN_ADVERSARIES\)/);
 const rects=[];
 for(const [id,mapWidth,battleWidth]of [
  ['senara_balisse',74,118],['vokadus',74,112],['manticore',112,124],
  ['fex',62,98],['arego_viona',60,98],['arego_champion',62,104]
 ]){
  const actor=Object.freeze({id,hp:0}),origin={x:320,y:178};
  world.battle={enemies:[actor]};
  world.drawNPC({id,...origin,pose:'prone'});
  assert.equal(world.drawCombatIdle(ctx,actor,origin,0),true);
  const [field,combat]=calls.splice(0);
  assert.equal(field.alpha,1);assert.equal(combat.alpha,2/3,id);
  for(const [frame,width] of [[field,mapWidth],[combat,battleWidth]]){
   assert.equal(frame.image,sheet);assert.equal(frame.smooth,false);
   const [,,,,left,top,dw,dh]=frame.bounds;
   assert.equal(dw,width);assert.equal(left+dw/2,origin.x);assert(Math.abs(top+dh/2-origin.y)<=.5);
  }
  const [x,y,width,height]=field.bounds;
  assert.deepEqual(field.bounds.slice(0,4),combat.bounds.slice(0,4));
  assert(x>=0&&y>=0&&x+width<=w&&y+height<=h);
  assert(rects.every(r=>x+width<=r.x||y+height<=r.y||x>=r.x+r.width||y>=r.y+r.height),id);
  rects.push({x,y,width,height});
  assert.equal(ctx.globalAlpha,1);assert.equal(ctx.imageSmoothingEnabled,true);
 }
});

test('the wounded leader and his two companions recover in separate poses during Nicolo’s rescue',()=>{
 const src='egorian-gray-men-retreat-v1.png',calls=[],enemies=[0,1,2].map(()=>({id:'gray_man',hp:0}));
 const g={save(){},restore(){},drawImage(im,...args){calls.push([im,...args,this.globalAlpha]);}};
 const w={battle:{kind:'nicolo_gray_men',enemies},art:{[src]:src}};w.window=w;
 vm.runInNewContext(fragment('const FALLEN_COMPANY=','function drawTargetBrackets(')+
  fragment('function drawCombatIdle(','// Pixel rows instead'),w);
 for(const i of [1,2,0]){
  const x=300+i*140;
  assert(w.drawCombatIdle(g,enemies[i],{x,y:180,height:104},1));
  const [image,,,,,left,top,width,height,alpha]=calls.at(-1);
  assert.equal(image,src);assert.equal(alpha,.8);
  assert.equal(width,[64,94,68][i]);
  assert.equal(left+width/2,x);assert.equal(top+height,179);
  assert.ok(height>=56&&height<=66);
 }
 assert.equal(new Set(calls.map(row=>row[1])).size,3);
 assert.equal(w.fallenPose('gray_man',false),null);
});

test('the web intruders fold at the same feet in any defeat order, below their damage readouts',()=>{
 const src='whisperwood-webs-grounded-v1.png',calls=[];
 const enemies=['whisper_spider','whisper_spider','whisper_ettercap'].map(id=>({id,hp:0}));
 const g={save(){},restore(){},drawImage(im,...args){calls.push([im,...args,this.globalAlpha]);}};
 const w={battle:{kind:'whisperwood_webs',enemies},art:{[src]:src},units:[],fx:[],battlePosition:u=>u.pos};w.window=w;
 vm.runInNewContext(fragment('const FALLEN_COMPANY=','function drawTargetBrackets(')+
  fragment('function drawCombatIdle(','// Pixel rows instead')+fragment('function flash(','function hitTarget('),w);
 for(const i of [2,1,0]){
  const u=enemies[i],x=300+i*140;
  u.pos={x,y:180,height:i===2?102:61};
  assert(w.drawCombatIdle(g,u,u.pos,1));
  const [image,,,,,left,top,width,height,alpha]=calls.at(-1);
  assert.equal(image,src);assert.equal(alpha,.8);
  assert.equal(width,i===2?82:64);
  assert.equal(left+width/2,x);assert.equal(top+height,179);
  w.flash(u,-9);
  assert(w.fx.at(-1).y+8<top);
  assert.equal(w.fallenPose(u.id,false),null);
 }
 assert.equal(new Set(calls.map(row=>row[1])).size,3);
});

test('the Allamar brothers give ground before Lacall falls in the sanctuary',()=>{
 const src='fallen-allamar-twins-v1.png',calls=[];
 const g={save(){},restore(){},drawImage(im,...args){calls.push([im,...args,this.globalAlpha]);}};
 const w={art:{[src]:src}};w.window=w;
 vm.runInNewContext(fragment('const FALLEN_COMPANY=','function drawTargetBrackets(')+
  fragment('function drawCombatIdle(','// Pixel rows instead'),w);
 for(const [id,kind,width,height,alpha]of [
  ['twin1','church_hall',90,65,.8],
  ['twin2','church_hall',90,59,.8],
  ['twin2','church_sanctuary',94,35,2/3]
 ]){
  const actor={id,hp:0};
  w.battle={kind,enemies:[actor]};
  assert(w.drawCombatIdle(g,actor,{x:320,y:180,height:104},1));
  const [image,,,,,left,top,dw,dh,opacity]=calls.at(-1);
  assert.deepEqual([image,dw,dh,opacity],[src,width,height,alpha]);
  assert.equal(left+dw/2,320);assert.equal(top+dh,179);
  assert.equal(w.fallenPose(id,false),null);
 }
 assert.equal(new Set(calls.map(row=>row[1])).size,3);
 assert.equal(w.fallenCombatId('twin1','church_sanctuary'),'twin1');
 assert.equal(w.fallenCombatId('church_acolyte','church_hall'),null);
 assert.match(fragment('async function loadLongacreArt','async function loadKantariaArt'),/loadFallenSheet\(FALLEN_TWINS\)/);
});

test('Kantaria and direct Barrowood replays give each defender a separate grounded combat pose',()=>{
 const src='fallen-wardens-v1.png',calls=[];
 const g={save(){},restore(){},drawImage(im,...args){calls.push([im,...args,this.globalAlpha]);}};
 const w={art:{[src]:src}};w.window=w;
 vm.runInNewContext(fragment('const FALLEN_COMPANY=','function drawTargetBrackets(')+
  fragment('function drawCombatIdle(','// Pixel rows instead'),w);
 for(const [id,kind,width]of [['angel_bro','disruption_angel',94],['fastness_archon','fastness_summit',66],['barrow_druid','barrow_guardians',88]]){
  const actor={id,hp:0};
  w.battle={kind,enemies:[actor]};
  assert(w.drawCombatIdle(g,actor,{x:320,y:180,height:104},1));
  const [image,,,,,left,top,dw,dh,opacity]=calls.at(-1);
  assert.equal(image,src);assert.equal(width,dw);assert.equal(left+dw/2,320);
  assert.equal(top+dh,179);assert.equal(opacity,id==='barrow_druid'?.8:2/3);
 }
 assert.equal(new Set(calls.map(row=>row[1])).size,3);
 assert.notEqual(w.fallenPose('fastness_archon',false).src,src,'authored field crop stays separate');
 assert.match(fragment('async function loadKantariaArt','async function loadAregoArt'),/loadFallenSheet\(FALLEN_WARDENS\)/);
 assert.match(fragment('async function loadBarrowoodArt','async function loadDarkRainArt'),/loadFallenSheet\(FALLEN_WARDENS\)/);
});

const fort=fs.readFileSync('art-test/fort-estazano.js','utf8');
for(const reduced of [false,true])test('manticore lands through the Chronicle before the keep search, reduced motion '+reduced,async()=>{
 let t=0,lines=0,delays=0;
 const world={
  window:{},quest:{chapter9:true,manticoreDrivenOff:true},scene:'fort_assault',performance:{now:()=>t},
  epoch:3,reduce:{matches:reduced},scenes:{fort_search:{spawn:[328,344]}},
  applyProgression(){},seedParty(){},paintParty(){},updateObjective(){},save(){},
  async delay(ms){
   delays++;
   assert.equal(ms,1000);
   for(const [time,x,y,pose]of [[420,520,105],[640,463,150.5],[860,406,196,'prone']]){
    t=time;check(x,y,pose);
   }
   t=ms;
  },
  async say(who){
   lines++;
   assert.equal(world.quest.manticoreDefeated,undefined);
   if(lines===1)check(520,105);
   else{assert.equal(who,'Chronicle');check(406,196,'prone');t+=2000;check(406,196,'prone');}
  },
  async travel(scene){
   assert.equal(world.quest.manticoreDefeated,true);
   check(406,196,'prone');world.scene=scene;
  }
 };
 vm.runInNewContext(fort,world);
 const arc=world.window.FortArc;
 function check(x,y,pose){
  const [u]=arc.npcs();assert.deepEqual([u.id,u.x,u.y,u.pose],['manticore',x,y,pose]);
 }
 await arc.interact('finishManticore');
 assert.equal(delays,reduced?0:1);assert.equal(lines,2);assert.equal(world.scene,'fort_search');
});
