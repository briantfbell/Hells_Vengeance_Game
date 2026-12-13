'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const {createSession}=require('../test-node.cjs');
const primary=JSON.stringify(require('./fixtures/checkpoint-chapter13-v15.json'));
const regression=fs.readFileSync(path.join(__dirname,'dialogue-reload.js'),'utf8');

for (const defeat of [false,true]) {
  test('loading during mine '+(defeat?'defeat':'victory')+' dialogue leaves combat playable',async()=>{
    const app=createSession({primary});
    app.evaluate(regression);
    await app.run('runDialogueReloadChecks('+defeat+')');
    assert.ok(app.logs.includes('PASS dialogue reload restores combat and advances initiative'));
    assert.equal(app.evaluate('dialogOpen || journeyOpen'),false);
  });
}

test('same-frame inputs and late panel callbacks cannot mutate the replacement campaign',async()=>{
  const app=createSession({primary});
  await app.run(`(async()=>{
    resume();
    const reload=()=>{
      for(const b of [8,1,1]) { Port.press(b);Port.release(b); }
      // Present Load without running pending QuickJS continuations.
      Port.render();Port.press(4);Port.release(4);Port.tick(0);
    };
    const abandoned=()=>{potions=0;save(true);openOverlay('inventory');};
    const baseline=JSON.stringify(capture());
    // Simulate all SDL key events arriving before QuickJS runs its next job.
    run(abandoned);
    reload();
    for(const type of ['dialog','journey']){
      run(async()=>{
        if(type==='dialog')await say('Chronicle','Old dialogue');
        else await journeyCard('Old card','Old journey');
        abandoned();
      });
      await until(()=>!!(dialog||journey),'pending '+type);
      const oldPanel=dialog||journey;
      Port.press(4);Port.release(4);
      reload();
      reload();
      openOverlay('party');
      oldPanel.resolve(0);
      for(let i=0;i<4;i++)await pause();
      check(overlay?.kind==='party'&&!taskBusy&&!dialogOpen&&!journeyOpen,'new overlay is independent');
      check(JSON.stringify(capture())===baseline,'abandoned '+type+' did not change inventory');
      await key(5);
    }
  })()`);
  assert.equal(app.files().primary,primary);
  assert.equal(app.files().backup,'');
  assert.equal(app.evaluate('errors.length'),0);
});

test('new game clears pending timers and cards and opens only the new briefing',async()=>{
  const app=createSession({primary});
  await app.run(`(async()=>{
    resume();
    run(async()=>{await journeyCard('Old chapter','In progress');potions=0;});
    await until(()=>!!journey,'old journey');
    const old=journey;
    initialize('freya');
    await until(()=>!!dialog,'new briefing');
    const briefing=dialog;
    old.resolve();
    for(let i=0;i<3;i++)await pause();
    check(dialog===briefing&&dialogOpen&&briefingOpen&&!journeyOpen&&!journey,'only the new briefing remains');
    await dismiss();
    check(quest.briefed&&!dialogOpen&&!journeyOpen&&potions===2,'new briefing completes normally');
    run(async()=>{await delay(100);potions=0;save(true);});
    await pause();
    resume();
    for(let i=0;i<12;i++)await pause();
    check(!taskBusy&&potions===2,'the old delay cannot finish after a reload');
  })()`);
  assert.equal(app.evaluate('errors.length'),0);
});
