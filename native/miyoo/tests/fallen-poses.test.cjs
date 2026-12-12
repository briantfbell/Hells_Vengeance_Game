'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/assets.json'),'utf8'));
function session(){
 const app=createSession({primary:fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter6-v8.json'),'utf8')});
 app.evaluate('resume()');
 return app;
}
function selected(app,expression){
 app.evaluate('Native.scope();'+expression);
 return app.drawing().filter(d=>d.op==='blit').map(d=>{
  const [atlas,,,dx,dy]=d.args;
  const entries=atlas==='combatants'?manifest.combat:manifest.extraAtlases.find(a=>a.name===atlas).entries;
  const crop=entries.find(e=>e.dx===dx&&e.dy===dy);
  assert.ok(crop,atlas+' has a frame at '+dx+','+dy);
  assert.equal(crop.rotate,undefined);
  return crop;
 });
}
test('all companions switch between idle, grounded and rescued poses with consistent identities',()=>{
 const app=session();
 app.evaluate("startBattle(0,false,{kind:'fallen-art-test',enemies:[{id:'cultist',hp:12,max:12,name:'Zealot'}]});battle.reveal=false;for(const u of units)hp[u.id]=0;");
 const before=app.evaluate('JSON.stringify(capture())');
 const combat=selected(app,'for(const u of units)drawCombatActor(u)');
 const world=selected(app,"for(const u of units)drawChapterNPC({...u,pose:'prone'})");
 assert.equal(combat.length,6);assert.equal(world.length,6);
 assert.equal(new Set(combat.map(f=>[f.x,f.y].join(','))).size,6);
 for(const [i,c]of combat.entries()){
  assert.equal(c.src,'fallen-company-v1.png');assert.equal(c.height,80);
  assert.equal(world[i].height,54);assert.equal(world[i].centered,true);
  for(const key of ['src','x','y','w','h'])assert.equal(c[key],world[i][key]);
 }
 assert.equal(app.evaluate('JSON.stringify(capture())'),before);
 app.evaluate("quest.zaraGeitta=true;reduce.matches=true;");
 const [plate]=selected(app,"drawCombatActor(units[0])");
 const [plateWorld]=selected(app,"drawChapterNPC({...units[0],pose:'prone'})");
 assert.equal(plate.src,combat[0].src);assert.notEqual(plate.y,combat[0].y);
 assert.equal(plate.y,plateWorld.y);assert.equal(plate.x,plateWorld.x);
 app.evaluate('hp.freya=1');
 const [standing]=selected(app,'drawCombatActor(units[0])');
 assert.equal(standing.src,'freya-zara-geitta-combat-v1.png');
 assert.equal(app.evaluate('errors.length'),0);
});
test('Dinyar guards keep both ends inside their packed cells and align with the original story anchor',()=>{
 const app=session();
 app.evaluate("setScene('dinyar_lower_works',328,288)");
 const guards=app.evaluate('NATIVE_ART.npcScenes.dinyar_lower_works');
 for(const [id,x]of [['fastness_paladin',280],['kantaria_guard',376]]){
  const m=guards[id],b=app.context.Native.spriteBounds(m.atlas,m.proneRow,m.cell,1);
  assert(b.left>=4&&b.right<=m.cell-4&&b.right-b.left>=50,id+' silhouette has both margins');
  assert(b.top>0&&b.bottom<m.cell&&b.bottom-b.top>=14,id+' silhouette is complete');
  const [pose]=selected(app,"drawChapterNPC({id:'"+id+"',x:"+x+",y:168,pose:'prone'})");
  assert.equal(pose.src,'fallen-defenders-v1.png');
  const [,left,top]=app.drawing().find(d=>d.op==='blit').args;
  assert(Math.abs(left+b.right-x)<=1);assert(Math.abs(top+(b.top+b.bottom)/2-208)<=1);
 }
});
test('Fastness formations mirror matching defenders while retaining the scene positions',()=>{
 const app=session();
 app.evaluate("setScene('fastness_gate',328,216)");
 const bodies=selected(app,"for(const x of [248,296,360,408])drawChapterNPC({id:'kantaria_guard',x,y:200,hp:0})");
 assert.deepEqual(bodies.map(b=>!!b.flip),[false,false,true,true]);
 assert(bodies.every(b=>b.src==='fallen-defenders-v1.png'));
});
