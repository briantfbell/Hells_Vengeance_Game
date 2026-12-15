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
  let bytes=0;
  for(const kind of kinds){
    const wav = fs.readFileSync(path.join(__dirname,'../dist/App/HellsVengeance/assets/sfx',kind+'.wav'));
    bytes+=wav.length;
    assert.deepEqual(wav,pcm(plans[kind]));
    assert.ok(wav.subarray(44,44+4096).some(Boolean),kind+' starts within the SDL self-test buffer');
  }
  assert.ok(bytes<1024*1024,'the full effect bank stays below 1 MiB including headers');
});

test('ordinary dice settle before the result and keep attack and damage distinct',async()=>{
  const plans=effectPlans(path.resolve(__dirname,'../../..'));
  const seconds=kind=>(pcm(plans[kind]).length-44)/44100;
  assert.ok(seconds('dice-short')<.08);
  assert.ok(seconds('dice-pool')<=.26);
  assert.notDeepEqual(pcm(plans['dice-pool']),pcm(plans.dice));

  for(const quickDice of ['false','true']){
    const app=createSession({primary,quickDice});
    app.evaluate(`resume();startBattle(1,false);battle.pendingInit=false;
      battle.order=units.map((u,index)=>({side:'party',index}));`);
    for(const reduced of [false,true]){
      app.evaluate('reduce.matches='+reduced);
      const before=app.soundEffects.length;
      await app.run("rollDice('Attack',20)");
      await app.run("damage([2,6,0],'Damage')");
      await app.run("storyRoll('Fixed',17,2,'Story')");
      assert.deepEqual(app.soundEffects.slice(before),[
        reduced||quickDice==='true'?'dice-short':'dice','dice-result',
        reduced?'dice-short':'dice-pool','dice-result',
        'dice','dice-result'
      ]);
    }
    assert.equal(app.evaluate('errors.length'),0);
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
  assert.deepEqual(await sounds('key(4)'),['brace']);
  assert.equal(app.evaluate('errors.length'),0);
});

test('Viggo and the Church support actions land at contact, without phantom damage at one HP',async()=>{
  const app=createSession();
  await app.run("(async()=>{initialize('freya');await dismiss();setScene('temple',312,120);startBattle(1,false);})()");
  const index=app.soundEffects.length;
  await app.run('templeStoryStrike()');
  assert.deepEqual(app.soundEffects.slice(index),['dice','dice-result','swing','hit']);
  assert.equal(app.evaluate('hp.jamal===0 && quest.templeWound'),true);

  const church=createSession({primary:JSON.stringify(require('./fixtures/checkpoint-chapter6-v8.json'))});
  church.evaluate(`resume();hp.freya=4;
    battle={kind:'church_hall',round:1,enemies:[{id:'church_acolyte',name:'Acolyte',hp:3,max:18}],busy:false};`);
  const before=church.soundEffects.length;
  await church.run('ChurchArc.support()');
  assert.deepEqual(church.soundEffects.slice(before),['bow-short','hit','swing','hit']);
  assert.equal(church.evaluate('hp.freya===1 && battle.enemies[0].hp===1'),true);
  const next=church.soundEffects.length;
  await church.run('ChurchArc.support()');
  assert.deepEqual(church.soundEffects.slice(next),['swing']);
});

test('Fex lands one impact for two fallen allies, then the devil only sounds a hit if Reese loses HP',async()=>{
  for(const reduced of [false,true]){
    const app=createSession({primary:JSON.stringify(require('./fixtures/checkpoint-chapter32-v34.json'))});
    app.evaluate('resume();reduce.matches='+reduced);
    await app.run(`(async()=>{
      await chapterInteract('aregoFexAmbush');
      await chooseAction('special');
      await chooseAction('special');
    })()`);
    assert.equal(app.soundEffects.at(-1),'cloud');
    assert.equal(app.soundEffects.filter(k=>k==='cloud').length,1);
    app.evaluate('hp.reese='+(reduced?1:13));
    const index=app.soundEffects.length;
    await app.run("chooseAction('special')");
    assert.deepEqual(app.soundEffects.slice(index),reduced
      ? ['dominate','confuse','spark-hit'] : ['dominate','confuse','chain','spark-hit','rush','hit']);
    assert.equal(app.evaluate('hp.jason===0 && hp.draymus===0 && hp.reese===1 && battle.ambushStage===3'),true);
  }
});

test('Malix lands one fatal spell at the story marker, even after a pause',async()=>{
  const app=createSession({primary:JSON.stringify(require('./fixtures/checkpoint-chapter57-v59.json'))});
  app.evaluate('resume()');
  await app.run(`(async()=>{
    await chapterInteract('covenantArrive');
    await chapterInteract('covenantParley');
    await chapterInteract('covenantBattle');
    await key(4);
    await until(()=>battle.animation?.type==='arcaneBolt','Malix casts');
  })()`);
  assert.equal(app.soundEffects.at(-1),'bolt');
  const index=app.soundEffects.length;
  app.evaluate('Port.press(8);Port.release(8);Port.tick(3)');
  assert.equal(app.evaluate("overlay?.kind==='pause'&&!battle.covenantJasonKilled"),true);
  assert.ok(!app.soundEffects.slice(index).some(kind=>kind.endsWith('hit')));
  app.evaluate('Port.press(5);Port.release(5)');
  await app.run("until(()=>battle.covenantJasonKilled,'Malix contact')");
  assert.equal(app.evaluate("hp.jason===0 && battle.animation.type==='arcaneBolt' && actionPhase()>=.62"),true);
  assert.equal(app.soundEffects.at(-1),'spark-hit');
  await app.run("until(()=>!battle.animation,'Malix recovery')");
  assert.equal(app.soundEffects.slice(index).filter(kind=>kind.endsWith('hit')).length,1);
});

test('consecutive party hits sound once per contact at both motion settings',async()=>{
  for(const reduced of [false,true]){
    const app=createSession({primary});
    app.evaluate(`resume();reduce.matches=`+reduced+`;
      startBattle(1,false);battle.pendingInit=false;
      battle.enemies[0].hp=battle.enemies[0].max=200;
      battle.order=units.map((u,index)=>({side:'party',index}));
      Math.random=()=>.999;`);
    for(const [id,cue] of [
      ['freya','sweep-hit'],['jamal','point-hit'],['jason','hammer-hit'],
      ['draymus','point-hit'],['guapo','point-hit']
    ]){
      assert.equal(app.evaluate('activeUnit().id'),id);
      const before=app.soundEffects.length;
      await app.run("performActionImpl('attack')");
      const sounds=app.soundEffects.slice(before).filter(name=>!name.startsWith('dice'));
      const windup=id==='jamal'?'flourish':id==='jason'?'rush':'swing';
      assert.deepEqual(sounds,reduced?[cue]:[windup,cue]);
    }
    assert.equal(app.evaluate('errors.length'),0);
  }
});

test('Shocking Grasp releases with the Spectral Hand and leaves Chill Touch and contact separate',async()=>{
  const plans=effectPlans(path.resolve(__dirname,'../../..'));
  const shock=pcm(plans.shock);
  assert.notDeepEqual(shock,pcm(plans.chill));
  assert.ok((shock.length-44)/44100<.62*.78,'arc clears the full-motion impact');
  for(const reduced of [false,true]){
    const app=createSession({primary});
    app.evaluate(`resume();reduce.matches=`+reduced+`;startBattle(1,false);battle.pendingInit=false;
      globalThis.spellEvents=[];
      const emitSpell=GameAudio.effect;
      GameAudio.effect=kind=>{
        spellEvents.push([kind,performance.now()-battle.animation.start]);
        emitSpell(kind);
      };`);
    for(const [kind,cue,contact] of [['armory_heist','shock','spark-hit'],['temple','chill','frost-hit']]){
      for(const hit of [true,false]){
        app.evaluate('battle.kind='+JSON.stringify(kind)+';spellEvents=[]');
        await app.run(`animateAction(units.find(u=>u.id==='draymus'),battle.enemies[0],'special',`+
          hit+','+(hit?"()=>hitTarget(battle.animation.actor,battle.animation.target,1,'special')":"null")+')');
        const events=JSON.parse(app.evaluate('JSON.stringify(spellEvents)'));
        const release=!reduced;
        assert.deepEqual(events.map(e=>e[0]),[...(release?[cue]:[]),hit?contact:'miss-tail']);
        if(release)assert.equal(events[0][1],0);
        const impact=(reduced?120:780)*.62;
        assert.ok(events.at(-1)[1]>=impact&&events.at(-1)[1]<impact+34);
      }
    }
  }
});

test('enemy magic, claws, and blocked blows use one contact, with no false impacts on a dodge',async()=>{
  for(const reduced of [false,true]){
    const app=createSession({primary});
    app.evaluate('resume();reduce.matches='+reduced+';startBattle(1,false);battle.pendingInit=false;');
    for(const [move,effect,cast,impact,guard=false] of [
      ['Arcane bolt','arcaneBolt','bolt','spark-hit'],
      ['Breath','parnoneryx_breath','kindle','inferno-hit'],
      ['Radiant flame','balisse_flame','hallow','banish'],
      ['Claw',null,'rush','maul-hit'],
      ['Claw',null,'rush','brace',true]
    ]){
      for(const hit of [true,false]){
        const intent={move,effect,extra:0,target:'freya',physical:!effect};
        app.evaluate("hp.freya=100;units.find(u=>u.id==='freya').guard="+guard+
          ";Math.random=()=>"+(hit?'.999':'0')+
          ";battle.round++;battle.enemies[0].intent="+JSON.stringify(intent));
        const start=app.soundEffects.length;
        await app.run("enemyStrike(battle.enemies[0],epoch)");
        const sounds=app.soundEffects.slice(start).filter(name=>!name.startsWith('dice'));
        assert.deepEqual(sounds,[...(reduced?[]:[cast]),hit?impact:'miss-tail'],move);
        assert.equal(app.evaluate("hp.freya<100"),hit);
      }
    }
  }
});
