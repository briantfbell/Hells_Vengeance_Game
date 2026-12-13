'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
const {pcm,kinds}=require('../generate-audio.cjs');
const {effectPlan}=require('../../../art-test/game-audio.js');

function start(chapter,reduced){
  const primary=JSON.stringify(require('./fixtures/checkpoint-chapter'+chapter+'-v'+(chapter===3?6:8)+'.json'));
  const app=createSession({primary});
  app.evaluate('resume();reduce.matches='+reduced);
  app.evaluate(`Math.random=(()=>{let seed=48278;return()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646;};})();
    globalThis.contacts=[];
    const sound=GameAudio.effect;
    GameAudio.effect=key=>{
      const door=DebtsRumors.nativeStage().breach,beat=ChurchArc.nativeStage().breachBeat;
      if((door||beat)&&['splinter','glass','fire'].includes(key)){
        contacts.push([key,scene,beat?.kind||'doors',performance.now()-(door?.at??beat.start)]);
      }
      return sound(key);
    };`);
  return app;
}
const contacts=app=>JSON.parse(app.evaluate('JSON.stringify(contacts)'));
async function approach(){
  const app=start(3,false);
  await app.run(`(async()=>{
    await chapterInteract('lastStandRoad');await chapterInteract('lastDecree');await chapterFight('bolgart');
    for(const id of ['takePrisoners','jailCells','rileyQuestion','hospiceRoad','doctorTalk','churchRoad'])await chapterInteract(id);
    check(scene==='longacre_church_front'&&save(true),'at the locked church');
  })()`);
  return app;
}
test('church impacts use the same bounded samples in the browser and native build',()=>{
  for(const key of ['splinter','glass','pin']){
    assert.ok(kinds.includes(key));
    const file=fs.readFileSync(path.join(__dirname,'../dist/App/HellsVengeance/assets/sfx',key+'.wav'));
    assert.deepEqual(file,pcm(effectPlan(key)));
    assert.ok(file.length<30000&&file.subarray(44,44+4096).some(Boolean));
    assert.equal(file.readInt16LE(44),0);
    assert.equal(file.readInt16LE(file.length-2),0);
  }
});
test('door sound follows the first flying boards, waits through pause and cancels on reload',async()=>{
  const app=await approach();
  const begin=()=>app.run(`(async()=>{
    await walkNear('churchForceDoor');await key(4);await key(4);await key(4);
    await until(()=>DebtsRumors.nativeStage().breach?.epoch===epoch,'acid splash started');
  })()`);
  await begin();
  app.evaluate('Port.press(8);Port.release(8);Port.tick(2);Port.render()');
  assert.equal(app.evaluate('overlay?.kind'),'pause');
  assert.deepEqual(contacts(app),[]);
  app.evaluate('resume();Port.tick(2);Port.render()');
  await app.run('pause()');
  assert.deepEqual(contacts(app),[]);
  await begin();
  await app.run('chapterDismiss()');
  const [[key,scene,beat,when]]=contacts(app);
  assert.equal(contacts(app).length,1);
  assert.deepEqual([key,scene,beat],['splinter','longacre_church_front','doors']);
  assert.ok(when>=425&&when<460);
  assert.equal(app.evaluate('scene'),'longacre_church');
  app.evaluate('resume();Port.render()');
  assert.equal(contacts(app).length,1);
  assert.equal(app.evaluate('errors.length'),0);
});
test('reduced motion breaks the locked door once without the wind-up',async()=>{
  const app=await approach();
  app.evaluate('reduce.matches=true');
  await app.run("chapterInteract('churchForceDoor')");
  assert.deepEqual(contacts(app),[['splinter','longacre_church_front','doors',0]]);
  assert.equal(app.evaluate('scene'),'longacre_church');
});
for(const reduced of [false,true]){
  test('both windows, ignition and inner doors sound once per event, reduced motion '+reduced,async()=>{
    const app=start(6,reduced);
    await app.run(`(async()=>{
      for(const id of ['churchArcRoad','missingRemains','followChurchTracks','breachChurch','entryFight'])await chapterInteract(id);
      await chapterFight('church_entry');await chapterInteract('hallRoad');
      await chapterInteract('hallFight');await chapterFight('church_hall');
      await chapterInteract('sanctuaryRoad');await chapterInteract('kantariaWindow');
    })()`);
    assert.equal(app.evaluate("scene==='church_sanctuary'&&units.length===6&&errors.length===0"),true);
    assert.deepEqual(contacts(app),[
      ['glass','church_approach','glass',0],['fire','church_entry','fire',0],
      ['splinter','church_entry','innerDoors',0],['glass','church_flank','glass',0],
    ]);
    app.evaluate('resume();Port.tick(2);Port.render();Port.render()');
    assert.equal(contacts(app).length,4);
  });
}

for(const reduced of [false,true]){
  test('Kuribu pins Cimri once at contact without a damage sound, reduced motion '+reduced,async()=>{
    const app=start(6,reduced);
    app.evaluate(`const pinEffects=[],playEffect=GameAudio.effect;
      GameAudio.effect=key=>{
        const a=battle?.animation;
        if(key==='pin'||a?.actor.id==='kuribu'&&a.target.id==='cimri'){
          pinEffects.push([key,a?.actor.id,a?.target.id,performance.now()-a?.start]);
        }
        return playEffect(key);
      };`);
    await app.run('runChapterSevenChecks()');
    const events=JSON.parse(app.evaluate('JSON.stringify(pinEffects)'));
    assert.deepEqual(events.map(e=>e.slice(0,3)),reduced?[['pin','kuribu','cimri']]:
      [['bow-short','kuribu','cimri'],['pin','kuribu','cimri']]);
    const late=events.at(-1)[3]-(reduced?120:600)*.62;
    assert.ok(late>=0&&late<34,'contact within one 30 Hz frame');
  });
}
