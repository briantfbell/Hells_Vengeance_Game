'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const engine=fs.readFileSync('art-test/chapter-engine.js','utf8');
function part(first,last){
 const begin=engine.indexOf('function '+first+'(');
 return engine.slice(begin,engine.indexOf('function '+last+'(',begin));
}
function scene(){
 const w={CORE:['freya','jamal','jason','draymus','guapo','reese'],
  reduce:{matches:false},hp:{},inventory:{equipped:{}},battle:{kind:'temple',enemies:[]},
  unarmedWeapon:()=>false,performance:{now:()=>w.time},battlePosition:u=>u};
 w.window=w;
 vm.runInNewContext(part('actionPose','renderAction')+part('fallenLanding','drawCombatFallen')+
  'Math.random=()=>{throw Error("Animation consumed a die roll")}',w);
 const actor={id:'freya',x:50,y:322,height:116};
 const target={id:'viggo',x:480,y:180,height:116,hp:32};
 w.battle.enemies=[target];
 const a=w.battle.animation={actor,target,type:'attack',hit:true,start:0,duration:1000};
 function paint(t){
  w.time=t*1000;
  const pixels=[];
  let depth=0;
  const g={save(){depth++;},restore(){depth--;},fillRect(x,y,b,h){
   assert([x,y,b,h].every(Number.isInteger)&&b>0&&h>0);
   assert(this.globalAlpha>=0&&this.globalAlpha<=1);
   pixels.push([x,y,b,h,this.fillStyle,this.globalAlpha]);
  }};
  w.physicalAction(g,a,t,actor,target);
  assert.equal(depth,0);
  return pixels;
 }
 return {w,a,actor,target,paint};
}
test('melee has a windup, a held extension, a late recoil and a full return to the same slot',()=>{
 const {w,a,actor,target,paint}=scene(),before=JSON.stringify(a);
 const pose=(u,t)=>{w.time=t*1000;return w.actionPose(u);};
 assert(pose(actor,.15).tilt<0);
 const contact=pose(actor,.62);
 assert(contact.dx>24&&contact.dy<-20&&contact.tilt>0);
 assert.equal(pose(actor,.65).dx,contact.dx);
 assert.equal(pose(target,.615).dx,0);
 assert(pose(target,.69).dx>0);
 assert.equal(pose(actor,1).dx,0);
 assert.equal(Math.abs(pose(target,1).dy),0);
 assert.deepEqual(paint(.64),paint(.64));
 assert.equal(JSON.stringify(a),before);
 a.hit=false;
 assert(Math.abs(pose(target,.55).dx)>10,'sidestep starts before contact');
 const miss=paint(.64);
 assert(miss.length&&miss.every(pixel=>pixel[4]==='#b7cbe3'),'no false contact on a miss');
 target.guard=true;
 assert.equal(pose(target,.55).dx,0,'brace instead of dodging');
 assert(paint(.62).some(pixel=>pixel[4]==='#4285a6'));
});
test('party attacks, guard, phase, casts and the two bows have distinct visual paths',()=>{
 const {w,a,actor,paint}=scene();
 for(const [id,attack,special]of [
  ['freya','cut','crescent'],['jamal','pair','pair'],['jason','crush',''],
  ['draymus','knife',''],['guapo','thrust','panache'],['reese','arrow','arrow']
 ]){
  actor.id=id;
  a.type='attack';assert.equal(w.physicalStyle(a),attack);
  a.type='special';assert.equal(w.physicalStyle(a),special);
  if(!special)assert.equal(paint(.64).length,0,'let the caster own its effect');
 }
 w.inventory.equipped.reese='silent_sentry';
 assert.equal(w.physicalStyle(a),'frost');
 assert(paint(.55).some(pixel=>pixel[4]==='#78dcff'));
 a.type='guard';assert(paint(.55).length>0);
 a.phaseCast=true;assert.equal(paint(.55).length,0);
});
test('critical sparks and a single landing cue preserve the authored fallen pose',()=>{
 const {w,a,actor,target,paint}=scene();
 const regular=paint(.65);
 a.critical=true;
 assert(paint(.65).length>regular.length);
 target.hp=0;
 paint(.63);assert(w.fallenLanding(target,target).y<target.y);
 assert(paint(.8).some(pixel=>pixel[4]==='#c09970'));
 paint(.98);assert.equal(w.fallenLanding(target,target),target);
 w.reduce.matches=true;
 assert.equal(paint(.64).length,0);
 assert.equal(w.actionPose(actor).dx,0);
 assert.equal(w.fallenLanding(target,target),target);
});
