'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/assets.json'),'utf8'));
const figures=[
 ['senara_balisse','senara_graveyard_angel',74,118],['vokadus','pale_vokadus_duel',74,112],
 ['manticore','fort_manticore',112,124],['fex','arego_fex_rematch',62,98],
 ['arego_viona','arego_viona_line',60,98],['arego_champion','arego_prison_door',62,104]
];
function draw(app,code){
 app.evaluate('Native.scope();'+code);
 const calls=app.drawing().filter(d=>d.op==='blit');
 assert.equal(calls.length,1,code);
 const [name,x,y,dx,dy,w,h,alpha]=calls[0].args;
 const atlas=manifest.extraAtlases.find(a=>a.name===name);
 const frame=atlas.entries.find(e=>e.dx===dx&&e.dy===dy);
 assert.ok(frame,name+' has a crop at '+dx+','+dy);
 assert.equal(w,h);assert.equal(w,atlas.cellHeight);
 return {name,x,y,w,frame,alpha};
}
test('six adversaries switch cleanly between a standing pose, their own fallen cell and the field',()=>{
 const app=createSession(),seen=new Set();
 for(const [id,kind,worldWidth,combatWidth]of figures){
  app.evaluate("battle={kind:'"+kind+"',enemies:[{id:'"+id+"',hp:0,max:40}]}");
  const down=draw(app,'drawCombatActor(battle.enemies[0])');
  assert.equal(down.name,'fallen-adversaries');assert.equal(down.alpha,170,id);
  assert.equal(down.w,128);assert.equal(down.frame.height,combatWidth);
  seen.add([down.frame.x,down.frame.y].join(','));
  const labels=JSON.parse(app.evaluate('JSON.stringify(enemyLabelSprites().map(({key,x,y,cell})=>({key,x,y,cell})))'));
  assert.ok(labels.some(l=>l.key===down.name+':'+down.frame.dy/down.w+':128'&&l.x===down.x&&l.y===down.y&&l.cell===128),id+' bounds');
  const standing=draw(app,'battle.enemies[0].hp=1;drawCombatActor(battle.enemies[0])');
  assert.notEqual(standing.name,down.name);assert.equal(standing.alpha,255);
  const world=draw(app,"battle=null;drawChapterNPC({id:'"+id+"',pose:'prone',x:320,y:180})");
  assert.equal(world.x+world.w/2,320);assert.equal(world.y+world.w/2,220);
  assert.equal(world.frame.height,worldWidth);assert.equal(world.alpha,255);
  assert.equal(world.frame.src,'fallen-adversaries-v1.png');
  for(const prop of ['src','x','y','w','h'])assert.equal(world.frame[prop],down.frame[prop],id);
  for(const frame of [world.frame,down.frame]){
   assert.equal(frame.rotate,undefined);assert.equal(frame.centered,true);
  }
 }
 assert.equal(seen.size,6);
});
test('adversary artwork fits inside the two three-column combat rows and the six reused field cells',()=>{
 const app=createSession();
 let rows=0;
 for(const atlas of manifest.extraAtlases){
  const size=atlas.cellHeight,entries=atlas.entries.filter(e=>e.src==='fallen-adversaries-v1.png');
  if(atlas.name==='fallen-adversaries'){
   assert.deepEqual([atlas.w,atlas.h,size,entries.length],[384,256,128,6]);
  }
  for(const dy of new Set(entries.map(e=>e.dy))){
   const row=entries.filter(e=>e.dy===dy);
   const b=app.context.Native.spriteBounds(atlas.name,dy/size,size,atlas.w/size);
   assert(b.left>0&&b.right<size&&b.top>0&&b.bottom<size,atlas.name+' margins');
   assert(Math.abs(b.right-b.left-Math.max(...row.map(e=>e.height)))<=3,atlas.name+' width');
   assert(Math.abs(b.bottom-b.top-Math.max(...row.map(e=>Math.round(e.h*e.height/e.w))))<=3,atlas.name+' height');
   rows++;
  }
 }
 assert.equal(rows,8);
});
