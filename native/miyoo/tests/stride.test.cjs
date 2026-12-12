'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createSession}=require('../test-node.cjs');
const source=fs.readFileSync(path.resolve(__dirname,'../../../art-test/chapter-engine.js'),'utf8');
const stride='('+source.slice(source.indexOf('function advance('),source.indexOf('function walkTo('))+')';
const desktop=vm.runInNewContext(stride,{scene:'street'});
const native=createSession().evaluate('advance');
const steps=[[0,-1],[1,0],[1,0],[0,1],[0,1],[-1,0],[-1,0],[0,-1]];

test('a footfall follows each tile at walking and running speed even in a turn or speed change',()=>{
 for(const advance of [desktop,native]){
  for(const fps of [24,30,50,60,90,120])for(const plan of [[5],[8],[8,5,5,8,5]]){
   const u={x:328,y:248,anim:0};
   let frame=0;
   for(const [n,[dx,dy]] of steps.entries()){
    const s=u.step={sx:u.x,sy:u.y,tx:u.x+dx*16,ty:u.y+dy*16,p:0};
    let expected=0;
    const contacts=new Set();
    for(let t=0;t<40;t++){
     const speed=plan[frame++%plan.length],dt=Math.min(1/fps,(1-s.p)/speed);
     expected=Math.min(1,expected+speed*dt);
     const done=advance(u,dt,speed);
     assert.ok(Math.abs(u.x-s.sx-16*dx*expected)<1e-7);
     assert.ok(Math.abs(u.y-s.sy-16*dy*expected)<1e-7);
     const phase=Math.floor(u.anim*10)%4;
     if(phase%2===0)contacts.add(phase);
     if(done)break;
    }
    assert.deepEqual([...contacts],[n%2*2]);
    assert.equal(u.step,null);
    assert.equal(Math.floor(u.anim*10)%2,1,'neutral at each tile boundary');
   }
   assert.equal(u.x,328);assert.equal(u.y,248);
  }
 }
});

test('all six walking rows select the correct atlas leg on each facing',()=>{
 const a=createSession();
 const cycles=JSON.parse(a.evaluate('JSON.stringify(NATIVE_ART.walkCycles)'));
 assert.equal(Object.keys(cycles).length,6);
 for(const [id,cycle] of Object.entries(cycles)){
  const u={x:0,y:0,anim:0};
  for(let n=0;n<4;n++){
   u.step={sx:0,sy:0,tx:16,ty:0,p:0};
   native(u,1/16,8);
   for(const [index,dir] of ['up','down','left','right'].entries()){
    a.evaluate('Native.scope();sprite("'+id+'",320,240,"'+dir+'",'+u.anim+')');
    const call=a.drawing().find(c=>c.op==='blit'&&c.args[0]==='walking');
    assert.ok(call,id+' '+dir);
    assert.equal(call.args[3]/64,index*4+cycle[2*(n%2)]);
   }
   native(u,1/16,8);
  }
 }
});

test('desktop snow records the planted foot only once at a tile boundary',()=>{
 for(const scene of ['street','frost_giant_yard','molthune_remorhaz_slope']){
  const prints=[],advance=vm.runInNewContext(stride,{scene,snowStep:s=>prints.push([s.tx,s.ty,s.foot])});
  const u={x:328,y:248,anim:0};
  for(const [dx,dy] of steps.slice(0,2)){
   const count=prints.length;
   u.step={sx:u.x,sy:u.y,tx:u.x+dx*16,ty:u.y+dy*16,p:0};
   assert.equal(advance(u,1/16,8),false);
   assert.equal(prints.length,count);
   assert.equal(advance(u,1/16,8),true);
   assert.equal(advance(u,1/16,8),false);
  }
  assert.deepEqual(prints,scene==='street'?[]:[[328,232,0],[344,232,1]]);
 }
});
