'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { createSession } = require('../test-node.cjs');
async function start() {
  const app = createSession();
  await app.run("(async()=>{initialize('freya');await dismiss();})()");
  return app;
}

test('D-pad ignores unseen responses, selects visible responses, and preserves body and option back navigation', async () => {
  const app = await start(), state = app.evaluate('JSON.stringify(capture())');
  app.soundEffects.length=0;
  app.evaluate("globalThis.qaAnswer=null;say('corrine',Array(70).fill('Read every question detail.').join(' '),['Leave the question.',Array(28).fill('Keep every answer detail.').join(' ')]).then(value=>qaAnswer=value)");
  await app.run(`(async()=>{
    const current=dialog;
    for(const direction of [0,1,2,3])await key(direction);
    check(!current.choosing&&current.page===0&&current.choice===0,'D-pad cannot select an unseen response');
    await key(4);check(current.page===1,'A reads the next question page');
    await key(1);check(current.choice===0&&current.page===1,'question reading does not change a hidden response');
    await key(5);check(current.page===0&&current.choice===0,'B returns to the previous body page');
    await selectDialogueResponse(1);
    check(current.choosing&&current.choice===1&&current.choicePage===0,'visible response changes through D-pad');
    await key(4);check(current.choicePage===1&&qaAnswer===null,'reading a long response does not confirm it');
    await key(5);check(current.choosing&&current.choicePage===0,'B revisits an option page');
    await key(5);check(!current.choosing&&current.choice===1,'B returns from visible responses to the question');
    await key(0);check(current.choice===1,'hidden responses remain unchanged after returning to body reading');
    await key(4);check(current.choosing&&current.choice===1&&current.choicePage===0,'A restores the chosen visible response');
    for(let i=0;i<100&&dialog===current;i++)await key(4);
    check(dialog===null&&qaAnswer===1,'A confirms the displayed response after its final page');
  })()`);
  assert.deepEqual(app.soundEffects.filter(s=>s!=='page'&&s!=='back'),['confirm']);
  assert.equal(app.soundEffects.at(-1),'confirm','only accepting the response gets the full chime');
  assert.equal(app.evaluate('JSON.stringify(capture())'), state);
  assert.equal(app.evaluate('errors.length'), 0);
});

test('one SDL poll cannot bypass the final page of Corrine’s opening instructions',async()=>{
  const app=createSession();
  await app.run("(async()=>{initialize('freya');for(let n=0;n<30&&!dialog?.speaker.includes('Corrine');n++)await key(4);})()");
  const tap=b=>app.evaluate('Port.press('+b+');Port.release('+b+')');
  const frame=()=>app.evaluate('Port.tick(.12);Port.render()');
  frame();assert.equal(app.evaluate("dialog?.speaker.includes('Corrine')&&dialog.page===0"),true);
  app.soundEffects.length=0;
  tap(4);tap(4);tap(4);
  assert.equal(app.evaluate('dialog?.page'),1);
  assert.deepEqual(app.soundEffects,['page']);
  frame();
  assert.ok(app.drawing().some(d=>d.op==='text'&&d.args[2].includes('Carry out the operation quietly.')));
  tap(4);
  await app.run("until(()=>dialog?.speaker==='Freya','reply after the displayed briefing')");
  assert.equal(app.evaluate('errors.length'),0);
});

test('an illustrated journey turns once per frame in either direction and survives Pause',async()=>{
  const app=await start();
  app.evaluate("globalThis.qaDone=false;journeyCard('Kintargo',Array(110).fill('word').join(' '),()=>{},'transition-kintargo-safehouse-v1.png').then(()=>qaDone=true)");
  const tap=(...keys)=>{for(const b of keys)app.evaluate('Port.press('+b+');Port.release('+b+')');};
  const frame=()=>app.evaluate('Port.tick(.35);Port.render()');
  app.soundEffects.length=0;
  frame();tap(4,4);assert.equal(app.evaluate('journey.page'),1);
  assert.deepEqual(app.soundEffects,['page']);
  frame();tap(4);assert.equal(app.evaluate('journey.page'),2);
  frame();tap(5,5);assert.equal(app.evaluate('journey.page'),1);
  assert.deepEqual(app.soundEffects,['page','page','back']);
  frame();tap(8);frame();tap(5,4);
  assert.equal(app.evaluate('!overlay&&journey.page===1&&!qaDone'),true);
  frame();tap(4);assert.equal(app.evaluate('journey.page'),2);
  await app.run("(async()=>{while(journey)await key(4);})()");
  assert.equal(app.evaluate('qaDone'),true);
});

test('queued A taps cannot confirm an unseen response during a single SDL frame or behind Settings', async () => {
  const app = await start();
  app.evaluate("globalThis.qaAnswer=null;say('freya','Your answer?', ['First.',Array(18).fill('Read every line.').join(' ')]).then(v=>qaAnswer=v)");
  const tap = (...buttons) => {
    for (const b of buttons) app.evaluate('Port.press('+b+');Port.release('+b+')');
  };
  const frame = () => app.evaluate('Port.tick(1/30);Port.render()');
  app.soundEffects.length=0;
  tap(4,4);
  assert.equal(app.evaluate('dialog?.choosing && dialog.choice===0'),true,'two buffered taps reveal the choices without taking the first answer');
  frame();
  tap(1,4);
  assert.equal(app.evaluate('dialog?.choice===1 && dialog.choicePage===0'),true,'selected response starts on its first page');
  frame();
  tap(4,4,4,4);
  assert.equal(app.evaluate('dialog?.choicePage'),1,'one response page per frame');
  assert.deepEqual(app.soundEffects,['page','page'],'revealing and reading a long answer');
  tap(8,7);
  frame();
  assert.equal(app.evaluate('overlay.kind'),'storage-home');
  tap(5,5,4);
  assert.equal(app.evaluate('!overlay && dialog?.choicePage===1'),true,'leaving Settings and Pause returns to the current page');
  frame();
  for(let i=0;i<8 && app.evaluate('!!dialog');i++){ tap(4);frame(); }
  await app.run('Promise.resolve()');
  assert.equal(app.evaluate('qaAnswer'),1,'A confirms normally on the visible final page');
  assert.equal(app.evaluate('errors.length'),0);
});

test('shared chapter button helper chooses only after the response phase becomes visible', async () => {
  const app = await start(), state = app.evaluate('JSON.stringify(capture())');
  const answer = await app.run(`(async()=>{
    const pendingAnswer=say(null,Array(55).fill('Read the whole question.').join(' '),['First response.','Second response.']);
    await chapterDismiss(current=>{check(current.choosing,'chapter selection observes actual visible responses');return 1;});
    return pendingAnswer;
  })()`);
  assert.equal(answer, 1);
  assert.equal(app.evaluate('JSON.stringify(capture())'), state);
  assert.equal(app.evaluate('errors.length'), 0);
});

test('Townhouse Lane keeps the last letter of fiancé on the ASCII atlas and the watch gets a display label',async()=>{
 const app=await start();
 const summary=app.evaluate("JOURNEYS.egorian_nicolo_lane");
 assert.match(summary,/Vasvion’s fiancé/);
 const words=app.evaluate("wrap(JOURNEYS.egorian_nicolo_lane).join(' ')");
 assert.equal(words,summary.replaceAll('’',"'").replace('é','e'));
 app.evaluate("say('guard','Name?')");
 assert.equal(app.evaluate('dialog.speaker'),'Guard');
 assert.equal(app.evaluate('dialog.speakerId'),'guard');
 assert.equal(app.evaluate("dialoguePortrait(dialog.speakerId).source"),'dottari.png');
 await app.run('chapterDismiss()');
});
