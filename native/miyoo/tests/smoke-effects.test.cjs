'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const acorn = require('acorn');
const { createSession } = require('../test-node.cjs');
const helper = fs.readFileSync(path.join(__dirname, '../smoke-effects.js'), 'utf8');
const fixture = fs.readFileSync(path.join(__dirname, 'fixtures/checkpoint-chapter2-v5.json'), 'utf8');
function session(primary) {
  const a = createSession(primary ? { primary } : {});
  if (!a.evaluate("typeof NativeSmokeEffect!=='undefined'")) vm.runInContext(helper, a.context, { filename: 'smoke-effects.js' });
  return a;
}
function draw(a, phase, reduced = false, count = 3) {
  a.context.smokeGeometry = Array.from({ length: count }, (_, i) => ({ x: count === 1 ? 320 : 100 + i * 440 / (count - 1), y: 160, height: 110 }));
  a.evaluate(`Native.scope('combat');NativeSmokeEffect.draw(nativeCanvas(0),{type:'smoke'},${phase},{x:140,y:282},smokeGeometry,${reduced})`);
  return structuredClone(a.drawing());
}
function drawLive(a) {
  a.evaluate("Native.scope('combat');NativeSmokeEffect.draw(nativeCanvas(0),battle.animation,actionPhase(),battlePosition(battle.animation.actor),battle.enemies.map(battlePosition),reduce.matches)");
  return structuredClone(a.drawing());
}
async function realJamalTurn(reduced = false) {
  const a = session(fixture);
  await a.run(`(async()=>{
    resume();let smokeSeed=48274;globalThis.smokeRngCalls=0;Math.random=()=>{smokeRngCalls++;smokeSeed=smokeSeed*16807%2147483647;return(smokeSeed-1)/2147483646;};
    for(const id of ['chapterThree','sermon','ashReturn','razelago','longacreRoad','noticeDecree','tavernDecree','jailRoad','gateDecree','jailDecree','jailReport'])await chapterInteract(id);
    check(battle?.kind==='deputies'&&!quest.smokeUsed,'real source deputies battle retains unused smoke bomb');
    if(battle.reveal)await key(4);
    globalThis.nextSmokeJamal=async()=>{for(let turn=0;turn<24;turn++){
      await until(()=>!battle||!battle.busy&&!taskBusy&&!!activeUnit(),'original smoke command turn');
      check(!!battle,'source encounter remains active');if(activeUnit().id==='jamal')return;
      await chooseAction('guard');
    }throw Error('No living JMal smoke turn');};
    await nextSmokeJamal();reduce.matches=${reduced};
    const index=commands().findIndex(row=>row[0]==='smoke');check(index>=0,'real active JMal has original smoke command');
    await selectCombatCommand(index);
  })()`);
  return a;
}
const value = (a, expression) => JSON.parse(a.evaluate(`JSON.stringify(${expression})`));

test('smoke projectile follows the source .38 flight and60px arc toward the actual native enemy formation', () => {
  const a = session();
  a.evaluate('globalThis.smokePaintRandom=0;Math.random=()=>{smokePaintRandom++;return .5;}');
  for (const [phase, center] of [[0, [140, 237]], [.19, [230, 122]], [.38, [320, 127]]]) {
    const calls = draw(a, phase);
    const body = calls.find(c => c.op === 'box' && c.args[4] === '#665566');
    assert.ok(body, 'a small physical bomb is visible before the burst');
    assert.deepEqual(body.args.slice(0, 4), [center[0] - 4, center[1] - 4, 8, 8]);
    assert.ok(calls.some(c => c.op === 'box' && c.args[4] === '#bca078' && c.args[2] === 2 && c.args[3] === 3));
    assert.equal(calls.some(c => c.op === 'radial'), false, 'the cloud begins after the projectile flight');
  }
  assert.equal(a.evaluate('smokePaintRandom'), 0);
  a.evaluate("Native.scope();globalThis.unrelatedSmoke=NativeSmokeEffect.draw(nativeCanvas(0),{type:'guard'},.5,{x:0,y:0},[])");
  assert.equal(a.evaluate('unrelatedSmoke'), false);
  assert.deepEqual(a.drawing(), []);
});

test('smoke expands into layered soft source-colored plumes and wisps, then fades without covering HUD or labels', () => {
  const a = session();
  const early = draw(a, .43).filter(c => c.op === 'radial');
  const full = draw(a, .7).filter(c => c.op === 'radial');
  const late = draw(a, .98).filter(c => c.op === 'radial');
  assert.equal(full.length, 33, 'each foe gets a faint base, eight source-pattern lobes and two rising wisps');
  assert.ok(Math.max(...full.map(c => c.args[3])) > Math.max(...early.map(c => c.args[3])), 'the cloud radius expands after the burst');
  const alpha = rows => Math.max(...rows.flatMap(c => [c.args[5], c.args[7], c.args[15]]));
  assert.ok(alpha(full) > alpha(early) && alpha(late) < alpha(full) / 5, 'the cloud blooms and fades before the source action ends');
  assert.ok(full.every(c => ['#403648', '#655b72', '#9b90a1'].includes(c.args[4]) && c.args[7] === 0 && c.args[15] < c.args[5] && c.args[5] <= 60), 'three-stop soft edges and low opacity retain actor visibility');
  assert.ok(full.some(c => c.args[17] < 800), 'plumes are elliptical rather than opaque squares');
  for (const count of [1, 4, 6, 12]) for (const c of draw(a, .8, false, count)) {
    assert.equal(c.op, 'radial');
    const [left, top, width, height] = c.args.slice(8, 12);
    assert.ok(left >= 8 && top >= 64 && left + width <= 632 && top + height <= 272, 'complete smoke painting stays inside the combat arena');
  }
  assert.ok(draw(a, .8, false, 12).length <= 132, 'the largest supported formation has a fixed primitive budget');
  assert.deepEqual(draw(a, 1), [], 'no final opaque cloud flashes when the source action clears');
  assert.deepEqual(draw(a, .1, true), draw(a, .95, true), 'reduced motion uses one stable, readable burst pose');
  a.evaluate("Native.scope();const smokeCanvas=nativeCanvas(0);smokeCanvas.globalAlpha=.5;smokeCanvas.fillStyle='#123456';NativeSmokeEffect.draw(smokeCanvas,{type:'smoke'},.65,{x:140,y:282},[{x:320,y:160,height:110}]);smokeCanvas.fillRect(2,3,4,5)");
  assert.deepEqual(a.drawing().at(-1).args.slice(0, 6), [2, 3, 4, 5, '#123456', 128], 'cloud drawing restores the caller alpha, paint, transform and clip');
});

test('the smoke readout follows round changes in Longacre even when several heroes act', async () => {
  const a = await realJamalTurn();
  const render = () => {
    a.evaluate('Native.scope();Port.render()');
    return a.drawing().filter(d => d.op === 'text').map(d => d.args);
  };
  assert.ok(render().some(r => r[2].includes('2 rounds [1/1]')));
  await a.run('key(4)');
  for (const expected of [2, 1, 1, 1, 1, 0]) {
    await a.run("until(()=>!battle.busy&&!taskBusy&&!!activeUnit(),'next prompt')");
    const before = a.evaluate('JSON.stringify([battle.turn,hp,quest.smokeUsed,smokeRngCalls])');
    const cue = render().find(r => r[1] === 334 && r[2].startsWith('SMOKE'));
    const detail = value(a, 'NativeCombatUI.inspectionRows().map(r=>r.text)').find(s => s.startsWith('Smoke -4'));
    assert.equal(a.evaluate('battle.smoke'), expected);
    if (expected) {
      assert.equal(cue[2], 'SMOKE -4 ' + expected + 'R');
      assert.ok(cue[0] + 11 * cue[2].length < 620);
      assert.equal(detail, 'Smoke -4 to hit this round' + (expected === 2 ? ' and next' : ''));
      assert.equal(a.evaluate('JSON.stringify([battle.turn,hp,quest.smokeUsed,smokeRngCalls])'), before);
      await a.run("chooseAction('guard')");
    } else {
      assert.equal(cue, undefined);
      assert.equal(detail, undefined);
      assert.equal(a.evaluate('quest.smokeUsed'), true);
    }
  }
});

test('same-poll A cannot spend the smoke bomb on a newly selected cell', async () => {
  const a = await realJamalTurn();
  await a.run("selectCombatCommand(0)");
  a.evaluate("Port.press(0);Port.release(0);Port.press(4);Port.release(4)");
  assert.equal(a.evaluate('commands()[battle.control.index][0]'), 'smoke');
  assert.equal(a.evaluate('battle.busy || !!quest.smokeUsed'), false);
  a.evaluate('Port.tick(1/30);Port.render();Port.press(4);Port.release(4)');
  assert.equal(a.evaluate('battle.animation.type'), 'smoke');
  await a.run("until(()=>!battle.busy,'finish smoke')");
  assert.equal(a.evaluate('quest.smokeUsed'), true);
});

test('actual JMal smoke command retains source600ms timing, pause, once-only resource and two-round minus-four hit effect', async () => {
  const a = await realJamalTurn();
  const resources = a.evaluate('JSON.stringify({uses,potions,mendUses,inventory})'), safe = a.files().primary;
  a.evaluate('Port.press(4);Port.release(4)');
  assert.equal(a.evaluate("battle.animation.type==='smoke'&&battle.animation.actor.id==='jamal'&&battle.animation.duration===600&&!quest.smokeUsed&&battle.smoke===0"), true);
  a.evaluate('Port.tick(.12)');
  const phase = a.evaluate('actionPhase()'), beforeDraw = a.evaluate('JSON.stringify({quest,hp,uses,potions,mendUses,inventory,round:battle.round,smoke:battle.smoke})'), rng = a.evaluate('smokeRngCalls');
  const flying = drawLive(a);
  a.evaluate('Port.press(8);Port.release(8);Port.tick(10)');
  assert.equal(a.evaluate('overlay.kind'), 'pause');
  assert.equal(a.evaluate('actionPhase()'), phase);
  assert.deepEqual(drawLive(a), flying, 'actual pause freezes the full projectile presentation');
  assert.equal(a.evaluate('save(true)'), false);
  assert.equal(a.files().primary, safe);
  assert.equal(a.evaluate('smokeRngCalls'), rng);
  assert.equal(a.evaluate('JSON.stringify({quest,hp,uses,potions,mendUses,inventory,round:battle.round,smoke:battle.smoke})'), beforeDraw);
  a.evaluate('Port.press(5);Port.release(5);Port.tick(.2)');
  const cloud = drawLive(a);
  assert.ok(cloud.some(c => c.op === 'radial'));
  a.evaluate("Native.scope('combat');drawAction()");
  assert.deepEqual(a.drawing().filter(c => c.op === 'radial'), cloud.filter(c => c.op === 'radial'), 'actual combat renderer delegates smoke to the new plume helper');
  assert.equal(a.drawing().some(c => c.op === 'box' && c.args[4] === '#85818e'), false, 'the old opaque rectangle effect is skipped');
  assert.equal(a.evaluate('!!quest.smokeUsed'), false, 'painting the cloud does not consume the source resource early');
  assert.equal(a.evaluate('smokeRngCalls'), rng, 'rendering consumes no combat random numbers');
  await a.run("until(()=>!!quest.smokeUsed,'original smoke action commits')");
  assert.equal(a.evaluate('battle.smoke'), 2);
  assert.equal(a.evaluate('JSON.stringify({uses,potions,mendUses,inventory})'), resources, 'smoke uses its original once-only quest resource');
  a.evaluate(`globalThis.smokeRounds=[{round:battle.round,value:battle.smoke}];globalThis.smokeEnemyRolls=[];
    const originalSmokeCapture=captureMotionFrames;captureMotionFrames=()=>{originalSmokeCapture();
      if(battle&&smokeRounds.at(-1).round!==battle.round)smokeRounds.push({round:battle.round,value:battle.smoke});
      const die=currentRoll(),enemy=battle?.enemies.find(e=>die?.label.startsWith(e.name+' · '));
      if(enemy&&battle.smoke>0)smokeEnemyRolls.push({bonus:die.modifier,base:STATS[enemy.id].atk,smoke:battle.smoke});
    };`);
  await a.run(`(async()=>{await nextSmokeJamal();
    const used=JSON.stringify({quest,uses,round:battle.round,turn:battle.turn,smoke:battle.smoke}),rng=smokeRngCalls;
    for(let i=0;i<8;i++){await key(i%2?3:1);check(commands()[battle.control.index][0]!=='smoke','spent smoke is skipped by controller navigation');}
    await performActionImpl('smoke');
    check(!battle.animation&&JSON.stringify({quest,uses,round:battle.round,turn:battle.turn,smoke:battle.smoke})===used&&smokeRngCalls===rng,'spent smoke cannot replay or consume another turn');
    const stop=smokeRounds[0].round+2;
    for(let turn=0;turn<30&&battle.round<stop;turn++)await chooseAction('guard');
    await until(()=>battle.round>=stop,'two original smoke rounds elapse');
    captureMotionFrames();
  })()`);
  assert.deepEqual(value(a, 'smokeRounds.slice(0,3).map(r=>r.value)'), [2, 1, 0]);
  const rolls = value(a, 'smokeEnemyRolls');
  assert.ok(rolls.length > 0, 'actual enemies roll attacks while smoke is active');
  assert.ok(rolls.every(r => r.bonus === r.base - 4), 'the original enemy roll keeps its minus-four hit penalty');
  assert.equal(a.evaluate('quest.smokeUsed&&battle.smoke===0&&errors.length===0'), true);
});

test('actual reduced-motion smoke command keeps its original120ms duration and same resource outcome', async () => {
  const a = await realJamalTurn(true);
  a.evaluate('Port.press(4);Port.release(4)');
  assert.equal(a.evaluate("battle.animation.type==='smoke'&&battle.animation.duration===120"), true);
  const stable = drawLive(a), rng = a.evaluate('smokeRngCalls');
  a.evaluate('Port.tick(.04)');
  assert.deepEqual(drawLive(a), stable);
  assert.equal(a.evaluate('smokeRngCalls'), rng);
  await a.run("until(()=>!!quest.smokeUsed,'reduced original smoke commits')");
  assert.equal(a.evaluate('battle.smoke'), 2);
  assert.equal(a.evaluate('errors.length'), 0);
  const source = fs.readFileSync(path.join(__dirname, '../../../art-test/chapter-engine.js'), 'utf8');
  const compiled = fs.readFileSync(path.join(__dirname, '../build/campaign.js'), 'utf8');
  for (const node of acorn.parse(source, { ecmaVersion: 'latest' }).body.filter(n => n.type === 'FunctionDeclaration' && ['animateAction', 'performActionImpl', 'enemyStrike', 'advanceInitiative'].includes(n.id.name)))
    assert.ok(compiled.includes(source.slice(node.start, node.end)), 'original gameplay function remains verbatim: ' + node.id.name);
});
