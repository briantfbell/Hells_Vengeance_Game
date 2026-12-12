'use strict';

const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const {createSession}=require('../test-node.cjs');

const native=path.resolve(__dirname,'..');
const sourcePath=path.resolve(__dirname,'../../../art-test/jamal-frames-v3.js');
const source=fs.readFileSync(sourcePath,'utf8');
const authority=vm.createContext({PARTY_FRAMES:{},COMBAT_IDLES:{},COMBAT_ART_FRAMES:{}});
authority.window=authority;
vm.runInContext(source,authority,{filename:sourcePath});
const plain=value=>JSON.parse(JSON.stringify(value));
const movement=plain(authority.PARTY_FRAMES.jamal);
const idle=plain(authority.COMBAT_IDLES.jamal);
const attack=plain(authority.COMBAT_ART_FRAMES[movement.src][4]);
const assets=JSON.parse(fs.readFileSync(path.join(native,'build/assets.json'),'utf8'));
const fixture=name=>fs.readFileSync(path.join(__dirname,'fixtures',name),'utf8');

function start(name='checkpoint-chapter21-v23.json'){
 const app=createSession({primary:fixture(name)});
 app.evaluate('resume()');
 return app;
}
function crop(frame){
 return Object.fromEntries(['x','y','w','h','anchorX','anchorY'].filter(key=>key in frame).map(key=>[key,frame[key]]));
}
function assertPose(entry,model,frame,label){
 assert.ok(entry,label+' has an atlas entry');
 assert.equal(entry.src,model.src,label+' uses the v3 sheet');
 assert.deepEqual(crop(entry),crop(frame),label+' uses authoritative pose bounds and anchor');
 assert.equal(entry.basis,frame.scaleBasis||model.maxHeight,label+' uses the authoritative scale basis');
}
function entriesFor(atlas){
 if(atlas==='walking')return assets.walking;
 if(atlas==='portraits')return assets.portraits;
 if(atlas==='combatants')return assets.combat;
 if(atlas==='actions')return assets.actions;
 const extra=assets.extraAtlases.find(item=>item.name===atlas);
 assert.ok(extra,'known generated atlas '+atlas);
 return extra.entries;
}
function drawnPose(app,code,atlas){
 app.evaluate("Native.scope('jamal-art-test');"+code);
 const draws=app.drawing().filter(draw=>draw.op==='blit'&&draw.args[0]===atlas);
 assert.equal(draws.length,1,'one JMal draw through '+atlas);
 const draw=draws[0],matches=entriesFor(atlas).filter(entry=>entry.dx===draw.args[3]&&entry.dy===draw.args[4]);
 assert.equal(matches.length,1,'draw selects one authored atlas cell');
 return {draw,entry:matches[0]};
}

test('generated movement, portrait and native cycles retain all authoritative JMal v3 facings',()=>{
 const app=start(),row=app.evaluate('NATIVE_ART.partyRows.jamal');
 assert.deepEqual(plain(app.evaluate('NATIVE_ART.walkCycles.jamal')),movement.walkCycle);
 // The sheet's source-facing banks are front, side and back; left mirrors side.
 const facings=[
  {name:'up',bank:0,sourceRow:2,flip:false},
  {name:'down',bank:1,sourceRow:0,flip:false},
  {name:'left',bank:2,sourceRow:1,flip:true},
  {name:'right',bank:3,sourceRow:1,flip:false},
 ];
 const walking=assets.walking.filter(entry=>entry.dy===row*64);
 assert.equal(walking.length,16);
 for(const facing of facings)for(let column=0;column<4;column++){
  const frame=column===3?movement.oppositeStep.frames[facing.sourceRow]:movement.frames[facing.sourceRow*3+column];
  const entry=walking.find(item=>item.dx===(facing.bank*4+column)*64);
  assertPose(entry,movement,frame,facing.name+' frame '+column);
  assert.equal(entry.flip,facing.flip||(facing.bank<2&&column>=2));
  assert.equal(entry.height,55);
 }
 const portrait=assets.portraits.find(entry=>entry.dx===row*128&&entry.dy===0);
 assertPose(portrait,movement,movement.frames[0],'selection portrait');
 assert.equal(portrait.height,170);
 const provenance=JSON.parse(fs.readFileSync(path.join(native,'build/provenance.json'),'utf8'));
 assert.equal(provenance.inputs['art-test/jamal-frames-v3.js'],crypto.createHash('sha256').update(source).digest('hex'));
});

test('JMal keeps his head over the same shadow through a full stride on desktop and handheld',()=>{
 const engine=fs.readFileSync(path.resolve(__dirname,'../../../art-test/chapter-engine.js'),'utf8');
 const w={PARTY_FRAMES:{jamal:movement},sheets:{jamal:movement.src},hp:{jamal:1},battle:null,ctx:null};
 w.window=w;
 vm.runInNewContext(engine.slice(engine.indexOf('function drawActor(g,u,'),engine.indexOf('function drawNPC(u)')),w);
 const app=start(),row=app.evaluate('NATIVE_ART.partyRows.jamal');
 const bmp=fs.readFileSync(path.join(native,'dist/App/HellsVengeance/assets/walking.bmp'));
 const offset=bmp.readUInt32LE(10),width=bmp.readInt32LE(18),height=bmp.readInt32LE(22);
 assert.equal(bmp.readUInt16LE(28),24);
 function center(column){
  let first=64,last=-1,total=0,sum=0,foot=0;
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
   const p=offset+((height-1-(row*64+y))*width+column*64+x)*3;
   if(bmp[p]===255&&bmp[p+1]===0&&bmp[p+2]===255)continue;
   first=Math.min(first,y);last=y;
   if(y-first<8){sum+=x+.5-32;total++;}
   if(y>=59)foot+=x+.5-32;
  }
  assert(first>0&&last===62,'whole figure and planted feet');
  if(column<8&&column%4===1)assert(foot<0,'first contact on the left');
  if(column<8&&column%4===2)assert(foot>0,'second contact on the right');
  return sum/total;
 }
 // X centroids of the first 48 source rows of each head (alpha >= 128).
 const heads=[[180,482,792],[183,497,820],[182,491,801]];
 for(const [bank,dir] of ['up','down','left','right'].entries()){
  const facing=bank===0?2:bank===1?0:1,desktop=[],handheld=[];
  for(const [anim,col]of [[null,0],[.05,1],[.15,0],[.25,2],[.35,0]]){
   const f=movement.frames[3*facing+col];
   let sign=1;
   const g={globalAlpha:1,save(){},restore(){},fillRect(){},translate(){},scale(s){sign=s;},
    drawImage(src,x,y,sw,sh,dx,dy,width,height){
     assert.equal(src,movement.src);assert.equal(x,f.x);assert.equal(dy+height,0);
     assert.equal(sign,dir==='left'||(bank<2&&col===2)?-1:1);
     desktop.push(sign*(dx+(heads[facing][col]-x)*width/sw));
    }};
   w.drawActor(g,{id:'jamal',x:320,y:240,dir,step:anim!==null,anim});
   handheld.push(center(bank*4+col));
   // The smaller source actor bridge used for Skadi's illusion stores
   // mirrored poses in the second row instead of pre-flipping a cell.
   const command='drawActor(nativeCanvas(),{id:"jamal",x:320,y:240,dir:"'+dir+'",step:'+(anim!==null)+',anim:'+anim+'},50)';
   const illusion=drawnPose(app,command,'chapter-62-jamal-illusion-world');
   assert.equal(illusion.entry.flip,dir==='left'||(bank<2&&col===2));
  }
  for(const sequence of [desktop,handheld]){
   assert.equal(sequence.length,5);
   assert(Math.max(...sequence)-Math.min(...sequence)<=1.5,dir+' head drift '+sequence);
  }
 }
});

test('combat idle and attack preserve v3 while the down pose has its own artwork',()=>{
 const app=start(),row=app.evaluate('NATIVE_ART.partyCombat.jamal');
 assert.deepEqual(plain(app.evaluate('COMBAT_IDLES.jamal')),idle,'compiled combat metadata keeps the v3 override');
 assert.deepEqual(plain(app.evaluate('NATIVE_ART.idleCycles.jamal')),idle.cycle);
 const standing=assets.combat.filter(entry=>entry.dy===row*128&&!entry.rotate);
 assert.equal(standing.length,idle.frames.length);
 for(let i=0;i<idle.frames.length;i++)assertPose(standing.find(entry=>entry.dx===i*128),idle,idle.frames[i],'combat idle '+i);
 const strikes=assets.actions.filter(entry=>entry.dy===128);
 assert.equal(strikes.length,attack.frames.length);
 for(let i=0;i<attack.frames.length;i++){
  const entry=strikes.find(item=>item.dx===i*128);
  assertPose(entry,attack,attack.frames[i],'dagger strike '+i);
  assert.equal(entry.anchorBottom,true);
 }
 const down=assets.combat.find(e=>e.dx===128&&e.dy===896);
 assert.equal(down.src,'fallen-company-v1.png');
 assert.equal(down.rotate,undefined);
 assert.equal(down.height,80);
 assert.equal(assets.combat.some(e=>e.rotate),false,'standing frames are never rotated for fallen combat art');
 const legacy=new Set(['idle-jamal.png','jamal-sheet.png','jamal-opposite-step.png']);
 for(const [kind,entries]of Object.entries({walking:assets.walking,portraits:assets.portraits,combat:assets.combat,actions:assets.actions})){
  assert.equal(entries.some(entry=>legacy.has(entry.src)),false,kind+' has no legacy JMal artwork');
 }
});

test('native movement and portrait drawing actually select the v3 pose cells for every facing and walk phase',()=>{
 const app=start();
 for(const [direction,sourceRow]of [['up',2],['down',0],['left',1],['right',1]]){
  const standing=drawnPose(app,'sprite(\'jamal\',320,260,'+JSON.stringify(direction)+')','walking');
  assertPose(standing.entry,movement,movement.frames[sourceRow*3],direction+' standing draw');
  assert.equal(standing.entry.flip,direction==='left');
  for(const [time,pose]of [[.01,1],[.11,0],[.21,2],[.31,0]]){
   const walking=drawnPose(app,'sprite(\'jamal\',320,260,'+JSON.stringify(direction)+','+time+')','walking');
   assertPose(walking.entry,movement,movement.frames[sourceRow*3+pose],direction+' animated draw at '+time);
  }
 }
 const portrait=drawnPose(app,"mode='selection';selection=OPENING_ROSTER.indexOf('jamal');Port.render()",'portraits');
 assertPose(portrait.entry,movement,movement.frames[0],'rendered selection portrait');
});

test('native combat drawing uses v3 idle cycle, all dagger attack phases and a dedicated fallen pose',()=>{
 const app=start();
 app.evaluate("startBattle(0,false,{kind:'jamal-art-audit',enemies:[{id:'cultist',name:'Target',hp:20,max:20}]});battle.reveal=false;globalThis.jamalArtUnit=units.find(u=>u.id==='jamal');jamalArtUnit.idleOffset=0;");
 for(const [time,pose]of [[.05,0],[.6,1],[1.1,0],[1.6,2]]){
  const rendered=drawnPose(app,'battle.animation=null;clock='+time+';drawCombatActor(jamalArtUnit)','combatants');
  assertPose(rendered.entry,idle,idle.frames[pose],'rendered idle at '+time);
 }
 for(const type of ['attack','special'])for(const [phase,pose]of [[.1,0],[.4,1],[.8,2]]){
  const rendered=drawnPose(app,"clock=10;battle.animation={actor:jamalArtUnit,target:battle.enemies[0],type:"+JSON.stringify(type)+",hit:true,start:performance.now()-"+phase*1000+",duration:1000};drawCombatActor(jamalArtUnit)",'actions');
  assertPose(rendered.entry,attack,attack.frames[pose],type+' draw at '+phase);
 }
 const fallen=drawnPose(app,'battle.animation=null;hp.jamal=0;drawCombatActor(jamalArtUnit)','combatants');
 assert.equal(fallen.entry.src,'fallen-company-v1.png');
 assert.equal(fallen.entry.x,646,'JMal is the second pose in the top row');
 assert.equal(fallen.entry.rotate,undefined);
 assert.equal(fallen.draw.args[7],242);
 assert.equal(app.evaluate('errors.length'),0);
});

test('actual scripted companion routes switch from prone to v3 walking art on rescue',async()=>{
 const prone=assets.extraAtlases.find(atlas=>atlas.name==='party-prone-world');
 assert.ok(prone);
 const ceremony=start();
 await ceremony.run("(async()=>{for(const id of ['excruciationLeave','excruciationCharges','excruciationFollow','excruciationNoble'])await chapterInteract(id);})()");
 assert.equal(ceremony.evaluate("EgorianExecution.npcs().some(u=>u.id==='jamal'&&u.pose==='prone')"),true);
 const ceremonyPose=drawnPose(ceremony,"drawChapterNPC(EgorianExecution.npcs().find(u=>u.id==='jamal'))",'party-prone-world');
 assert.equal(ceremonyPose.entry.src,'fallen-company-v1.png');
 assert.equal(ceremonyPose.entry.x,646);
 assert.equal(ceremonyPose.entry.rotate,undefined);
 const gate=start('checkpoint-chapter33-v35.json');
 await gate.run("(async()=>{await chapterInteract('aregoReeseBargain');await chapterInteract('aregoRaiseBoneDevils');await chapterInteract('aregoReturnThroughGate');})()");
 assert.equal(gate.evaluate("AregoReturn.npcs().some(u=>u.id==='jamal'&&u.pose==='prone')"),true);
 const gatePose=drawnPose(gate,"drawChapterNPC(AregoReturn.npcs().find(u=>u.id==='jamal'))",'party-prone-world');
 assert.deepEqual(gatePose.entry,ceremonyPose.entry,'the Inferno Gate rescue uses JMal’s own grounded frame');
 await gate.run("chapterInteract('aregoFreeCompany')");
 const standing=drawnPose(gate,"sprite('jamal',320,260,'up')",'walking');
 assertPose(standing.entry,movement,movement.frames[6],'rescued JMal world sprite');
 assert.equal(gate.evaluate('hp.jamal>0&&errors.length===0'),true);
});
