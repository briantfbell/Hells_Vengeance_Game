'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'../art-test',name),'utf8');
const engine=read('chapter-engine.js');
function game(){
 const w={structuredClone,window:null,$:()=>({replaceChildren(){}}),GameInput:{hint:(_a,b)=>b},
  Handheld:{isOpen:()=>false},ready:true,campaignLoading:false,introOpen:false,
  journeyOpen:false,levelOpen:false,briefingOpen:false,dialogOpen:false,taskBusy:false,
  updateCitizens(){},planEnemyRound(){},paintBattle(){},showCombatMessage(){},updateObjective(){},
  T:16,COLS:40,ROWS:25,cell:(x,y)=>[Math.floor(x/16),Math.floor(y/16)],
  inside:(x,y,r)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h,
  scene:'street',quest:{briefed:true},battle:null,path:[],keys:new Set(),fx:[],
  inventory:{},hp:{},uses:{},potions:2,mendUses:2,lead:'freya'};
 w.window=w;vm.createContext(w);
 for(const file of ['progression.js','inventory.js'])vm.runInContext(read(file),w);
 for(const [from,to] of [
  ['const OPENING_ROSTER=','const SAVE='],
  ['function actorBlocking(','function soloScout('],
  ['function nearPoint(','async function interact('],
  ['function stepUnit(','function drawActor('],
  ['function startBattle(','function showCombatMessage('],
  ['function captureCheckpoint(','function save(']
 ])vm.runInContext(engine.slice(engine.indexOf(from),engine.indexOf(to)),w);
 w.visiblePoints=()=>vm.runInContext('scenes[scene].points',w);
 w.units=[{id:'freya',x:312,y:248,step:null,dir:'up',anim:0}];
 w.trail=[w.cell(312,248)];
 return w;
}
test('short direction changes survive a held step and movement speed is independent of frame cadence',()=>{
 for(const dt of [.05,1/30,1/60]){
  const w=game(),u=w.units[0];
  w.beginWalkTap('up');w.update(dt);w.beginWalkTap('left');
  for(let i=1;i<Math.round(.6/dt);i++)w.update(dt);
  assert.deepEqual([u.x,u.y,u.step],[296,232,null]);
  w.keys.add('down');
  for(let i=0;i<Math.round(.6/dt);i++)w.update(dt);
  assert.deepEqual([u.x,u.y],[296,280]);
 }
});
test('diagonals honor the newest direction and slide past blocked tiles',()=>{
 const w=game(),u=w.units[0];
 w.keys.add('up');w.beginWalkTap('up');
 w.keys.add('right');w.beginWalkTap('right');
 w.update(.4);assert.deepEqual([u.x,u.y],[328,232]);
 w.update(.2);assert.deepEqual([u.x,u.y],[328,216]);
});
test('a blocked click route replans instead of jumping the next tile',()=>{
 const w=game(),u=w.units[0];
 assert.ok(w.walkTo(19,12));
 assert.ok(w.path.length>=3);
 w.actorBlocking=(x,y)=>x===312&&y===232;
 let previous=[u.x,u.y];
 for(let i=0;i<10;i++){
  w.update(.2);
  assert.ok(Math.abs(previous[0]-u.x)+Math.abs(previous[1]-u.y)<=16);
  assert.ok(!w.actorBlocking(u.x,u.y));
  previous=[u.x,u.y];
 }
 assert.deepEqual(previous,[312,200]);
});
test('Viggo reserves just his feet and the altar step while keeping 56 px conversation reach',()=>{
 const w=game();w.scene='temple';
 assert.equal(w.passable(19,8),false);
 assert.equal(w.passable(19,9),false);
 for(const [x,y] of [[18,9],[20,9],[19,10]])assert.ok(w.passable(x,y));
 assert.equal(w.nearPoint(312,168)?.id,'altar');
 assert.equal(w.nearPoint(312,184)?.id,'altar');
 assert.equal(w.nearPoint(312,200),null);
 w.quest.victory=true;assert.equal(w.passable(19,8),true);assert.equal(w.passable(19,9),true);
});
test('entering battle preserves the world formation and its last legal checkpoint cells',()=>{
 const w=game();w.scene='temple';
 w.units=[{id:'freya',x:312,y:184,dir:'up',anim:0},{id:'jamal',x:312,y:216,dir:'left',anim:0}];
 w.stepUnit(w.units[0],19,10);w.advance(w.units[0],.12,5);
 w.stepUnit(w.units[1],18,13);w.advance(w.units[1],.07,5);
 w.startBattle(1,false);
 assert.ok(w.battle);
 assert.deepEqual(w.units.map(u=>[u.x,u.y,u.dir,u.step]),[[312,184,'up',null],[312,216,'left',null]]);
 w.battle=null;
 const {position}=w.captureCheckpoint();
 assert.deepEqual([position.x,position.y],[312,184]);
});
