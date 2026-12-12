'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createSession}=require('../test-node.cjs');
async function start(){
 const app=createSession();
 await app.run("(async()=>{initialize('freya');await dismiss();})()");
 return app;
}
const state=a=>JSON.parse(a.evaluate('JSON.stringify(townsfolk().map(u=>[u.x,u.y,u.dir,!!u.step]))'));

test('the first two street conversations have visible, depth-sorted bodies and matching identities',async()=>{
 const a=await start();
 a.evaluate('Port.render()');
 const rows=a.drawing().filter(d=>d.op==='blit'&&d.args[0]==='citizen-world');
 assert.deepEqual(rows.map(d=>d.args.slice(1,5)),[[352,160,0,128],[392,160,0,192]]);
 for(const [i,name] of ['laborer','local resident'].entries()){
  const id='citizen-street-'+i;
  await a.run('walkNear("'+id+'")');
  a.evaluate('Port.tick(.04);Port.render()');
  assert.equal(a.evaluate('nearPoint().label'),'Speak to the '+name);
  const before=state(a);
  await a.run('(async()=>{await key(4);await until(()=>!!dialog,"citizen");})()');
  assert.equal(a.evaluate('dialog.speakerId'),id);
  assert.equal(a.evaluate('dialog.speaker.toLowerCase()'),name);
  a.evaluate('for(let i=0;i<180;i++)Port.tick(1/30)');
  assert.deepEqual(state(a),before);
  await a.run('chapterDismiss()');
 }
 await a.run('walkNear("guard")');
 assert.equal(a.evaluate('nearPoint().id'),'guard');
});

test('civilian pacing is one short step with no new movement during an approach or reduced motion',async()=>{
 const a=await start(),arrival=state(a);
 a.evaluate('reduce.matches=true;for(let i=0;i<600;i++)Port.tick(1/30)');
 assert.deepEqual(state(a),arrival);
 a.evaluate('reduce.matches=false; units[0].x=280;units[0].y=296;townsfolk()[0].wait=0;updateCitizens(.05,nativeTownFloor,true)');
 assert.deepEqual(state(a),arrival);
 a.evaluate('units[0].step={tx:280,ty:280};townsfolk()[0].wait=0;updateCitizens(.05,nativeTownFloor);units[0].step=null');
 assert.deepEqual(state(a),arrival);
 a.evaluate('updateCitizens(.5,nativeTownFloor)');
 assert.deepEqual(state(a),arrival);
 a.evaluate('updateCitizens(.6,nativeTownFloor);updateCitizens(.2,nativeTownFloor)');
 assert.equal(state(a)[0][3],true);
 const distance=()=>Math.hypot(...state(a)[0].slice(0,2).map((v,i)=>v-arrival[0][i]));
 assert.equal(distance(),8);
 a.evaluate('updateCitizens(.2,nativeTownFloor)');
 assert.equal(state(a)[0][3],false);
 assert.equal(distance(),16);
 a.evaluate('resume()');
 assert.deepEqual(state(a),arrival);
});
