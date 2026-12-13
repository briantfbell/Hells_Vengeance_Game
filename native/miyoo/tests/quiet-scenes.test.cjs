'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
const {kinds,pcm}=require('../generate-audio.cjs');
const {effectPlan}=require('../../../art-test/game-audio.js');

test('the Silver Star alarm answers only the failed check and never repeats after a reload',async()=>{
  for(const reduced of [false,true])for(const result of ['fail','pass','cut']){
    const a=createSession();
    a.context.scenario=result;
    a.evaluate('reduce.matches='+reduced);
    await a.run(`(async()=>{
      initialize('freya');
      await dismiss();
      await chapterInteract('silver');
      Math.random=()=>scenario==='fail'?0:.999;
      if(scenario==='cut')await chapterInteract('rope',()=>0);
      else await chapterInteract('barkeep',()=>2);
      check(quest.bell===(scenario==='fail')&&quest.ropeCut===!quest.bell,'original branch');
      check(save(true),'shop saved');
      resume();
      await chapterInteract('barkeep',()=>2);
      await chapterInteract('rope');
      await chapterInteract('stairs');
      await chapterInteract('altar');
      check(battle?.kind==='temple'&&battle.enemies.length===(scenario==='fail'?4:2),'original defenders');
    })()`);
    assert.equal(a.soundEffects.filter(key=>key==='alarm').length,result==='fail'?1:0);
    assert.equal(a.evaluate('errors.length'),0);
  }
});

test('the alarm, graveyard gust and basin use the same bounded mono samples on both editions',()=>{
  for(const key of ['alarm','leaves','basin']){
    assert.ok(kinds.includes(key));
    const wav=fs.readFileSync(path.join(__dirname,'../dist/App/HellsVengeance/assets/sfx',key+'.wav'));
    assert.deepEqual(wav,pcm(effectPlan(key)));
    assert.ok(wav.length<30000&&wav.subarray(44,4140).some(Boolean));
    assert.equal(wav.readInt16LE(44),0);
    assert.equal(wav.readInt16LE(wav.length-2),0);
  }
});

test('one gust while the Chronicle is open, with normal music on dismiss, reset and reload',async()=>{
  const primary=JSON.stringify(require('./fixtures/checkpoint-chapter29-v31.json'));
  for(const reduced of [false,true]){
    const a=createSession({primary});
    a.evaluate('resume();reduce.matches='+reduced);
    await a.run(`(async()=>{
      for(const id of ['senaraSlipToGuild','senaraGuildBrief','senaraGraveRoad','senaraAngelFight'])
        await chapterInteract(id);
      const press=key;
      key=async b=>{
        if(SenaraGraveyard.hush()){
          check(dialog?.speakerId==='Chronicle','rest only with Chronicle');
          for(let i=0;i<12;i++){
            await pause();
            check(nativeMusicCue()==='senara-hush','wait for the player');
          }
        }
        await press(b);
      };
      await chapterFight('senara_graveyard_angel');
    })()`);
    assert.equal(a.soundEffects.filter(k=>k==='leaves').length,1);
    assert.equal(a.evaluate('nativeMusicCue()'),'ambient');
    assert.equal(a.evaluate('quest.senaraBalisseDefeated&&!quest.senaraAngelHeart'),true);
    a.evaluate('SenaraGraveyard.afterBattle([328,224])');
    assert.equal(a.evaluate('nativeMusicCue()'),'senara-hush');
    const count=a.soundEffects.length;
    a.evaluate('resume()');
    assert.equal(a.evaluate('nativeMusicCue()'),'ambient');
    assert.equal(a.evaluate('SenaraGraveyard.hush()'),false);
    assert.equal(a.soundEffects.length,count);
    assert.equal(a.evaluate('errors.length'),0);
  }
});

test('St Ilnius sounds the basin once when the head begins sinking, retaining the strike',async()=>{
  const primary=JSON.stringify(require('./fixtures/checkpoint-chapter64-v66.json'));
  for(const reduced of [false,true]){
    const a=createSession({primary});
    a.evaluate('resume();reduce.matches='+reduced);
    await a.run(`(async()=>{
      globalThis.contacts=[];
      const effect=GameAudio.effect;
      GameAudio.effect=k=>{
        const s=IlniusFountain.nativeStage().staging;
        if(s?.epoch===epoch && (k==='hit'||k==='basin'||k==='spell'))
          contacts.push([s.kind,k,s.duration,performance.now()-s.at]);
        effect(k);
      };
      for(const id of ['ilniusCutaway','ilniusMeetBruce','ilniusCross','ilniusWake'])await chapterInteract(id);
      globalThis.NativeIlniusOpeningHP=JSON.stringify(hp);
      if(battle.reveal)await key(4);
      await chapterDismiss();
      await chapterFight('ilnius_archons');
      for(const id of ['ilniusWard','ilniusEnterTemple','ilniusPaladin'])await chapterInteract(id);
      await chapterFight('ilnius_paladin');
      await chapterInteract('ilniusRite');
    })()`);
    const calls=JSON.parse(a.evaluate('JSON.stringify(contacts)'));
    assert.deepEqual(calls.map(r=>r.slice(0,2)),[['strike','hit'],['rite','basin']]);
    const [,,duration,at]=calls[1];
    assert.equal(duration,reduced?450:1900);
    assert.ok(at>=Math.round(duration*.52)&&at<=Math.round(duration*.52)+34);
    a.evaluate('resume()');
    assert.equal(a.evaluate('quest.ilniusDefiled'),true);
    assert.equal(a.soundEffects.filter(k=>k==='basin').length,1);
    assert.equal(a.evaluate('errors.length'),0);
  }
});

test('Vyre waits for the Wish, keeps the bells through a reload and leaves them in the room',async()=>{
  const primary=JSON.stringify(require('./fixtures/checkpoint-chapter55-v57.json'));
  for(const reduced of [false,true]){
    const a=createSession({primary});
    a.evaluate('resume();reduce.matches='+reduced);
    await a.run(`(async()=>{
      await chapterInteract('vyreWishDepart');
      await chapterInteract('vyreWishRequest');
      check(save(true)&&quest.vyreWishGranted&&!quest.vyreBobHealed,'granted Wish saved');
      await walkNear('vyreWishUse');
      await key(4);
      check(dialogOpen&&nativeMusicCue()==='ambient','the line still belongs to the field');
      await key(4);
      check(VyreWish.nativeStage().cast?.epoch===epoch&&!quest.vyreBobHealed,'before the rise');
      check(nativeMusicCue()==='sanctuary','the first sparks bring the bells');
      resume();
      check(nativeMusicCue()==='ambient','a cancelled cast does not survive resume');
      await chapterInteract('vyreWishUse');
      check(quest.vyreBobHealed&&nativeMusicCue()==='sanctuary','the light has faded');
      resume();
      check(quest.vyreBobHealed&&nativeMusicCue()==='sanctuary','resume before the reply');
      await chapterInteract('vyreWishHearBob');
      check(quest.vyreWishComplete&&nativeMusicCue()==='sanctuary','keep the phrase');
      await chapterInteract('barrowDepart');
      check(scene==='barrow_road'&&nativeMusicCue()==='ambient','the next journey');
    })()`);
    assert.equal(a.evaluate('errors.length'),0);
  }
});

test('Menador keeps the pass through the overlook and brings in the reed with the illustration',async()=>{
  const primary=JSON.stringify(require('./fixtures/checkpoint-chapter58-v60.json'));
  const app=createSession({primary});
  await app.run(`(async()=>{
    resume();
    await chapterInteract('menadorBrief');
    await chapterInteract('menadorDepart');
    await chapterInteract('menadorKeep');
    check(save(true)&&nativeMusicCue()==='pass','the overlook still has wind');
    await walkNear('menadorMeeting');
    await key(4);
    check(journey?.illustration&&!quest.menadorComplete&&nativeMusicCue()==='remesiana','the illustrated memory');
    resume();
    check(!journey&&!quest.menadorComplete&&nativeMusicCue()==='pass','an interrupted memory does not leak');
    await walkNear('menadorMeeting');
    await key(4);
    await key(4);
    check(journey?.page===1&&nativeMusicCue()==='remesiana','second illustrated page');
    await key(4);
    check(journey&&!journey.illustration&&quest.menadorComplete&&nativeMusicCue()==='remesiana','meeting date');
    await chapterDismiss();
    resume();
    check(quest.menadorComplete&&nativeMusicCue()==='remesiana','resume after the meeting');
    await chapterInteract('tathlumReturn');
    check(scene==='tathlum_orders'&&nativeMusicCue()==='city','the next journey');
  })()`);
  assert.equal(app.evaluate('errors.length'),0);
});
