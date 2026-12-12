'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
const {kinds,pcm}=require('../generate-audio.cjs');
const {rate,score,effectPlan}=require('../../../art-test/game-audio.js');
const primary=JSON.stringify(require('./fixtures/checkpoint-v2.json'));

test('the Western Star gets a lower answer without changing the party boat',()=>{
  const harbor=score('western_star'),banquet=score('guapo_party_boat');
  assert.equal(harbor.periodSamples,Math.round(12.48*rate));
  const melody=harbor.notes.filter(n=>n.type==='reed'),reply=harbor.notes.filter(n=>n.type==='pipe');
  assert.ok(reply[0].when>6.24 && reply[0].midi<melody[0].midi);
  assert.equal(banquet.periodSamples,Math.round(22.08*rate));
  assert.equal(banquet.notes.find(n=>n.type==='pipe').when,24*banquet.step);
  assert.equal(score('lantern').periodSamples,Math.round(9.36*rate));
});

test('Ash House sounds once as the spirit rises, then completes the original rescue',async()=>{
  const app=createSession({primary});
  app.evaluate(`
    let splashes=0;
    const effectBefore=GameAudio.effect;
    GameAudio.effect=kind=>{
      if(kind==='splash'){
        check(scene==='bathroom'&&nativeMusicCue()==='cavern','bathroom echo at the tub');
        check(NextChapter.nativeStage().bathAmbush?.epoch===epoch&&!quest.bathStarted,'visible spirit at the ambush');
        splashes++;
      }
      return effectBefore(kind);
    };
    resume();
  `);
  await app.run('runChapterTwoChecks()');
  assert.equal(app.evaluate('splashes'),1);
  assert.equal(app.evaluate('quest.spiritCalmed&&quest.jamalRescued'),true);
  assert.equal(app.soundEffects.filter(k=>k==='splash').length,1);
});

test('the staged splash matches the browser wash and two drops',()=>{
  assert.ok(kinds.includes('splash'));
  const plan=effectPlan('splash');
  const wav=fs.readFileSync(path.join(__dirname,'../dist/App/HellsVengeance/assets/sfx/splash.wav'));
  assert.deepEqual(wav,pcm(plan));
  const wash=plan.filter(n=>n.type==='surf');
  assert.ok(wash[0].duration<.2 && wash[1].when>.25 && wash[2].when>.49);
});
