'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
const {kinds,pcm}=require('../generate-audio.cjs');
const {effectPlan,rate}=require('../../../art-test/game-audio.js');

test('one short WAV has a silent entrance for the low campfire',()=>{
  const wav=fs.readFileSync(path.join(__dirname,'../dist/App/HellsVengeance/assets/sfx/embers.wav'));
  assert.deepEqual(kinds.filter(k=>k.includes('embers')),['embers']);
  assert.deepEqual(wav,pcm(effectPlan('embers')));
  assert.ok(wav.length<30000);
  const camp=44+2*rate*.18;
  assert.equal(wav.readInt16LE(44),0);
  assert.equal(wav.readInt16LE(camp),0);
  assert.equal(wav.readInt16LE(wav.length-2),0);
  assert.ok(wav.subarray(44,camp).some(Boolean)&&wav.subarray(camp).some(Boolean));
});

function start(chapter){
  const primary=JSON.stringify(require('./fixtures/checkpoint-chapter'+(chapter-1)+'-v'+(chapter+1)+'.json'));
  return createSession({primary});
}
for(const [chapter,place,sound] of [[8,'burning_jail','embers'],[27,'whisperwood_night_camp','camp-embers']]){
  test(place+' sounds once on the approach and stays quiet on later objectives',async()=>{
    const a=start(chapter);
    a.context.NativeAuditStart=a.context.NativeAuditEnd=chapter;
    a.evaluate(`globalThis.fires=[];
      const play=Native.effect;
      Native.effect=kind=>{
        if(kind.endsWith('embers'))fires.push([scene,kind,!!units[0].step,!!(overlay||battle||dialog||journey||taskBusy)]);
        return play(kind);
      }`);
    await a.run('runChecks()');
    assert.deepEqual(JSON.parse(a.evaluate('JSON.stringify(fires)')),[[place,sound,true,false]]);
  });
}

test('the lead must cross the firelight, including on reduced motion and after a pause',async()=>{
  const a=start(27);
  await a.run("(async()=>{resume();reduce.matches=true;await chapterInteract('whisperwoodMakeCamp')})()");
  const count=()=>a.soundEffects.filter(k=>k==='camp-embers').length;
  function walk(d,dt=.2){a.evaluate('Port.press('+d+');Port.tick('+dt+');Port.release('+d+')');}
  for(let i=0;i<6;i++)walk(0);
  walk(2);walk(2);
  assert.equal(a.evaluate('units[0].x===296 && units[0].y===248'),true);
  walk(2,.1);
  a.evaluate('Port.press(8);Port.release(8);Port.tick(15)');
  assert.equal(a.evaluate('overlay?.kind'),'pause');
  assert.equal(count(),0);
  a.evaluate('Port.press(5);Port.release(5);Port.tick(.1)');
  assert.equal(count(),1);
  walk(3);walk(2);walk(2);
  a.evaluate('Port.tick(30)');
  assert.equal(count(),1);
  assert.ok(a.evaluate('save(true)'));
  a.evaluate('resume();Port.tick(3)');
  assert.equal(count(),1);
});
