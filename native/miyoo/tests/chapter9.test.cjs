'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter8-v10.json'),'utf8');
function start(){const a=createSession({primary:fixture});a.evaluate('resume()');return a;}
test('Fort Estazano preserves original source and complete targeted input progression',async()=>{const source=fs.readFileSync(path.join(__dirname,'../../../art-test/fort-estazano.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source.replace('return {install,load,mapImage','return {nativeStage:()=>({scoutMotion,hammerThrow,tower,foot,lookout,airborne}),install,load,mapImage')));const a=start();a.evaluate('globalThis.NativeAuditStart=9');await a.run('runChecks()');assert.equal(a.evaluate('quest.chapter9Complete'),true);assert.equal(a.evaluate('errors.length'),0);});
test('Fort Estazano saves the dose for JMal during the manticore fight',async()=>{
 const a=start();
 for(const point of ['fortArcRoad','scoutFort','inspectParapet','reachLookout','retreatFort','planFort','returnFort','drinkInvisibility','ambushArcher','rallyAtTower']){
  await a.run("chapterInteract('"+point+"')");
 }
 a.evaluate('resume()');
 const hp=a.evaluate('hp.jamal');
 assert.equal(hp,a.evaluate('Math.floor(STATS.jamal.hp/2)'));
 await a.run('(async()=>{await key(6);const item=Inventory.items(quest,potions).findIndex(v=>v.kind==="consumable");for(let i=0;i<item;i++)await key(1);await key(4);await key(4);await key(1);Port.render();})()');
 assert.equal(a.evaluate("overlay.kind==='potion-target'&&units[overlay.index].id==='jamal'"),true);
 assert.match(a.evaluate("potionRefusal('jamal')"),/half HP.*battle/);
 await a.run('(async()=>{await key(4);await chapterDismiss();await key(6);})()');
 assert.equal(a.evaluate('hp.jamal'),hp);assert.equal(a.evaluate('potions'),2);
 await a.run("chapterInteract('manticoreFight')");
 assert.equal(a.evaluate('hp.jamal'),hp);assert.equal(a.evaluate("potionRefusal('jamal')"),'');
 await a.run("key(4)");await a.run("chooseAction('potion','jamal')");
 assert.equal(a.evaluate('potions'),1);
});

test('invisible solo scout remains translucent and manticore atlas retains its full width',()=>{const a=start();a.evaluate("quest.chapter9=true;quest.fortPrepared=true;quest.fortInvisible=true;setScene('fort_assault',568,136);syncRoster();Port.render()");assert.equal(a.evaluate('units.map(u=>u.id).join()'),'jamal');const scout=a.drawing().filter(d=>d.op==='blit'&&d.args[0]==='walking');assert.ok(scout.some(d=>d.args[7]>=113&&d.args[7]<=115));assert.ok(a.evaluate('NATIVE_ART.npcs.manticore.cell>=128&&NATIVE_ART.enemies.manticore.cell>=192'));a.evaluate("quest.manticoreDrivenOff=true;quest.archerAmbushed=true;setScene('fort_assault',568,232);Port.render()");assert.ok(a.drawing().some(d=>d.op==='blit'&&d.args[0]==='chapter-9-large-world'));});
test('Chapter Nine checkpoint rejects skipped manticore and patrol prerequisites',()=>{const a=start();let s=JSON.parse(a.files().primary);s.quest.chapter9=true;s.quest.manticoreDefeated=true;assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false);s.quest.manticoreDrivenOff=true;s.quest.chapter9Complete=true;assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false);});
