'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');const {createSession}=require('../test-node.cjs');
const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter53-v55.json'),'utf8');function start(primary=fixture){const a=createSession({primary});a.evaluate('resume()');return a;}
async function scout(a){await a.run("(async()=>{await chapterInteract('bellflowerBarnLead');await chapterInteract('bellflowerBarnScout');check(save(true),'scouted barn');})()");}
async function beginSiege(a){await a.run("(async()=>{await walkNear('bellflowerBarnSummon');await key(4);for(let i=0;i<100&&BellflowerBarn.nativeStage().siege?.epoch!==epoch;i++){if(dialog)await key(4);else await pause();}check(BellflowerBarn.nativeStage().siege?.epoch===epoch,'original siege begins');})()");}
function at(a,time){a.evaluate('Port.tick(Math.max(0,'+time+'-(performance.now()-BellflowerBarn.nativeStage().siege.at)/1000));Port.render()');}
test('the siege holds field directions until the player can act again',async()=>{
 for(const reduced of [false,true]){
  const a=start();a.evaluate('reduce.matches='+reduced);
  const checkField=(active,target)=>{
   a.evaluate('Port.render()');
   assert.equal(a.evaluate('NativeQuestMarker.current().targets[0].id'),target,'the map still knows the objective');
   const cmds=a.drawing();
   assert.equal(cmds.some(d=>d.op==='line'&&d.args[4]==='#f2cf7e'&&d.args[6]===204),active);
   const footer=cmds.filter(d=>d.op==='text'&&[443,460].includes(d.args[1])).map(d=>d.args[2]);
   if(active){
    assert.equal(footer[0],'A:');
    assert.equal(footer[1],a.evaluate('nearPoint().label'));
   }else assert.deepEqual(footer,[]);
  };
  await scout(a);
  await a.run("walkNear('bellflowerBarnSummon')");
  checkField(true,'bellflowerBarnSummon');
  await beginSiege(a);
  checkField(false,'bellflowerBarnSummon');
  a.evaluate('Port.press(4);Port.release(4);Port.press(8);Port.release(8)');
  assert.equal(a.evaluate('overlay?.kind'),'pause');
  a.evaluate('Port.press(8);Port.release(8)');
  checkField(false,'bellflowerBarnSummon');
  await a.run("until(()=>quest.bellflowerBarnLeveled,'collapse')");
  assert.equal(a.evaluate('taskBusy&&!dialog'),true);
  checkField(false,'bellflowerBarnAftermath');
  await a.run("until(()=>!!dialog,'aftermath dialogue')");
  a.evaluate('Port.render()');
  assert.ok(a.drawing().some(d=>d.op==='text'&&d.args[2].includes('A: Continue')));
  await a.run("chapterDismiss();");
  await a.run("walkNear('bellflowerBarnAftermath')");
  checkField(true,'bellflowerBarnAftermath');
  await a.run("chapterInteract('bellflowerBarnAftermath')");
  assert.equal(a.evaluate('quest.bellflowerBarnComplete&&!errors.length'),true);
 }
});
test('original barn source, demolition, fleeing agents and aftermath pass the real button audit',async()=>{
 const source=fs.readFileSync(path.join(__dirname,'../../../art-test/bellflower-barn.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source.replace('return {install,load,mapImage','return {nativeStage:()=>({siege,collapseAt,escapeRoutes}),install,load,mapImage')));const provenance=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/provenance.json'),'utf8'));assert.equal(provenance.inputs['art-test/bellflower-barn.js'],crypto.createHash('sha256').update(source).digest('hex'));
 const a=start();a.evaluate('globalThis.NativeAuditStart=54');await a.run('runChecks()');assert.equal(a.evaluate('quest.bellflowerBarnComplete'),true);assert.equal(a.evaluate('errors.length'),0);
 for(const key of ['bellflowerBargeComplete','bellflowerBarnReached','bellflowerBarnScouted','bellflowerBarnLeveled']){const s=JSON.parse(a.files().primary);s.quest[key]=false;assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false,key);}
 for(const key of ['bellflowerBarnReached','bellflowerBarnScouted','bellflowerBarnLeveled','bellflowerBarnComplete'])for(const bad of [1,'true',null,[]]){const s=JSON.parse(a.files().primary);s.quest[key]=bad;assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false,'typed '+key);}
 const s=JSON.parse(a.files().primary);s.scene='egorian_migos_hideaway';assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false,'company cannot resume in Migos after departing for the barn');
});
test('actual source draw calls preserve mirrored clipped elementals, three small agents, ruin crossfade and persistent dust',async()=>{
 const a=start(),resources=a.evaluate('JSON.stringify({hp,uses,potions,mendUses,inventory})');await scout(a);await beginSiege(a);at(a,.2);const early=a.drawing().filter(d=>d.op==='blit'&&d.args[0]==='chapter-54-earth-world');assert.equal(early.length,2);assert.ok(early[0].args[4]>=160&&early[1].args[4]<160,'left elemental mirrored and right elemental forward');assert.ok(early[0].args[2]+early[0].args[6]<=222&&early[1].args[2]+early[1].args[6]<=220,'source emergence clips stay at the ground');
 at(a,1.3);const agents=JSON.parse(a.evaluate('JSON.stringify(BellflowerBarn.npcs())'));assert.equal(agents.length,3);assert.ok(agents.every(n=>n.height===34&&n.opacity>0));const meta=a.evaluate('NATIVE_ART.bellflowerBarnAgent');assert.equal(a.drawing().filter(d=>d.op==='blit'&&d.args[0]===meta.atlas).length,3);const overlay=a.drawing().find(d=>d.op==='crop'&&d.args[0]==='bellflower-barn-ruined');assert.ok(overlay);assert.ok(Math.abs(overlay.args[7]-Math.round((1.3-1.1)/(1.56-1.1)*255))<=1);const striking=a.drawing().filter(d=>d.op==='blit'&&d.args[0]==='chapter-54-earth-world');assert.equal(striking.length,2);assert.ok(striking.some(d=>d.args[3]!==early[striking.indexOf(d)].args[3]),'source strike tilt selects a changed prebaked frame');
 await a.run('chapterDismiss()');assert.equal(a.evaluate('quest.bellflowerBarnLeveled&&!quest.bellflowerBarnComplete&&!battle'),true);a.evaluate('Port.render()');assert.equal(a.drawing().filter(d=>d.op==='box'&&['#aaa18f','#776d62'].includes(d.args[4])).length,13);assert.equal(a.evaluate('JSON.stringify({hp,uses,potions,mendUses,inventory})'),resources);assert.equal(a.evaluate('save(true)'),true);const b=start(a.files().primary);assert.equal(b.evaluate("BellflowerBarn.mapImage().nativeScene==='bellflower-barn-ruined'&&BellflowerBarn.target().id==='bellflowerBarnAftermath'&&units.length===5"),true);assert.equal(a.evaluate('errors.length'),0);
 const assets=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/assets.json'),'utf8')),atlas=assets.extraAtlases.find(a=>a.name==='chapter-54-earth-world');assert.equal(atlas.entries.length,34);assert.ok(atlas.w*atlas.h*3<2700000);assert.equal(atlas.entries.filter(e=>e.flipLocal).length,17);assert.equal(assets.mapLayers['bellflower-barn-ruined'].foreground,'bellflower-barn-ruined-v1.png');assert.equal(assets.extraAtlases.find(a=>a.name==='chapter-53-world-64').entries[0].height,39,'barge rescuer scale remains intact');
});
test('all elemental tilts fit one cell and stay planted at the original screen pivot',async()=>{
 const a=start(),im=a.evaluate("art['bellflower-earth-elemental-v1.png']");
 const assets=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/assets.json'),'utf8'));
 const atlas=assets.extraAtlases.find(t=>t.name===im.nativeTransformAtlas);
 for(const f of atlas.entries){
  assert.equal(f.rotateInset,im.nativeRotateInset);
  const angle=f.rotate*Math.PI/180;
  for(const x of [-f.targetWidth/2,f.targetWidth/2])for(const y of [-Math.round(f.height),0]){
   const left=f.size/2+x*Math.cos(angle)-y*Math.sin(angle);
   const top=atlas.cellHeight-1-f.rotateInset+x*Math.sin(angle)+y*Math.cos(angle);
   assert.ok(left>=0&&left<=f.size&&top>=0&&top<=atlas.cellHeight,'tilted source bounds stay inside the cell');
  }
 }
 await scout(a);await beginSiege(a);
 for(const t of [.2,.57,.85,1.07]){
  at(a,t);
  const calls=a.drawing().filter(d=>d.op==='blit'&&d.args[0]===atlas.name);
  assert.equal(calls.length,2);
  const lift=Math.max(0,1-t/.48)*34,hit=t>.76?Math.sin((t-.76)*16)*(2.5-t)*3:0;
  for(const [i,{args}]of calls.entries()){
   const ground=40+[177,175][i];
   assert.equal(args[2]+atlas.cellHeight-1-im.nativeRotateInset,ground+Math.round(lift+hit));
   assert.equal(args[2]+args[6],ground+5,'source emergence and impact clip at the ground');
  }
 }
});

test('scouting gate, cancelled epoch and reduced-motion completion keep original health and location rules',async()=>{
 let a=start();await a.run("chapterInteract('bellflowerBarnLead')");assert.equal(await a.run("BellflowerBarn.interact('bellflowerBarnSummon')"),false);assert.equal(await a.run("BellflowerBarn.interact('bellflowerBarnAftermath')"),false);await a.run("chapterInteract('bellflowerBarnScout')");assert.equal(a.evaluate('save(true)'),true);const saved=a.files().primary;await beginSiege(a);at(a,.3);a.evaluate('resume();Port.render()');assert.equal(a.evaluate("!quest.bellflowerBarnLeveled&&BellflowerBarn.npcs().length===0&&BellflowerBarn.mapImage().nativeScene==='egorian_bellflower_barn'"),true);assert.equal(a.drawing().filter(d=>d.op==='blit'&&d.args[0]==='chapter-54-earth-world').length,0);
 a=start(saved);a.evaluate('reduce.matches=true');const resources=a.evaluate('JSON.stringify({hp,uses,potions,mendUses,inventory})');await a.run("chapterInteract('bellflowerBarnSummon')");assert.equal(a.evaluate("quest.bellflowerBarnLeveled&&!quest.bellflowerBarnComplete&&BellflowerBarn.npcs().length===0&&BellflowerBarn.mapImage().nativeScene==='bellflower-barn-ruined'"),true);await a.run("chapterInteract('bellflowerBarnAftermath')");assert.equal(a.evaluate('quest.bellflowerBarnComplete'),true);assert.equal(a.evaluate('JSON.stringify({hp,uses,potions,mendUses,inventory})'),resources);assert.equal(a.evaluate('save(true)'),true);const s=JSON.parse(a.files().primary);for(const key of ['bellflowerBarnReached','bellflowerBarnScouted','bellflowerBarnLeveled','bellflowerBarnComplete'])delete s.quest[key];assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false,'barn location requires arrival');assert.equal(a.evaluate('errors.length'),0);
});
test('native transformed image bridge rejects unsupported angles, shears, scales and geometry',()=>{
 const a=start();for(const code of ["g.rotate(.8)","g.scale(2,1)","g.scale(1,.5)"]){assert.throws(()=>a.evaluate("{const g=nativeCanvas();"+code+";const im=art['bellflower-earth-elemental-v1.png'];g.drawImage(im,-56,-im.nativeHeight,112,im.nativeHeight)}"),/Unsupported native transformed image/);}
 assert.throws(()=>a.evaluate("{const g=nativeCanvas(),im=art['bellflower-earth-elemental-v1.png'];g.drawImage(im,0,0,112,im.nativeHeight)}"),/Unsupported native transformed image geometry/);
});
