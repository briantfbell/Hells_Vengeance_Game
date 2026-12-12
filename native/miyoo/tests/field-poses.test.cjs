'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/assets.json'),'utf8'));
const atlas=name=>manifest.extraAtlases.find(a=>a.name===name);
function selection(app,command){
 app.evaluate('Native.scope();'+command);
 const draws=app.drawing().filter(d=>d.op==='blit');
 assert.equal(draws.length,1,command);
 const [name,x,y,dx,dy,size,,alpha]=draws[0].args;
 const entry=atlas(name).entries.find(e=>e.dx===dx&&e.dy===dy);
 assert(entry,name+' '+dx+','+dy);
 return {name,x,y,size,entry,alpha};
}
test('all patrol and crossing poses are contained in their baked cells, including the four smaller guard slots',()=>{
 const app=createSession();
 let count=0;
 for(const a of manifest.extraAtlases){
  if(a.name==='fallen-ranks'||a.name==='subdued'||a.name==='fallen-foes')continue; // Combat uses a bottom-aligned copy, tested with the other adversaries.
  for(const e of a.entries.filter(e=>/^fallen-(patrol|crossings)-v1\.png$/.test(e.src))){
   assert.equal(e.rotate,undefined);assert.equal(e.centered,true);
   assert.equal(e.cellHeight||a.cellHeight,e.size);
   const b=app.context.Native.spriteBounds(a.name,e.dy/e.size,e.size,e.dx/e.size+1);
   assert(b.left>0&&b.right<e.size&&b.top>0&&b.bottom<e.size,a.name+' edge');
   assert(Math.abs(b.right-b.left-e.height)<=3,a.name+' width');
   const h=Math.round(e.height*e.h/e.w);
   assert(b.bottom-b.top>=h-3&&b.bottom-b.top<=h+6,a.name+' height');
   count++;
  }
 }
 assert.equal(count,18);
});
test('rangers and guards use separate placements and the moving witness keeps the male laborer variant',()=>{
 const app=createSession();
 const select=(id,fallenSlot)=>selection(app,'drawChapterNPC('+JSON.stringify({id,fallenSlot,x:320,y:160,pose:'prone'})+')');
 const guards=[0,1,2,3].map(i=>select('egorian_bodyguard',i));
 assert.equal(new Set(guards.map(f=>f.entry.dx)).size,4);
 assert.equal(guards[3].entry.flip,true);
 assert(guards.every(f=>f.size===64&&f.entry.dy===128));
 const [a,b]=[0,1].map(i=>select('heist_ranger',i));
 assert.notEqual(a.entry.x,b.entry.x);
 const bridge=select('court_rhona',0),noble=select('egorian_noble',0);
 assert(bridge.x+bridge.size<=300);assert(noble.y+noble.size/2<200);
 const fade=selection(app,"drawChapterNPC({id:'accuser',x:310,y:212,pose:'prone',opacity:.4})");
 assert.equal(fade.alpha,102);
 app.evaluate("scene='egorian_discharge_square';quest.egorianZaraStoppedCrowd=false");
 const actor="EgorianDischarge.npcs().find(u=>u.id==='citizen-discharge-thrower')";
 assert.equal(app.evaluate(actor+'.variant'),2);
 const standing=selection(app,'drawCitizen('+actor+')');
 assert.equal(standing.entry.src,'townsfolk-sheet-v1.png');
 assert.equal(standing.entry.dy,2*64);
 const down=selection(app,'quest.egorianZaraStoppedCrowd=true;drawCitizen('+actor+')');
 assert.equal(down.entry.src,'fallen-crossings-v1.png');
 assert.equal(atlas(down.name).w,64);assert.equal(atlas(down.name).entries.length,1);
});
