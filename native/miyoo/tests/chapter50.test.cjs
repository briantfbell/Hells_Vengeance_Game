'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {createSession}=require('../test-node.cjs');
const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter49-v51.json'),'utf8');
function start(primary=fixture){const a=createSession({primary});a.evaluate('resume()');return a;}
function valid(a,data){return a.evaluate('validateSave('+JSON.stringify(JSON.stringify(data))+')');}
function fresh(a){assert.equal(a.evaluate('save(true)'),true);const raw=a.evaluate('JSON.stringify(capture())'),b=start(a.files().primary);assert.equal(b.evaluate('JSON.stringify(capture())'),raw);return b;}

test('unchanged Ballerina source and button audit preserve sign-on, cargo, roster and coastal watch',async()=>{
 const file=path.join(__dirname,'../../../art-test/ballerina.js'),source=fs.readFileSync(file,'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source));
 const provenance=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/provenance.json'),'utf8'));assert.equal(provenance.inputs['art-test/ballerina.js'],crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'));
 const a=start();a.evaluate('globalThis.NativeAuditStart=50');await a.run('runChecks()');assert.equal(a.evaluate('quest.ballerinaWatchTaken&&quest.ballerinaCargoChecked&&quest.ballerinaBoarded'),true);assert.equal(a.evaluate('errors.length'),0);
 const saved=JSON.parse(a.files().primary);
 for(const key of ['hinjiTavernArrested','corentynReached','ballerinaBoarded','ballerinaCargoChecked']){const changed=structuredClone(saved);changed.quest[key]=false;assert.equal(valid(a,changed),false,key+' is required by the Ballerina sequence');}
 for(const key of ['corentynReached','ballerinaBoarded','ballerinaCargoChecked','ballerinaWatchTaken'])for(const bad of [1,'true',null,[]]){const changed=structuredClone(saved);changed.quest[key]=bad;assert.equal(valid(a,changed),false,'typed '+key);}
 for(const scene of ['corentyn_quay','hinji_tavern']){const changed=structuredClone(saved);changed.scene=scene;assert.equal(valid(a,changed),false,'cannot resume in '+scene+' after boarding');}
 const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/assets.json'),'utf8'));
 assert.equal(manifest.maps.corentyn_quay,'corentyn-quay-v1.png');assert.equal(manifest.maps.ballerina_deck,'ballerina-deck-v1.png');assert.equal(manifest.mapLayers.ballerina_deck.contain,true);assert.equal(manifest.mapLayers.ballerina_deck.background.type,'ocean');assert.equal(manifest.mapLayers.ballerina_deck.background.speed,4);assert.deepEqual(manifest.mapLayers.ballerina_deck.background.palette,['#142934','#1f3b47','#365760','#587b82']);
 const quarter=manifest.extraAtlases.flatMap(atlas=>atlas.entries).find(entry=>entry.src==='ballerina-quartermaster-v1.png');assert.ok(quarter);assert.equal(quarter.height,57);assert.deepEqual([quarter.x,quarter.y,quarter.w,quarter.h],[169,5,641,1521]);
});

test('real quay, boarding and lashings checkpoints resume five companions and cannot skip the watch prerequisites',async()=>{
 let a=start();const resources=a.evaluate('JSON.stringify({hp,uses,potions,mendUses,inventory})');
 for(const scene of ['corentyn_quay','ballerina_deck']){const data=JSON.parse(fixture);data.scene=scene;assert.equal(valid(a,data),false,scene+' requires the actual journey');}
 assert.equal(await a.run("Ballerina.interact('ballerinaSignOn')"),false);assert.equal(await a.run("Ballerina.interact('ballerinaTakeWatch')"),false);
 await a.run("chapterInteract('ballerinaLeaveHinji')");a=fresh(a);assert.equal(a.evaluate("scene==='corentyn_quay'&&Ballerina.target().id==='ballerinaSignOn'&&units.length===5&&!units.some(u=>u.id==='guapo')"),true);
 assert.equal(await a.run("Ballerina.interact('ballerinaInspectCargo')"),false);assert.equal(await a.run("Ballerina.interact('ballerinaTakeWatch')"),false);
 await a.run("chapterInteract('ballerinaSignOn')");a=fresh(a);assert.equal(a.evaluate("scene==='ballerina_deck'&&Ballerina.target().id==='ballerinaInspectCargo'&&units.length===5&&!units.some(u=>u.id==='guapo')"),true);
 assert.equal(await a.run("Ballerina.interact('ballerinaTakeWatch')"),false);
 assert.equal(a.evaluate('!passable(232,152)&&!passable(408,152)&&passable(184,152)&&passable(304,360)&&!passable(328,360)'),true);
 const blocks=a.evaluate('JSON.stringify(scenes.ballerina_deck.blocks)');await a.run("chapterInteract('ballerinaInspectCargo')");assert.equal(a.evaluate('JSON.stringify(scenes.ballerina_deck.blocks)'),blocks,'source lashings dialogue preserves authored collision geometry');
 a=fresh(a);assert.equal(a.evaluate("quest.ballerinaCargoChecked&&!quest.ballerinaWatchTaken&&Ballerina.target().id==='ballerinaTakeWatch'&&units.length===5"),true);
 a.evaluate('Port.render()');assert.ok(a.drawing().some(d=>d.op==='background'&&d.args[0]==='ballerina_deck'));const model=a.evaluate('NATIVE_ART.npcs.ballerina_quartermaster');assert.ok(a.drawing().some(d=>d.op==='blit'&&d.args[0]===model.atlas));
 await a.run("chapterInteract('ballerinaTakeWatch')");a=fresh(a);assert.equal(a.evaluate("quest.ballerinaWatchTaken&&scene==='ballerina_deck'&&units.length===5&&!units.some(u=>u.id==='guapo')"),true);assert.equal(a.evaluate('JSON.stringify({hp,uses,potions,mendUses,inventory})'),resources);assert.equal(a.evaluate('errors.length'),0);
});
