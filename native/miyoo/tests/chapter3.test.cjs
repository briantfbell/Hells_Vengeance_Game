'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {createSession}=require('../test-node.cjs');
const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter2-v5.json'),'utf8');
function start(){const app=createSession({primary:fixture});app.evaluate('resume()');return app;}
test('a second report sends the party back through the square without repeating the job',async()=>{
 const a=start(),go=async(...ids)=>{for(const id of ids)await a.run("chapterInteract('"+id+"')");};
 async function read(id){
  await a.run("(async()=>{await walkNear('"+id+"');await key(4);await until(()=>dialog||journey,'card or line');})()");
  const text=a.evaluate("(dialog||journey).lines.join(' ')");
  await a.run('chapterDismiss()');
  return text;
 }
 await go('chapterThree','sermon','ashReturn','razelago','longacreRoad','noticeDecree');
 assert.match(await read('ashReturn'),/post.*1\/4/i);
 assert.match(await read('razelago'),/Finish the postings/);
 await go('longacreRoad','tavernDecree','jailRoad','gateDecree','jailDecree','jailReport');
 await a.run("chapterFight('deputies')");
 await go('jailReport');
 assert.match(await read('ashReturn'),/report/i);
 await go('razelago');
 assert.equal(a.evaluate('quest.deputiesReported'),true);
 const before=a.evaluate('JSON.stringify(quest)');
 assert.match(await read('razelago'),/Scarlet Manor/);
 assert.equal(a.evaluate('JSON.stringify(quest)'),before);
 await go('longacreRoad');
 assert.match(await read('ashReturn'),/notices.*Scarlet Manor/);
 await go('longacreRoad','tornDecree','manorRoad','manorGreeting','manorOffice','manorExit');
 assert.match(await read('ashReturn'),/square.*Scarlet Manor/);
 await go('longacreRoad');
 assert.equal(a.evaluate('NativeQuestMarker.current().target.id'),'manorRoad');
});

test('Chapter Three reuses the complete source module and reaches the next chapter through buttons',async()=>{
 const original=fs.readFileSync(path.join(__dirname,'../../../art-test/next-arc.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');
 assert.ok(compiled.includes(original.replace('return {install,load,objective','return {nativeStage:()=>({sermonStage,deputyApproach,compactStage,hellstone,curtainDuration}),install,load,objective')));
 const app=start();await app.run('runChapterThreeChecks()');assert.equal(app.evaluate('quest.reeseJoined'),true);assert.equal(app.evaluate('errors.length'),0);
 const calls=app.drawing().filter(d=>d.op==='blit'&&d.args[0]==='walking');assert.ok(calls.some(d=>d.args[4]===384),'Reese has his source walking artwork');
});
test('the guardian remains inspectable while Cimri watches the jail',async()=>{
 const a=start(),go=async(...ids)=>{for(const id of ids)await a.run("chapterInteract('"+id+"')");};
 async function guardian(watching){
  assert.equal(a.evaluate("worldActorFootprints().some(p=>p.id==='cimri')"),!watching);
  await a.run("(async()=>{await walkNear('krenshar');await key(4);await until(()=>!!dialog,'guardian');})()");
  assert.equal(a.evaluate('dialog.speaker'),watching?'Chronicle':'Cimri Staelish');
  if(watching)assert.match(a.evaluate("dialog.lines.join(' ')"),/great feline/);
  await a.run('chapterDismiss()');
 }
 await go('chapterThree','sermon','ashReturn');
 await guardian(false);
 await go('razelago','longacreRoad','noticeDecree','tavernDecree','jailRoad','gateDecree','jailDecree','jailReport');
 await a.run("chapterFight('deputies')");
 await go('jailReport','ashReturn');
 await guardian(true);
 assert.equal(a.evaluate('errors.length'),0);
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
