'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const {effectPlan, synth, rate} = require('../art-test/game-audio.js');
const engine = fs.readFileSync(path.resolve(__dirname,'../art-test/chapter-engine.js'),'utf8');
const animate = engine.slice(engine.indexOf('async function animateAction('),engine.indexOf('function actionPose('));

function stage(reduced = false) {
  const events = [], waits = [];
  let clock = 0;
  const page = vm.createContext({
    epoch:1, battle:{}, CANCEL:Symbol('cancel'), reduce:{matches:reduced},
    performance:{now:()=>clock},
    delay:async ms=>{waits.push(ms);clock += ms;},
    GameAudio:{effect:kind=>events.push([kind,clock])}
  });
  vm.runInContext(animate,page);
  const play = (id,type,hit) => page.animateAction({id},{},type,hit,
    hit ? ()=>page.GameAudio.effect('hit') : null);
  return {page,events,waits,play};
}

test('attack sounds clear the contact frame on both hits and misses',async()=>{
  for (const [id,type,duration,windup] of [
    ['freya','attack',600,'swing'], ['freya','special',780,'swing'],
    ['reese','attack',760,'bow'], ['reese','special',760,'bow'],
    ['kuribu','attack',600,'bow-short'], ['ilnius_sylvestra','attack',600,'bow-short'],
    ['armory_bo','attack',600,'crossbow'], ['luthon_malix','arcaneBolt',600,'bolt'],
    ['fex','arego_chain',600,'bolt'], ['jason','special',780,'fire'], ['draymus','special',780,'spell']
  ]) {
    const sound = synth(effectPlan(windup));
    assert.ok(sound.length/rate*1000 <= .62*duration,windup+' clears impact');
    for (const hit of [false,true]) {
      const {events,waits,page,play} = stage();
      await play(id,type,hit);
      assert.deepEqual(waits,[.62*duration,.38*duration]);
      assert.deepEqual(events,[[windup,0],[hit?'hit':'miss-tail',.62*duration]]);
      assert.equal(page.battle.animation,null);
    }
  }
});

test('both bow lengths put the string release on the arrow flight frame',()=>{
  for(const [kind,ms] of [['bow',760],['bow-short',600]]) {
    const plan = effectPlan(kind), pluck = plan.find(note=>note.type==='pluck');
    assert.ok(Math.abs(pluck.when*1000-ms*.38) < 17);
  }
  assert.equal(effectPlan('crossbow').find(n=>n.type==='pluck').when,.168,'Bo fires at 28% of 600 ms');
  assert.notDeepEqual(effectPlan('miss-tail'),effectPlan('miss'));
  assert.ok(synth(effectPlan('miss-tail')).length/rate < .38*.6);
});

test('reduced motion keeps only contact for weapons and bolts, and canceled actions leave no delayed tail',async()=>{
  for(const hit of [false,true]){
    for(const [actor,type] of [['reese','attack'],['luthon_malix','arcaneBolt'],['fex','arego_chain']]){
      const {play,events,waits}=stage(true);
      await play(actor,type,hit);
      assert.deepEqual(waits,[.62*120,.38*120]);
      assert.deepEqual(events,[[hit?'hit':'miss-tail',.62*120]]);
    }
    const canceled=stage(), action=canceled.play('freya','attack',hit);
    canceled.page.epoch++;
    await assert.rejects(action,error=>error===canceled.page.CANCEL);
    assert.deepEqual(canceled.events,[['swing',0]]);
  }
});
