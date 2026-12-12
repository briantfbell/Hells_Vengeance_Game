'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {createSession} = require('../test-node.cjs');

for (const [start,end,source] of [
  [3,8,require('./fixtures/checkpoint-chapter2-v5.json')],
  [58,66,require('./fixtures/checkpoint-chapter57-v59.json')]
]) {
  test('Reduced motion and Quick dice preserve rolls and saves in Chapters '+start+'–'+end,async()=>{
    let baseline;
    for (const reduced of [false,true]) for (const quick of [false,true]) {
      const app=createSession({
        primary:JSON.stringify(source),
        preferences:JSON.stringify({version:1,music:50,effects:100,reduced}),
        quickDice:String(quick)
      });
      app.context.NativeAuditStart=start;
      app.context.NativeAuditEnd=end;
      app.evaluate(`
        const rollsForMotion=[], rollForMotion=rollDice;
        rollDice=async(...args)=>{
          const total=await rollForMotion(...args);
          rollsForMotion.push([rollFx.label,rollFx.values,total]);
          return total;
        };
      `);
      await app.run('runChecks()');
      assert.equal(app.evaluate('TestDone && !errors.length'),true);
      assert.equal(app.evaluate('reduce.matches'),reduced);
      assert.equal(app.evaluate('NativeStorageMenu.quickDice()'),quick);
      const {primary,backup}=app.files();
      const state={primary,backup,rolls:app.evaluate('JSON.stringify(rollsForMotion)')};
      assert.ok(primary && backup && state.rolls!=='[]');
      if (!baseline) baseline=state;
      else assert.deepEqual(state,baseline);
    }
  });
}
