'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { createSession } = require('../test-node.cjs');
const source = fs.readFileSync(path.join(__dirname, '../dice-presentation.js'), 'utf8');

async function session() {
  const a = createSession();
  await a.run("(async()=>{initialize('freya');await dismiss();})()");
  a.evaluate(source);
  // Keep the real text wrapper so its optional native arguments are exercised.
  a.evaluate("globalThis.dicePanelCalls=[];panel=(...args)=>dicePanelCalls.push(args);drawRoll=drawNativeRoll;drawDie=drawNativeDie;");
  return a;
}
function frame(a, age) {
  a.evaluate('clock=rollFx.start+' + age + ';Native.scope();drawNativeRoll()');
  return a.drawing();
}
const dice = calls => calls.filter(c => c.op === 'blit' && c.args[0] === 'dice');
const texts = calls => calls.filter(c => c.op === 'text');

test('rolling and settling use the one actual roll, preserve results, and consume no presentation randomness', async () => {
  const a = await session();
  a.evaluate("globalThis.rngCalls=0;Math.random=()=>{rngCalls++;return .4;};globalThis.diceTest=rollDice('Intimidation',20,2,3,'DC 10')");
  const stored = a.evaluate('JSON.stringify(rollFx)'), state = a.evaluate('JSON.stringify(capture())');
  const early = frame(a, .09), late = frame(a, .31), settling = frame(a, .55), settled = frame(a, .82);
  assert.notDeepEqual(dice(early), dice(late), 'original die artwork tumbles visually');
  assert.ok(dice(settling).some(c => c.args[1] !== 28 && c.args[1] !== 104 || c.args[2] !== 386), 'a brief motion remains after the actual face appears');
  assert.deepEqual(dice(settled).map(c => c.args.slice(1, 3)), [[28, 386], [104, 386]]);
  assert.equal(texts(settled).filter(c => c.args[2] === '9').length, 2);
  assert.ok(texts(settled).some(c => c.args[2] === '9 + 9 + 3 = 21'));
  assert.equal(a.evaluate('JSON.stringify(rollFx)'), stored);
  assert.equal(a.evaluate('JSON.stringify(capture())'), state);
  assert.equal(await a.run('diceTest'), 21);
  assert.equal(a.evaluate('rngCalls'), 2);
  assert.deepEqual(a.soundEffects.slice(-2), ['dice', 'dice-result']);
});

test('all approved dice crops retain large and initiative sizes with outlined values and no backing rectangle', async () => {
  const a = await session();
  for (const [index, sides] of [4, 6, 8, 10, 20].entries()) for (const small of [false, true]) {
    a.evaluate('Native.scope();drawNativeDie(' + sides + ',' + sides + ',100,100,' + small + ',2)');
    assert.deepEqual(dice(a.drawing())[0].args, ['dice', 100, 102, index * 64, small ? 64 : 0, small ? 32 : 64, small ? 32 : 64]);
    assert.equal(a.drawing().filter(c => c.op === 'box').length, 0);
    const number = texts(a.drawing())[0].args;
    assert.deepEqual(number.slice(2), [String(sides), '#fff6d9', '#000000', 1.05, 1.2]);
    assert.equal(number[0], Math.round(100 + ((small ? 32 : 64) - String(sides).length * 11) / 2));
    assert.equal(number[1], small ? 111 : 131, 'number moves down3px/6px while its frame keeps the old origin');
  }
});

test('only die numerals request enlargement and the stronger outline, with their nominal center anchored to the die', async () => {
  const a = await session();
  a.evaluate("rollFx={label:'Measured roll',sides:20,values:[20],modifier:4,total:24,context:'AC 16',start:clock,rollingFor:.52,duration:1.05}");
  const calls = frame(a, .82), number = texts(calls).find(c => c.args[2] === '20');
  const [, dieX, dieY] = dice(calls)[0].args;
  assert.equal(number.args[0] + 22 / 2, dieX + 32, 'the nominal two-digit text cell remains centered horizontally');
  assert.equal(number.args[1] - dieY, 29, 'the original23px offset gains6px');
  assert.deepEqual(number.args.slice(5), [1.05, 1.2]);
  for (const call of texts(calls).filter(c => c !== number)) assert.deepEqual(call.args.slice(5), [1, 1], 'labels, context and equation keep their original size and stroke');
});

test('the compact panel keeps dice, outlines, labels, equation and context within its display bounds', async () => {
  const a = await session();
  for (const count of [1, 2, 3, 4, 8]) {
    a.evaluate("rollFx={label:'Fixed damage',sides:20,values:Array(" + count + ").fill(20),modifier:-3,total:" + (count * 20 - 3) + ",context:'Confirmed result',start:clock,rollingFor:.52,duration:1.05}");
    const calls = frame(a, .82);
    assert.equal(dice(calls).length, count);
    assert.equal(a.evaluate('JSON.stringify(dicePanelCalls.at(-1))'), '[8,356,624,116]');
    assert.equal(calls.filter(c => c.op === 'box').length, 0, 'die values and result text never request an opaque backing');
    for (const call of texts(calls)) {
      const [x, y, text] = call.args;
      assert.ok(x >= 8 && x + text.length * 11 <= 632, JSON.stringify(call));
      assert.ok(y >= 356 && y + 20 <= 472, JSON.stringify(call));
    }
    for (const call of dice(calls)) {
      const [, x, y, , , w, h] = call.args;
      assert.ok(x >= 8 && y >= 356 && x + w <= 632 && y + h <= 472);
    }
    assert.ok(!calls.some(c => c.op === 'box' && c.args[4] === '#28222c'));
    assert.ok(texts(calls).some(c => c.args[3] === '#8fd8e3' && c.args[4] === '#100d14'));
  }
});

test('fixed story rolls do not draw random values and pause freezes the complete visual phase', async () => {
  const a = await session();
  a.evaluate("Math.random=()=>{throw Error('presentation consumed randomness');};globalThis.fixedDiceTest=rollDice('Story roll',20,1,0,'The attempt fails',[3]);Port.tick(.12);Native.scope();drawNativeRoll()");
  const before = a.drawing();
  a.evaluate("openOverlay('pause');Port.tick(10);Native.scope();drawNativeRoll()");
  assert.deepEqual(a.drawing(), before);
  a.evaluate('overlay=null');
  assert.equal(await a.run('fixedDiceTest'), 3);
  const settled = frame(a, .82);
  assert.ok(texts(settled).some(c => c.args[2] === '3 = 3'));
  a.evaluate('clock=rollFx.start+1.18;Native.scope();drawNativeRoll()');
  assert.equal(a.drawing().length, 0, 'the source result lifetime is unchanged');
});
