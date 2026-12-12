'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {createSession}=require('../test-node.cjs');
const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter2-v5.json'),'utf8');
function start(){const app=createSession({primary:fixture});app.evaluate('resume()');return app;}
test('Chapter Three reuses the complete source module and reaches the next chapter through buttons',async()=>{
 const original=fs.readFileSync(path.join(__dirname,'../../../art-test/next-arc.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');
 assert.ok(compiled.includes(original.replace('return {install,load,objective','return {nativeStage:()=>({sermonStage,deputyApproach,compactStage,hellstone,curtainDuration}),install,load,objective')));
 const app=start();await app.run('runChapterThreeChecks()');assert.equal(app.evaluate('quest.reeseJoined'),true);assert.equal(app.evaluate('errors.length'),0);
 const calls=app.drawing().filter(d=>d.op==='blit'&&d.args[0]==='walking');assert.ok(calls.some(d=>d.args[4]===384),'Reese has his source walking artwork');
});
test('whispers sermon, dismissal gate and questioning the Compact retain original story outcomes',async()=>{
 const app=start();await app.run(`(async()=>{await chapterInteract('chapterThree');await chapterInteract('sermon',()=>1);check(quest.sermonApproach==='whispers','JMal leads sermon intervention');
 quest.decreesIssued=true;progression=Progression.migrate(quest);applyProgression();setScene('longacre_jail',456,248);run(()=>NextArc.interact('jailDecree'));await chapterDismiss();check(!quest.rhonaDismissed,'all notices required before dismissal');
 quest.deputiesDefeated=true;quest.deputiesReported=true;setScene('scarlet_manor',328,264);run(()=>NextArc.interact('fexAudience'));await chapterDismiss(()=>1);check(quest.compactSworn&&quest.reeseJoined,'Compact questions still lead to oath and Reese');})()`);
 assert.equal(app.evaluate('errors.length'),0);assert.equal(app.evaluate('quest.compactSworn'),true);
});
test('sermon milestone applies once and invalid progression or roster checkpoints are rejected',async()=>{
 const app=start();await app.run(`(async()=>{quest.chapter3=true;quest.sermonDispersed=true;run(()=>NextArc.interact('razelago'));await chapterDismiss();})()`);
 const hit=app.evaluate('STATS.freya.atk'),hp=app.evaluate('STATS.freya.hp');assert.equal(hp,44);assert.equal(hit,7);assert.equal(app.evaluate('SPECIAL.freya.uses'),2);
 await app.run('awardSermonMilestone()');assert.equal(app.evaluate('STATS.freya.hp'),hp);assert.equal(app.evaluate('progression.milestones.length'),1);
 app.evaluate('save(true)');const saved=JSON.parse(app.files().primary);saved.progression.levels.reese=2;assert.equal(app.evaluate('validateSave('+JSON.stringify(JSON.stringify(saved))+')'),false);
});
