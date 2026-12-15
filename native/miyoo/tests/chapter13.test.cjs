'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter12-v14.json'),'utf8');function start(){const a=createSession({primary:fixture});a.evaluate('resume()');return a;}
test('Quiet Knives source and full input audit preserve unrest, theft, inn escape and Corrine',async()=>{const source=fs.readFileSync(path.join(__dirname,'../../../art-test/kantaria-covert.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source.replace('return {install,load,mapImage','return {nativeStage:()=>({crowdMovesAt}),install,load,mapImage')));const a=start();a.evaluate('globalThis.NativeAuditStart=13');await a.run('runChecks()');assert.equal(a.evaluate('quest.chapter13Complete&&quest.corrineAssigned'),true);assert.equal(a.evaluate('errors.length'),0);});
test('Freya speech remains available and Corrine keeps one front-facing pose at the refuge',async()=>{const a=start();a.evaluate("quest.chapter13=true;quest.marketSurveyed=true;setScene('kantaria_market',328,200)");await a.run("chapterInteract('marketStir',()=>0)");assert.equal(a.evaluate('quest.marketRiot'),true);a.evaluate("quest.caveRested=true;setScene('fungus_shelter',328,200);Port.render()");const meta=a.evaluate('NATIVE_ART.npcs.corrine'),actor=a.drawing().find(d=>d.op==='blit'&&d.args[0]===meta.atlas&&d.args[4]===meta.row*meta.cell);assert.ok(actor);a.evaluate('Port.tick(1.2);Port.render()');assert.deepEqual(a.drawing().find(d=>d.op==='blit'&&d.args[0]===meta.atlas&&d.args[4]===meta.row*meta.cell),actor);});
test('burned inn checkpoint resumes into its second interaction and rejects an escape without fire',async()=>{const a=start();a.evaluate("quest.chapter13=true;quest.uskwoodReturned=true;setScene('uskwood_last_night',328,216)");await a.run("(async()=>{await chapterInteract('uskwoodEscapeFight');check(quest.uskwoodBurned&&!battle,'first interaction is fire only');check(save(true),'burned inn saved');resume();await chapterInteract('uskwoodEscapeFight');check(battle?.kind==='covert_escape','second interaction starts battle');})()");const raw=JSON.parse(a.files().primary);raw.quest.uskwoodBurned=false;raw.quest.escapeOpened=true;assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(raw))+')'),false);});

test('Narikopolus keeps the glass, cargo and way out in sync through a save and resume',async()=>{
 const a=start(),e=a.evaluate;
 e("for(const flag of CovertArc.chain){quest[flag]=true;if(flag==='guildRecordsTampered')break;}setScene('kantaria_manor',328,232)");
 const paint=t=>{e("Native.scope();CovertArc.effects(nativeCanvas(),"+t+")");return a.drawing();};
 const cargo=()=>e("Inventory.items(quest,potions).filter(i=>i.id==='manorArtifacts').length");
 assert.equal(cargo(),0);
 assert.equal(paint(.55).length,0,'wait for the patrol');
 await a.run("chapterInteract('manorSurvey')");
 assert.equal(e('NativeQuestMarker.current().target.id'),'takeManorArtifacts');
 assert.ok(paint(.55).length>0);
 assert.notDeepEqual(paint(.55),paint(1.25),'glint crosses the cabinet');
 e('reduce.matches=true');
 assert.deepEqual(paint(.55),paint(1.25));
 e("setScene('kantaria_manor',328,152)");
 await a.run("chapterInteract('takeManorArtifacts')");
 const empty=paint(.55);
 assert.equal(empty.filter(d=>d.op==='box'&&d.args[4]==='#241b19').length,3);
 assert.ok(empty.every(d=>d.args[0]>=280&&d.args[0]+d.args[2]<=360&&d.args[1]>=128&&d.args[1]+d.args[3]<=148));
 e('Port.render()');
 const frame=a.drawing(),glass=frame.findLastIndex(d=>d.op==='box'&&d.args[4]==='#241b19');
 assert.ok(glass>=0&&glass<frame.findIndex(d=>d.op==='blit'&&d.args[0]==='walking'),
  'the closest row leaves the leader in front of the glass');
 assert.equal(cargo(),1);
 assert.equal(e("save(true)"),true);
 e('resume();reduce.matches=false');
 assert.deepEqual(paint(2.5),empty);
 assert.equal(cargo(),1);
 assert.equal(e('NativeQuestMarker.current().target.id'),'innReturn');
 assert.equal(e("CovertArc.goal()"),'Return to the Uskwood.');
 assert.equal(e('errors.length'),0);
});

test('shared field fire curls, respects the market fade and freezes in reduced motion',()=>{
 const a=start(),e=a.evaluate;
 const render=t=>{
  e("Native.scope();{const g=nativeCanvas();g.globalAlpha=.35;PresentationPolish.worldFire(g,"+t+",[[146,146],[326,140],[515,141],[515,237]]);check(g.globalAlpha===.35&&g.globalCompositeOperation==='source-over','restore fire layer');}");
  return a.drawing();
 };
 const active=render(.2);
 assert.ok(active.length>0&&active.length<=300,'four fires stay within the field drawing budget');
 assert.equal(active.filter(d=>d.op==='radial').length,4);
 assert.ok(active.filter(d=>d.op==='box').every(d=>d.args[5]<=Math.ceil(.35*255)));
 assert.notDeepEqual(active,render(.9));
 e('reduce.matches=true');
 assert.deepEqual(render(.2),render(.9));
});
