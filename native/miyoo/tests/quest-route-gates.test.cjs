'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createSession } = require('../test-node.cjs');
const reserved = ['debtsRoad', 'movementRoad', 'feyReport', 'churchStandRoad', 'watchRoad'];
function start(name, chapter) {
  const primary = fs.readFileSync(path.join(__dirname, 'fixtures', name), 'utf8');
  const a = createSession({ primary });
  a.evaluate(`resume();let routeSeed=48271+${chapter};Math.random=()=>{routeSeed=routeSeed*16807%2147483647;return(routeSeed-1)/2147483646;};`);
  return a;
}
const read = (a, expression) => JSON.parse(a.evaluate(`JSON.stringify(${expression})`));
function gates(a, expected) {
  const before = a.evaluate('JSON.stringify(capture())');
  const filter = points => points.filter(id => reserved.includes(id));
  assert.deepEqual(filter(read(a, 'visiblePoints().map(p=>p.id)')), expected, 'only the original owning chapter exposes future Ash House routes');
  assert.deepEqual(filter(read(a, 'NativeQuestMarker.current().targets.map(p=>p.id)')), expected, 'active quest diamonds follow the same source gates');
  assert.deepEqual(reserved.filter(id => a.evaluate(`NativeQuestMarker.available({id:${JSON.stringify(id)}})`)), expected, 'defensive marker eligibility uses original chapter points');
  assert.equal(a.evaluate('JSON.stringify(capture())'), before, 'checking availability never changes progression or checkpoint fields');
}

test('actual Chapter Two arrival and first sermon return hide later Ash House actions and retain public-notice guidance', async () => {
  const a = start('checkpoint-v2.json', 2);
  a.context.assertAshArrival = () => {
    gates(a, []);
    assert.equal(a.evaluate('scene'), 'ash_house');
    assert.equal(a.evaluate('!!quest.reward'), false);
    assert.deepEqual(read(a, 'NativeQuestMarker.current().targets.map(p=>p.id)'), ['razelago']);
    assert.equal(a.evaluate("visiblePoints().some(p=>p.id==='lastReport'||p.id==='longacreRoad')"), false);
    assert.notEqual(a.evaluate('nearPoint()?.id'), 'debtsRoad', 'standing at the shared future dock trigger cannot show an inert A prompt');
  };
  a.evaluate(`const routeSnapshot=snapshot;snapshot=name=>{if(name==='ash-house')assertAshArrival();return routeSnapshot(name);};`);
  await a.run('runChapterTwoChecks()');
  await a.run("chapterInteract('chapterThree')");
  assert.equal(a.evaluate("visiblePoints().some(p=>p.id==='noticeDecree'||p.id==='tavernDecree')"), false, 'public notices await the actual sermon report');
  await a.run("chapterInteract('sermon')");
  await a.run("chapterInteract('ashReturn')");
  gates(a, []);
  assert.deepEqual(read(a, 'NativeQuestMarker.current().targets.map(p=>p.id)'), ['razelago']);
  await a.run("chapterInteract('razelago')");
  assert.equal(a.evaluate('quest.decreesIssued'), true);
  gates(a, []);
  assert.deepEqual(read(a, 'NativeQuestMarker.current().targets.map(p=>p.id)'), ['longacreRoad']);
  await a.run("walkNear('longacreRoad')");
  assert.equal(a.evaluate('nearPoint().id'), 'longacreRoad', 'the real return-to-square prompt wins over the unstarted dock route');
  await a.run('(async()=>{await key(4);await chapterDismiss();})()');
  assert.equal(a.evaluate('scene'), 'longacre_square');
  assert.deepEqual(read(a, 'NativeQuestMarker.current().targets.map(p=>p.id)'), ['noticeDecree']);
  await a.run("chapterInteract('noticeDecree')");
  assert.deepEqual(read(a, 'NativeQuestMarker.current().targets.map(p=>p.id)'), ['tavernDecree']);
  assert.equal(a.evaluate('errors.length'), 0);
});

test('all five reserved Ash House routes unlock through actual Chapters Four to Six and survive fresh saves', async () => {
  const a = start('checkpoint-chapter3-v6.json', 4);
  gates(a, []);
  await a.run('runChapterFourChecks()');
  gates(a, ['debtsRoad']);
  assert.equal(a.evaluate('save(true)'), true);
  const fresh = createSession({ primary: a.files().primary });
  fresh.evaluate('resume()');
  gates(fresh, ['debtsRoad']);
  await a.run('runChapterFiveChecks()');
  gates(a, ['movementRoad']);
  const stages = [];
  a.context.assertPoliticalGate = id => {
    const expected = { gateReturn: 'feyReport', feyReport: 'churchStandRoad', churchRestRoad: 'watchRoad' }[id];
    if (expected) { gates(a, [expected]); stages.push(expected); }
    if (id === 'watchRoad') gates(a, []);
  };
  a.evaluate('const routeInteract=chapterInteract;chapterInteract=async(id,pick)=>{await routeInteract(id,pick);assertPoliticalGate(id);};');
  await a.run('runChapterSixChecks()');
  assert.deepEqual(stages, ['feyReport', 'churchStandRoad', 'watchRoad']);
  assert.equal(a.evaluate('quest.chapter6Complete&&quest.guapoReturned&&errors.length===0'), true);
});

test('an early western gate posting points back to the missing square notices before Rhona',async()=>{
  const setup=start('checkpoint-chapter2-v5.json',3);
  await setup.run("(async()=>{for(const id of ['chapterThree','sermon','ashReturn','razelago','longacreRoad'])await chapterInteract(id);})()");
  const initial=setup.files().primary;
  for(const [first,missing] of [[null,'board and tavern'],['noticeDecree','Last Stand notice'],['tavernDecree','board notice']]){
    const a=createSession({primary:initial});
    a.evaluate('resume()');
    if(first)await a.run("chapterInteract('"+first+"')");
    await a.run("(async()=>{await chapterInteract('jailRoad');await chapterInteract('gateDecree');})()");
    const marker=()=>a.evaluate('NativeQuestMarker.current().targets[0]?.id');
    assert.equal(marker(),'jailReport');
    assert.ok(a.evaluate('objective()').includes(missing));
    assert.ok(a.evaluate('objective()').includes(first?'[2/4]':'[1/4]'));
    // The sheriff can still explain her orders if the player visits early.
    await a.run("chapterInteract('jailDecree')");
    assert.equal(a.evaluate('!!quest.rhonaDismissed'),false);
    a.evaluate('resume()');
    assert.equal(marker(),'jailReport');
    await a.run("chapterInteract('jailReport')");
    for(const id of ['noticeDecree','tavernDecree']){
      if(id===first)continue;
      assert.equal(marker(),id);
      await a.run("chapterInteract('"+id+"')");
    }
    assert.equal(marker(),'jailRoad');
    await a.run("chapterInteract('jailRoad')");
    assert.equal(marker(),'jailDecree');
    await a.run("chapterInteract('jailDecree')");
    assert.ok(a.evaluate('quest.rhonaDismissed&&quest.jailPosted'));
    assert.equal(marker(),'jailReport');
    await a.run("chapterInteract('jailReport')");
    assert.equal(a.evaluate('battle?.kind'),'deputies');
  }
});
