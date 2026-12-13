"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict");
const { createSession } = require("../test-node.cjs");
async function start(app) {
  await app.run("(async()=>{initialize('freya');await dismiss();})()");
}
const blits = (app, atlas) =>
  app.drawing().filter((c) => c.op === "blit" && c.args[0] === atlas);

// Check the rendered story frames, including staged NPCs outside the party.
for (const [chapter, fixture, frame, effect, actor] of [
  ["Fourteen", "13-v15", "cult-altar-broken", d => d.op === "crop" && d.args[0] === "lamashtu_grotto", "walking"],
  ["Seventeen", "16-v18", "south-road-cavalry-opening", d => d.op === "box" && d.args[4] === "#812c24", "walking"],
  ["FortyFour", "43-v45", "sethic-farm-burning", d => d.op === "crop" && d.args[0] === "sethic-farm-ruins", "walking"],
  ["FortySeven", "46-v48", "pale-mysterio-cabin", d => d.op === "blit" && d.args[0] === "chapter-47-illusory-cabin", "walking"],
  ["FiftyTwo", "51-v53", "pezzack-prisoner-bridge", d => d.op === "line" && d.args[4] === "#17161a", "citizen-left-world"],
  ["FiftyFour", "53-v55", "bellflower-barn-collapse", d => d.op === "crop" && d.args[0] === "bellflower-barn-ruined", "chapter-54-agents-world"],
]) {
  test("scenery stays behind the cast at " + frame, async () => {
    const path = require.resolve("./fixtures/checkpoint-chapter" + fixture + ".json");
    const app = createSession({primary: require("node:fs").readFileSync(path, "utf8")});
    let painted;
    const snapshot = app.context.Native.snapshot;
    app.context.Native.snapshot = name => {
      if (name === frame) painted = app.drawing().slice();
      snapshot(name);
    };
    await app.run("(async()=>{resume();await runChapter" + chapter + "Checks();})()");
    assert.ok(painted, "the scripted frame was reached");
    const backdrop = painted.findLastIndex(effect);
    const cast = painted.findIndex(d => d.op === "blit" && d.args[0] === actor);
    assert.ok(backdrop >= 0 && cast >= 0, "both scenery and actors are drawn");
    assert.ok(backdrop < cast, "scenery cannot paint over actors");
  });
}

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
test("companions plant both feet while the Westcrown berth message pauses a step", async () => {
  const file = require.resolve("./fixtures/checkpoint-chapter39-v41.json");
  const app = createSession({primary: require("node:fs").readFileSync(file, "utf8")});
  await app.run(`(async () => {
    resume();
    for (const id of ["westcrownDepart", "westcrownMeetBrado", "westcrownCheckManifest", "westcrownDeliverNote"])
      await chapterInteract(id);
    await walkNear("westcrownCheckBerth");
    await key(4);
  })()`);
  assert.equal(app.evaluate("dialog.speakerId"), "Chronicle");
  const snapshot = () => app.evaluate("JSON.stringify(units)");
  const before = snapshot(), save = app.files().primary;
  assert.ok(JSON.parse(before).some(u => u.step && Math.floor(u.anim*10)%2 === 0));
  app.evaluate("Native.scope(); for (const u of units) if (u.step) sprite(u.id,u.x,u.y+40,u.dir)");
  const planted = blits(app, "walking").map(d => d.args);
  assert.ok(planted.length);
  app.evaluate("Port.tick(.8); Port.render()");
  const actual = blits(app, "walking").map(d => d.args);
  for (const row of planted) assert.ok(actual.some(r => r.every((v,i) => v === row[i])));
  assert.equal(snapshot(), before);
  assert.equal(app.files().primary, save);
  await app.run("chapterDismiss()");
  assert.equal(app.evaluate("units.every(u => listeningPose(u) === u)"), true);
  assert.notEqual(snapshot(), before);
});
test("the watch and Titus take turns speaking without moving the party at Hinji", async () => {
  const file = require.resolve("./fixtures/checkpoint-chapter48-v50.json");
  const app = createSession({primary: require("node:fs").readFileSync(file, "utf8")});
  await app.run(`(async () => {
    resume();
    await chapterInteract("hinjiTavernDepart");
    await chapterInteract("hinjiTavernToast", () => 0);
    await walkNear("hinjiTavernArrest");
    await key(4);
    await until(() => !!dialog, "Hinji arrest");
  })()`);
  const state = () => app.evaluate("JSON.stringify([units, quest, lead])");
  const before = state();
  for (const [speaker, dir] of [["guard","down"], ["titus_vel","up"], ["guard","down"], ["titus_vel","up"]]) {
    assert.equal(app.evaluate("dialog.speakerId"), speaker);
    assert.equal(app.evaluate("listeningPose(units[0]).dir"), dir);
    assert.equal(state(), before);
    await app.run("key(4)");
  }
  await app.run("chapterDismiss()");
  assert.equal(app.evaluate("quest.hinjiTavernArrested && listeningPose(units[0]) === units[0]"), true);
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
test('four-line stories turn at a sentence when both pages can keep two lines',()=>{
 const app=createSession();
 const phrase='Understood. Jason and I will lead the operation together. We confirm the temple, remove its defenders, and dismantle its protections.';
 for(const width of [45,53]){
  const source=JSON.stringify(phrase);
  const lines=Array.from(app.evaluate('wrapNarrative('+source+','+width+')'));
  assert.equal(lines.join(' '),phrase);
  assert.ok(lines.every(l=>l.length<=width));
  if(width===45){
   assert.equal(lines.length,4);
   assert.equal(lines.slice(0,2).join(' '),'Understood. Jason and I will lead the operation together.');
  }
 }
 for(const body of [phrase.replace('together. We','together.\nWe'),phrase.replace('together.', 'near St.'),Array(60).fill('word').join(' ')]){
  const s=JSON.stringify(body);
  assert.deepEqual(Array.from(app.evaluate('wrapNarrative('+s+',45)')),Array.from(app.evaluate('wrap('+s+',45)')));
 }
});

test("the briefing, journeys and replies share the last four lines across two pages", async () => {
  const app = createSession();
  const page = (ys = [388, 408, 428]) => {
    app.evaluate("Port.render()");
    const text = app.drawing().filter(c => c.op === "text").map(c => c.args);
    return {
      rows: text.filter(c => ys.includes(c[1]) && c[3] === "#f1ede7").map(c => c[2]),
      hint: text.find(c => c[1] === 450)?.[2],
    };
  };
  const press = b => app.run("key(" + b + ")");
  await app.run(`(async () => {
    initialize('freya');
    await until(() => !!dialog, 'briefing');
    for (let i = 0; i < 12 && dialog?.speakerId !== 'freya'; i++) await key(4);
  })()`);
  assert.equal(app.evaluate("dialog?.speakerId"), "freya");
  const lines = Array.from(app.evaluate("dialog.lines"));
  assert.equal(lines.length, 4);
  const first = page();
  assert.deepEqual(first.rows, lines.slice(0, 2));
  assert.match(first.hint, /Next page +1\/2/);
  await press(4);
  const second = page();
  assert.deepEqual(second.rows, lines.slice(2));
  assert.match(second.hint, /Continue +2\/2 +B: Prev/);
  await press(5);
  assert.deepEqual(page(), first);
  await press(4);
  assert.deepEqual(page(), second);
  await press(4);
  assert.equal(app.evaluate("dialog?.speakerId"), "jason");
  await app.run("dismiss()");

  const rows = ["one", "two", "three", "four", "five", "six", "seven"];
  const body = JSON.stringify(rows.join("\n"));
  app.evaluate("journeyCard('Journey'," + body + ");");
  for (const expected of [rows.slice(0, 3), rows.slice(3, 5), rows.slice(5)]) {
    assert.deepEqual(page([370, 390, 410]).rows, expected);
    await press(4);
  }
  assert.equal(app.evaluate("journey"), null);

  app.evaluate("globalThis.reply=null;say('Chronicle','Choose.',[" + body + "]).then(v=>reply=v);");
  await press(4);
  for (const expected of [rows.slice(0, 3), rows.slice(3, 5), rows.slice(5)]) {
    assert.deepEqual(page().rows, expected);
    assert.equal(app.evaluate("reply"), null);
    await press(4);
  }
  assert.equal(app.evaluate("reply"), 0);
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
  assert.ok(blits(app, "jason-combat-cast-left").some((c) => c.args[3] === 0 && c.args[4] === 0));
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
