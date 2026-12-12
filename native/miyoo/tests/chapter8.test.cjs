'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter7-v9.json'),'utf8');function start(){const a=createSession({primary:fixture});a.evaluate('resume()');return a;}
test('complete ArmoryArc source and targeted input audit preserve split parties and jail rescue',async()=>{
 const source=fs.readFileSync(path.join(__dirname,'../../../art-test/armory-jail-chapter.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source.replace('return {install,load,mapImage','return {nativeStage:()=>({release,joiningFight,jailBeat,riverEdge,releaseDuration}),install,load,mapImage')));
 const a=start();a.evaluate('globalThis.NativeAuditStart=8');await a.run('runChecks()');assert.equal(a.evaluate('quest.chapter8Complete'),true);assert.equal(a.evaluate('errors.length'),0);
});
test('disposed scimitar cannot be equipped through inventory and defeat menu retains checkpoint',async()=>{
 const a=start(),saved=a.files().primary;a.evaluate('openOverlay("inventory");Port.press(4);Port.release(4)');assert.equal(a.evaluate('inventory.equipped.freya'),'naginata');a.evaluate('overlay=null');
 await a.run(`(async()=>{
  run(()=>fail('The party falls.'));
  for(let i=0;i<120&&!dialog?.choosing;i++){if(dialog)await key(4);else await pause();}
  check(dialog?.choosing&&dialog.choices.some(s=>s==='Return to main menu'),'original defeat menu follows every body page');
  const current=dialog,index=current.choices.indexOf('Return to main menu');
  while(current.choice!==index)await key(1);
  while(dialog===current)await key(4);
  await until(()=>mode==='menu'&&!taskBusy,'defeat returns to menu');
 })()`);assert.equal(a.files().primary,saved);a.evaluate('resume()');assert.equal(a.evaluate('quest.chapter7Complete'),true);
});
test('river ripple and jail fire use native alpha gradients; extinguished jail changes map',()=>{
 const a=start();a.evaluate(`quest.chapter8=true;quest.jailReached=true;setScene('burning_jail',328,312);Port.render()`);assert.ok(a.drawing().some(d=>d.op==='radial'&&d.args[5]>0&&d.args[7]===0));a.evaluate('quest.cimriRecovered=true;Port.render()');assert.ok(a.drawing().some(d=>d.op==='background'&&d.args[0]==='escape_jail'));assert.ok(!a.drawing().some(d=>d.op==='radial'));
 a.evaluate(`Native.scope('world');const ripple=nativeCanvas();ripple.strokeStyle='#a2c4cc80';ripple.globalAlpha=.5;ripple.beginPath();ripple.ellipse(328,390,22,4,0,0,Math.PI*2);ripple.stroke();`);const lines=a.drawing().filter(d=>d.op==='line');assert.ok(lines.length>20);assert.ok(lines.every(d=>d.args[6]>=63&&d.args[6]<=65));
});
test('unsupported targeted audit chapter is rejected before a false pass',async()=>{
 const a=start();a.evaluate('globalThis.NativeAuditStart=99');await assert.rejects(a.run('runChecks()'),/Unsupported native audit chapter/);assert.equal(a.evaluate('TestDone'),false);
});
