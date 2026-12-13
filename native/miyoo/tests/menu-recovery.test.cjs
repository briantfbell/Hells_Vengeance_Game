'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createSession}=require('../test-node.cjs');
const slot=JSON.stringify(require('./fixtures/checkpoint-chapter3-v6.json'));
const previous=JSON.stringify(require('./fixtures/checkpoint-chapter64-v66.json'));
const temple=JSON.stringify(require('./fixtures/checkpoint-chapter65-v67.json'));

function press(app,...buttons){
  for(const b of buttons)app.evaluate('Port.press('+b+');Port.release('+b+');if(overlay?.kind==="pause"||overlay?.kind.endsWith("-confirm")){Port.tick(0);Port.render()}');
}
function checkMenu(app,files){
  assert.equal(app.evaluate('mode'),'menu');
  assert.deepEqual(app.files(),files);
  app.evaluate('Port.render()');
  assert.equal(app.music.at(-1),'title');
}
async function recover(app,fromSlot){
  const files=app.files();
  press(app,8,0,0,4); // Pause > Main menu
  checkMenu(app,files);
  press(app,8,7,1,1,1);
  if(fromSlot)press(app,4,4); // Save Slots > Load Slot 1
  else press(app,1,4); // Restore Previous
  assert.equal(app.evaluate('overlay?.kind'),fromSlot?'slot-load-confirm':'previous-confirm');
  assert.equal(app.evaluate('overlay.index'),0);
  assert.equal(app.evaluate('!!(battle||taskBusy||journey||dialog||briefingOpen||held)'),false);
  assert.deepEqual(app.files(),files);
  press(app,1,4);
  await app.run('pause()');
  const expected=fromSlot?slot:previous;
  assert.equal(app.evaluate('mode'),'game');
  assert.equal(app.evaluate('overlay'),null);
  assert.equal(app.evaluate('scene'),JSON.parse(expected).scene);
  assert.equal(app.files().primary,expected);
  assert.equal(app.files().backup,files.primary);
  assert.equal(app.files().slots[1],slot);
  assert.equal(app.files().previous,previous);
  assert.equal(app.evaluate('errors.length'),0);
}

test('returning to Main menu during the banquet frees manual recovery without completing the dialogue',async()=>{
  const app=createSession({primary:temple,slots:{1:slot},previous});
  app.evaluate('resume()');
  await app.run("(async()=>{for(const id of ['barleybridgeCutaway','barleybridgeBridge','barleybridgeGate','barleybridgeReport','barleybridgePlan','guapoInvite'])await chapterInteract(id);await walkNear('guapoBanquet');await key(4);await until(()=>!!dialog,'banquet dialogue');})()");
  assert.equal(app.evaluate('scene'),'guapo_party_boat');
  const before=app.files();
  press(app,8,7,1,1,1,4,4);
  assert.equal(app.evaluate('overlay?.kind'),'save-slots','still blocked in an active dialogue');
  assert.deepEqual(app.files(),before);
  press(app,8);
  await recover(app,true);
  assert.equal(JSON.parse(app.files().backup).quest.guapoBanquetComplete,undefined);
});

test('Main menu frees Previous Campaign recovery after leaving the St Ilnius battle',async()=>{
  const app=createSession({primary:previous,slots:{1:slot},previous});
  app.evaluate('resume()');
  await app.run("(async()=>{for(const id of ['ilniusCutaway','ilniusMeetBruce','ilniusCross','ilniusWake'])await chapterInteract(id);})()");
  assert.equal(app.evaluate('battle.kind'),'ilnius_archons');
  await recover(app,false);
});

test('an outro dismissal queued with Main menu cannot finish a discarded campaign',async()=>{
  const app=createSession({primary:temple,slots:{1:slot},previous});
  app.evaluate('resume()');
  await app.run("(async()=>{for(const id of ['barleybridgeCutaway','barleybridgeBridge','barleybridgeGate','barleybridgeReport','barleybridgePlan','guapoInvite'])await chapterInteract(id);await walkNear('guapoBanquet');await key(4);while(dialog)await key(4);await until(()=>journey?.title==='To be continued…','end card');while(journey?.title==='To be continued…')await key(4);await until(()=>journey?.outro,'outro');})()");
  const before=app.files();
  // All five key taps can enter SDL before the next JS job pump.
  press(app,4,8,0,0,4);
  await app.run('pause()');
  checkMenu(app,before);
  assert.equal(app.evaluate('errors.length'),0);
  assert.equal(app.evaluate('!!quest.guapoBanquetComplete'),false);
  press(app,4);
  assert.equal(app.evaluate('mode'),'game');
  assert.equal(app.evaluate('BarleybridgeScout.target().id'),'guapoBanquet');
  assert.deepEqual(app.files(),before);
});
