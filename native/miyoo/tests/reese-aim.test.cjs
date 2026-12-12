'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
function bitmap(name){
 const b=fs.readFileSync(path.join(__dirname,'../dist/App/HellsVengeance/assets',name+'.bmp'));
 const w=b.readInt32LE(18),h=b.readInt32LE(22),step=b.readUInt16LE(28)/8,offset=b.readUInt32LE(10),stride=Math.ceil(w*step/4)*4;
 return (x,y)=>b.readUIntLE(offset+(h>0?h-y-1:y)*stride+x*step,3);
}
test('all three left-facing attack cells mirror the original bow with clear borders and a matching silhouette',()=>{
 const right=bitmap('actions'),left=bitmap('reese-left-actions');
 for(let i=0;i<3;i++){
  let pixels=0,original=0,edgeDiff=0,diff=0,touch=0;
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
   const a=right(i*128+x,1024+y),b=left(i*128+127-x,y);
   if(a!==b)diff++;
   if(a!==0xff00ff)original++;
   if((a===0xff00ff)!==(b===0xff00ff))edgeDiff++;
   if(b!==0xff00ff){
    pixels++;
    if(!x||!y||x===127||y===127)touch++;
   }
  }
  assert(pixels>1000,'populated pose '+i);
  assert.equal(touch,0,'clear margins for pose '+i);
  // GDI+ nearest-neighbor ties can sample the next texel when flipped.
  assert(pixels>=original&&edgeDiff<=3,'same silhouette at pose '+i);
  assert(diff<original*.05,'mirrored color match at pose '+i);
 }
});
test('left and right releases follow the target with the starting bow and Silent Sentry',()=>{
 const app=createSession();
 for(const item of ['reese','silent_sentry'])for(const type of ['attack','special'])for(const left of [true,false]){
  app.evaluate(`{
   units=[{id:'jamal'},{id:'jason'},{id:'reese'},{id:'draymus'}];
   hp.reese=24;inventory=Inventory.fresh(quest);inventory.equipped.reese='${item}';
   const enemies=[{id:'heist_ranger',hp:30},{id:'heist_ranger',hp:30}];
   battle={kind:'armory_heist',enemies,animation:{actor:units[2],target:enemies[${left?0:1}],type:'${type}',start:performance.now()-400,duration:1000,hit:true}};
   Native.scope();drawCombatActor(units[2]);
  }`);
  const frame=app.drawing().find(c=>c.op==='blit').args;
  assert.equal(frame[0],left?'reese-left-actions':'actions');
  assert.equal(frame[3],256);
  assert.equal(frame[4],left?0:1024);
  const p=JSON.parse(app.evaluate(`JSON.stringify(reeseAim(battlePosition(units[2]),battlePosition(battle.animation.target),true))`));
  assert.equal(p.left,left);assert.equal(p.x,frame[1]+64+(left?-34:34));assert.equal(p.y,frame[2]+128-86);
 }
});
