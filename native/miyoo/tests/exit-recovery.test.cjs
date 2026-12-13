'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createSession}=require('../test-node.cjs');
const primary=JSON.stringify(require('./fixtures/checkpoint-chapter3-v6.json'));

function press(app,...buttons){
  for(const b of buttons)app.evaluate('Port.press('+b+');Port.release('+b+');if(overlay?.kind==="pause"||overlay?.kind.endsWith("-confirm")){Port.tick(0);Port.render()}');
}
function moved(initial={}){
  const app=createSession({primary,...initial});
  app.evaluate('resume()');
  press(app,2);
  app.evaluate('Port.tick(.2);Port.tick(.04)');
  assert.equal(app.evaluate('capture().position.x'),312);
  assert.equal(JSON.parse(app.files().primary).position.x,328);
  return app;
}
function textRows(app){
  app.evaluate('Native.scope();Port.render()');
  return app.drawing().filter(row=>row.op==='text').map(row=>row.args);
}

for(const exit of [false,true]){
  const action=exit?'Exit':'Main menu', choice=exit?[0,4]:[0,0,4];
  test(action+' defaults to Cancel after a failed write and can be retried without losing progress',()=>{
    const app=moved(),write=app.context.Native.writeSave;
    press(app,7,3,4,5); // Switch leader. The changed checkpoint is the recovery baseline.
    assert.equal(app.evaluate('lead'),'jamal');
    const before=app.files();
    press(app,2);
    app.evaluate('Port.tick(.2);Port.tick(.04)');
    const position=app.evaluate('capture().position.x');
    assert.notEqual(position,JSON.parse(before.primary).position.x);
    app.context.Native.writeSave=()=>{throw Error('No space');};
    press(app,8,...choice);
    assert.equal(app.evaluate('overlay.kind'),'unsaved-confirm');
    assert.equal(app.evaluate('overlay.index'),0);
    const rows=textRows(app);
    assert.ok(rows.some(([, ,s])=>s===(exit?'Exit without saving':'Main menu without saving')));
    assert.ok(rows.some(([, ,s])=>s==='Cancel'));
    assert.ok(rows.some(([, ,s])=>s.includes('recent progress may be lost')));
    press(app,4);
    assert.equal(app.evaluate('overlay.kind'),'pause');
    assert.equal(app.evaluate('mode'),'game');
    assert.equal(app.quitRequests(),0);
    assert.deepEqual(app.files(),before);
    assert.equal(app.evaluate('capture().position.x'),position);
    app.context.Native.writeSave=write;
    press(app,4);
    assert.equal(app.evaluate('checkpointError'),'');
    assert.equal(app.quitRequests(),exit?1:0);
    assert.equal(app.evaluate('mode'),exit?'game':'menu');
    assert.equal(JSON.parse(app.files().primary).position.x,position);
    assert.equal(app.files().backup,before.primary);
  });

  test(action+' requires an explicit unsaved choice and keeps the old checkpoint intact',()=>{
    const app=moved(),before=app.files();
    let calls=0;
    app.context.Native.writeSave=()=>{calls++;return false;};
    press(app,8,...choice);
    press(app,1,5); // Cancel even after moving to the destructive choice.
    assert.equal(app.evaluate('overlay.kind'),'pause');
    assert.equal(app.quitRequests(),0);
    press(app,4);
    assert.equal(app.evaluate('overlay.index'),0);
    press(app,1,4);
    assert.equal(calls,2);
    assert.deepEqual(app.files(),before);
    assert.equal(app.quitRequests(),exit?1:0);
    assert.equal(app.evaluate('mode'),exit?'game':'menu');
  });

  test(action+' preserves the existing busy-scene behavior without prompting or writing',()=>{
    const app=moved();
    app.context.Native.writeSave=()=>assert.fail('unsafe write');
    app.evaluate("say('Chronicle','Dialogue in progress')");
    press(app,8,...choice);
    assert.equal(app.quitRequests(),exit?1:0);
    assert.equal(app.evaluate('mode'),exit?'game':'menu');
    assert.notEqual(app.evaluate('overlay?.kind'),'unsaved-confirm');
    assert.equal(app.evaluate('checkpointError'),'');
    assert.equal(app.files().primary,primary);
  });
}

test('Load, Main menu and Exit require the selected Pause row to reach the display',()=>{
  for(const [moves,row] of [[[1,1],2],[[0,0],4],[[0],5]]){
    const app=moved(),before=app.files();
    const queue=(...buttons)=>app.evaluate('for(const b of '+JSON.stringify(buttons)+'){Port.press(b);Port.release(b)}Port.tick(0)');
    press(app,8);
    const sounds=app.soundEffects.length;
    queue(...moves,4,4);
    queue(4); // No render yet.
    assert.equal(app.evaluate('overlay?.index'),row);
    assert.equal(app.evaluate('mode'),'game');
    assert.equal(app.evaluate('capture().position.x'),312);
    assert.equal(app.quitRequests(),0);
    assert.deepEqual(app.files(),before);
    assert.equal(app.soundEffects.length,sounds);
    app.evaluate('Port.render()');
    queue(4,5); // Back in the same event batch vetoes the request.
    assert.equal(app.evaluate('overlay'),null);
    assert.equal(app.quitRequests(),0);
    assert.deepEqual(app.files(),before);
    press(app,8,...moves);
    app.evaluate('Port.press(4);Port.release(4);Port.focusLost();Port.tick(0);Port.render()');
    assert.equal(app.evaluate('overlay?.index'),row);
    assert.equal(app.quitRequests(),0);
    assert.deepEqual(app.files(),before);
    queue(4);
    assert.equal(app.quitRequests(),row===5?1:0);
    assert.equal(app.evaluate('mode'),row===4?'menu':'game');
    assert.equal(JSON.parse(app.files().primary).position.x,row===2?328:312);
    if(row===2)assert.equal(app.evaluate('capture().position.x'),328);
  }
});

test('canceling a failed Exit cannot retry it before Pause is visible again',()=>{
  const app=moved();
  let writes=0;
  app.context.Native.writeSave=()=>++writes>1;
  press(app,8,0,4);
  assert.equal(app.evaluate('overlay.kind'),'unsaved-confirm');
  app.evaluate('for(const b of [5,4]){Port.press(b);Port.release(b)}Port.tick(0)');
  assert.equal(writes,1);
  assert.equal(app.quitRequests(),0);
  assert.equal(app.evaluate('overlay.kind'),'pause');
  app.evaluate('Port.render()');
  press(app,4);
  assert.equal(writes,2);
  assert.equal(app.quitRequests(),1);
});

test('platform quit attempts a safe save and does not wait for a menu or rotate an unchanged checkpoint',()=>{
  const app=moved();
  app.evaluate('Port.platformQuit()');
  assert.equal(JSON.parse(app.files().primary).position.x,312);
  assert.equal(app.files().backup,primary);
  const saved=app.files();
  app.evaluate('Port.platformQuit()');
  assert.deepEqual(app.files(),saved);
  const failed=moved();
  failed.context.Native.writeSave=()=>false;
  failed.evaluate('Port.platformQuit()');
  assert.equal(failed.evaluate('overlay'),null);
  assert.match(failed.evaluate('checkpointError'),/Save failed/);
  assert.equal(failed.files().primary,primary);
});

test('focus loss clears held movement, checkpoints the last complete tile and freezes until resumed',()=>{
  const app=moved();
  app.evaluate('Port.press(3);Port.tick(.05);Port.focusLost()');
  const clock=app.evaluate('clock'),position=app.evaluate('units[0].x');
  assert.equal(app.evaluate('held'),0);
  assert.equal(app.evaluate('overlay.kind'),'pause');
  assert.equal(JSON.parse(app.files().primary).position.x,312);
  assert.equal(app.files().backup,primary);
  app.evaluate('Port.focusLost();Port.tick(1)');
  assert.equal(app.evaluate('clock'),clock);
  assert.equal(app.evaluate('units[0].x'),position);
  assert.equal(app.files().backup,primary);
  press(app,5);
  app.evaluate('Port.tick(1)');
  assert.equal(app.evaluate('units[0].x'),328);
  assert.equal(app.evaluate('held'),0);
});

test('focus preserves existing overlays, leaves boot controls intact and never writes a busy scene',()=>{
  const app=createSession({primary});
  app.evaluate('Port.startBoot();Port.focusLost()');
  assert.equal(app.evaluate('overlay'),null);
  press(app,4);
  assert.equal(app.evaluate('mode'),'game');
  press(app,8,7);
  app.evaluate('Port.focusLost()');
  assert.equal(app.evaluate('overlay.kind'),'storage-home');
  press(app,8);
  app.evaluate("run(()=>say('Chronicle','In progress'));Port.focusLost();Port.platformQuit()");
  assert.equal(app.files().primary,primary);
  assert.equal(app.files().backup,'');
  const empty=createSession();
  empty.evaluate('Port.startBoot();Port.focusLost()');
  press(empty,4);
  assert.equal(empty.evaluate('mode'),'selection');
  empty.evaluate('Port.focusLost()');
  assert.equal(empty.evaluate('overlay'),null);
  press(empty,5,5);
  assert.equal(empty.quitRequests(),1);
});

test('pause after focus shows zero battery, charging-only or unavailable readings without inventing a percentage',()=>{
  for(const [battery,expected,charging] of [
    [{available:true,percent:0,charging:false},'0%',false],
    [{available:true,percent:null,charging:true},'--',true],
    [{available:false,percent:null,charging:null},'--',false]
  ]){
    const app=moved({battery});
    app.evaluate('Port.focusLost()');
    const rows=textRows(app);
    assert.ok(rows.some(([x,,s])=>x===527&&s===expected));
    assert.equal(rows.some(([x,,s])=>x===585&&s==='+'),charging);
  }
});
