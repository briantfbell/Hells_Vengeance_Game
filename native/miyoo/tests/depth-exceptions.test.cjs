'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createSession } = require('../test-node.cjs');

function start(chapter, version) {
  const primary = fs.readFileSync(path.join(__dirname, `fixtures/checkpoint-chapter${chapter}-v${version}.json`), 'utf8');
  const a = createSession({ primary });
  a.evaluate(`resume();let depthSeed=48271+${chapter + 1};Math.random=()=>{depthSeed=depthSeed*16807%2147483647;return(depthSeed-1)/2147483646;};`);
  // Observe real renderer calls without replacing their drawing or changing story state.
  a.evaluate(`globalThis.depthFrames=[];function recordDepthFrame(){
    const frame={scene,ground:[...units.map(u=>({...u,party:true})),...campaignNPCs()],pose:CourtArc.escapePose({id:'lencia'}),calls:[]};
    const actor=chapterActor,npc=drawChapterNPC,crop=Native.crop;
    chapterActor=(u,s)=>{frame.calls.push({kind:'actor',...u,party:true});return actor(u,s);};
    drawChapterNPC=u=>{frame.calls.push({kind:'actor',...u,party:false});return npc(u);};
    Native.crop=(...args)=>{frame.calls.push({kind:'crop',args});return crop(...args);};
    try{Port.render();}finally{chapterActor=actor;drawChapterNPC=npc;Native.crop=crop;}
    depthFrames.push(frame);
  }`);
  return a;
}

test('actual Lencia feather-fall keeps source ground-feet order while painting her descent', async () => {
  const a = start(9, 11);
  a.evaluate(`const depthMotion=captureMotionFrames;captureMotionFrames=()=>{
    depthMotion();const pose=CourtArc.escapePose({id:'lencia'});
    if(pose&&pose.y>=50&&!depthFrames.length)recordDepthFrame();
  };`);
  await a.run('runChapterTenChecks()');
  const [frame] = JSON.parse(a.evaluate('JSON.stringify(depthFrames)'));
  assert.ok(frame, 'the actual controller route reaches the late feather-fall animation');
  assert.equal(frame.scene, 'court_upper');
  const sourceLencia = frame.ground.find(u => u.id === 'lencia');
  const paintedIndex = frame.calls.findIndex(u => u.id === 'lencia');
  const painted = frame.calls[paintedIndex];
  assert.deepEqual([sourceLencia.x, sourceLencia.y], [552, 192]);
  assert.deepEqual([painted.x, painted.y], [sourceLencia.x + frame.pose.x, sourceLencia.y + frame.pose.y]);
  assert.equal(painted.opacity, frame.pose.opacity);
  assert.equal(painted.escapeTilt, frame.pose.tilt);
  const crossed = frame.ground.filter(u => u.party && u.y > sourceLencia.y && u.y < painted.y);
  assert.ok(crossed.length, 'the fall crosses another actor’s feet, distinguishing ground order from air order');
  for (const party of crossed) {
    assert.ok(frame.calls.findIndex(u => u.id === party.id && u.party) > paintedIndex,
      `${party.id} stays in front according to the original standing feet`);
  }
  assert.equal(a.evaluate('quest.chapter10Complete&&quest.lenciaEscaped&&errors.length===0'), true);
});

test('actual Zara rescue paints original cell-bar crops after the imprisoned actor', async () => {
  const a = start(10, 12);
  a.evaluate(`const depthSnapshot=snapshot;snapshot=name=>{
    if(name==='zara-behind-bars')recordDepthFrame();
    return depthSnapshot(name);
  };`);
  await a.run('runChapterElevenChecks()');
  const [frame] = JSON.parse(a.evaluate('JSON.stringify(depthFrames)'));
  assert.ok(frame, 'the real rescue route reaches Zara before opening her cell');
  assert.equal(frame.scene, 'hardship_hall');
  const zaraIndex = frame.calls.findIndex(u => u.id === 'zara');
  assert.ok(zaraIndex >= 0);
  assert.equal(frame.calls[zaraIndex].y, 121);
  const bars = frame.calls.map((call, index) => ({ call, index })).filter(v => v.call.kind === 'crop');
  assert.equal(bars.length, 4);
  assert.ok(bars.every(v => v.index > zaraIndex), 'all original foreground bars occlude Zara');
  assert.deepEqual(bars.map(v => v.call.args), [306, 313, 320, 327].map(x =>
    ['hardship_hall', x, 101, x, 61, 3, 62, 255, 1000, 1000]));
  assert.equal(a.evaluate('quest.chapter11Complete&&quest.zaraFreed&&quest.zaraHidden&&errors.length===0'), true);
});
