"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict");
const { createSession } = require("../test-node.cjs");
async function start(app) {
  await app.run("(async()=>{initialize('freya');await dismiss();})()");
}
test("complete installed campaign through physical input bridge", async () => {
  const app = createSession();
  await app.run("runChecks()");
  assert.equal(app.evaluate("errors.length"), 0);
  assert.equal(JSON.parse(app.files().primary).quest.done, true);
  assert.equal(app.evaluate("quest[nativeStories[nativeStories.length-1].complete]"), true);
});
test("intact and alarmed rope preserve source encounter size", async () => {
  for (const [alarm, count] of [
    [false, 3],
    [true, 4],
  ]) {
    const app = createSession();
    await start(app);
    await app.run(
      `(async()=>{quest.bell=${alarm};setScene('temple',312,120);run(encounter);await dismiss();})()`,
    );
    assert.equal(app.evaluate("battle.enemies.length"), count);
    assert.equal(app.evaluate("hp.jamal"), 0);
    assert.equal(app.evaluate("errors.length"), 0);
  }
});
test("failed shop intimidation raises alarm; successful intimidation cuts rope", async () => {
  for (const [random, expected] of [
    [0, "bell"],
    [0.99, "ropeCut"],
  ]) {
    const app = createSession();
    await start(app);
    await app.run(
      `(async()=>{Math.random=()=>${random};setScene('tavern',264,152);run(()=>openingInteraction({id:'barkeep'}));await until(()=>!!dialog,'shopkeeper');await key(4);await until(()=>!!dialog?.choices,'choices');await selectDialogueResponse(2);await key(4);await dismiss();})()`,
    );
    assert.equal(app.evaluate("quest." + expected), true);
    assert.equal(app.evaluate("errors.length"), 0);
  }
});
test("kneeling offers retry and reloads valid checkpoint", async () => {
  const app = createSession();
  await start(app);
  await app.run(
    `(async()=>{
      async function readAndChoose(label){
        for(let i=0;i<120;i++){
          if(dialog?.choices?.some(s=>s.includes(label))){
            const current=dialog,index=current.choices.findIndex(s=>s.includes(label));
            while(dialog===current&&!current.choosing)await key(4);
            while(current.choice!==index)await key(1);
            while(dialog===current)await key(4);
            return;
          }
          if(dialog||journey)await key(4);else await pause();
        }
        throw Error('Missing original choice '+label);
      }
      setScene('temple',312,120);globalThis.retryCheckpoint=JSON.stringify(capture());save(true);run(encounter);
      await readAndChoose('Kneel before Viggo');await readAndChoose('Retry the encounter');await dismiss();
    })()`,
  );
  assert.equal(app.evaluate("scene"), "temple");
  assert.equal(app.evaluate("battle"), null);
  assert.equal(app.evaluate("quest.victory"), false);
  assert.equal(app.evaluate("JSON.stringify(capture())===retryCheckpoint"), true);
  assert.equal(app.evaluate("errors.length"), 0);
});
test("pause freezes source combat timers and blocked saves keep safe checkpoint", async () => {
  const app = createSession();
  await start(app);
  await app.run(
    "(async()=>{setScene('temple',312,120);save(true);run(encounter);await dismiss();await key(4);await until(()=>battle&&!battle.busy,'turn');battle.control.index=2;Port.press(4);Port.release(4);openOverlay('pause');})()",
  );
  const before = app.evaluate("JSON.stringify(hp)");
  app.evaluate("Port.tick(60)");
  assert.equal(app.evaluate("JSON.stringify(hp)"), before);
  assert.equal(app.evaluate("battle.busy"), true);
  assert.equal(app.evaluate("save(true)"), false);
  assert.equal(JSON.parse(app.files().primary).quest.victory, false);
  app.evaluate("overlay=null");
  await app.run("until(()=>!battle.busy,'unpaused action')");
  assert.equal(app.evaluate("errors.length"), 0);
});
test("versioned native saves recover backup and reject inconsistent or corrupt data", async () => {
  const app = createSession();
  await start(app);
  const valid = app.files().primary;
  app.setFiles("broken", valid);
  assert.equal(app.evaluate("readSave().quest.briefed"), true);
  assert.equal(app.evaluate("notice"), "Recovered backup checkpoint");
  app.setFiles("broken", "also broken");
  assert.equal(app.evaluate("readSave()"), null);
  for (const change of [
    (s) => (s.quest.done = true),
    (s) => (s.hp.freya = 1000),
    (s) => (s.uses.jason = -1),
    (s) => (s.position.x = NaN),
    (s) => (s.version = 999),
    (s) => (s.quest.chapter2 = true),
    (s) => (s.inventory.equipped.freya = "scimitar"),
  ]) {
    const s = JSON.parse(valid);
    change(s);
    app.setFiles(JSON.stringify(s), "");
    assert.equal(app.evaluate("readSave()"), null);
  }
  app.setFiles(valid, "");
  app.evaluate("resume()");
  assert.equal(app.evaluate("mode"), "game");
});
test("all five lead selections preserve roster and source briefing", async () => {
  for (let i = 0; i < 5; i++) {
    const app = createSession();
    await app.run(
      `(async()=>{mode='selection';selection=${i};await key(4);await dismiss();})()`,
    );
    assert.equal(
      app.evaluate("units[0].id"),
      app.evaluate(`OPENING_ROSTER[${i}]`),
    );
    assert.equal(app.evaluate("units.length"), 5);
    assert.equal(app.evaluate("quest.briefed"), true);
    assert.equal(app.evaluate("errors.length"), 0);
  }
});

test("boot A starts or resumes directly; B exits without changing a checkpoint", async () => {
  const first = createSession();
  first.evaluate("Port.startBoot();Port.render()");
  assert.equal(first.evaluate("mode"), "boot");
  assert.equal(first.evaluate("bootCheckpointAvailable"), false);
  first.evaluate("Port.press(4);Port.release(4)");
  assert.equal(first.evaluate("mode"), "selection");
  first.evaluate("Port.press(5);Port.release(5)");
  assert.equal(first.evaluate("mode"), "boot");
  first.evaluate("Port.press(5);Port.release(5)");
  assert.equal(first.quitRequests(), 1);
  assert.equal(first.files().primary, "");
  const playing = createSession();
  await start(playing);
  const checkpoint = playing.files().primary;
  const returning = createSession({ primary: checkpoint });
  returning.evaluate("Port.startBoot();Port.press(4);Port.release(4)");
  assert.equal(returning.evaluate("mode"), "game");
  assert.equal(returning.evaluate("quest.briefed"), true);
  assert.equal(returning.files().primary, checkpoint);
  returning.evaluate("Port.startBoot();Port.press(5);Port.release(5)");
  assert.equal(returning.quitRequests(), 1);
  assert.equal(returning.files().primary, checkpoint);
});
test("boot selector recovers backup saves and offers new game for corrupt saves", async () => {
  const playing = createSession();
  await start(playing);
  const saved = playing.files().primary;
  const recovery = createSession({ primary: "broken", backup: saved });
  recovery.evaluate("Port.startBoot();Port.press(4);Port.release(4)");
  assert.equal(recovery.evaluate("mode"), "game");
  assert.equal(recovery.evaluate("notice"), "Recovered backup checkpoint");
  const broken = createSession({ primary: "broken", backup: "broken" });
  broken.evaluate("Port.startBoot();Port.press(4);Port.release(4)");
  assert.equal(broken.evaluate("mode"), "selection");
  assert.equal(broken.files().primary, "broken");
});
