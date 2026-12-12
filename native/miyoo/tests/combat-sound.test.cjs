'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const {createSession} = require('../test-node.cjs');
const {kinds, effectPlans, pcm} = require('../generate-audio.cjs');
const primary = JSON.stringify(require('./fixtures/checkpoint-chapter13-v15.json'));

test('all combat sounds are registered in the mixer and match the browser renders',()=>{
  const source = fs.readFileSync(path.join(__dirname,'../audio.c'),'utf8');
  const bank = source.match(/effect_names\[\]\s*=\s*\{([^}]+)\}/);
  assert.deepEqual(JSON.parse('['+bank[1]+']'),kinds);
  const plans = effectPlans(path.resolve(__dirname,'../../..'));
  for(const kind of ['swing','bow','bow-short','miss-tail']){
    const wav = fs.readFileSync(path.join(__dirname,'../dist/App/HellsVengeance/assets/sfx',kind+'.wav'));
    assert.deepEqual(wav,pcm(plans[kind]));
  }
});

test('target selection, target commit and immediate guard play one cue each',async()=>{
  const app = createSession({primary});
  await app.run(`(async()=>{
    let seed=48285;
    Math.random=()=>{seed=seed*16807%2147483647;return (seed-1)/2147483646;};
    resume();
    for(const id of ['supplyRoad','supplyBrief','mineRoad','mineSurvey','mineFight'])
      await chapterInteract(id);
    await key(4);
    await until(()=>!battle.busy&&activeUnit(),'party turn');
  })()`);
  async function sounds(command){
    const i=app.soundEffects.length;
    await app.run(command);
    return app.soundEffects.slice(i);
  }
  assert.deepEqual(await sounds('key(4)'),['confirm']);
  assert.equal(app.evaluate('battle.control.mode'),'enemy');
  assert.deepEqual(await sounds('key(5)'),['back']);
  assert.deepEqual(await sounds('key(5)'),[],'B at the command grid cannot cancel a target twice');
  assert.deepEqual(await sounds('key(4)'),['confirm']);
  assert.deepEqual(await sounds('key(4)'),['dice']);
  assert.deepEqual(await sounds("until(()=>!battle.busy,'resolve attack')"),['dice-result','swing','miss-tail']);
  await app.run("selectCombatCommand(commands().findIndex(row=>row[0]==='guard'))");
  assert.deepEqual(await sounds('key(4)'),['confirm']);
  assert.equal(app.evaluate('errors.length'),0);
});
