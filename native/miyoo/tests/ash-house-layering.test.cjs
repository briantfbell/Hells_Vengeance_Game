'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const acorn = require('acorn');
const { createSession } = require('../test-node.cjs');

function start() {
  const primary = fs.readFileSync(path.join(__dirname, 'fixtures/checkpoint-chapter2-v5.json'), 'utf8');
  const a = createSession({ primary });
  a.evaluate('resume();let layerSeed=48274;Math.random=()=>{layerSeed=layerSeed*16807%2147483647;return(layerSeed-1)/2147483646;};');
  return a;
}
function sourceNPC() {
  const source = fs.readFileSync(path.join(__dirname, '../../../art-test/next-chapter.js'), 'utf8');
  let fn;
  function walk(node) {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'FunctionDeclaration' && node.id.name === 'drawNPC') fn = node;
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) value.forEach(walk);
      else if (value && typeof value === 'object') walk(value);
    }
  }
  walk(acorn.parse(source, { ecmaVersion: 'latest' }));
  assert.ok(fn, 'authoritative Chapter Two NPC renderer');
  return source.slice(fn.start, fn.end);
}

test('Ash House Razelago is the exact source translucent silhouette and keeps his identity concealed', () => {
  const a = start();
  const before = a.evaluate('JSON.stringify(capture())');
  assert.equal(a.evaluate("scene==='ash_house'&&!quest.compactSworn"), true);
  a.evaluate('globalThis.originalHiddenNPC=(function(ctx){return ' + sourceNPC() + ';})(nativeCanvas());Native.scope("world");originalHiddenNPC(NextChapter.npcs().find(u=>u.id==="razelago"));');
  const reference = structuredClone(a.drawing());
  a.evaluate('Native.scope("world");drawChapterNPC(NextChapter.npcs().find(u=>u.id==="razelago"));');
  assert.deepEqual(a.drawing(), reference, 'head ellipse and body geometry rasterize identically to the unchanged desktop source');
  assert.ok(reference.length > 2);
  assert.ok(reference.every(c => ['box', 'line'].includes(c.op) && c.args[4] === '#171a22' && c.args[c.op === 'line' ? 6 : 5] === 102), 'both silhouette parts use source0.4 alpha without an opaque rectangle or revealed sprite');
  assert.ok(reference.some(c => c.args[0] === 314 && c.args[1] === 119 && c.args[2] === 28 && c.args[3] === 24), 'source body stays behind the Ash House screens');
  const head = reference.filter(c => c.op === 'line');
  assert.ok(head.length > 0 && head.every(c => c.args[0] >= 319 && c.args[2] <= 337 && c.args[1] >= 97 && c.args[1] <= 121));
  assert.equal(a.evaluate('JSON.stringify(capture())'), before, 'painting the hidden employer does not reveal him or alter saves');
});

test('actual Compact oath paints office props beneath JMal and Jason at their original staged positions', async () => {
  const a = start();
  a.evaluate(`globalThis.compactLayers=[];const layerMotion=captureMotionFrames;captureMotionFrames=()=>{
    layerMotion();const stage=NextArc.nativeStage().compactStage;
    if(!stage||!['jamal','jason'].includes(stage.member)||compactLayers.some(f=>f.member===stage.member))return;
    const frame={member:stage.member,actors:units.map(u=>NextArc.compactPose(u)),calls:[]},before=JSON.stringify(capture());
    const actor=chapterActor,blit=Native.blit,paint=Native.box;
    chapterActor=(u,s)=>{frame.calls.push({kind:'actor',id:u.id,x:u.x,y:u.y});return actor(u,s);};
    Native.blit=(...args)=>{if(args[0]==='chapter-3-props')frame.calls.push({kind:args[3]===128?'stone':'curtain',args});return blit(...args);};
    Native.box=(...args)=>{if(['#d77a39','#f5ba66'].includes(args[4]))frame.calls.push({kind:'ember',args});return paint(...args);};
    try{Native.scope('world');drawChapterWorld();}finally{chapterActor=actor;Native.blit=blit;Native.box=paint;}
    check(JSON.stringify(capture())===before,'Compact presentation probe preserves every checkpoint field');compactLayers.push(frame);
  };`);
  await a.run('runChapterThreeChecks()');
  const frames = JSON.parse(a.evaluate('JSON.stringify(compactLayers)'));
  assert.deepEqual(frames.map(f => f.member), ['jamal', 'jason']);
  for (const frame of frames) {
    const stone = frame.calls.findIndex(c => c.kind === 'stone');
    assert.ok(stone >= 0);
    assert.deepEqual(frame.calls[stone].args, ['chapter-3-props', 264, 197, 128, 0, 128, 96]);
    const propIndices = frame.calls.map((c, i) => c.kind !== 'actor' ? i : -1).filter(i => i >= 0);
    assert.equal(frame.calls.filter(c => c.kind === 'curtain').length, 2);
    for (const actor of frame.actors) {
      const index = frame.calls.findIndex(c => c.kind === 'actor' && c.id === actor.id);
      assert.ok(index > Math.max(...propIndices), `${actor.id} paints over the stone, curtains and oath embers`);
      assert.deepEqual([frame.calls[index].x, frame.calls[index].y], [actor.x, actor.y]);
    }
    const member = frame.calls.find(c => c.kind === 'actor' && c.id === frame.member);
    assert.deepEqual([member.x, member.y], frame.member === 'jason' ? [328, 244] : [302, 224], 'the original palm-touch and Jason sitting positions are retained');
  }
  assert.equal(a.evaluate('quest.compactSworn&&quest.chapter3Complete&&quest.reeseJoined&&errors.length===0'), true);
  assert.equal(a.evaluate('capturedFrames.has("curtain-open")'), true, 'the original reveal and curtain animation still completes');
  const state = a.evaluate('JSON.stringify(capture())');
  a.evaluate('save(true);resume()');
  assert.equal(a.evaluate('JSON.stringify(capture())'), state, 'the completed cinematic checkpoint restores exactly');
});
