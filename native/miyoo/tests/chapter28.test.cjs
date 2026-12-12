'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter27-v29.json'),'utf8');function start(){const a=createSession({primary:fixture});a.evaluate('resume()');return a;}
test('unchanged glade source and input audit preserve assault, four horns and scripted withdrawal',async()=>{const source=fs.readFileSync(path.join(__dirname,'../../../art-test/whisperwood-glade.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source));const a=start();a.evaluate('globalThis.NativeAuditStart=28');await a.run('runChecks()');assert.equal(a.evaluate('quest.whisperwoodGladeComplete'),true);const s=JSON.parse(a.files().primary);s.quest.whisperwoodFourthHorn=false;assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false);assert.equal(a.evaluate('errors.length'),0);});
test('scripted retreat uses narrower unicorn art and keeps the fallen horn target visible',async()=>{const a=start();a.evaluate("setScene('whisperwood_unicorn_glade',328,224);quest.whisperwoodGladeReached=true;quest.whisperwoodUnicornsDefeated=true;quest.whisperwoodThreeHorns=true;quest.whisperwoodGladeCamped=true;");await a.run("chapterInteract('gladeCounterattack')");await a.run("chooseAction('special')");a.evaluate('Port.render()');const m=a.evaluate('NATIVE_ART.enemies.whisper_unicorn.scripted');assert.ok(m.proneRow>=0);assert.ok(m.cell<a.evaluate('NATIVE_ART.enemies.whisper_unicorn.cell'));
 const target=()=>a.drawing().find(d=>d.op==='blit'&&d.args[0]===m.atlas&&d.args[4]===m.proneRow*m.cell);
 const before=target().args;
 assert.equal(before[3],0);assert.equal(before[7],170);
 assert.equal(a.evaluate('battle.enemies.filter(e=>e.hp===0).length'),1);
 assert.equal(a.evaluate('commands().length'),1);
 await a.run("chooseAction('special')");
 a.evaluate('Port.render()');
 const after=target().args;
 assert.equal(a.evaluate('battle.gladeStage'),2);
 assert.equal(after[3],m.cell);
 assert.deepEqual(after.slice(1,3),before.slice(1,3));
 assert.equal(a.evaluate('errors.length'),0);
});
