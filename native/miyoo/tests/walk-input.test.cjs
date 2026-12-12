'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createSession}=require('../test-node.cjs');

async function opening(){
 const a=createSession();
 await a.run("(async()=>{initialize('freya');await dismiss();})()");
 return a;
}
const pose=a=>JSON.parse(a.evaluate('JSON.stringify([units[0].x,units[0].y])'));
const walk=a=>a.evaluate('Port.tick(.2)');
function tap(a,button){a.evaluate('Port.press('+button+');Port.release('+button+')');}

test('a quick corner tap is remembered for one tile even when released before the first step lands',async()=>{
 const a=await opening();
 tap(a,0);a.evaluate('Port.tick(.07)');tap(a,2);
 a.evaluate('Port.tick(.13)');assert.deepEqual(pose(a),[312,232]);
 walk(a);walk(a);
 assert.deepEqual(pose(a),[296,232]);assert.equal(a.evaluate('units[0].step'),null);
 assert.equal(a.evaluate('save(true)'),true);
 a.evaluate('resume()');assert.deepEqual(pose(a),[296,232]);
});

test('the last direction wins on diagonals and a blocked direction slides along the wall',async()=>{
 const a=await opening();
 a.evaluate('Port.press(0);Port.press(3);Port.tick(.4)');
 assert.deepEqual(pose(a),[328,232]);
 walk(a);assert.deepEqual(pose(a),[328,216]);
 a.evaluate('Port.release(0);Port.release(3)');walk(a);
 assert.deepEqual(pose(a),[328,216]);
});

test('pause cancels a buffered turn and held menu directions do not spill into the world',async()=>{
 const a=await opening();
 tap(a,0);tap(a,3);tap(a,8);
 a.evaluate('Port.press(2)');tap(a,5);walk(a);walk(a);
 assert.deepEqual(pose(a),[312,232]);
 a.evaluate('Port.release(2)');
 assert.equal(a.evaluate('held'),0);
});

test('A can queue an interaction as a step starts and takes priority over a buffered turn',async()=>{
 const a=await opening();
 await a.run("(async()=>{for(const id of ['silver','stairs']){await walkNear(id);await key(4);await dismiss();}for(let n=0;n<7;n++)await key(0);})()");
 assert.deepEqual(pose(a),[312,200]);
 assert.notEqual(a.evaluate('nearPoint()?.id'),'altar');
 tap(a,0);tap(a,2);tap(a,4);
 assert.equal(a.evaluate('units[0].step.interaction'),'altar');
 await a.run("until(()=>dialog?.speaker.includes('Viggo'),'queued altar approach')");
 assert.deepEqual(pose(a),[312,184]);
 assert.equal(a.evaluate('units[0].step'),null);
 assert.equal(a.evaluate('errors.length'),0);
});

test('pause cannot force a checkpoint during an unfinished scripted delay or from a stale main menu',async()=>{
 const a=await opening(),original=a.files().primary;
 a.evaluate("run(async()=>{potions=1;await delay(500);potions=2;})");
 await a.run("until(()=>taskBusy&&potions===1,'scripted intermediate state')");
 tap(a,8);tap(a,1);tap(a,4);
 assert.equal(a.files().primary,original);
 assert.match(a.evaluate('noticeText()'),/Finish the scene/);
 await a.run("until(()=>!taskBusy,'scripted delay finishes')");
 a.evaluate("mode='menu';potions=1");
 tap(a,8);tap(a,1);tap(a,4);
 assert.equal(a.files().primary,original);
});


test('a blocked follower target does not trigger a full path search every frame',async()=>{
 const a=await opening();
 const visits=a.evaluate('(()=>{let count=0;const original=passable;passable=(...args)=>{count++;return original(...args);};try{followerStep({x:312,y:184},[472,184]);}finally{passable=original;}return count;})()');
 assert.equal(visits,1);
});
