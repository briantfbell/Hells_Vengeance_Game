'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter32-v34.json'),'utf8');function start(){const a=createSession({primary:fixture});a.evaluate('resume()');return a;}
test('the gate names unseen attackers only when resuming after the disappearance',async()=>{
 const prompt=a=>a.evaluate('[nearPoint().label,NativeQuestMarker.current().target.label,objective()].join("|")');
 assert.equal(prompt(start()),Array(3).fill('Face Fex at the Inferno Gate').join('|'));
 const data=JSON.parse(fixture);
 data.quest.aregoFexArrived=true;
 const primary=JSON.stringify(data),a=createSession({primary});
 a.evaluate('resume()');
 assert.equal(a.files().primary,primary);
 assert.equal(prompt(a),Array(3).fill('Face the unseen attackers').join('|'));
 await a.run('key(4)');
 assert.equal(a.evaluate('!dialog&&battle.scripted&&battle.enemies.slice(0,2).every(e=>!e.opacity)'),true);
});

test('the speakers withdraw on the Chronicle line and only the two devils remain visible',async()=>{
 const a=start(),cast=()=>a.evaluate('worldActorFootprints().map(n=>n.id).join(",")');
 const before='visperthul,fex,razelago_revealed',after='arego_bearded_devil,arego_bearded_devil';
 assert.equal(cast(),before);
 a.evaluate('hp.jason=0');
 await a.run("walkNear('aregoFexAmbush')");
 for(const [line,expected] of [[/talisman/,before],[/ritual/,before],[/withdraws/,after],[/fallen companions/,after]]){
  await a.run('key(4)');
  assert.match(a.evaluate('dialog.lines.join(" ")'),line);
  assert.equal(cast(),expected);
  assert.equal(a.evaluate('!!quest.aregoFexArrived'),false);
 }
 await a.run('key(4)');
 assert.equal(a.evaluate('quest.aregoFexArrived&&hp.jason===1&&battle.enemies.slice(0,2).every(e=>!e.opacity)'),true);
 assert.equal(!!JSON.parse(a.files().primary).quest.aregoFexArrived,false);
 const b=start();
 await b.run("walkNear('aregoFexAmbush')");
 for(let i=0;i<3;i++)await b.run('key(4)');
 assert.equal(b.evaluate('worldActorFootprints()[0].id'),'arego_bearded_devil');
 b.evaluate('resume()');
 assert.equal(b.evaluate('worldActorFootprints().map(n=>n.id).join(",")'),before);
});

test('unchanged Fex ambush preserves five stages, company statuses and Reese solo escape',async()=>{const source=fs.readFileSync(path.join(__dirname,'../../../art-test/arego-ambush.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source));const a=start();a.evaluate('globalThis.NativeAuditStart=33');await a.run('runChecks()');assert.equal(a.evaluate('quest.aregoReeseSheltered'),true);const s=JSON.parse(a.files().primary);s.quest.aregoReeseCrossed=false;assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false);assert.equal(a.evaluate('errors.length'),0);});
test('hidden enemies have no combat sprites until free Invisibility Purge reveals them',async()=>{const a=start();a.evaluate('uses.jason=SPECIAL.jason.uses');await a.run("chapterInteract('aregoFexAmbush')");a.evaluate('Port.render()');const m=a.evaluate('NATIVE_ART.enemies.fex');assert.ok(!a.drawing().some(d=>d.op==='blit'&&d.args[0]===m.atlas&&d.args[4]===m.row*m.cell));await a.run("chooseAction('special')");a.evaluate('Port.render()');assert.ok(a.drawing().some(d=>d.op==='blit'&&d.args[0]===m.atlas&&d.args[4]===m.row*m.cell));assert.equal(a.evaluate('uses.jason===SPECIAL.jason.uses'),true);assert.equal(a.evaluate('battle.script.command().name'),'Covering shot');});
