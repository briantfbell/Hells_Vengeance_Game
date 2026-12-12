'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
const fixture=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-v2.json'),'utf8'));
async function opening(lead='freya'){
 const s=structuredClone(fixture);s.lead=lead;const app=createSession({primary:JSON.stringify(s)});app.evaluate('resume()');return app;
}
test('original Chapter Two module is embedded with only its native presentation-state export',()=>{
 const original=fs.readFileSync(path.join(__dirname,'../../../art-test/next-chapter.js'),'utf8');
 const compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');
 assert.ok(compiled.includes(original.replace('return {install,load:loadImages','return {nativeStage:()=>({approach,tanneryBeat,bathAmbush,scoutTiming,vat,scoutYard}),install,load:loadImages')));
});
test('El Guapo viewpoint changes to Freya on departure and all Chapter Two mechanics complete',async()=>{
 const app=await opening('guapo');await app.run('runChapterTwoChecks()');
 assert.equal(app.evaluate('lead'),'freya');assert.equal(app.evaluate('quest.originalLead'),'guapo');assert.equal(app.evaluate('errors.length'),0);
 assert.ok(app.drawing().some(d=>d.op==='blit'&&d.args[0]==='chapter-2-world'));
});
test('alternate owner and bath choices preserve the original outcome and roll results',async()=>{
 const app=await opening();
 await app.run(`(async()=>{
  quest.chapter2=true;quest.activeRoster=OPENING_ROSTER.filter(x=>x!=='guapo');quest.guapoAway=true;quest.metCimri=true;quest.scouted=true;
  setScene('tannery',456,200);await chapterInteract('owner',()=>1);
  check(quest.ownerDeal,'Cimri can negotiate with owner');
  setScene('bathroom',328,248);run(()=>NextChapter.interact('bath'));await chapterDismiss(()=>1);
  check(quest.jamalRescued&&quest.spiritCalmed,'Draymus rescue and distance options');
 })()`);
 assert.equal(app.evaluate('errors.length'),0);assert.equal(app.evaluate('rollFx.values[0]'),12);assert.equal(app.evaluate('rollFx.total'),18);
});
test('chapter checkpoints retain fixed rosters and reject impossible quest dependencies',async()=>{
 const app=await opening();
 await app.run(`(async()=>{await key(4);await chapterDismiss();await chapterInteract('voyage');await chapterInteract('voyageSellInstruments');await chapterInteract('voyageDisguiseBlade');await chapterInteract('voyageRest');})()`);
 app.evaluate('save(true);resume()');assert.equal(app.evaluate('units.map(u=>u.id).join(",")'),'guapo,jamal');
 assert.equal(app.evaluate('readSave().version'),2);
 let value=JSON.parse(app.files().primary);value.quest.chapter2Complete=true;assert.equal(app.evaluate('validateSave('+JSON.stringify(JSON.stringify(value))+')'),false);
 value=JSON.parse(app.files().primary);value.quest.activeRoster=['guapo','guapo'];assert.equal(app.evaluate('validateSave('+JSON.stringify(JSON.stringify(value))+')'),false);
 app.evaluate('quest.unknownNativeFlag=true');assert.equal(app.evaluate('save(true)'),false);
});
test('unarmed ambush exposes attack and cannot spend a weapon skill',async()=>{
 const app=await opening();
 await app.run(`(async()=>{quest.chapter2=true;quest.voyagePezzackDawn=true;setScene('western_star_pezzack',472,248);startBattle(0,false,{kind:'western_star_pezzack_ambush',returnPosition:[472,248],enemies:[{id:'western_star_boarder',name:'Brigand',hp:11,max:11}]});beginInitiative();battle.order=[{side:'party',index:0,name:'El Guapo',die:12,modifier:3,total:15,tie:0}];battle.turn=0;battle.reveal=false;battle.busy=false;paintBattle();})()`);
 assert.deepEqual(Array.from(app.evaluate('commands().map(r=>r[0])')),['attack','guard','potion']);
 const before=app.evaluate('uses.guapo');await app.run('performActionImpl("special")');assert.equal(app.evaluate('uses.guapo'),before);
});
