'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {createSession}=require('../test-node.cjs');

function restore(chapter,music=75){
  const state=require('./fixtures/checkpoint-chapter'+chapter+'-v'+(chapter+2)+'.json');
  const preferences=JSON.stringify({version:1,music,effects:25,reduced:false});
  const app=createSession({primary:JSON.stringify(state),preferences});
  app.evaluate('resume();Port.render()');
  assert.equal(app.evaluate('scene'),state.scene);
  return app;
}

test('loaded checkpoints give each harbor and each return to the salon its story cue',()=>{
  for(const [chapter,cue] of [[38,'remesiana'],[39,'western_star'],[40,'remesiana'],
      [43,'ambient'],[44,'ambient'],[45,'city'],[46,'city'],[47,'ambient']]){
    const music=chapter===46?0:75,app=restore(chapter,music);
    const settings=app.files().preferences;
    assert.equal(app.music.at(-1),cue,'after chapter '+chapter);
    app.evaluate('Port.press(8);Port.release(8);Port.render();resume();Port.render()');
    assert.deepEqual(app.music.slice(-2),[cue,cue]);
    assert.equal(app.files().preferences,settings);
    assert.equal(app.audioState.musicPercent,music);
    assert.equal(app.audioState.effectsPercent,25);
  }
});

test('rapid loan and rescue returns preserve the city phrase through Nicolo’s lane',async()=>{
  const app=restore(44);
  app.evaluate(`
    globalThis.NativeAuditStart=45;
    globalThis.NativeAuditEnd=46;
    const previousTick=Port.tick;
    globalThis.storyCues=[];
    Port.tick=dt=>{
      previousTick(dt);
      const cue=nativeMusicCue();
      if(storyCues.at(-1)!==cue)storyCues.push(cue);
    };
  `);
  await app.run('runChecks()');
  await app.run("chapterInteract('paleLeaveSalon')");
  const cues=JSON.parse(app.evaluate('JSON.stringify(storyCues)'));
  assert.match(cues[2],/^combat-[123]$/);
  assert.deepEqual(cues,['ambient','city',cues[2],'city','covenant']);
  assert.equal(app.evaluate('errors.length'),0);
});
