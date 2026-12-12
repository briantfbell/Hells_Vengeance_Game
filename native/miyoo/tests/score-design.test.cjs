'use strict';
const { test }=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'), os=require('node:os');
const { generate }=require('../generate-score.cjs');
const { opening, aliases, themes, rate, score, synth }=require('../../../art-test/game-audio.js');
const { createSession }=require('../test-node.cjs');
const root=path.resolve(__dirname,'../../..');

test('a clean native build creates its score and manifest with exact, bounded browser loops',t=>{
  const tempRoot=path.resolve(os.tmpdir());
  const tmp=fs.mkdtempSync(path.join(tempRoot,'hv-score-'));
  t.after(()=>{
    assert.equal(path.dirname(path.resolve(tmp)),tempRoot);
    fs.rmSync(tmp,{recursive:true,force:true});
  });
  const dest=path.join(tmp,'dist/App/HellsVengeance/assets'),out=path.join(tmp,'build');
  const names=generate(root,dest,out);
  assert.deepEqual(names,Object.keys(themes));
  const manifest=fs.readFileSync(path.join(out,'music-manifest.h'),'utf8');
  for(const cue of [...opening,...names])assert.ok(manifest.includes(JSON.stringify(cue)));
  let bytes=0;
  for(const name of names){
    const wav=fs.readFileSync(path.join(dest,name+'.wav'));
    const {notes,periodSamples}=score(name),samples=synth(notes,periodSamples);
    bytes+=wav.length;
    assert.equal(wav.readUInt32LE(24),rate);
    assert.equal(wav.readUInt32LE(40),periodSamples*2);
    let energy=0,peak=0;
    for(let i=0;i<periodSamples;i++){
      const n=wav.readInt16LE(44+2*i);
      energy+=n*n;
      peak=Math.max(peak,Math.abs(n));
      if(i%251===0)assert.equal(n,Math.round(samples[i]*32767)||0);
    }
    const rmsDB=10*Math.log10(energy/periodSamples/(32767**2));
    assert.ok(rmsDB>-24&&rmsDB< -17,name+' level '+rmsDB);
    assert.ok(peak<16384,name+' needs mix headroom');
    assert.ok(Math.abs(samples.at(-1)-samples[0])<.018,name+' loop boundary');
  }
  assert.ok(bytes<7*1024*1024,'keep native score storage bounded');
});

test('native scene lookup shares area themes and gives battles and El Guapo their own music',()=>{
  const app=createSession(), maps=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/assets.json'),'utf8')).maps;
  app.evaluate("mode='game';briefingOpen=false;battle=null");
  for(const [scene,cue] of Object.entries(aliases)){
    assert.ok(maps[scene],scene+' exists');
    assert.ok(themes[cue]);
    assert.equal(app.evaluate('scene='+JSON.stringify(scene)+';nativeMusicCue()'),cue);
  }
  assert.equal(app.evaluate("scene='guapo_party_boat';nativeMusicCue()"),'guapo_party_boat');
  assert.equal(app.evaluate("battle={kind:'temple'};nativeMusicCue()"),'silver-star-battle');
  assert.equal(app.evaluate("battle={kind:'other'};nativeMusicCue()"),'combat-2');
  assert.equal(app.evaluate("nativeMusicCue()"),'combat-2');
  assert.equal(app.evaluate("battle={kind:'other'};nativeMusicCue()"),'combat-3');
});
