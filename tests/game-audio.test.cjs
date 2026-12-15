'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
const { rate, score, synth, effectPlan } = require('../art-test/game-audio.js');

function browser(saved) {
  const files = [], sources = [], listeners = {};
  let context;
  class AudioContext {
    constructor() { context=this; this.currentTime=0; this.state='running'; this.destination={}; }
    suspend() { this.state='suspended'; return Promise.resolve(); }
    resume() { this.state='running'; return Promise.resolve(); }
    createGain() {
      return { gain:{ setTargetAtTime(v,time,tau){ this.value=v; this.time=time; this.tau=tau; } }, connect(){}, disconnect(){ this.disconnected=true; } };
    }
    createBuffer(channels, length, sampleRate) {
      assert.equal(channels, 1);
      assert.equal(sampleRate, rate);
      const data = new Float32Array(length);
      return { length, getChannelData:()=>data };
    }
    createBufferSource() {
      const source = { connect(bus){ this.bus=bus; }, disconnect(){ this.disconnected=true; }, start(at,offset=0){ this.offset=offset; }, stop(at){ this.stopped=true; this.stopAt=at; } };
      sources.push(source);
      return source;
    }
  }
  class Audio {
    constructor(path) { this.path=path; files.push(this); }
    play() { this.paused=false; return this.broken ? Promise.reject(Error('missing')) : Promise.resolve(); }
    pause() { this.paused=true; }
  }
  const c = {
    Math:Object.create(Math), Audio, window:{AudioContext}, scene:'temple', battle:null,
    document:{ hidden:false, addEventListener(type,fn){ listeners[type]=fn; } },
    localStorage:{ getItem:()=>saved, setItem(k,v){ assert.equal(k,'hells-bubbies-audio-v1'); saved=v; } }
  };
  c.Math.random = () => { throw Error('audio used the campaign RNG'); };
  vm.runInNewContext(fs.readFileSync(require.resolve('../art-test/game-audio.js'),'utf8'), c);
  const game = c.window.GameAudio;
  game.install();
  const unlock=()=>listeners.keydown({isTrusted:true});
  const advance=t=>{ context.currentTime+=t; game.tick(); };
  const hide=hidden=>{ c.document.hidden=hidden; listeners.visibilitychange(); };
  return { c, game, files, sources, unlock, advance, hide, saved:()=>saved };
}

test('music bridges the recorded opening and later scenes without doubling the outgoing volume',()=>{
  const {c,game,files,sources,unlock,advance}=browser();
  game.tick();
  assert.equal(game.status().ready,false);
  unlock();
  advance(.25);
  assert.equal(files[0].volume,.25);
  c.scene='western_star';
  advance(.1);
  assert.equal(files[0].volume,.25);
  advance(2048/rate);
  assert.ok(Math.abs(files[0].volume-.125)<1e-6);
  assert.ok(Math.abs(sources[0].bus.gain.value-.25)<1e-6);
  advance(.2);
  assert.equal(files[0].paused,true);
  assert.equal(sources[0].bus.gain.value,.5);
  c.scene='western_star_pezzack';
  advance(.1);
  assert.equal(sources.length,1,'a deck transition keeps the same phrase running');
  const plan=score('western_star');
  assert.deepEqual(sources[0].buffer.getChannelData(0),synth(plan.notes,plan.periodSamples));
  c.battle={kind:'ship'};
  advance(.05);
  c.scene='guapo_party_boat';
  c.battle=null;
  advance(.05);
  advance(.25);
  assert.ok(sources[0].stopped&&sources[1].stopped);
  assert.equal(sources.at(-1).buffer.getChannelData(0).length,score('guapo_party_boat').periodSamples);
});

test('an uncached field and march fill the playback channels without allocating extra loop copies',()=>{
  const {c,sources,unlock,advance}=browser();
  // Count allocations in the game only. The fake AudioContext owns its own channel data.
  const scratch=[];
  c.Float32Array=function(length){scratch.push(length);return new Float32Array(length);};
  c.scene='barrow_grove';
  unlock();
  c.battle={kind:'barrow_guardians'};
  advance(.25);
  for(const [i,cue] of ['woodland','combat-2'].entries()){
    const {notes,periodSamples}=score(cue);
    assert.deepEqual(sources[i].buffer.getChannelData(0),synth(notes,periodSamples),cue);
    assert.ok(!scratch.includes(periodSamples),'extra temporary channel for '+cue);
  }
  c.battle=null;
  advance(.25);
  assert.equal(sources[2].buffer,sources[0].buffer,'the field is still cached');
});

test('city streets share a clock and the covenant returns after the battle',()=>{
  const {c,sources,unlock,advance}=browser();
  const checkCue=cue=>assert.equal(sources.at(-1).buffer.getChannelData(0).length,score(cue).periodSamples);
  c.scene='egorian_square';
  unlock();
  checkCue('city');
  for(const scene of ['egorian_manor','egorian_court','egorian_forge']){
    c.scene=scene;
    advance(1);
    assert.equal(sources.length,1,'no restart between civic interiors');
  }
  c.scene='barrow_covenant';
  advance(1);
  checkCue('covenant');
  const ritual=sources.at(-1).buffer;
  c.battle={kind:'barrow_malix'};
  advance(1);
  checkCue('combat-judgment');
  c.battle=null;
  advance(1);
  assert.equal(sources.at(-1).buffer,ritual);
  c.scene='barleybridge_approach';
  advance(1);
  checkCue('ambient');
  c.scene='guapo_party_boat';
  advance(1);
  checkCue('guapo_party_boat');
});

test('visibility, muted startup, failed resume and effects reuse honor existing settings',async()=>{
  const {game,files,sources,unlock,advance,hide,saved}=browser(JSON.stringify({version:2,music:75,effects:25,muted:true}));
  unlock();
  advance(.25);
  assert.equal(files[0].volume,0);
  game.effect('hit');
  assert.equal(sources.length,0);
  game.change('muted');
  assert.equal(files[0].volume,.75);
  game.effect('hit');
  game.effect('hit');
  assert.equal(sources[0].buffer,sources[1].buffer);
  assert.deepEqual(sources[0].buffer.getChannelData(0),synth(effectPlan('hit')));
  assert.equal(sources[0].bus.gain.value,.25);
  hide(true);
  assert.equal(files[0].paused,true);
  game.effect('hit');
  assert.equal(sources.length,2);
  files[0].broken=true;
  hide(false);
  await new Promise(resolve=>setImmediate(resolve));
  advance(.05);
  advance(.25);
  assert.equal(game.status().failedCue,'temple');
  assert.equal(game.status().playing,true,'fallback resumes after playback failure');
  unlock();
  assert.equal(files.length,1,'ordinary input does not continually retry a broken Ogg');
  game.change('effects');
  assert.deepEqual(JSON.parse(saved()),{version:2,music:75,effects:50,muted:false});
});

test('night investigation keeps its phrase, even on quick street changes',()=>{
  const {c,sources,unlock,advance}=browser();
  c.scene='egorian_manor';
  unlock();
  advance(.3);
  const city=sources.at(-1).buffer;
  for(let visit=0;visit<3;visit++){
    c.scene='egorian_lantern_lane';
    advance(.04);
    const night=sources.at(-1);
    assert.equal(night.buffer.getChannelData(0).length,score('lantern').periodSamples);
    c.scene='egorian_guard_lane';
    advance(.04);
    assert.equal(sources.at(-1),night);
    c.scene='egorian_manor';
    advance(.04);
    assert.equal(sources.at(-1).buffer,city);
    advance(.25);
    assert.equal(sources.filter(v=>!v.stopped).length,1);
  }
  for(const [scene,cue] of [['egorian_lower_lane','lantern'],['egorian_discharge_square','covenant'],
    ['egorian_fountain','lantern'],['bathroom','cavern'],['ash_house','ambient']]){
    c.scene=scene;
    advance(.05);
    const {notes,periodSamples}=score(cue);
    assert.deepEqual(sources.at(-1).buffer.getChannelData(0),synth(notes,periodSamples));
  }
  advance(.25);
  assert.equal(sources.filter(v=>!v.stopped).length,1);
});

test('interrupted music releases on the audio clock before its nodes disconnect',()=>{
  const {c,sources,unlock,advance,hide}=browser();
  function checkRelease(voice){
    const gain=voice.bus.gain;
    assert.equal(gain.value,0);
    const release=voice.stopAt-gain.time;
    assert.ok(release>0 && release<=.025,'release fits inside one 30 Hz frame');
    assert.ok(Math.exp(-release/gain.tau)<.001,'below a thousandth of the outgoing amplitude');
    assert.ok(!voice.disconnected && !voice.bus.disconnected);
    voice.onended();
    assert.ok(voice.disconnected && voice.bus.disconnected);
  }
  c.scene='egorian_nicolo_lane';
  unlock();
  advance(.3);
  c.scene='egorian_feud_salon';
  advance(.02);
  advance(.05);
  assert.ok(sources[0].bus.gain.value>.25);
  c.scene='egorian_pale_graveyard';
  advance(.017);
  checkRelease(sources[0]);
  advance(.04);
  hide(true);
  checkRelease(sources[1]);
  hide(false);
  advance(.25);
  assert.equal(sources[2].bus.gain.value,.5);
  assert.ok(!sources[2].stopped);
  c.scene='guapo_party_boat';
  advance(.02);
  advance(.25);
  checkRelease(sources[2]);
  assert.ok(!sources[3].stopped);
});

test('page, alarm, portal and church sounds use the effects setting, respect mute and leave the score alone',()=>{
  const {c,game,sources,unlock,advance}=browser(JSON.stringify({version:2,music:50,effects:25,muted:true}));
  c.scene='arego_inferno_gate';
  unlock();
  advance(.25);
  const scoreVoice=sources[0],names=['page','gate-draw','gate-seal','fold','recall','glass','splinter','fire','alarm'];
  for(const kind of names)game.effect(kind);
  assert.equal(sources.length,1);
  game.change('muted');
  for(const kind of names){
    game.effect(kind);
    const voice=sources.at(-1);
    assert.deepEqual(voice.buffer.getChannelData(0),synth(effectPlan(kind)));
    assert.equal(voice.bus.gain.value,.25);
    assert.notEqual(voice.bus,scoreVoice.bus);
  }
  assert.equal(scoreVoice.bus.gain.value,.5);
  for(let n=0;n<4;n++)game.change('effects');
  assert.equal(game.settings().effects,0);
  for(const kind of names)game.effect(kind);
  assert.equal(sources.length,1+names.length);
});

test('one Remesiana loop follows the inland detour and the two watch melodies keep their samples',()=>{
  const {c,game,sources,unlock,advance}=browser();
  c.scene='remesiana_return';
  unlock();
  advance(.25);
  const port=sources[0];
  assert.equal(port.buffer.getChannelData(0).length,Math.round(rate*18.72));
  for(const scene of ['remesiana_rival_market','remesiana_return','remesiana']){
    c.scene=scene;
    advance(6.5);
    assert.equal(game.status().mode,scene);
    assert.equal(sources.length,1);
    assert.ok(!port.stopped);
  }
  for(const [location,cue] of [['gramel_gate','gate_watch'],['longacre_church','church_watch']]){
    c.scene=location;
    advance(.01);
    const plan=score(cue);
    assert.deepEqual(sources.at(-1).buffer.getChannelData(0),synth(plan.notes,plan.periodSamples));
    advance(.25);
  }
});

test('battle music rotates by encounter and runs through each loop without restarting',()=>{
  const {c,sources,unlock,advance}=browser();
  c.scene='court_upper';
  unlock();
  for(const [kind,cue] of [
    ['court_lower','combat-2'],['court_rhona','combat-3'],['church_sanctuary','combat-1'],
    ['court_lencia','combat-judgment'],['armory_heist','combat-3']
  ]){
    c.battle={kind};
    advance(.1);
    const voice=sources.at(-1),{notes,periodSamples}=score(cue);
    assert.equal(voice.loop,true);
    assert.deepEqual(voice.buffer.getChannelData(0),synth(notes,periodSamples));
    advance(2*periodSamples/rate);
    assert.equal(sources.at(-1),voice);
    assert.equal(voice.bus.gain.value,.5);
    c.battle=null;
    advance(.1);
    advance(.25);
    assert.ok(voice.stopped);
  }
});

test('a second giant duel keeps the audible march while remembering the cave position',()=>{
  const {c,game,sources,unlock,advance}=browser();
  c.scene='nidal_giant_lair';
  unlock();
  advance(.5);
  c.battle={kind:'tathlum_giant_duel'};
  advance(.5);
  const [cave,march]=sources;
  advance(5);
  c.battle=null;
  advance(1);
  const interlude=sources.at(-1);
  assert.equal(interlude.buffer,cave.buffer);
  assert.equal(Math.round(interlude.offset*rate),rate+4096);

  // A rapid confirm at the same spot starts the next duel one frame later.
  advance(512/rate);
  c.battle={kind:'tathlum_giant_duel'};
  advance(223/rate);
  const next=sources.at(-1);
  assert.equal(next.offset,0);
  assert.notEqual(next.buffer,march.buffer);
  assert.ok(interlude.stopped&&!march.stopped);
  assert.ok(march.bus.gain.value>.4);
  advance(2048/rate);
  assert.ok(march.bus.gain.value+next.bus.gain.value>.45);
  advance(.25);
  assert.ok(march.stopped);
  assert.equal(next.bus.gain.value,.5);
  for(let i=0;i<50;i++)game.tick();
  assert.equal(sources.length,4);

  c.battle=null;
  advance(2);
  const back=sources.at(-1);
  assert.equal(back.buffer,cave.buffer);
  assert.equal(Math.round(back.offset*rate),rate+4096+735+4096);
  advance(.25);
  assert.ok(next.stopped);
  assert.equal(back.bus.gain.value,.5);
});

test('field music resumes past the fade after battle and forgets a different destination',()=>{
  const {c,game,sources,unlock,advance,hide}=browser();
  c.scene='ilnius_shrine';
  unlock();
  const {periodSamples}=score('sanctuary');
  const field=sources[0].buffer;
  let frame=0;
  for(const duration of [periodSamples-1024,22050,periodSamples+5300]){
    c.battle={kind:'ilnius_archons'};
    advance(duration/rate);
    assert.equal(sources.at(-1).offset,0,'battle starts on the downbeat');
    advance(1);
    hide(true);
    hide(false);
    advance(30);
    c.scene='ilnius_inner_temple';
    c.battle=null;
    advance(.12);
    frame=(frame+duration+4096)%periodSamples;
    assert.equal(Math.round(sources.at(-1).offset*rate),frame);
    assert.equal(sources.at(-1).buffer,field,'reuse the field buffer across encounters');
  }
  c.battle={kind:'ilnius_paladin'};
  advance(.4);
  game.change('muted');
  c.scene='barleybridge_approach';
  c.battle=null;
  advance(.3);
  assert.equal(sources.at(-1).offset,0);
  assert.equal(sources.at(-1).bus.gain.value,0);
  game.change('muted');
  c.scene='ilnius_shrine';
  advance(.25);
  assert.equal(sources.at(-1).offset,0,'discard the previous field cursor');
});

test('Senara waits through the Chronicle, then resumes the field at its saved frame',()=>{
  for(const quick of [true,false]){
    const {c,game,sources,unlock,advance,hide}=browser();
    let quiet=false;
    c.scene='senara_graveyard';
    c.window.SenaraGraveyard={hush:()=>quiet};
    unlock();
    const field=sources[0].buffer;
    c.battle={kind:'senara_graveyard_angel'};
    advance(1);
    advance(1);
    const combat=sources.at(-1);
    c.battle=null;
    quiet=true;
    game.effect('leaves');
    advance(.01);
    const count=sources.length;
    assert.equal(game.status().playing,false);
    if(!quick){
      advance(.25);
      assert.ok(combat.stopped);
      game.change('muted');
      game.effect('leaves');
      hide(true);
      hide(false);
      advance(4);
      assert.equal(sources.length,count);
    }
    quiet=false;
    advance(.02);
    assert.equal(sources.length,count+1);
    assert.equal(sources.at(-1).buffer,field);
    assert.equal(Math.round(sources.at(-1).offset*rate),rate+4096);
    advance(.3);
    assert.equal(sources.at(-1).bus.gain.value,quick?.5:0);
    if(!quick)game.change('muted');
    assert.equal(sources.at(-1).bus.gain.value,.5);
  }
});

test('the Chronicle rest cannot silence another scene or bypass the effects volume',()=>{
  const {c,game,sources,unlock,advance}=browser(JSON.stringify({version:2,music:50,effects:0,muted:false}));
  c.scene='senara_graveyard';
  c.window.SenaraGraveyard={hush:()=>true};
  unlock();
  game.effect('leaves');
  game.effect('basin');
  advance(.25);
  assert.equal(sources.length,0);
  c.scene='senara_locked_quay';
  advance(.1);
  advance(.25);
  assert.equal(sources.length,1);
  assert.equal(sources[0].offset,0);
  assert.equal(sources[0].bus.gain.value,.5);
});

test('Longacre plays the town theme at the hospice and resumes the execution after battle',()=>{
  const {c,sources,unlock,advance}=browser();
  c.scene='rohalendi_hospice';
  unlock();
  const checkMusic=cue=>{
    const {notes,periodSamples}=score(cue);
    assert.deepEqual(sources.at(-1).buffer.getChannelData(0),synth(notes,periodSamples));
  };
  checkMusic('longacre_square');
  c.scene='escape_jail';
  advance(.5);
  checkMusic('escape_jail');
  c.scene='execution_square';
  advance(.5);
  checkMusic('execution_square');
  const square=sources.at(-1).buffer;
  c.battle={kind:'execution'};
  advance(7);
  c.battle=null;
  advance(2);
  assert.equal(sources.at(-1).buffer,square);
  assert.equal(Math.round(sources.at(-1).offset*rate),(7*rate+4096)%square.length);
});

test('the Wish borrows one sanctuary phrase in Vyre, then reuses the field on the road',()=>{
  const {c,sources,unlock,advance,hide}=browser();
  let started=false;
  c.window.VyreWish={wishStarted:()=>started};
  c.scene='vyre_wish_room';
  unlock();
  advance(.3);
  const field=sources[0];
  assert.equal(field.buffer.length,score('ambient').periodSamples);
  started=true;
  advance(.02);
  advance(.3);
  const bells=sources.at(-1);
  const plan=score('sanctuary'),expected=synth(plan.notes,plan.periodSamples);
  assert.equal(bells.buffer.length,expected.length);
  assert.ok(bells.buffer.getChannelData(0).every((v,i)=>v===expected[i]));
  assert.ok(field.stopped);
  hide(true);
  hide(false);
  advance(4);
  assert.equal(sources.length,2);
  c.scene='barrow_road';
  advance(.05);
  advance(.3);
  assert.ok(bells.stopped);
  assert.equal(sources.length,3);
  assert.equal(sources.at(-1).buffer,field.buffer);
});

test('rapid Menador cards start the Remesiana phrase once and release it for the orders',()=>{
  const {c,game,unlock,advance,hide,sources}=browser();
  let memory=false;
  c.scene='menador_pass';
  c.window.Menador={twinsStory:()=>memory};
  unlock();
  advance(.3);
  assert.equal(sources[0].buffer.length,score('pass').periodSamples);
  memory=true;
  advance(.025);
  advance(.025);
  hide(true);
  hide(false);
  advance(.025);
  const plan=score('remesiana');
  assert.equal(sources.length,2);
  assert.deepEqual(sources[1].buffer.getChannelData(0),synth(plan.notes,plan.periodSamples));
  c.scene='tathlum_orders';
  advance(.025);
  advance(.25);
  assert.equal(sources.length,3);
  assert.ok(sources[0].stopped&&sources[1].stopped);
  assert.equal(sources[2].buffer.length,score('city').periodSamples);
  assert.equal(sources[2].bus.gain.value,.5);
  assert.equal(game.status().mode,'tathlum_orders');
});

test('the two Egorian returns keep the city voice until the Night of the Pale',()=>{
  for(const hold of [.033,6]){
    const {c,unlock,advance,sources}=browser();
    c.quest={};
    c.scene='egorian_loan_strongroom';
    unlock();
    advance(.3);
    c.quest.sethicFinanceComplete=true;
    for(const scene of ['egorian_feud_salon','egorian_nicolo_lane']){
      c.scene=scene;
      advance(hold);
    }
    assert.equal(sources.length,1);
    assert.equal(sources[0].buffer.length,score('city').periodSamples);
    c.battle={kind:'nicolo_gray_men'};
    advance(.5);
    c.battle=null;
    advance(.2);
    const resumed=sources.at(-1);
    assert.equal(resumed.buffer,sources[0].buffer);
    assert.ok(resumed.offset>0);
    c.quest.nicoloRescueComplete=true;
    c.scene='egorian_feud_salon';
    advance(hold);
    assert.equal(sources.at(-1),resumed);
    c.scene='egorian_pale_graveyard';
    advance(.25);
    assert.equal(sources.at(-1).buffer.length,score('covenant').periodSamples);
    c.quest.paleBallComplete=true;
    c.scene='egorian_feud_salon';
    advance(.25);
    assert.equal(sources.at(-1).buffer.length,score('ambient').periodSamples);
  }
});

test('Westcrown reprises the harbor music after Hinji and retains the water under Brado',()=>{
  const {c,sources,unlock,advance,hide}=browser();
  c.scene='hinji_shipyard';
  unlock();
  advance(.25);
  assert.equal(sources[0].buffer.length,score('western_star').periodSamples);
  c.scene='westcrown_quay';
  advance(.033);
  hide(true);
  hide(false);
  advance(.25);
  const port=score('remesiana');
  assert.ok(port.notes.some(n=>n.type==='surf'));
  assert.equal(sources.length,2);
  assert.deepEqual(sources[1].buffer.getChannelData(0),synth(port.notes,port.periodSamples));
  c.scene='egorian_efisio_apartment';
  advance(.033);
  assert.equal(sources.at(-1).buffer.length,score('city').periodSamples);
});

test('the Tathlum plan recalls the Covenant only from the cards until the party boards',()=>{
  for(const hold of [.033,7]){
    const {c,sources,unlock,advance,hide}=browser();
    c.scene='barleybridge_approach';
    c.quest={barleybridgeReached:true};
    c.journeyOpen=true;
    unlock();
    advance(.3);
    c.journeyOpen=false;
    c.quest.barleybridgeScoutComplete=true;
    advance(.3);
    assert.equal(sources.length,1);
    assert.equal(sources[0].buffer.length,score('ambient').periodSamples);
    c.journeyOpen=true;
    for(let i=0;i<3;i++)advance(hold);
    assert.equal(sources.length,2);
    const plans=sources[1],cue=score('covenant');
    assert.deepEqual(plans.buffer.getChannelData(0),synth(cue.notes,cue.periodSamples));
    c.journeyOpen=false;
    c.quest.barleybridgePlanReviewed=true;
    hide(true);hide(false);
    advance(hold);
    assert.equal(sources.at(-1),plans,'keep one voice through the invitation');
    c.scene='guapo_party_boat';
    c.journeyOpen=true;
    advance(hold);
    advance(.24);
    assert.equal(sources.length,3);
    assert.ok(plans.stopped);
    assert.equal(sources.at(-1).buffer.length,score('guapo_party_boat').periodSamples);
    assert.equal(sources.at(-1).bus.gain.value,.5);
  }
});

test('turning a page is quieter than accepting a choice and still respects the dialog input guard',()=>{
  const source=fs.readFileSync(require.resolve('../art-test/chapter-engine.js'),'utf8');
  const finish=source.slice(source.indexOf('function finishDialog('),source.indexOf('function run(fn)'));
  for(const choice of [false,true]){
    const sounds=[],answers=[];
    let now=179;
    const context=vm.createContext({
      dialogOpen:true,dialogOpenedAt:0,performance:{now:()=>now},dialogResolve:n=>answers.push(n),
      GameAudio:{effect:key=>sounds.push(key)},keys:new Set(),canvas:{focus(){}},
      $:id=>({hidden:id==='close'&&choice})
    });
    vm.runInContext(finish,context);
    context.finishDialog();
    assert.deepEqual(sounds,[]);
    assert.deepEqual(answers,[]);
    now=180;
    context.finishDialog(choice?1:0);
    context.finishDialog();
    assert.deepEqual(sounds,[choice?'confirm':'page']);
    assert.deepEqual(answers,[choice?1:0]);
  }
  const page=synth(effectPlan('page')),confirm=synth(effectPlan('confirm'));
  const energy=samples=>samples.reduce((sum,x)=>sum+x*x,0);
  const ratio=energy(page)/energy(confirm);
  assert.ok(page.length/rate<.12&&ratio>.1&&ratio<.4);
});

test('low campfire and burning jail share one buffer with distinct entrances',()=>{
  const {game,unlock,sources,hide}=browser();
  unlock();
  game.effect('camp-embers');
  const camp=sources.at(-1);
  assert.equal(camp.offset,.18);
  assert.equal(camp.buffer.getChannelData(0)[camp.offset*rate],0);
  game.effect('embers');
  const jail=sources.at(-1);
  assert.equal(jail.offset,0);
  assert.equal(jail.buffer,camp.buffer);
  assert.deepEqual(jail.buffer.getChannelData(0),synth(effectPlan('embers')));
  const count=sources.length;
  hide(true);
  game.effect('camp-embers');
  hide(false);
  game.change('effects');
  assert.equal(game.settings().effects,0);
  game.effect('embers');
  assert.equal(sources.length,count);
});
