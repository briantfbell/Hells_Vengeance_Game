'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter50-v52.json'),'utf8');
function start(primary=fixture){const a=createSession({primary});a.evaluate('resume()');return a;}
const {assertEnemyHeaders}=require('./geometry/combat-headers.cjs');
test('single unchanged Rachikan source preserves the early boarder and passes the complete late raid button audit',async()=>{
 const source=fs.readFileSync(path.join(__dirname,'../../../art-test/rachikan.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.equal(compiled.split(source).length,2,'one original definition');assert.equal((compiled.match(/Rachikan\.install\(\);/g)||[]).length,1,'one late install');
 const generator=fs.readFileSync(path.join(__dirname,'../generate.cjs'),'utf8');assert.equal((generator.match(/"rachikan\.js"/g)||[]).length,1,'one existing provenance input');const provenance=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/provenance.json'),'utf8'));assert.equal(provenance.inputs['art-test/rachikan.js'],crypto.createHash('sha256').update(source).digest('hex'));
 const a=start();assert.equal(a.evaluate('COMBAT_IDLES.western_star_boarder===Rachikan.pirateModel'),true);assert.equal(a.evaluate('STATS.western_star_boarder.hp'),11);assert.equal(a.evaluate("scenes.ballerina_deck.points.filter(p=>p.id==='rachikanLand').length"),1);a.evaluate('globalThis.NativeAuditStart=51');await a.run('runChecks()');assert.equal(a.evaluate('quest.rachikanComplete'),true);assert.equal(a.evaluate('errors.length'),0);
 for(const key of ['ballerinaWatchTaken','rachikanReached','rachikanSurveyed','rachikanRaidWon']){const s=JSON.parse(a.files().primary);s.quest[key]=false;assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false,key);}
 for(const key of ['rachikanReached','rachikanSurveyed','rachikanRaidWon','rachikanComplete'])for(const bad of [1,'true',null,[]]){const s=JSON.parse(a.files().primary);s.quest[key]=bad;assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false,'typed '+key);}
});
test('real survey and fallen checkpoints preserve four readable defenders, original return position and solo Draymus',async()=>{
 let a=start();await a.run("chapterInteract('rachikanLand')");assert.equal(a.evaluate("units.length===5&&!units.some(u=>u.id==='guapo')"),true);assert.equal(await a.run("Rachikan.interact('rachikanRaid')"),false);assert.equal(await a.run("Rachikan.interact('rachikanCount')"),false);await a.run("chapterInteract('rachikanSurvey')");assert.equal(a.evaluate('save(true)'),true);const surveyed=a.evaluate('JSON.stringify(capture())');a=start(a.files().primary);assert.equal(a.evaluate('JSON.stringify(capture())'),surveyed);assert.equal(a.evaluate('Rachikan.target().id'),'rachikanRaid');
 await a.run("chapterInteract('rachikanRaid')");assert.equal(a.evaluate('battle.enemies.length'),4);assert.equal(a.evaluate('NATIVE_ART.enemies.rachikan_pirate.attackFrames'),true);assert.deepEqual(Array.from(a.evaluate('NATIVE_ART.idleCycles.rachikan_pirate')),[0,2]);const returned=Array.from(a.evaluate('battle.returnPosition'));
 a.evaluate('Port.render()');assert.equal(a.evaluate('battle.reveal'),true);assert.equal(a.drawing().filter(d=>d.op==='text'&&d.args[1]===24).length,0,'initiative masks enemy labels');await a.run("(async()=>{await key(4);await until(()=>!battle.busy&&!taskBusy&&!!activeUnit(),'first real party turn');})()");a.evaluate('Port.render()');assertEnemyHeaders(a,['Pirate 1 21/21','Pirate 2 21/21','Pirate 3 21/21','Pirate 4 21/21']);
 await a.run("chapterFight('rachikan_raid')");assert.equal(a.evaluate('quest.rachikanRaidWon&&!quest.rachikanComplete&&units.length===5'),true);assert.deepEqual(Array.from(a.evaluate('[units[0].x,units[0].y]')),returned.slice(0,2));a.evaluate('Port.render()');const m=a.evaluate('NATIVE_ART.npcs.rachikan_pirate');
 const poses=a.drawing().filter(d=>d.op==='blit'&&d.args[0]===m.atlas&&d.args[5]===m.cell).map(d=>[d.args[3]/m.cell,d.args[4]/m.cell]);
 assert.deepEqual(poses.sort(),[[0,m.proneRow],[0,m.proneRow+1],[1,m.proneRow],[2,m.proneRow]]);
 assert.equal(a.evaluate('save(true)'),true);const fallen=a.evaluate('JSON.stringify(capture())');a=start(a.files().primary);assert.equal(a.evaluate('JSON.stringify(capture())'),fallen);assert.equal(a.evaluate('Rachikan.npcs().every(n=>n.pose===\'prone\')&&units.length===5'),true);const resources=a.evaluate('JSON.stringify({hp,uses,potions,mendUses,inventory})');await a.run("chapterInteract('rachikanCount')");assert.equal(a.evaluate("quest.rachikanComplete&&units.length===1&&units[0].id==='draymus'&&scene==='rachikan_ruins'"),true);assert.equal(a.evaluate('JSON.stringify({hp,uses,potions,mendUses,inventory})'),resources);
 assert.equal(a.evaluate('save(true)'),true);a=start(a.files().primary);assert.equal(a.evaluate("units.length===1&&units[0].id==='draymus'"),true);assert.equal(a.evaluate('errors.length'),0);const s=JSON.parse(a.files().primary);s.scene='ballerina_deck';assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false,'landed company cannot resume aboard the deck');s.scene='rachikan_ruins';for(const key of ['rachikanReached','rachikanSurveyed','rachikanRaidWon','rachikanComplete'])delete s.quest[key];assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false,'ruins require the landing flag');
});
test('native ruins retain original transparent map and phase-zero source ocean palette',()=>{
 const assets=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/assets.json'),'utf8')),layer=assets.mapLayers.rachikan_ruins;assert.equal(assets.maps.rachikan_ruins,'rachikan-ruins-v1.png');assert.equal(layer.foreground,'rachikan-ruins-v1.png');assert.equal(layer.contain,true);assert.equal(layer.background.type,'ocean');assert.equal(layer.background.speed,3);assert.deepEqual(layer.background.palette,['#142730','#203640','#3b5056','#566a70']);assert.equal(fs.readFileSync(path.join(__dirname,'../../../art-test/rachikan-ruins-v1.png'))[25],6);
});

test('the raid and quay keep their own kerchiefs through movement, falls and the courtyard',()=>{
 const a=createSession();
 function check(code,family,slot,phase,alpha=255){
  a.evaluate('Native.scope();'+code);
  const calls=a.drawing().filter(d=>d.op==='blit');
  const stamp=family?.slots[slot]?.[phase];
  assert.equal(calls.length,stamp?2:1,code);
  if(!stamp)return;
  const [name,x,y,sx,sy,w,h,opacity]=calls[1].args;
  assert.deepEqual([name,sx,sy,w,h,opacity],[family.atlas,stamp.sx,family.sy,family.w,family.h,alpha]);
  assert.equal(opacity,calls[0].args[7]);
  assert(x>0&&x+w<640&&y>40&&y+h<300);
  return calls[0].args[3];
 }
 const families=a.evaluate('NATIVE_ART.trims');
 for(const [kind,count,id] of [['rachikan_raid',4,'rachikan_pirate'],['western_star_pezzack_ambush',3,'western_star_boarder']]){
  const family=families[kind];
  assert.equal(family.slots[0],null);
  assert.equal(new Set(family.slots.flat().filter(Boolean).map(t=>t.sx)).size,4*(count-1));
  assert(family.h<=24&&family.sy===256);
  a.evaluate("battle={kind:'"+kind+"',enemies:Array.from({length:"+count+"},()=>({id:'"+id+"',hp:12,idleOffset:0}))}");
  for(let i=0;i<count;i++){
   const unit='battle.enemies['+i+']',draw='drawCombatActor('+unit+')';
   check("reduce.matches=false;clock=0;"+draw,family,i,0);
   check("clock=.6;"+draw,family,i,2);
   check("reduce.matches=true;battle.animation={actor:"+unit+",target:units[0],type:'attack',duration:300,start:performance.now()};"+draw,family,i,1);
   const col=check("battle.animation=null;"+unit+".hp=0;"+draw,family,i,3,count===4?64:204);
   if(i===3)assert.equal(col,0,'fourth costume over the repeated first combat fall');
  }
 }
 check("battle={kind:'western_star_boarding',enemies:[{id:'western_star_boarder',hp:11},{id:'western_star_captain',hp:28},{id:'western_star_boarder',hp:11}]};drawCombatActor(battle.enemies[2])");
 a.evaluate("battle=null;scene='rachikan_ruins';reduce.matches=false;clock=.6");
 const world=families.rachikan_ruins;
 assert(world.h<=16&&world.sy===192);
 for(const i of [3,1,2,0]){
  const draw='drawChapterNPC(Rachikan.npcs()['+i+'])';
  check("quest.rachikanRaidWon=false;"+draw,world,i,2);
  check("quest.rachikanRaidWon=true;"+draw,world,i,3);
 }
});
