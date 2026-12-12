"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict");
const { createSession } = require("../test-node.cjs");
async function start(app) {
  await app.run("(async()=>{initialize('freya');await dismiss();})()");
}
const blits = (app, atlas) =>
  app.drawing().filter((c) => c.op === "blit" && c.args[0] === atlas);

test("briefing draws Corrine, Freya and Jason above the compact panel with stable facings", async () => {
  const app = createSession();
  await app.run(
    "(async()=>{initialize('freya');await until(()=>!!dialog,'briefing');})()",
  );
  app.evaluate("Port.render()");
  const poses = blits(app, "briefing-cast");
  assert.equal(poses.length, 3);
  assert.deepEqual(
    poses.map((c) => c.args[3]),
    [0, 128, 256],
  );
  const panelTop = app.evaluate(
    "textPanelLayout(dialog.speaker,dialog.lines,dialog.page).y",
  );
  for (const c of poses) assert.ok(c.args[2] + 180 < panelTop);
  app.evaluate("Port.tick(.8);Port.render()");
  assert.deepEqual(blits(app, "briefing-cast"), poses);
});
test("dialogue, responses and illustrated journeys retain all text in one fixed three-line panel", async () => {
 const app=createSession();await start(app);
 app.evaluate("say('Chronicle',Array(85).fill('word').join(' '));Port.render()");
 const expected=app.evaluate('dialog.lines.join(" ")'),seen=[];let pages=0;
 while(app.evaluate('!!dialog')){
  const l=app.evaluate('textPanelLayout(dialog.speaker,dialog.lines,dialog.page)');assert.equal(l.height,116);assert.equal(l.y,356);assert.ok(l.body.length<=3);seen.push(...l.body);pages++;
  if(pages===2){app.evaluate('Port.press(5);Port.release(5)');assert.equal(app.evaluate('dialog.page'),0);app.evaluate('Port.press(4);Port.release(4)');}
  app.evaluate('Port.press(4);Port.release(4)');
 }
 assert.ok(pages>1);assert.equal(seen.join(' '),expected);
 const choices=['Leave the shopkeeper alone','Ask about the cellar',Array(36).fill('Threaten the shopkeeper. Tell me, or burn with it.').join(' ')];
 app.evaluate('globalThis.answer=null;say(null,"Choose an answer.",'+JSON.stringify(choices)+').then(v=>answer=v)');
 while(!app.evaluate('dialog.choosing'))app.evaluate('Port.press(4);Port.release(4)');
 for(let i=0;i<choices.length;i++){
  while(app.evaluate('dialog.choice')!==i)app.evaluate('Port.press(1);Port.release(1)');const rendered=[];let guard=0;
  while(guard++<40){app.evaluate('Port.tick(1/30);Port.render()');const rows=app.drawing().filter(c=>c.op==='text'&&[388,408,428].includes(c.args[1])&&c.args[3]==='#f1ede7').map(c=>c.args[2]);rendered.push(...rows);const l=app.evaluate('textPanelLayout(dialog.speaker,wrap(dialog.choices[dialog.choice]),dialog.choicePage)');assert.equal(l.height,116);assert.equal(l.y,356);if(l.last)break;app.evaluate('Port.press(4);Port.release(4)');}
  assert.equal(rendered.join(' '),choices[i]);assert.equal(app.evaluate('answer'),null,'reading a response does not confirm it');
 }
 app.evaluate('Port.press(4);Port.release(4)');await app.run('Promise.resolve()');assert.equal(app.evaluate('answer'),2);
 app.evaluate("journeyCard('Kintargo - The safehouse',Array(80).fill('word').join(' '),()=>{},'transition-kintargo-safehouse-v1.png');Port.render()");
 assert.equal(app.evaluate('textPanelLayout(journey.title,journey.lines,0).height'),116);assert.equal(app.drawing().find(c=>c.op==='background').args[0],'safehouse');
});
test("dice animate and settle on the one actual roll without consuming extra combat randomness", async () => {
  const app = createSession();
  await start(app);
  app.evaluate(
    "globalThis.rngCalls=0;Math.random=()=>{rngCalls++;return .4;};globalThis.rollTest=rollDice('Intimidation',20,2,3,'DC 10');Port.tick(.1);Port.render()",
  );
  const first = blits(app, "dice");
  assert.equal(first.length, 2);
  assert.ok(first.every((c) => c.args[3] === 256));
  const early = JSON.stringify(app.drawing());
  app.evaluate("Port.tick(.2);Port.render()");
  assert.notEqual(JSON.stringify(app.drawing()), early);
  const total = await app.run("rollTest");
  assert.equal(total, 21);
  assert.equal(app.evaluate("rngCalls"), 2);
  assert.equal(app.evaluate('rollFx.values.join(",")'), "9,9");
});
test("source spell timing renders casting poses, effect frames and one impact; pause freezes phase", async () => {
  const app = createSession();
  await start(app);
  app.evaluate(
    "startBattle(1,false);battle.pendingInit=false;globalThis.impacts=0;globalThis.actionTest=animateAction(units.find(u=>u.id==='jason'),battle.enemies[0],'special',true,()=>impacts++);Port.tick(.12);Port.render()",
  );
  assert.ok(blits(app, "actions").some((c) => c.args[4] === 6 * 128));
  app.evaluate("Port.tick(.2);Port.render()");
  const effect = blits(app, "effects");
  assert.equal(effect.length, 1);
  const frame = effect[0].args[3];
  app.evaluate("Port.tick(.1);Port.render()");
  assert.notEqual(blits(app, "effects")[0].args[3], frame);
  const clock = app.evaluate("clock"),
    phase = app.evaluate("actionPhase()");
  app.evaluate("openOverlay('pause');Port.tick(10)");
  assert.equal(app.evaluate("clock"), clock);
  assert.equal(app.evaluate("actionPhase()"), phase);
  app.evaluate("overlay=null");
  await app.run("actionTest");
  assert.equal(app.evaluate("impacts"), 1);
  assert.equal(app.evaluate("battle.animation"), null);
  assert.equal(app.evaluate("errors.length"), 0);
});
test("initiative shows moving dice followed by each real D20, modifier and total", async () => {
  const app = createSession();
  await start(app);
  app.evaluate("startBattle(3,false);beginInitiative();Port.render()");
  assert.equal(blits(app, "dice").length, 9);
  assert.ok(
    app.drawing().some((c) => c.op === "text" && c.args[2] === "Rolling..."),
  );
  app.evaluate("Port.tick(2);Port.render()");
  assert.ok(
    !app.drawing().some((c) => c.op === "text" && c.args[2] === "Rolling..."),
  );
  assert.equal(
    app.drawing().filter((c) => c.op === "text" && c.args[2].startsWith("D20 "))
      .length,
    9,
  );
});
test("movement interpolates at frame rate, finishes taps, rests at idle, runs faster and saves tile origin", async () => {
  const walk = createSession();
  await start(walk);
  walk.evaluate("Port.press(3);Port.tick(1/30)");
  const x1 = walk.evaluate("units[0].x");
  assert.ok(x1 > 312 && x1 < 328);
  walk.evaluate("Port.render()");
  const firstX = blits(walk, "walking").find((c) => c.args[4] === 0).args[1];
  walk.evaluate("Port.tick(1/30);Port.render()");
  assert.ok(walk.evaluate("units[0].x") > x1);
  assert.notEqual(
    blits(walk, "walking").find((c) => c.args[4] === 0).args[1],
    firstX,
  );
  assert.equal(walk.evaluate("capture().position.x"), 312);
  walk.evaluate("Port.release(3);Port.tick(.3);Port.render()");
  assert.equal(walk.evaluate("units[0].x"), 328);
  assert.equal(walk.evaluate("units[0].step"), null);
  assert.equal(
    blits(walk, "walking").find((c) => c.args[4] === 0).args[3],
    12 * 64,
  );
  const running = createSession();
  await start(running);
  running.evaluate("Port.press(5);Port.press(3);Port.tick(1/30)");
  assert.ok(running.evaluate("units[0].x") > x1);
  running.evaluate("Port.tick(1)");
  assert.equal(running.evaluate("units[0].x"), 328);
  assert.equal(running.evaluate("units[0].step"), null);
});
test("party followers round corners on walkable tiles without diagonal jumps", async () => {
  const app = createSession();
  await start(app);
  for (const direction of [0, 0, 0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 2]) {
    app.evaluate(`Port.press(${direction})`);
    for (let i = 0; i < 6; i++) {
      const before = app.evaluate("units.map(u=>({x:u.x,y:u.y}))");
      app.evaluate("Port.tick(1/30)");
      const after = app.evaluate("units.map(u=>({x:u.x,y:u.y}))");
      for (let k = 0; k < before.length; k++) {
        const dx = Math.abs(after[k].x - before[k].x),
          dy = Math.abs(after[k].y - before[k].y);
        assert.ok(dx + dy <= 16 / 5 + 1e-5);
        assert.ok(!(dx > 1e-5 && dy > 1e-5));
      }
    }
    app.evaluate(`Port.release(${direction})`);
  }
  assert.equal(app.evaluate("errors.length"), 0);
});

test("the real ARM checkpoint from build 2 migrates to the chapter campaign save", () => {
  const fs = require("node:fs"),
    path = require("node:path");
  const raw = fs.readFileSync(
      path.join(__dirname, "fixtures/checkpoint-v2.json"),
      "utf8",
    ),
    app = createSession({ primary: raw });
  assert.equal(app.evaluate("validateSave(Native.readSave(0))"), true);
  app.evaluate("resume();Port.render()");
  assert.equal(app.evaluate("quest.done"), true);
  assert.equal(app.evaluate("save(true)"), true);
  assert.equal(JSON.parse(app.files().primary).version, 2);
});
