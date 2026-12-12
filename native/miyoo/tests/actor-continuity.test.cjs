'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/assets.json'),'utf8'));
function session(file){
 const primary=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter'+file+'.json'),'utf8');
 const app=createSession({primary});
 app.evaluate('resume()');
 return app;
}
function paint(app,expression){
 app.evaluate('Native.scope();'+expression);
 return app.drawing().filter(d=>d.op==='blit').map(d=>d.args);
}
test('real checkpoints keep the disguise off before the discharge and on through the boat',()=>{
 for(const [file,civilian,plate]of [['35-v37',false,true],['36-v38',true,false],['58-v60',true,true],['66-v68',true,true]]){
  const app=session(file),before=app.evaluate('JSON.stringify(capture())');
  const up=paint(app,"sprite('jason',320,240,'up',0)")[0];
  const body=paint(app,"drawChapterNPC({id:'jason',pose:'prone',x:276,y:246})")[0];
  const freya=paint(app,"sprite('freya',320,240,'down',0)")[0];
  const resting=paint(app,"sprite('jason',320,240,'down')")[0];
  assert.equal(resting[0],civilian?'chapter-36-jason-world':'walking',file);
  assert.equal(up[0],civilian?'chapter-36-jason-world':'walking',file);
  assert.equal(body[0],civilian?'chapter-36-jason-world':'party-prone-world',file);
  assert.equal(freya[0]!=='walking',plate,file);
  assert.equal(app.evaluate('JSON.stringify(capture())'),before);
  assert.equal(app.evaluate('errors.length'),0);
 }
});
test('disguised Jason walks in four directions, attacks and falls in the correct costume',()=>{
 const app=session('36-v38');
 const steps=paint(app,"for(const d of ['up','down','left','right'])for(const t of [0,.1,.2])sprite('jason',320,240,d,t)");
 assert.equal(new Set(steps.map(s=>[s[0],s[3],s[4]].join('/'))).size,12);
 app.evaluate("startBattle(0,false,{kind:'costume-test',enemies:[{id:'kantaria_guard',name:'Guard',hp:20,max:20}]});battle.reveal=false;");
 const frames=paint(app,`{
  const actor=units.find(u=>u.id==='jason');
  for(const p of [.12,.5,.8]){
   battle.animation={actor,type:'attack',start:performance.now()-1000*p,duration:1000};
   drawCombatActor(actor);
  }
  hp.jason=0;drawCombatActor(actor);
 }`);
 assert.equal(frames.length,4);
 assert.deepEqual(frames.slice(0,3).map(f=>[f[0],f[3]]),[0,128,256].map(x=>['chapter-36-combat-civilian',x]));
 const [name,,,dx,dy,,,alpha]=frames[3];
 assert.equal(name,'combatants');assert.equal(alpha,242);
 assert.equal(manifest.combat.find(e=>e.dx===dx&&e.dy===dy).src,'egorian-jason-disguise-v1.png');
 assert.equal(app.evaluate('errors.length'),0);
});
test('Sethic rests while Malix and Parnoneryx keep their desktop quarter-opacity poses',()=>{
 const app=session('58-v60');
 for(const id of ['sethic','luthon_malix','parnoneryx']){
  app.evaluate("battle={kind:'down-check',enemies:[{id:'"+id+"',hp:0,max:20}]}");
  const [call]=paint(app,'drawCombatActor(battle.enemies[0])');
  assert.equal(call[7],id==='sethic'?170:64,id);
  if(id==='sethic')assert.equal(call[0],'subdued');
 }
});
test('all affected action, combat and world rows have clear margins in the baked bitmaps',()=>{
 const app=session('35-v37');
 for(const [name,rows]of [
  ['chapter-2-combat',[0]],['chapter-2-world',[1]],['chapter-3-world',[9]],
  ['chapter-4-combat',[0,1]],['chapter-4-world',[0,1,2]],['chapter-34-world-64',[0,1]],
  ['chapter-36-civilian-world',[0,1,2]],['chapter-36-jason-world',[0]],
  ['chapter-36-combat-civilian',[0]],['actions',[0,1,2,3,4,5,8]],
  ['chapter-7-combat-giant',[1]]
 ]){
  const m=manifest.extraAtlases.find(a=>a.name===name),cell=m?.cellHeight||128;
  for(const row of rows){
   const box=app.context.Native.spriteBounds(name,row,cell,name==='chapter-2-world'?3:(m?.w||384)/cell);
   assert(box.left>0&&box.right<cell&&box.top>0&&box.bottom<cell,name+' row '+row);
   assert(box.right>box.left&&box.bottom>box.top,name+' is populated');
  }
 }
});
