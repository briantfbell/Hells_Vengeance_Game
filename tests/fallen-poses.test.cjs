'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const engine=fs.readFileSync('art-test/chapter-engine.js','utf8');
const party=['freya','jamal','jason','draymus','guapo','reese'];
const sheet='fallen-company-v1.png';
function fragment(start,end){
 const i=engine.indexOf(start),j=engine.indexOf(end,i);
 assert(i>=0&&j>i,start);
 return engine.slice(i,j);
}
function harness(){
 const calls=[],stack=[],ctx={
  translate(){},scale(){},
  globalAlpha:1,imageSmoothingEnabled:true,
  save(){stack.push([this.globalAlpha,this.imageSmoothingEnabled]);},
  restore(){[this.globalAlpha,this.imageSmoothingEnabled]=stack.pop();},
  drawImage(image,...bounds){calls.push({image,bounds,alpha:this.globalAlpha,smooth:this.imageSmoothingEnabled});}
 };
 const world={art:{[sheet]:sheet,'fallen-defenders-v1.png':'defenders'},scene:'fastness_hall',ctx,EgorianExecution:{freyaCombat:()=>null}};
 world.window=world;
 vm.runInNewContext(fragment('const FALLEN_COMPANY=','function drawTargetBrackets(')+
  fragment('function drawNPC(u)','const reduce=matchMedia('),world);
 return {world,calls,ctx};
}
test('all six companions, plate Freya and Viggo have separate crops inside the transparent sheet',()=>{
 const {world,calls,ctx}=harness();
 const file=fs.readFileSync('art-test/'+sheet),w=file.readUInt32BE(16),h=file.readUInt32BE(20);
 assert.equal(file[25],6,'RGBA sheet');
 assert.match(fragment('async function loadPrologueArt(','async function loadVoyageArt('),/FALLEN_COMPANY.src/);
 const rects=[];
 for(const id of [...party,'viggo','freyaPlate']){
  const actual=id==='freyaPlate'?'freya':id;
  world.EgorianExecution.freyaCombat=()=>id==='freyaPlate';
  world.drawCombatFallen(ctx,{id:actual},{x:310,y:322});
  const {image,bounds,alpha,smooth}=calls.at(-1),[x,y,width,height,left,top,dw,dh]=bounds;
  assert.equal(image,sheet);assert.equal(smooth,false);
  assert.equal(alpha,id==='viggo'?1:.95);
  assert(x>=0&&y>=0&&x+width<=w&&y+height<=h);
  assert(rects.every(r=>x+width<=r.x||y+height<=r.y||x>=r.x+r.width||y>=r.y+r.height),id);
  rects.push({x,y,width,height});
  assert(left>=310-41&&left+dw<=310+41&&top>=322-42&&top+dh===321,'fits target brackets above badge');
  assert.equal(ctx.globalAlpha,1);assert.equal(ctx.imageSmoothingEnabled,true);
 }
 assert.equal(calls.length,8);
});
test('scripted rescues use the same poses, honor opacity and retain their original footprint',()=>{
 const {world,calls,ctx}=harness();
 for(const id of [...party,'viggo']){
  const actor=Object.freeze({id,x:252,y:315,pose:'prone',opacity:.6});
  ctx.globalAlpha=.5;
  world.drawNPC(actor);
  const {bounds,alpha}=calls.at(-1),[x,y,w,h,left,top,dw,dh]=bounds;
  assert.equal(alpha,.3);assert.equal(ctx.globalAlpha,.5);
  assert.equal(left+dw,actor.x);assert(Math.abs(top+dh/2-actor.y)<=.5);
  assert(dw<=55&&dh<=24,id);
  world.drawCombatFallen(ctx,actor,actor);
  assert.deepEqual(calls.at(-1).bounds.slice(0,4),[x,y,w,h]);
 }
 world.drawNPC({id:'viggo',x:312,y:136,hp:0});
 assert.equal(calls.at(-1).alpha,.325);
});

test('defender art is available in Longacre and when resuming directly in Dinyar',async()=>{
 const {world,calls}=harness(),loaded=[];
 assert.match(fragment('async function loadLongacreArt(','async function loadKantariaArt('),/loadFallenDefenders\(\)/);
 assert.match(fragment('async function loadDinyarArt(','async function loadIlniusArt('),/loadFallenDefenders\(\)/);
 world.art={};world.imageLoad=async name=>{loaded.push(name);return 'defenders';};
 vm.runInContext(
  fragment('async function loadFallenDefenders(','async function loadLongacreArt('),world);
 await world.loadFallenDefenders();await world.loadFallenDefenders();
 assert.deepEqual(loaded,['fallen-defenders-v1.png']);
 const poses=new Set();
 for(const id of ['fastness_paladin','fastness_cleric','fastness_mage','fastness_warpriest','oppian','fastness_archon','lencia','kantaria_guard','cimri','bob']){
  world.drawNPC({id,x:280,y:168,pose:'prone'});
  const {image,bounds}=calls.at(-1);
  assert.equal(image,'defenders');poses.add(bounds.slice(0,4).join(','));
  assert.equal(bounds[4]+bounds[6],280);
 }
 assert.equal(poses.size,10);
});

test('all encounter poses load in their chapter and retain distinct identities at world scale',async()=>{
 const {world,calls}=harness();
 world.quest={};world.imageLoad=async src=>src;
 vm.runInContext(fragment('async function loadFallenSheet(','async function loadLongacreArt(')+
  'this.sheets=[FALLEN_WILDS,FALLEN_SANCTUARY,FALLEN_GLADE]',world);
 const stages=[
  ['loadAregoArt','loadCheliaxArt','WILDS','GLADE'],
  ['loadDarkRainArt','loadMolthuneArt','WILDS','SANCTUARY'],
  ['loadIlniusArt','const ART_STAGES','SANCTUARY','GLADE']
 ];
 for(const [start,end,...sheets]of stages){
  const loader=fragment('async function '+start+'(',end);
  for(const sheet of sheets)assert(loader.includes('loadFallenSheet(FALLEN_'+sheet+')'),start+' loads '+sheet);
 }
 const poses=new Set(),rects=[];
 for(const sheet of world.sheets){
  const file=fs.readFileSync('art-test/'+sheet.src),w=file.readUInt32BE(16),h=file.readUInt32BE(20);
  assert.equal(file[25],6);
  for(const [x,y,width,height]of Object.values(sheet.frames)){
   assert(x>=0&&y>=0&&x+width<=w&&y+height<=h);
   assert(rects.every(r=>sheet.src!==r.src||x+width<=r.x||y+height<=r.y||x>=r.x+r.width||y>=r.y+r.height));
   rects.push({src:sheet.src,x,y,width,height});
  }
  await world.loadFallenSheet(sheet);
 }
 for(const [id,count,collected]of [
  ['whisper_unicorn',3,false],['whisper_unicorn',3,true],['rachikan_pirate',4],
  ['tathlum_cave_giant',3],['darkrain_bear',1],['ilnius_archon_statue',5],['ilnius_sylvestra',1]
 ]){
  world.quest.whisperwoodThreeHorns=collected;
  for(let i=0;i<count;i++){
   world.drawNPC(Object.freeze({id,fallenSlot:i,x:328,y:176,pose:'prone'}));
   const {image,bounds,alpha,smooth}=calls.at(-1),[x,y,w,h,left,top,dw,dh]=bounds;
   poses.add([image,x,y,w,h].join('/'));
   assert.equal(alpha,1);assert.equal(smooth,false);
   assert(dw>=56&&dw<=92&&dh>=18&&dh<=40,id);
   assert(Math.abs(top+dh/2-176)<=.5);
   if(id==='whisper_unicorn')assert.equal(image,collected?'fallen-glade-v1.png':'fallen-wilds-v1.png');
  }
 }
 assert.equal(rects.length,20);assert.equal(poses.size,20);
});
test('downed unicorns switch after the fourth horn is taken and each duel uses its giant',()=>{
 const {world,calls,ctx}=harness();
 vm.runInContext(fragment('function drawCombatIdle(','// Pixel rows instead'),world);
 world.quest={whisperwoodThreeHorns:true};
 for(const id of ['glade','wilds','sanctuary'])world.art['fallen-'+id+'-v1.png']=id;
 const unicorn={id:'whisper_unicorn',hp:0},giant={id:'tathlum_cave_giant',hp:0},v={x:240,y:165};
 world.battle={enemies:[{}, {},unicorn],scripted:true,gladeStage:1};
 assert.equal(world.drawCombatIdle(ctx,unicorn,v,0),true);
 assert.equal(calls.at(-1).image,'wilds');assert.equal(calls.at(-1).alpha,2/3);
 world.battle.gladeStage=2;
 world.drawCombatFallen(ctx,unicorn,v);
 assert.equal(calls.at(-1).image,'glade');assert.equal(calls.at(-1).alpha,2/3);
 world.battle={enemies:[giant]};
 const variants=new Set();
 for(let i=0;i<3;i++){
  world.quest.tathlumDuels=i;
  world.drawCombatFallen(ctx,giant,v);
  const {image,bounds,alpha}=calls.at(-1);
  assert.equal(image,'sanctuary');assert.equal(alpha,2/3);
  variants.add(bounds.slice(0,4).join('/'));
 }
 assert.equal(variants.size,3);assert.equal(ctx.globalAlpha,1);
});

test('giant, bear, archons and Sylvestra settle on combat shadows without moving the actor',()=>{
 const {world,calls,ctx}=harness();
 world.quest={};
 for(const id of ['wilds','sanctuary'])world.art['fallen-'+id+'-v1.png']=id;
 for(const [id,count]of [['tathlum_cave_giant',3],['darkrain_bear',1],['ilnius_archon_statue',5],['ilnius_sylvestra',1]]){
  for(let i=0;i<count;i++){
   const enemy=Object.freeze({id,hp:0}),feet=Object.freeze({x:320,y:180});
   world.quest.tathlumDuels=i;
   world.battle={enemies:[...Array(i),enemy]};
   world.drawCombatFallen(ctx,enemy,feet);
   const {bounds,alpha}=calls.at(-1),[left,top,w,h]=bounds.slice(4);
   assert.equal(alpha,2/3);
   assert.equal(left+w/2,feet.x);
   assert(Math.abs(top+h-feet.y)<=4,id+' lies on its shadow');
   assert.equal(ctx.globalAlpha,1);
  }
 }
 world.battle=null;
 const body=Object.freeze({id:'ilnius_sylvestra',x:328,y:216,pose:'prone'});
 world.drawNPC(body);
 const [x,y,w,h]=calls.at(-1).bounds.slice(4);
 assert(x<=body.x&&x+w>body.x+50,'boots stay on the original tile, face clear of J’Mal');
 assert(Math.abs(y+h/2-body.y)<=.5);
});
