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
  assert.equal(app.evaluate('JSON.stringify(capture())'), state);
  assert.equal(app.evaluate('errors.length'), 0);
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
