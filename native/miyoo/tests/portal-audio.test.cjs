'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
const {pcm,kinds}=require('../generate-audio.cjs');
const {effectPlan}=require('../../../art-test/game-audio.js');

function start(chapter,reduced){
  const primary=JSON.stringify(require('./fixtures/checkpoint-chapter'+chapter+'-v'+(chapter+2)+'.json'));
  const app=createSession({primary});
  app.evaluate("Math.random=(()=>{let seed=48324;return()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646;};})();resume();");
  app.evaluate('reduce.matches='+reduced);
  return app;
}
const story=app=>app.soundEffects.filter(key=>key!=='confirm'&&key!=='page');

test('Arego and Bellflower use the same four short samples in the browser and the package',()=>{
  let bytes=0;
  for(const kind of ['gate-draw','gate-seal','fold','recall']){
    assert.ok(kinds.includes(kind));
    const data=fs.readFileSync(path.join(__dirname,'../dist/App/HellsVengeance/assets/sfx',kind+'.wav'));
    assert.deepEqual(data,pcm(effectPlan(kind)));
    assert.equal(data.readInt16LE(44),0);
    assert.equal(data.readInt16LE(data.length-2),0);
    bytes+=data.length;
  }
  assert.ok(bytes<100*1024);
});

for(const reduced of [false,true]){
  const mode=reduced?'reduced motion':'full motion';
  test('Arego only sounds the latch after the seal commits, '+mode,async()=>{
    const app=start(34,reduced);
    await app.run("(async()=>{await chapterInteract('aregoIntervention');await chapterInteract('aregoNegotiateExit');})()");
    assert.deepEqual(story(app),[]);
    await app.run("(async()=>{await walkNear('aregoSealPortal');await key(4);await until(()=>!!AregoExit.nativeStage().sealStart,'seal started');})()");
    assert.deepEqual(story(app),reduced?[]:['gate-draw']);
    app.evaluate('resume();Port.tick(2);Port.render()');
    await app.run('pause()');
    assert.ok(!app.evaluate('quest.aregoGateSealed'));
    assert.ok(!story(app).includes('gate-seal'));
    app.soundEffects.length=0;
    await app.run("chapterInteract('aregoSealPortal')");
    assert.equal(app.evaluate('quest.aregoGateSealed'),true);
    await app.run("chapterInteract('aregoEscape')");
    assert.equal(app.evaluate('scene'),'egorian_hotel_barato');
    app.evaluate('resume();Port.tick(1);Port.render()');
    assert.deepEqual(story(app),reduced?['gate-seal','fold']:['gate-draw','gate-seal','fold']);
    assert.equal(app.evaluate('errors.length'),0);
  });

  test('Word of recall follows Jason’s line once and stays silent on restore, '+mode,async()=>{
    const app=start(52,reduced);
    await app.run("(async()=>{for(const id of ['bellflowerBrief','bellflowerPrepare','bellflowerHost','bellflowerBoarders'])await chapterInteract(id);await holdBellflowerRound();})()");
    assert.ok(!app.soundEffects.includes('recall'));
    app.soundEffects.length=0;
    await app.run("(async()=>{await walkNear('bellflowerRecall');await key(4);await until(()=>dialog?.speakerId==='jason','recall line');})()");
    assert.deepEqual(story(app),[]);
    await app.run('chapterDismiss()');
    assert.equal(app.evaluate('quest.bellflowerBargeComplete'),true);
    app.evaluate('resume();Port.tick(1);Port.render()');
    assert.equal(app.evaluate('scene'),'egorian_migos_hideaway');
    assert.deepEqual(story(app),[reduced?'fold':'recall']);
    assert.equal(app.evaluate('errors.length'),0);
  });
}

test('the two gates at the fourteenth stone sound once, only on their opening lines',async()=>{
  for(const reduced of [false,true]){
    const app=start(57,reduced);
    await app.run(`(async()=>{
      await chapterInteract('covenantArrive');
      await chapterInteract('covenantParley');
      await chapterInteract('covenantBattle');
      await fightCovenantChecks();
      await walkNear('covenantSacrifice');
      await key(4);
      check(dialogOpen&&!quest.covenantSacrificeMade,'before the first gate opens');
    })()`);
    const gates=()=>app.soundEffects.filter(k=>k==='gate-draw'||k==='fold');
    assert.deepEqual(gates(),[]);
    await app.run(`(async()=>{
      for(let i=0;i<4&&!quest.covenantSacrificeMade;i++)await key(4);
      check(quest.covenantSacrificeMade&&dialog.lines.join(' ').startsWith('A gate to Hell opens'),'first gate');
    })()`);
    assert.deepEqual(gates(),['gate-draw']);
    await app.run(`(async()=>{
      await chapterDismiss();
      check(save(true),'first gate checkpoint');
      resume();
      await chapterInteract('covenantFiend');
      await walkNear('covenantAudience');
      check(!quest.covenantQueenArrived,'before the second portal');
    })()`);
    assert.deepEqual(gates(),['gate-draw']);
    await app.run('key(4)');
    assert.equal(app.evaluate("quest.covenantQueenArrived&&dialog.lines.join(' ').startsWith('A second portal opens')"),true);
    assert.deepEqual(gates(),['gate-draw','fold']);
    await app.run(`(async()=>{
      await chapterDismiss();
      check(save(true),'second gate checkpoint');
      resume();
      await chapterInteract('covenantRaiseJason');
      await chapterInteract('covenantPromotion');
      check(quest.covenantComplete&&nativeMusicCue()==='covenant','ritual and promotion');
    })()`);
    assert.deepEqual(gates(),['gate-draw','fold']);
    assert.equal(app.evaluate('errors.length'),0);
  }
});
