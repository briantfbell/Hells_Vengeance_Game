'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {createSession}=require('../test-node.cjs');
const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter3-v6.json'),'utf8');function start(){const a=createSession({primary:fixture});a.evaluate('resume()');return a;}
test('complete Last Stand and hospice sources are embedded; Chapters Four and Five audit independently',async()=>{
 const compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');
 for(const [file,from,to] of [['last-stand-chapter.js','return {tavernPose,jailPose','return {nativeStage:()=>({tavernBeat,jailBeat,panDuration,captureDuration,breakoutDuration,rideDuration,stocks,mountedPose}),tavernPose,jailPose'],['debts-rumors-chapter.js','return {install,load,goal','return {nativeStage:()=>({breach,breachDuration,door}),install,load,goal']])assert.ok(compiled.includes(fs.readFileSync(path.join(__dirname,'../../../art-test',file),'utf8').replace(from,to)));
 const a=start();await a.run('runChapterFourChecks()');assert.equal(a.evaluate('quest.chapter4Complete'),true);assert.equal(a.evaluate('quest.chapter5'),undefined);
 await a.run('runChapterFiveChecks()');assert.equal(a.evaluate('quest.chapter5Complete'),true);assert.equal(a.evaluate('errors.length'),0);
});
test('mounted Freya keeps the complete source poses and faces the charge in each scene',()=>{
 const assets=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/assets.json'),'utf8'));
 const source='mounted-freya-v1.png',cuts=assets.spriteCleanRects[source];
 for(const chapter of [4,6]){
  const atlas=assets.extraAtlases.find(a=>a.name==='chapter-'+chapter+'-mounted');
  assert.equal(atlas.entries.length,3);
  for(const [i,f]of atlas.entries.entries()){
   assert.equal(f.src,source);assert.equal(!!f.flip,chapter===4);
   assert.equal(f.anchorX,[379,1086,1795][i]);
   const x=f.size/2+(f.x-f.anchorX)*f.height/f.basis;
   assert(x>=0&&x+f.w*f.height/f.basis<=f.size);
   assert.equal(f.dy,0);assert.equal(f.dx,i*256);
  }
  const [start,reach,returning]=atlas.entries;
  assert(start.x+start.w<708,'no tail from the next pose');
  assert(reach.x<=708&&reach.x+reach.w>1596&&reach.y<=100,'middle pose is complete');
  const clean=f=>cuts[[f.x,f.y,f.w,f.h].join(',')][0];
  assert.equal(reach.x+clean(reach).x,returning.x);
  assert.equal(reach.y+clean(reach).y,returning.y+clean(returning).h);
  assert.equal(returning.x+clean(returning).w,reach.x+reach.w);
 }
});
test('A on the east side of Riley asks for the knight before the optional chat',async()=>{
 const a=start();
 a.evaluate("Object.assign(quest,{chapter4:true,bolgartSubdued:true,prisonersJailed:true,rileyCaptured:true,rileyQuestioned:true,churchDoorsRepaired:true});setScene('angel_hill',344,184)");
 assert.equal(a.evaluate('nearPoint(376,184).id'),'rileyBanter');
 assert.equal(a.evaluate('nearPoint().id'),'hillSearch');
 await a.run('key(4)');
 assert.equal(a.evaluate('dialog.speakerId'),'riley');
 assert.match(a.evaluate("dialog.lines.join(' ')"),/clearing/);
 await a.run('chapterDismiss()');
 assert.equal(a.evaluate('quest.hillSpotShown'),true);
 assert.equal(a.evaluate('nearPoint().id'),'rileyBanter');
 await a.run('key(4)');
 assert.equal(a.evaluate('dialog.choices.length'),5);
 await a.run('chapterDismiss()');
 assert.equal(a.evaluate('errors.length'),0);
});

test('Riley alternate questioning and both hill search orders preserve the original gate',async()=>{
 const a=start();await a.run(`(async()=>{quest.chapter4=true;quest.bolgartSubdued=true;quest.rileyCaptured=true;quest.prisonersJailed=true;setScene('longacre_cells',328,248);await chapterInteract('rileyQuestion',()=>1);check(quest.rileyQuestioned,'alternate Riley topic order completes');quest.churchEntered=true;quest.churchDoorsRepaired=true;setScene('angel_hill',328,248);await chapterInteract('hillSearch');await chapterInteract('hillRidge');check(!quest.hillSearched,'ridge alone insufficient');await chapterInteract('hillTree');check(quest.hillSearched,'both areas complete in reverse order');})()`);
 assert.equal(a.evaluate('errors.length'),0);
});
test('original decree pages and intercepted hospice letter are readable native dialogue',async()=>{
 const a=start();await a.run(`(async()=>{run(()=>PresentationPolish.hospiceLetter());await until(()=>!!dialog,'letter');check(dialog.speaker==='Intercepted Letter · Remesiana','original letter title');check(dialog.lines.join(' ').includes('three hundred gold'),'original tax debt preserved');await chapterDismiss();run(()=>PresentationPolish.decree());await until(()=>!!dialog,'decree');check(dialog.speaker.startsWith('Longacre Decree'),'source decree pages open');await chapterDismiss();})()`);
 assert.equal(a.evaluate('errors.length'),0);
});
