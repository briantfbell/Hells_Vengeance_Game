'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter10-v12.json'),'utf8');function start(){const a=createSession({primary:fixture});a.evaluate('resume()');return a;}
test('Kantaria opening source and full input audit retain road stories, intelligence and Zara rescue',async()=>{const source=fs.readFileSync(path.join(__dirname,'../../../art-test/kantaria-opening.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source.replace('return {install,load,mapImage','return {nativeStage:()=>({cellOpened,openingProgress}),install,load,mapImage')));const a=start();a.evaluate('globalThis.NativeAuditStart=11');await a.run('runChecks()');assert.equal(a.evaluate('quest.chapter11Complete&&quest.zaraHidden'),true);assert.equal(a.evaluate('errors.length'),0);});
test('Zara stays behind original cell-bar map crops until her gear is recovered and door opens',async()=>{const a=start();a.evaluate("quest.chapter11=true;quest.prisonHallCleared=true;setScene('hardship_hall',328,152);Port.render()");let bars=a.drawing().filter(d=>d.op==='crop');assert.equal(bars.length,4);assert.ok(bars.every(d=>d.args[0]==='hardship_hall'&&d.args[4]===61&&d.args[5]===3&&d.args[6]===62));assert.equal(await a.run("KantariaArc.interact('zaraRelease')"),false);assert.equal(a.evaluate('!!quest.zaraFreed'),false);a.evaluate('quest.zaraFreed=true;Port.render()');assert.equal(a.drawing().filter(d=>d.op==='crop').length,0);assert.ok(a.drawing().some(d=>d.op==='box'&&d.args[1]>=103&&d.args[1]<=161&&d.args[2]===29&&d.args[3]===1));});
test('native linear gradients honor intermediate stops and alpha',()=>{const a=start();a.evaluate("Native.scope('world');const g=nativeCanvas(0),v=g.createLinearGradient(0,0,0,10);v.addColorStop(0,'#000');v.addColorStop(.5,'#f00');v.addColorStop(1,'#fff');g.globalAlpha=.5;g.fillStyle=v;g.fillRect(2,0,5,10)");const rows=a.drawing().filter(d=>d.op==='box');assert.equal(rows.length,10);assert.ok(rows.every(d=>d.args[5]===128));assert.ok(rows[4].args[4].startsWith('#e6'));assert.ok(/^#ff(e[4-8])\1$/.test(rows[9].args[4]));});

test('the three street guards leave the original patrol approach open',()=>{
 const a=start();
 const result=a.evaluate(`(()=>{
  scene='kantaria_streets';Object.assign(quest,{chapter11:true,uskwoodBriefed:true,kantariaAssessed:true});
  const old=[[448,260],[464,284],[448,304]].map(([x,y])=>({x,y}));
  let lost=0,opened=0;
  for(let y=8;y<400;y+=16)for(let x=8;x<640;x+=16){
   const was=passable(x,y,old),now=passable(x,y);
   if(was&&!now)lost++;
   if(!was&&now)opened++;
  }
  const p=KantariaArc.target();
  return [p.id,p.x,p.y,worldActorFootprints().length,lost,opened,passable(p.x,p.y)];
 })()`);
 assert.deepEqual(Array.from(result),['kantariaPatrol',424,280,3,0,4,true]);
});
