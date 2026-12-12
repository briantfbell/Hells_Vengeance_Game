'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter32-v34.json'),'utf8');
const engine=fs.readFileSync(path.join(__dirname,'../../../art-test/chapter-engine.js'),'utf8');

async function ambush(desktop){
 const app=createSession({primary:fixture});
 app.evaluate('resume();snapshot=()=>{};');
 await app.run("(async()=>{await chapterInteract('aregoFexAmbush');await chooseAction('special');})()");
 assert.equal(app.evaluate('battle.kind'),'arego_fex_ambush');
 // Exercise both formations with the same strict handheld drawing API.
 if(desktop){
  const layout=engine.slice(engine.indexOf('function battlefieldHeight('),engine.indexOf('function healthBadge('));
  app.evaluate('battlePosition=(()=>{const SCREEN={height:480,combatDock:112};'+layout+'return battlePosition;})()');
 }
 app.evaluate('Math.random=()=>{throw Error("Spell drawing used campaign randomness");}');
 return app;
}
function draw(app,type,p,reduced=false){
 app.evaluate(`reduce.matches=${reduced};hp.jason=hp.draymus=${p>=.62&&type==='arego_chain'?0:10};
  battle.animation={actor:battle.enemies[0],target:units.find(u=>u.id==='${type==='arego_cloud'?'freya':'jason'}'),
   type:'${type}',start:performance.now()-${p}*600,duration:600,hit:true};
  Native.scope();
  {const g=nativeCanvas(0);g.globalAlpha=.4;
   if(!AregoAmbush.effect(g,battle.animation)||g.globalAlpha!==.4)throw Error('Unbalanced spell drawing');}`);
 return app.drawing().slice();
}
function bounds(draws,top,bottom){
 for(const {op,args} of draws){
  assert(['box','radial','line'].includes(op));
  const [x,y,w,h]=op==='radial'?args.slice(8,12):args;
  const [right,base]=op==='line'?[w,h]:[x+w,y+h];
  assert(Math.min(x,right)>=4&&Math.max(x,right)<=636&&Math.min(y,base)>=top&&Math.max(y,base)<=bottom,JSON.stringify({op,args}));
 }
}
for(const desktop of [false,true])test('Fex covers the line, then chains Jason to Draymus before both fall · '+(desktop?'desktop':'handheld'),async()=>{
 const app=await ambush(desktop),floor=desktop?322:282;
 const cloud=p=>draw(app,'arego_cloud',p),bolt=p=>draw(app,'arego_chain',p);
 for(let i=0;i<=60;i++){
  const fog=cloud(i/60),charge=bolt(i/60);
  bounds(fog,floor-90,floor);bounds(charge,80,floor);
  assert(fog.length<=176&&charge.length<=90);
 }
 assert.deepEqual([...cloud(0),...cloud(1),...bolt(0),...bolt(1)],[]);
 const haze=p=>cloud(p).filter(c=>c.op==='radial').map(c=>c.args[0]);
 assert(Math.max(...haze(.1))<320&&Math.max(...haze(.6))>540);
 const sparks=p=>bolt(p).filter(c=>c.op==='radial').map(c=>c.args.slice(0,2));
 assert.equal(sparks(.12).length,1);
 assert.equal(sparks(.5).length,2);
 assert.deepEqual(sparks(.61).slice(1).map(([x])=>x),desktop?[266,374]:[269,371]);
 assert.deepEqual(sparks(.74).map(([,y])=>y),[floor-24,floor-24]);
 for(const type of ['arego_cloud','arego_chain']){
  const still=draw(app,type,.1,true);assert(still.length);bounds(still,80,floor);
  assert.deepEqual(draw(app,type,.9,true),still);
 }
});

test('the ambush cloud and chain own their impacts, other attacks keep contact sparks',()=>{
 const app=createSession();
 const sparks=type=>app.evaluate(`(()=>{let n=0;const v={x:160,y:282,height:110};impactPixels({actor:{id:'fex'},type:'${type}',hit:true},.66,v,v,()=>n++);return n;})()`);
 assert.equal(sparks('arego_cloud'),0);assert.equal(sparks('arego_chain'),0);
 assert(sparks('attack')>0&&sparks('arcaneBolt')>0);
});

test('every condition leaves a full gap before the next party readout at the gate',async()=>{
 const a=await ambush(false);
 for(const knockedDown of [false,true]){
  a.evaluate(`battle.clouded=battle.jamalConfused=battle.guapoDominated=true;
   if(${knockedDown})hp.jason=hp.draymus=0;
   Native.scope();Port.render();`);
  const rows=a.drawing().filter(c=>c.op==='text'&&c.args[1]===308).map(c=>c.args);
  assert.equal(rows.length,6);
  assert.deepEqual(rows.filter((_,i)=>[0,1,4].includes(i)).map(r=>r[2]),['IN CLOUD','CONFUSED','DOMINATED']);
  assert.match(rows[5][2],/^\d+\/\d+$/);
  if(knockedDown)assert.deepEqual(rows.slice(2,4).map(r=>r[2]),['DOWN','DOWN']);
  for(let i=1;i<rows.length;i++){
   const [left,,label]=rows[i-1];
   assert.ok(rows[i][0]-left-label.length*11>=9,'gap after '+label);
  }
 }
});

for(const reduced of [false,true])test('ambush captions match the active spell and withhold damage until impact, reduced='+reduced,async()=>{
 const app=createSession({primary:fixture}),groups=[];
 app.context.Native.captionSample=(type,prior,message,jason,draymus,reese)=>{
  const rows=app.drawing().filter(c=>c.op==='text'&&c.args[1]>=388).map(c=>c.args[2]);
  if(groups.at(-1)?.type!==type)groups.push({type,samples:[]});
  const header=app.drawing().filter(c=>c.op==='text'&&c.args[1]<20).map(c=>c.args[2]);
  groups.at(-1).samples.push({prior,message,rows,header,jason,draymus,reese});
 };
 app.evaluate(`
  resume();reduce.matches=${reduced};
  const oldPause=pause;
  pause=async()=>{
   await oldPause();
   const a=battle?.animation;if(!a)return;
   Port.render();Native.captionSample(a.type,lastLog,a.message,hp.jason,hp.draymus,hp.reese);
  };
 `);
 await app.run('runChapterThirtyThreeChecks()');
 assert.deepEqual(groups.map(g=>g.type),['purge','attack','arego_cloud','arego_domination','arego_confusion','arego_chain','attack','arego_crossing']);
 const titles=['Invisibility Purge','Covering shot','Stinking Cloud','Domination','Confusion','Chain Lightning','Strike','The Inferno Gate'];
 const performers=['Jason','Reese','Archbaron Fex','Archbaron Fex','Razelago','Archbaron Fex','Bearded Devil','Reese'];
 for(const [i,{type,samples}] of groups.entries()){
  assert.equal(new Set(samples.map(s=>s.prior)).size,1,'history advanced during '+type);
  for(const {message,rows,header} of samples){
   assert.deepEqual(header,[titles[i],'ROUND 1 '+performers[i]],type);
   assert.ok(message,type);
   assert.deepEqual(rows,message.split('\n').map(s=>app.evaluate('ascii('+JSON.stringify(s)+')')),type);
  }
 }
 const chain=groups[5].samples,strike=groups[6].samples;
 assert.ok(chain[0].jason&&chain[0].draymus);
 assert.equal(chain.at(-1).jason+chain.at(-1).draymus,0);
 for(const s of chain)assert.equal(s.message.includes('unconscious'),!s.jason&&!s.draymus);
 assert.equal(strike[0].reese-strike.at(-1).reese,12);
 for(const s of strike)assert.equal(s.message.includes('−12 HP'),s.reese===strike.at(-1).reese);
 assert.equal(app.evaluate('errors.length'),0);
});
