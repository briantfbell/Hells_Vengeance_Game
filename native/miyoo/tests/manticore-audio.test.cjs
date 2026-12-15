'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
const {pcm,kinds}=require('../generate-audio.cjs');
const {effectPlan}=require('../../../art-test/game-audio.js');
const primary=JSON.stringify(require('./fixtures/checkpoint-chapter8-v10.json'));

test('the manticore voice and three quills share the browser samples and leave room for impact',()=>{
  for(const kind of ['growl','spines']){
    assert.ok(kinds.includes(kind));
    const wav=fs.readFileSync(path.join(__dirname,'../dist/App/HellsVengeance/assets/sfx',kind+'.wav'));
    assert.deepEqual(wav,pcm(effectPlan(kind)));
    assert.ok(wav.length<30000&&wav.subarray(44,4140).some(Boolean));
    assert.equal(wav.readInt16LE(wav.length-2),0);
    if(kind==='spines')assert.ok((wav.length-44)/44100<.6*.62);
  }
  const quills=effectPlan('spines').filter(n=>n.type==='wood');
  assert.equal(quills.length,3);
  assert.ok(quills.every(n=>n.when>=.12&&n.when<.25));
});

test('returning to the lookout checkpoint does not repeat the growl',async()=>{
  const app=createSession({primary});
  app.evaluate('resume()');
  for(const point of ['fortArcRoad','scoutFort','inspectParapet','reachLookout'])await app.run("chapterInteract('"+point+"')");
  assert.equal(app.soundEffects.filter(k=>k==='growl').length,1);
  app.evaluate('resume();Port.tick(1);Port.render()');
  assert.equal(app.evaluate('quest.fortScouted'),true);
  assert.equal(app.evaluate('FortArc.target().id'),'retreatFort');
  assert.equal(app.soundEffects.filter(k=>k==='growl').length,1);
});

for(const [quick,reduced] of [[false,false],[true,false],[true,true]]){
  test('the Fort reveal plays once and the volley and diving claws sound different, quick '+quick+', reduced '+reduced,async()=>{
    const app=createSession({primary,quickDice:String(quick),preferences:JSON.stringify({version:1,music:50,effects:100,reduced})});
    app.evaluate(`let fortSeed=48271; Math.random=()=>{fortSeed=fortSeed*16807%2147483647;return (fortSeed-1)/2147483646;};
      resume();
      const strikes=[],play=GameAudio.effect;
      GameAudio.effect=kind=>{
        const a=battle?.animation;
        if(a?.actor.id==='manticore')strikes.push({kind,move:a.actor.intent.move,hit:a.hit,age:performance.now()-a.start,duration:a.duration});
        return play(kind);
      };`);
    assert.equal(app.evaluate('Handheld.quickDice()'),quick);
    assert.equal(app.evaluate('reduce.matches'),reduced);
    await app.run('runChapterNineChecks()');
    assert.equal(app.evaluate('quest.chapter9Complete'),true);
    assert.equal(app.soundEffects.filter(k=>k==='growl').length,1);
    const strikes=JSON.parse(app.evaluate('JSON.stringify(strikes)'));
    const impacts=strikes.filter(s=>s.kind==='hit'||s.kind==='miss-tail');
    assert.deepEqual(impacts.map(s=>s.hit),[true,false,false,false,true]);
    for(const s of impacts){
      assert.equal(s.kind,s.hit?'hit':'miss-tail');
      assert.ok(s.age>=.62*s.duration&&s.age<=.62*s.duration+34);
    }
    const releases=strikes.filter(s=>!impacts.includes(s));
    assert.deepEqual(releases.map(s=>s.kind),reduced?[]:['spines','rush','spines','rush','spines']);
    for(const s of releases){
      assert.equal(s.age,0);
      assert.equal(s.move,s.kind==='spines'?'Tail-spine volley':'Diving claws');
    }
  });
}
