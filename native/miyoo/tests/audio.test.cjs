"use strict";
const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const { createSession } = require("../test-node.cjs"),
  { effectPlans, pcm, kinds } = require("../generate-audio.cjs");
const root = path.resolve(__dirname, "../../..");
async function start(app) {
  await app.run("(async()=>{initialize('freya');await dismiss();})()");
}
test("native sound effects are generated from browser cues as non-silent mono 22050 Hz PCM", () => {
  const plans = effectPlans(root);
  assert.equal(plans.dice.length, 4);
  assert.deepEqual(
    plans.confirm.map((n) => n.midi),
    [67, 74],
  );
  for (const kind of kinds) {
    const data = pcm(plans[kind]);
    assert.equal(data.toString("ascii", 0, 4), "RIFF");
    assert.equal(data.readUInt32LE(24), 22050);
    assert.equal(data.readUInt16LE(22), 1);
    assert.equal(data.readUInt16LE(34), 16);
    assert.ok(data.length > 2000 && data.length < 30000);
    let peak = 0;
    for (let i = 44; i < data.length; i += 2)
      peak = Math.max(peak, Math.abs(data.readInt16LE(i)));
    assert.ok(
      peak > 100 && peak < 16000,
      kind + " has bounded audible samples",
    );
  }
});
test("dice and combat dispatch the original effects into the native mixer", async () => {
  const app = createSession();
  await start(app);
  const before = app.soundEffects.length;
  await app.run("rollDice('Native dice',20,1,3)");
  assert.deepEqual(app.soundEffects.slice(before), ["dice", "dice-result"]);
  app.evaluate(
    "startBattle(1,false);battle.pendingInit=false;globalThis.spell=animateAction(units.find(u=>u.id==='jason'),battle.enemies[0],'special',true,()=>{})",
  );
  assert.equal(app.soundEffects.at(-1), "fire");
  await app.run("spell");
  app.evaluate("hitTarget(units[0],battle.enemies[0],1)");
  assert.equal(app.soundEffects.at(-1), "hit");
});
test("pause reports audio readiness and X plays a test chime even when music is muted", async () => {
  const app = createSession();
  await start(app);
  app.evaluate(
    "openOverlay('pause');overlay.index=3;for(let i=0;i<5&&musicPercent!==0;i++){Port.press(4);Port.release(4);}Port.render()",
  );
  assert.equal(app.audioState.musicMuted, true);
  assert.ok(
    app
      .drawing()
      .some((c) => c.op === "text" && c.args[2].includes("Effects: On")),
  );
  const before = app.soundEffects.length;
  app.evaluate("Port.press(6);Port.release(6)");
  assert.equal(app.soundEffects.length, before + 1);
  assert.equal(app.soundEffects.at(-1), "confirm");
  assert.equal(app.audioState.musicMuted, true);
});
test("an unavailable audio device is shown explicitly and the test action reports failure", async () => {
  const app = createSession();
  await start(app);
  app.audioState.ready = false;
  app.audioState.error = "SDL_OpenAudio: device unavailable";
  app.evaluate("openOverlay('pause');Port.render()");
  assert.ok(
    app
      .drawing()
      .some((c) => c.op === "text" && c.args[2] === "Audio: UNAVAILABLE"),
  );
  app.evaluate("Port.press(6);Port.release(6)");
  assert.match(app.evaluate("notice"), /Audio unavailable/);
  assert.equal(app.evaluate("overlay.kind"), "pause");
  assert.equal(app.evaluate("errors.length"), 0);
});

test('staged music keeps single and overlapping loads within the handheld budget',()=>{
 const {opening,themes}=require('../../../art-test/game-audio.js');
 const sizes=[...opening,...Object.keys(themes)].map(cue=>
   fs.statSync(path.join(__dirname,'../dist/App/HellsVengeance/assets',cue+'.wav')).size
 ).sort((a,b)=>b-a);
 // File lengths include RIFF headers and therefore bound the decoded mono PCM.
 assert.ok(sizes[0]<3*1024*1024,'single track under 3 MiB');
 assert.ok(sizes[0]+sizes[1]<6*1024*1024,'outgoing and incoming tracks under 6 MiB');
});

test('later scenes retain the opening ambient phrase while the opening keeps recorded street music',()=>{
 const app=createSession();app.evaluate("mode='game';briefingOpen=false;scene='egorian_feud_salon'");assert.equal(app.evaluate('nativeMusicCue()'),'ambient');app.evaluate("scene='street'");assert.equal(app.evaluate('nativeMusicCue()'),'street');const plan=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/score-plans.json'),'utf8')).ambient;assert.equal(plan.step,.78);assert.equal(plan.periodSamples,Math.round(32*.78*22050));assert.deepEqual(plan.notes.slice(0,3).map(n=>n.midi),[45,57,48]);const wave=fs.readFileSync(path.join(__dirname,'../dist/App/HellsVengeance/assets/ambient.wav'));assert.equal(wave.toString('ascii',0,4),'RIFF');assert.equal(wave.readUInt32LE(24),22050);let peak=0;for(let i=44;i<wave.length;i+=2)peak=Math.max(peak,Math.abs(wave.readInt16LE(i)));assert.ok(peak>100);
});
