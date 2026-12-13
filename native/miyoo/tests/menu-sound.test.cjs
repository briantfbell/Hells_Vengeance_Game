'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
const {pcm,effectPlans}=require('../generate-audio.cjs');
async function opening(){
 const app=createSession();
 await app.run("(async()=>{initialize('freya');await dismiss()})()");
 app.soundEffects.length=0;
 return app;
}
function tap(app,...buttons){
 for(const b of buttons)app.evaluate('Port.press('+b+');Port.release('+b+');if(overlay?.kind.endsWith("-confirm")){Port.tick(0);Port.render()}');
 return app.soundEffects.splice(0);
}

test('sprint and out-of-range A are silent while a real interaction confirms once',async()=>{
 const a=await opening();
 assert.equal(a.evaluate('nearPoint()'),null);
 assert.deepEqual(tap(a,4,5),[]);
 const before=a.evaluate('units[0].x');
 a.evaluate('Port.press(5);Port.press(3);Port.tick(.14);Port.release(3);Port.release(5)');
 assert.ok(a.evaluate('units[0].x')>before);
 assert.deepEqual(a.soundEffects,[]);
 assert.deepEqual(tap(a,8,5),['back']);
 assert.deepEqual(tap(a,8,9,4),[],'A cannot confirm a command on the Controls card');
 assert.deepEqual(tap(a,5,5),['back','back']);
 await a.run("walkNear('silver')");
 await a.run('key(4)');
 assert.deepEqual(a.soundEffects,['confirm']);
});

test('checkpoint success sounds once after writing, never on autosave, failure or blocked save',async()=>{
 const a=await opening();
 assert.ok(a.evaluate('save(true)'));
 assert.deepEqual(a.soundEffects,[]);
 const trace=[],native=a.context.Native,write=native.writeSave,effect=native.effect;
 native.writeSave=raw=>{const ok=write(raw);trace.push(ok);return ok;};
 native.effect=key=>{trace.push(key);return effect(key);};
 assert.deepEqual(tap(a,8,1,4),['saved']);
 assert.deepEqual(trace,[true,'saved']);
 a.context.Native.writeSave=()=>false;
 assert.deepEqual(tap(a,8,1,4),[]);
 assert.ok(a.evaluate('checkpointError'));
 a.evaluate('taskBusy=true');
 let attempted=false;
 a.context.Native.writeSave=()=>{attempted=true;return true;};
 assert.deepEqual(tap(a,8,1,4),[]);
 assert.equal(attempted,false);
});

test('manual slot write, cancellation, confirmed replacement and write failure have distinct feedback',async()=>{
 const a=await opening();
 assert.deepEqual(tap(a,8,7,1,1,1,4),['confirm']);
 assert.equal(a.evaluate('overlay.kind'),'save-slots');
 assert.deepEqual(tap(a,6),['saved']);
 const first=a.files().slots[1];
 assert.ok(first);
 assert.deepEqual(tap(a,6,5),['back']);
 assert.deepEqual(tap(a,6,1,4),['saved']);
 assert.equal(a.files().slotBackups[1],first);
 a.context.Native.writeSlot=()=>false;
 assert.deepEqual(tap(a,6,1,4),[]);
 assert.deepEqual(tap(a,1,6),[]);
 assert.equal(a.files().slots[2],undefined);
});

test('the native page, save and back sounds match the authored samples and start and end in silence',()=>{
 const plans=effectPlans(path.resolve(__dirname,'../../..'));
 for(const name of ['page','back','saved']){
  const samples=fs.readFileSync(path.join(__dirname,'../dist/App/HellsVengeance/assets/sfx',name+'.wav'));
  assert.deepEqual(samples,pcm(plans[name]));
  assert.equal(samples.readInt16LE(44),0);
  assert.equal(samples.readInt16LE(samples.length-2),0);
 }
});
