'use strict';
const { test }=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'), os=require('node:os');
const { generate }=require('../generate-score.cjs');
const { opening, aliases, battleThemes, themes, rate, score, synth }=require('../../../art-test/game-audio.js');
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
  const pcmBytes=[];
  for(const name of names){
    const wav=fs.readFileSync(path.join(dest,name+'.wav'));
    const {notes,periodSamples}=score(name),samples=synth(notes,periodSamples);
    bytes+=wav.length;
    pcmBytes.push(wav.readUInt32LE(40));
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
  // The mixer briefly holds the incoming and outgoing WAVs during a switch.
  // No synthesized transition should require even one full opening temple track.
  pcmBytes.sort((a,b)=>b-a);
  const bossBytes=fs.statSync(path.join(dest,'combat-judgment.wav')).size;
  assert.ok(bytes-bossBytes<10*1024*1024,'keep the base score below 10 MiB');
  assert.ok(bossBytes<900*1024,'allow less than 900 KiB on disk for the climactic battles');
  assert.ok(pcmBytes[0]<1100*1024,'keep a single generated score below 1100 KiB');
  assert.ok(pcmBytes[0]+pcmBytes[1]<2*1024*1024,'keep two simultaneous generated scores below 2 MiB');
});

test('city, covenant, quiet exploration and the banquet answer have distinct arrangements',()=>{
  const city=score('city'),covenant=score('covenant'),ambient=score('ambient'),boat=score('guapo_party_boat');
  assert.equal(aliases.egorian_court,'city');
  assert.equal(aliases.barrow_covenant,'covenant');
  assert.equal(aliases.heist_aftermath,'covenant');
  assert.ok(city.notes.some(n=>n.type==='spinet'));
  assert.ok(covenant.notes.some(n=>n.type==='gust'));
  assert.equal(ambient.periodSamples,Math.round(rate*24.96));
  assert.equal(boat.periodSamples,Math.round(rate*22.08));
  const answer=boat.notes.filter(n=>n.type==='pipe');
  assert.equal(answer[0].when,24*boat.step);
  assert.ok(answer[0].midi<boat.notes.find(n=>n.type==='reed').midi);
});

test('steady oscillators match direct sine evaluation for complete pitched notes',()=>{
  for(const type of ['spinet','pipe','horn','viol','pad','bell','reed','pluck']){
    const notes=[{type,midi:64,when:0,duration:4,gain:.25}];
    const reference=synth(notes),steady=synth(notes,reference.length);
    let maxError=0;
    for(let i=0;i<reference.length;i++)maxError=Math.max(maxError,Math.abs(steady[i]-reference[i]));
    assert.ok(maxError<1e-6,type+' max error '+maxError);
  }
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

test('shared watch cues keep the original phrases while Remesiana gets three sections',()=>{
  const {installAssets}=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/provenance.json'),'utf8'));
  for(const [area,cue,melody] of [
    ['longacre_church','church_watch',[40,47,52,55,52,48,47,43]],
    ['gramel_gate','gate_watch',[40,43,47,42,40,38,43,47]]
  ]){
    assert.equal(aliases[area],cue);
    assert.deepEqual(score(area),score(cue));
    assert.deepEqual(score(cue).notes.filter(n=>n.type==='pluck').map(n=>n.midi),melody);
    assert.ok(installAssets.includes(cue+'.wav'));
    assert.ok(!installAssets.includes(area+'.wav'));
  }
  const port=score('remesiana'),section=8*port.step;
  assert.equal(port.periodSamples,Math.round(rate*18.72));
  const first=port.notes.filter(n=>n.type==='pluck'&&n.when<section);
  assert.deepEqual(first.map(n=>n.midi),[50,57,60,62,57,55,53,57]);
  assert.ok(port.notes.some(n=>n.type==='pipe'&&n.when>=section&&n.when<2*section));
  assert.ok(port.notes.some(n=>n.type==='reed'&&n.when>=2*section));
  assert.ok(port.notes.some(n=>n.type==='surf'));
});

test('the two watches keep their length and take different rhythms at the gate and the church',()=>{
  const church=score('church_watch'),gate=score('gate_watch');
  const part=(track,type)=>track.notes.filter(n=>n.type===type);
  const beatTimes=track=>part(track,'pluck').map(n=>n.when);
  for(const track of [church,gate]){
    assert.equal(track.periodSamples,Math.round(rate*6.24));
    assert.ok(beatTimes(track).some((time,i)=>Math.abs(time-i*track.step)>.1));
  }
  assert.notDeepEqual(beatTimes(church),beatTimes(gate));
  assert.ok(part(gate,'reed').length&&part(gate,'horn').length);
  const pipes=part(church,'pipe'),bells=part(church,'bell');
  const high=pipes.reduce((a,b)=>a.midi>b.midi?a:b);
  const answer=bells.find(n=>n.when>high.when&&n.when<high.when+high.duration);
  assert.ok(answer&&answer.when-high.when>.4,'let the high pipe speak before the bell answers');
  assert.ok(answer.gain<high.gain);
});

test('the cavern pipe and reed keep the bass and ring smoothly into the next phrase',()=>{
  const {notes,step,periodSamples}=score('cavern');
  assert.equal(periodSamples,Math.round(rate*12.48));
  const part=type=>notes.filter(n=>n.type===type);
  assert.deepEqual(part('pluck').map(n=>n.midi),[38,45,50,53,50,48,43,45,38,45,51,50,46,45,43,39]);
  assert.ok(part('pipe').some(n=>n.when<step*8));
  assert.ok(part('reed').length&&part('reed').every(n=>n.when>step*8));
  assert.ok(part('bell').length&&part('bell').every(n=>!n.slide),'pitched drops without rising chirps');
  assert.ok(part('pipe').some(n=>n.when+n.duration>periodSamples/rate),'late reflection');

  // Compare the join with two consecutive phrases played straight through.
  const loop=synth(notes,periodSamples);
  const again=notes.map(n=>({...n,when:(Math.round(n.when*rate)+periodSamples)/rate}));
  const straight=synth([...notes,...again]);
  let error=0;
  for(let i=periodSamples-1024;i<periodSamples+1024;i++)
    error=Math.max(error,Math.abs(straight[i]-loop[i%periodSamples]));
  assert.ok(error<1e-6,'loop seam '+error);
});

test('first battle march keeps its bass opening and high reply over four different bars',()=>{
  const {notes,step,periodSamples}=score('combat-1');
  assert.equal(step,.32);
  assert.equal(periodSamples,Math.round(rate*10.24));
  const bass=notes.filter(n=>n.type==='pluck');
  const bars=Array.from({length:4},(_,i)=>bass.filter(n=>Math.floor(n.when/(8*step))===i).map(n=>n.midi));
  assert.deepEqual(bars[0],[45,45,52,48,47,47,50,43]);
  assert.equal(new Set(bars.map(bar=>bar.join())).size,4);
  const call=notes.filter(n=>n.type==='horn');
  const reply=notes.filter(n=>n.type==='reed'&&n.midi>64);
  assert.deepEqual(reply.map(n=>n.midi),[69,76,71,74,69,76,71]);
  assert.ok(call.length&&call.every(n=>n.when+n.duration<reply[0].when));
  assert.ok(bass.at(-1).when+bass.at(-1).duration>periodSamples/rate);
});

test('second battle march retains its opening bass and answers with a higher phrase',()=>{
  const {notes,periodSamples,step}=score('combat-2');
  assert.equal(periodSamples,Math.round(rate*10.24));
  assert.equal(step,.32);
  const bass=notes.filter(n=>n.type==='pluck');
  const bars=Array.from({length:4},(_,i)=>bass.filter(n=>Math.floor(n.when/(8*step))===i).map(n=>n.midi));
  assert.deepEqual(bars[0],[43,50,46,53,45,52,47,50]);
  assert.equal(new Set(bars.map(bar=>bar.join())).size,4);
  const call=notes.filter(n=>n.type==='horn'&&n.when<16*step);
  const answer=notes.filter(n=>n.type==='spinet'&&n.when>=16*step);
  assert.ok(call.length&&answer.length);
  assert.ok(Math.max(...answer.map(n=>n.midi))>Math.max(...call.map(n=>n.midi)));
  assert.ok(answer.at(-1).when+answer.at(-1).duration>periodSamples/rate,'pickup rings over the downbeat');
});

test('third battle theme develops the original bass in four bars at the same tempo',()=>{
  const {notes,step,periodSamples}=score('combat-3');
  assert.equal(step,.32);
  assert.equal(periodSamples,Math.round(rate*10.24));
  const bars=Array.from({length:4},(_,i)=>notes.filter(n=>n.type==='pluck'&&Math.floor(n.when/(8*step))===i).map(n=>n.midi));
  assert.deepEqual(bars[0],[40,47,43,50,42,49,45,52]);
  assert.equal(new Set(bars.map(bar=>bar.join())).size,4);
  assert.ok(notes.some(n=>n.type==='pipe'&&n.when<16*step));
  assert.equal(notes.find(n=>n.type==='reed').when,16*step);
  assert.ok(notes.some(n=>n.type==='reed'&&n.when===31*step),'pickup into the next loop');
});

test('the Angel Knight helm connects the sermon, empty cell and execution',()=>{
  const town=score('longacre_square'),jail=score('escape_jail'),dusk=score('execution_square');
  const pitches=(plan,type)=>plan.notes.filter(n=>n.type===type).map(n=>n.midi);
  assert.equal(town.periodSamples,Math.round(rate*12.48));
  assert.equal(town.periodSamples,jail.periodSamples+dusk.periodSamples);
  assert.deepEqual(pitches(town,'pluck'),[43,50,55,53,50,48,46,50,48,52,55,59,55,52,50,52]);
  assert.deepEqual(pitches(jail,'pluck'),[38,45,41,48,40,47,42,45]);
  assert.deepEqual(pitches(dusk,'pluck'),[36,43,40,47,38,45,41,43]);
  const call=pitches(town,'pipe').slice(0,4);
  assert.deepEqual(call,[67,69,70,74]);
  assert.deepEqual(pitches(jail,'reed').slice(0,3),call.slice(0,3).map(p=>p-5));
  assert.notEqual(pitches(jail,'reed')[3],call[3]-5,'the alarm cuts the call short');
  assert.deepEqual(pitches(dusk,'horn').slice(0,4),call.map(p=>p-7));
  assert.ok(town.notes.some(n=>n.type==='reed'&&n.when>=8*town.step));
  assert.equal(aliases.rohalendi_hospice,'longacre_square');
  const {installAssets}=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/provenance.json'),'utf8'));
  assert.ok(installAssets.includes('longacre_square.wav'));
  assert.ok(!installAssets.includes('rohalendi_hospice.wav'));
});

test('the Judgment call answers Longacre in nine battles and ordinary marches keep their place',()=>{
  const app=createSession();
  app.evaluate("mode='game';briefingOpen=false;battle=null");
  const selected=kind=>app.evaluate('battle={kind:'+JSON.stringify(kind)+'};nativeMusicCue()');
  assert.equal(selected('church_sanctuary'),'combat-2');
  const bosses=['church_allamar','court_lencia','disruption_angel','fastness_summit',
    'senara_graveyard_angel','arego_fex_rematch','barrow_malix','dinyar_parnoneryx','ilnius_archons'];
  assert.deepEqual(Object.keys(battleThemes),bosses);
  for(const kind of bosses){
    assert.equal(selected(kind),'combat-judgment');
    assert.equal(app.evaluate('nativeMusicCue()'),battleThemes[kind]);
  }
  assert.equal(selected('ilnius_paladin'),'combat-3');
  const plan=score('combat-judgment'), town=score('longacre_square');
  const call=town.notes.filter(n=>n.type==='pipe').slice(0,4).map(n=>n.midi-5);
  assert.deepEqual(plan.notes.filter(n=>n.type==='horn'&&n.midi>=62).slice(0,4).map(n=>n.midi),call);
  assert.equal(plan.periodSamples,Math.round(rate*19.2));
  assert.ok(plan.notes.some(n=>n.type==='pipe'&&n.when>9.6));
});

test('the low Judgment pickup wraps into the last 36 ms of the loop',()=>{
  const {notes,periodSamples}=score('combat-judgment');
  const pad=notes.find(n=>n.when<0);
  assert.equal(pad.type,'pad');
  const fromPickup=synth([pad],periodSamples);
  const wrapped=synth([{...pad,when:pad.when+periodSamples/rate}],periodSamples);
  assert.ok(fromPickup.subarray(-794).some(sample=>sample!==0));
  assert.deepEqual(fromPickup,wrapped);
});
