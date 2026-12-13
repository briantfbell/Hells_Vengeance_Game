'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createSession}=require('../test-node.cjs');
const primary=JSON.stringify(require('./fixtures/kintargo-planted-v98.json'));

function card(app) {
  app.evaluate('Native.scope();Port.render()');
  const rows=app.drawing().filter(d=>d.op==='text').map(d=>d.args);
  for(const [x,y,s] of rows)assert.ok(x>=0&&x+11*s.length<=640&&y>=0&&y+20<=480,s);
  const lines=rows.map(row=>row[2]);
  assert.ok(lines.includes('KINTARGO COMPLETE'));
  assert.deepEqual(lines.filter(s=>s.includes('Continue')),['A: Continue to Chapter Two']);
  assert.ok(!lines.some(s=>s.includes('B+Pad')));
  return lines;
}
const escape=app=>app.run('(async()=>{resume();await key(4);await dismiss();})()');

test('the dock card reflects a failed escape write until the player retries from Pause',async()=>{
  const app=createSession({primary}),write=app.context.Native.writeSave;
  app.context.Native.writeSave=()=>false;
  await escape(app);
  assert.equal(app.files().primary,primary);
  const lines=card(app);
  assert.ok(lines.includes('Checkpoint not saved'));
  assert.ok(lines.includes('Retry with START, then Save checkpoint.'));
  assert.ok(lines.some(s=>s.startsWith('Save failed.')));
  assert.ok(!lines.some(s=>/checkpoint (is )?saved/i.test(s)));
  app.context.Native.writeSave=write;
  await app.run('(async()=>{for(const b of [8,1,4])await key(b);})()');
  assert.equal(JSON.parse(app.files().primary).quest.done,true);
  assert.equal(app.files().backup,primary);
  const retried=card(app);
  assert.equal(retried.filter(s=>s==='Checkpoint saved').length,1);
  assert.ok(!retried.some(s=>s.includes('Retry')||s.includes('not saved')));
  const loaded=createSession(app.files());
  loaded.evaluate('resume()');
  assert.ok(card(loaded).includes('Checkpoint saved'));
  for(const [b,menu] of [[6,'inventory'],[7,'party'],[9,'details'],[8,'pause']]){
    await loaded.run('key('+b+')');
    assert.equal(loaded.evaluate('overlay.kind'),menu);
    loaded.evaluate('Native.scope();Port.render()');
    assert.ok(!loaded.drawing().some(d=>d.op==='text'&&d.args[2]==='KINTARGO COMPLETE'));
    await loaded.run('key(5)');
    assert.ok(card(loaded).includes('Checkpoint saved'));
  }
  await loaded.run('(async()=>{await key(4);await dismiss();})()');
  assert.equal(loaded.evaluate('!!quest.chapter2'),true);
});

test('a blocked primary keeps the dock card unsaved even after a manual slot succeeds',async()=>{
  const app=createSession({primary});
  app.evaluate('resume();retryReadBlocked=true;setCheckpointError("Read failed. Autosave paused. START then Y for slots.")');
  app.context.Native.readSave=()=>null;
  let writes=0;
  app.context.Native.writeSave=()=>{writes++;return true;};
  await app.run('(async()=>{await key(4);await dismiss();})()');
  assert.ok(card(app).includes('START, then Y for manual save slots.'));
  await app.run('(async()=>{for(const b of [8,7,1,1,1,4,6,8])await key(b);})()');
  assert.equal(JSON.parse(app.files().slots[1]).quest.done,true);
  assert.ok(card(app).includes('Checkpoint not saved'));
  assert.equal(app.files().primary,primary);
  assert.equal(writes,0);
});
