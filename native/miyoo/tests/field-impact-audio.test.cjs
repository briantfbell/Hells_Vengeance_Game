
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
const {pcm,kinds}=require('../generate-audio.cjs');
const {effectPlan}=require('../../../art-test/game-audio.js');

test('field impacts share bounded PCM and clear the quick cutaways',()=>{
  for(const [kind,max] of [['breath',.55],['heave',.67],['timbers',.48]]){
    assert.ok(kinds.includes(kind));
    const wav=fs.readFileSync(path.join(__dirname,'../dist/App/HellsVengeance/assets/sfx',kind+'.wav'));
    assert.deepEqual(wav,pcm(effectPlan(kind)));
    assert.ok(wav.length<30000&&wav.subarray(44,4140).some(Boolean));
    assert.ok((wav.length-44)/44100<max);
    assert.equal(wav.readInt16LE(44),0);
    assert.equal(wav.readInt16LE(wav.length-2),0);
  }
  const wood=effectPlan('splinter'),barn=effectPlan('timbers');
  assert.deepEqual(barn,wood.map(n=>({...n,gain:n.gain*.79})));
});

const scenes=[
  {chapter:51,approach:['pezzackDepartRachikan'],point:'pezzackWatchDragon',
   stage:'Pezzack.nativeStage().attack',flag:'pezzackManseBurned',duration:[1850,950]},
  {chapter:53,approach:['bellflowerBarnLead','bellflowerBarnScout'],point:'bellflowerBarnSummon',
   stage:'BellflowerBarn.nativeStage().siege',flag:'bellflowerBarnLeveled',duration:[1560,850]}
];
for(const {chapter,approach,point,stage,flag,duration} of scenes){
  for(const reduced of [false,true]){
    test(point+' keeps the scene deadline, freezes audio triggers on pause and cancels on reload, reduced '+reduced,async()=>{
      const primary=JSON.stringify(require('./fixtures/checkpoint-chapter'+chapter+'-v'+(chapter+2)+'.json'));
      const app=createSession({primary});
      app.evaluate('resume();reduce.matches='+reduced);
      for(const id of approach)await app.run("chapterInteract('"+id+"')");
      assert.ok(app.evaluate('save(true)'));
      app.evaluate(`globalThis.fieldSounds=[];
        const originalSound=GameAudio.effect;
        GameAudio.effect=kind=>{
          if(['breath','heave','timbers'].includes(kind))fieldSounds.push([kind,performance.now()-${stage}.at]);
          return originalSound(kind);
        }`);
      async function begin(){
        await app.run(`(async()=>{
          await walkNear('${point}');await key(4);
          for(let i=0;i<100&&${stage}?.epoch!==epoch;i++){
            if(dialog)await key(4);else await pause();
          }
          check(${stage}?.epoch===epoch,'cutaway started');
        })()`);
      }
      await begin();
      app.evaluate('Port.press(8);Port.release(8);Port.tick(3);Port.render()');
      assert.equal(app.evaluate('overlay?.kind'),'pause');
      assert.equal(app.evaluate('fieldSounds.length'),0);
      app.evaluate('resume();Port.tick(3)');
      await app.run('pause()');
      assert.equal(app.evaluate('fieldSounds.length'),0);
      assert.ok(!app.evaluate('quest.'+flag));
      await begin();
      app.evaluate('Port.press(8);Port.release(8);Port.tick(2);Port.press(8);Port.release(8)');
      await app.run("until(()=>quest."+flag+",'map changed')");
      const when=app.evaluate('performance.now()-'+stage+'.at');
      const expected=duration[Number(reduced)];
      assert.ok(when>=expected&&when<expected+67,point+' map changed at '+when);
      await app.run('chapterDismiss()');
      const sounds=JSON.parse(app.evaluate('JSON.stringify(fieldSounds)'));
      const target=chapter===51?[['breath',380]]:reduced?[['heave',220]]:[['heave',220],['timbers',1100]];
      assert.deepEqual(sounds.map(([k])=>k),target.map(([k])=>k));
      for(const [i,[k,t]] of sounds.entries()){
        const start=target[i][1];
        assert.ok(t>=start&&t<start+34,k+' at '+t);
      }
      app.evaluate('resume();Port.tick(3);Port.render()');
      assert.equal(app.evaluate('quest.'+flag),true);
      assert.equal(app.evaluate('fieldSounds.length'),target.length);
      assert.equal(app.evaluate('errors.length'),0);
    });
  }
}
