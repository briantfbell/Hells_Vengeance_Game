'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createSession}=require('../test-node.cjs');
const assets=require('../build/assets.json');

test('the hall and five face crops stay in a single atlas and match the selected full figure',()=>{
  const hall=assets.extraAtlases.find(a=>a.name==='lead-hall');
  assert.deepEqual([hall.w,hall.h,hall.entries.length],[192,384,6]);
  assert.equal(hall.entries[0].src,'lead-hall.png');
  for(const [i,entry]of hall.entries.slice(1).entries()){
    const src=assets.portraits[i];
    assert.equal(entry.src,src.src);
    assert.ok(entry.x>=src.x && entry.y===src.y && entry.x+entry.w<=src.x+src.w);
    assert.ok(entry.y+entry.h<=src.y+src.h && entry.h===entry.w);
    assert.ok(entry.dx>=0&&entry.dx+64<=hall.w && entry.dy>=256 && entry.dy+64<=hall.h);
  }
});

test('D-pad selection highlights the correct opening hero and keeps each biography and ability inside the panel',async()=>{
  const a=createSession();
  a.evaluate("mode='selection';selection=0;bootSession=true");
  const state=a.files();
  for(let i=0;i<5;i++){
    a.evaluate('Native.scope();Port.render()');
    const calls=a.drawing();
    const blits=calls.filter(c=>c.op==='blit').map(c=>c.args);
    assert.equal(blits.filter(r=>r[0]==='lead-hall').length,6);
    assert.deepEqual(blits.find(r=>r[0]==='portraits').slice(3,7),[128*i,0,128,180]);
    assert.ok(calls.some(c=>c.op==='box'&&c.args[0]===9+126*i&&c.args[4]==='#ffe092'));
    const names=calls.filter(c=>c.op==='text').map(c=>c.args);
    assert.ok(names.some(r=>r[2]===a.evaluate('ascii(BIOS[OPENING_ROSTER[selection]].name)')));
    for(const [x,y,value]of names){
      assert.ok(x>=8&&x+value.length*11<=632,value);
      assert.ok(y>=8&&y+20<=472,value);
      if(y>=69&&y<316){
        assert.ok(x>=224&&x+value.length*11<=622,value);
        if(y<260)assert.ok(y+20<=260,value);
        else assert.ok(y+20<=312,value);
      }
    }
    await a.run('key(3)');
  }
  assert.equal(a.evaluate('selection'),0);
  await a.run('key(2)');assert.equal(a.evaluate('selection'),4);
  await a.run('key(5)');assert.equal(a.evaluate('mode'),'boot');
  assert.deepEqual(a.files(),state);
});
