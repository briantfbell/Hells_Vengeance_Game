'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter26-v28.json'),'utf8');function start(){const a=createSession({primary:fixture});a.evaluate('resume()');return a;}
test('unchanged night camp source and input audit preserve all encounters, injury and rescue',async()=>{const source=fs.readFileSync(path.join(__dirname,'../../../art-test/whisperwood-camp.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source));const a=start();a.evaluate('globalThis.NativeAuditStart=27');await a.run('runChecks()');assert.equal(a.evaluate('quest.whisperwoodNightComplete'),true);assert.ok(a.evaluate('NATIVE_ART.npcs.bob.proneRow')>=0);const s=JSON.parse(a.files().primary);s.quest.whisperwoodGiantCleared=false;assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false);assert.equal(a.evaluate('errors.length'),0);});
test('watch rest preserves potions and performs source half-health and spell recovery',async()=>{const a=start();await a.run("chapterInteract('whisperwoodMakeCamp')");const stock=a.evaluate('potions');a.evaluate('for(const id of CORE){hp[id]=1;uses[id]=1;}mendUses=0;quest.mosswaterSpent=5;quest.dragonHelmSpent=3;');await a.run("chapterInteract('whisperwoodWatch')");assert.equal(a.evaluate('CORE.every(id=>hp[id]===Math.min(STATS[id].hp,1+Math.ceil(STATS[id].hp*.5))&&uses[id]===0)'),true);assert.equal(a.evaluate('mendUses'),2);assert.equal(a.evaluate('quest.mosswaterSpent+quest.dragonHelmSpent'),0);assert.equal(a.evaluate('potions'),stock);assert.equal(a.evaluate('visiblePoints().map(p=>p.id).join()'),'whisperwoodWebs');});

test('D-pad and SELECT distinguish both Whisperwood spiders by their field number', async () => {
 const a = start();
 await a.run(`(async()=>{
  let seed = 48278;
  Math.random = () => { seed = seed*16807%2147483647; return (seed-1)/2147483646; };
  for (const id of ['whisperwoodMakeCamp','whisperwoodWatch','whisperwoodWebs']) await chapterInteract(id);
  await key(4);
  await until(()=>!battle.busy && !!activeUnit(), 'first turn');
  await key(4);
 })()`);
 const turn = a.evaluate('battle.turn');
 for (const n of [1, 2]) {
  if (n === 2) await a.run('key(3)');
  a.evaluate('Port.render()');
  const rows = a.drawing().filter(c=>c.op==='text').map(c=>c.args[2]);
  assert.ok(rows.includes('Giant Spider ' + n));
  assert.equal(a.evaluate('battle.enemies[battle.target].shortName'), 'Spider ' + n);
  await a.run('key(9)');
  const details = a.evaluate("NativeCombatUI.inspectionRows().map(r=>r.text).join('\\n')");
  assert.ok(details.includes('Selected target: Giant Spider ' + n));
  for (const number of [1, 2]) assert.match(details, new RegExp('Giant Spider ' + number + ' - Venomous bite'));
  await a.run('key(5)');
 }
 assert.equal(a.evaluate('battle.turn'), turn);
 assert.equal(a.evaluate('battle.target'), 1);
});

test('fallen spiders and the kneeling ettercap use the last camp row, leaving Bob on the field',async()=>{
 const a=start();
 await a.run(`(async()=>{
  for(const id of ['whisperwoodMakeCamp','whisperwoodWatch','whisperwoodWebs'])await chapterInteract(id);
 })()`);
 const saved=a.files().primary;
 a.evaluate('battle.reveal=null');
 const atlas='chapter-27-combat-128';
 const frame=i=>{
  a.evaluate('Native.scope();drawCombatActor(battle.enemies['+i+'])');
  return a.drawing().filter(c=>c.op==='blit').map(c=>c.args);
 };
 for(const i of [2,1,0]){
  const [x,y]=Array.from(a.evaluate('(()=>{const p=battlePosition(battle.enemies['+i+']);return [p.x,p.y];})()'));
  const active=frame(i)[0];
  assert.equal(active[0],atlas);assert.equal(active[4],i===2?128:0);
  a.evaluate('battle.enemies['+i+'].hp=0');
  for(const reduced of [false,true]){
   a.evaluate('reduce.matches='+reduced);
   assert.deepEqual(frame(i),[[atlas,x-64,y-128,i*128,512,128,128,204]]);
  }
 }
 const box=a.context.Native.spriteBounds(atlas,4,128,3);
 assert.ok(box.left>0&&box.top>0&&box.right<128&&box.bottom<128);
 assert.equal(a.evaluate('NATIVE_ART.npcs.bob.atlas'),'chapter-27-world-64');
 assert.equal(a.files().primary,saved);
 assert.equal(a.evaluate('errors.length'),0);
});
