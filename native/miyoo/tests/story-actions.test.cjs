'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createSession}=require('../test-node.cjs');

// Sample the actual SDL drawing commands between input polls. A fixed story
// roll can still occupy the lower panel during the first frames of windup.
function watch(app,reduced){
 const seen=[];
 app.context.Native.sampleAction=(title,actor,round,hp,message,history,roll)=>{
  const text=app.drawing().filter(d=>d.op==='text').map(d=>d.args);
  seen.push({title,actor,round,hp,message,history,roll,
   heading:text.filter(([,y])=>y<20).map(([,,s])=>s),
   lines:text.filter(([,y])=>y>=388).map(([,,s])=>s)});
 };
 app.evaluate(`
  reduce.matches=${reduced};
  const priorPause=pause;
  pause=async()=>{
   await priorPause();
   const a=battle?.animation;
   if(!a?.title)return;
   Port.render();
   Native.sampleAction(a.title,a.performer,battle.round,a.target.hp??hp[a.target.id],
     a.message,lastLog,!!currentRoll());
  };
 `);
 return (title,actor)=>{
  const frames=seen.filter(f=>f.title===title);
  assert.ok(frames.length>1,title);
  assert.equal(new Set(frames.map(f=>f.history)).size,1,title+' rewrote history');
  for(const f of frames){
   assert.deepEqual(f.heading,[title,'ROUND '+f.round+' '+actor]);
   if(!f.roll)assert.deepEqual(f.lines,f.message.split('\n').map(line=>app.evaluate('ascii('+JSON.stringify(line)+')')));
  }
  assert.ok(!frames.at(-1).roll,title+' hidden by the last roll');
  return frames;
 };
}

for(const reduced of [false,true]){
 test('Viggo knocks J’Mal down at contact, reduced='+reduced,async()=>{
  const app=createSession(),frames=watch(app,reduced);
  await app.run('runOpeningChecks()');
  const strike=frames('Critical blow','Viggo');
  assert.ok(strike[0].hp>0);
  assert.equal(strike.at(-1).hp,0);
  for(const f of strike)assert.equal(f.message,'Viggo · Critical blow\nJ’Mal'+(f.hp?'':' −'+strike[0].hp+' HP · Down'));
 });

 test('Malix takes the opening before the first eligible turn, reduced='+reduced,async()=>{
  const app=createSession({primary:JSON.stringify(require('./fixtures/checkpoint-chapter57-v59.json'))});
  app.evaluate('resume()');
  const frames=watch(app,reduced);
  await app.run(`(async()=>{
   for(const id of ['covenantArrive','covenantParley','covenantBattle'])await chapterInteract(id);
   await key(4);
   await until(()=>battle.covenantJasonKilled&&!battle.animation,'Jason falls');
  })()`);
  const spell=frames('Fatal spell','Malix');
  assert.ok(spell[0].hp>0);
  assert.equal(spell.at(-1).hp,0);
  for(const f of spell)assert.equal(f.message,'Malix · Fatal spell\n'+(f.hp?'Jason':'Jason falls.'));
 });
}

test('a cleric shows only the point actually restored to the other paladin',async()=>{
 const app=createSession({primary:JSON.stringify(require('./fixtures/checkpoint-chapter14-v16.json'))});
 const frames=watch(app,false);
 app.evaluate(`
  resume();setScene('fastness_chapel',328,216);
  startBattle(0,false,FastnessArc.encounter('fastness_chapel'));
  battle.busy=true;battle.enemies[2].hp--;battle.enemies[1].intent={canMend:true};
 `);
 await app.run(`(async()=>{
  let done=false;
  FastnessArc.enemySupport(battle.enemies[1]).then(()=>done=true);
  await until(()=>done,'Cleric heals a paladin');
 })()`);
 const mend=frames('Mend','Cleric');
 assert.equal(mend.at(-1).hp,mend[0].hp+1);
 assert.equal(mend[0].message,'Cleric · Mend\nPaladin 2');
 assert.equal(mend.at(-1).message,'Cleric · Mend\nPaladin 2 +1 HP');
});
