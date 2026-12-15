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
    epoch:1, battle:{}, fx:[], CANCEL:Symbol('cancel'), reduce:{matches:reduced},
    window:{}, inventory:{equipped:{}}, unarmedWeapon:()=>null,
    performance:{now:()=>clock},
    delay:async ms=>{waits.push(ms);clock += ms;},
    GameAudio:{effect:kind=>events.push([kind,clock])}
  });
  const start=engine.indexOf('function physicalStyle(');
  vm.runInContext(animate+engine.slice(start,engine.indexOf('\n}',start)+2),page);
  const play = (id,type,hit) => page.animateAction({id},{},type,hit,
    hit ? ()=>page.GameAudio.effect('hit') : null);
  return {page,events,waits,play};
}

test('attack sounds clear the contact frame on both hits and misses',async()=>{
  for (const [id,type,duration,windup] of [
    ['freya','attack',600,'swing'], ['freya','special',780,'swing'],
    ['reese','attack',760,'bow'], ['reese','special',760,'bow'],
    ['jamal','attack',600,'flourish'], ['guapo','special',780,'flourish'], ['jason','attack',600,'rush'],
    ['kuribu','attack',600,'bow-short'], ['ilnius_sylvestra','attack',600,'bow-short'],
    ['armory_bo','attack',600,'crossbow'], ['luthon_malix','arcaneBolt',600,'bolt'],
    ['fex','arego_chain',600,'chain'], ['jason','special',780,'fire'], ['draymus','special',780,'chill']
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

test('party contacts keep the hit frame, with distinct sounds for cuts, quick strikes and heavy blows',async()=>{
  const damage = engine.slice(engine.indexOf('function hitTarget('),engine.indexOf('function paintParty('));
  for(const reduced of [false,true]){
    for(const [id,type,cue,exception] of [
      ['freya','attack','sweep-hit'], ['freya','special','sweep-hit'],
      ['jamal','special','point-hit'], ['guapo','attack','point-hit'],
      ['draymus','attack','point-hit'], ['jason','attack','hammer-hit'],
      ['draymus','special','frost-hit'], ['jason','special','flare-hit'], ['jason','maximize','inferno-hit'],
      ['reese','special','hit'], ['freya','attack','hit','lance'], ['guapo','attack','hit','unarmed']
    ]){
      const {page,events,waits}=stage(reduced);
      page.window={SouthRoad:{lance:()=>exception==='lance'}};
      page.unarmedWeapon=()=>exception==='unarmed';
      page.flash=()=>{};
      vm.runInContext(damage,page);
      const actor={id}, target={hp:20};
      await page.animateAction(actor,target,type==='maximize'?'special':type,true,
        ()=>page.hitTarget(actor,target,7,type));
      assert.equal(target.hp,13);
      assert.deepEqual(events.filter(([name])=>name.endsWith('hit')),[[cue,waits[0]]],id+' '+type);
    }
  }
  for(const kind of ['sweep-hit','point-hit','hammer-hit']){
    const pcm=synth(effectPlan(kind));
    assert.ok(pcm.length<=.217*rate+1);
    assert.equal(pcm[0],0);
    assert.equal(pcm.at(-1),0);
    assert.notDeepEqual(pcm,synth(effectPlan('hit')));
  }
});

test('Stinking Cloud rolls across the party while Chain Lightning jumps between allies',async()=>{
  const cloud=effectPlan('cloud'),chain=effectPlan('chain');
  assert.notDeepEqual(cloud,effectPlan('spell'));
  assert.notDeepEqual(chain,effectPlan('bolt'));
  assert.ok(synth(cloud).length/rate<.6,'cloud thins before the next command');
  for(const phase of [.17,.47]){
    assert.ok(chain.some(n=>n.type==='spinet'&&Math.abs(n.when-.6*phase)<.01),'spark at '+phase);
  }
  for(const reduced of [false,true]){
    const {page,events,waits}=stage(reduced);
    await page.animateAction({id:'fex'},{id:'freya'},'arego_cloud');
    assert.deepEqual(events,[['cloud',0]],'the cloud does no direct damage');
    assert.equal(waits[0]+waits[1],reduced?120:600);
  }
});

test('a support strike without a dice roll retires only results from the previous action',async()=>{
 const {page}=stage(),older={life:.3},recent={life:.85};
 page.fx.push(older,recent);
 const fresh={life:.9};
 await page.animateAction({id:'cimri'},{},'attack',true,()=>page.fx.push(fresh));
 assert.ok(older.superseded&&recent.superseded);
 assert.equal(fresh.superseded,undefined);
 const tick=engine.match(/fx=fx\.filter\([^;]+;/)[0];
 vm.runInContext('(()=>{const dt=.02;'+tick+'})()',page);
 assert.equal(page.fx.length,2);
 assert.equal(page.fx[0],recent);
 assert.equal(page.fx[1],fresh);
});

test('restoration, story magic and smoke land once, on contact, with no queued voices after cancellation',async()=>{
  for(const [type,cast,arrival,duration,script] of [
    ['potion','potion','grace',720], ['mend','heal','grace',720], ['channel','hallow','grace',600],
    ['dismissal','spell','banish',780], ['purge','spell','banish',780],
    ['special','spell','glitter',780,'dust'], ['special','spell','bind',780,'tentacles'],
    ['arego_domination',null,'dominate',600], ['arego_confusion',null,'confuse',600],
    ['smoke','miss','smoke',600]
  ]){
    for(const reduced of [false,true]){
      const {events,page}=stage(reduced);
      if(script)Object.assign(page.battle,{kind:'senara_daggers',daggerSpell:script});
      const perform=hit=>page.animateAction({id:'draymus'},{},type,hit);
      const before=cast&&!reduced?[[cast,0]]:[];
      if(cast)assert.ok(synth(effectPlan(cast)).length/rate*1000<duration*.62,cast);
      await perform(true);
      assert.deepEqual(events,[...before,[arrival,(reduced?120:duration)*.62]],type);
      events.length=0;
      const canceled=perform(true);
      page.epoch++;
      await assert.rejects(canceled,error=>error===page.CANCEL);
      assert.deepEqual(events.map(e=>e[0]),before.map(e=>e[0]));
    }
    const {events,page}=stage();
    await page.animateAction({id:'draymus'},{},type,false);
    assert.equal(events.at(-1)[0],'miss-tail');
    assert.ok(!events.some(e=>e[0]===arrival));
  }
});

test('fire, ice and lightning never leave a damage sound on misses or interrupted casts',async()=>{
  for(const [id,kind,cue] of [['jason','temple','fire'],['draymus','temple','chill'],['draymus','armory_heist','shock']]){
    for(const reduced of [false,true]){
      const {page,events,play}=stage(reduced);
      page.battle.kind=kind;
      await play(id,'special',false);
      assert.deepEqual(events.map(e=>e[0]),reduced?['miss-tail']:[cue,'miss-tail']);
      events.length=0;
      const cast=play(id,'special',true);
      page.epoch++;
      await assert.rejects(cast,error=>error===page.CANCEL);
      assert.deepEqual(events.map(e=>e[0]),reduced?[]:[cue]);
    }
  }
});
