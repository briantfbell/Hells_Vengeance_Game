'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {createSession}=require('../test-node.cjs');
const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter47-v49.json'),'utf8');
function start(primary=fixture){const a=createSession({primary});a.evaluate('Math.random=(()=>{let seed=48319;return()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646;};})();resume()');return a;}
function valid(a,data){return a.evaluate('validateSave('+JSON.stringify(JSON.stringify(data))+')');}
async function liberate(a){await a.run("(async()=>{await chapterInteract('beldeLeaveEgorian');await chapterInteract('beldeSurveyWatch');await chapterInteract('beldeFightWatch');check(!save(true),'Belde combat cannot serialize');await chapterFight('belde_watch');})()");}

test('unchanged Belde source preserves occupation, liberation, retryable trivia and concession through buttons',async()=>{
 const file=path.join(__dirname,'../../../art-test/belde.js'),source=fs.readFileSync(file,'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source));
 const provenance=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/provenance.json'),'utf8'));assert.equal(provenance.inputs['art-test/belde.js'],crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'));
 const a=start();a.evaluate('globalThis.NativeAuditStart=48');await a.run('runChecks()');assert.equal(a.evaluate('quest.beldeComplete&&quest.beldeTriviaWon&&quest.beldeLiberated'),true);assert.equal(a.evaluate('errors.length'),0);
 const saved=JSON.parse(a.files().primary);
 for(const key of ['paleBallComplete','beldeReached','beldeWatchSeen','beldeLiberated','beldeTriviaStarted','beldeTriviaFirst','beldeTriviaSecond','beldeTriviaWon']){const changed=structuredClone(saved);changed.quest[key]=false;assert.equal(valid(a,changed),false,key+' is required by the Belde sequence');}
 const wrongLocation=structuredClone(saved);wrongLocation.scene='egorian_feud_salon';assert.equal(valid(a,wrongLocation),false,'company cannot resume in Egorian after leaving for Belde');
 const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/assets.json'),'utf8'));
 assert.equal(manifest.maps['belde-square-liberated'],'belde-square-liberated-v1.png');assert.equal(manifest.mapLayers['belde-square-liberated'].contain,true);assert.equal(manifest.mapLayers['belde-square-liberated'].foreground,'belde-square-liberated-v1.png');
 const yunero=manifest.extraAtlases.flatMap(atlas=>atlas.entries).find(entry=>entry.src==='belde-yunero-v1.png');assert.ok(yunero);assert.equal(yunero.height,69);assert.deepEqual([yunero.x,yunero.y,yunero.w,yunero.h],[147,0,711,1536]);
});

test('every incorrect trivia choice retries its round, dynamic flags persist in fresh sessions and later rounds stay gated',async()=>{
 let a=start();const invalid=JSON.parse(fixture);invalid.scene='belde_square';assert.equal(valid(a,invalid),false,'Belde requires the actual coastal journey');
 assert.equal(await a.run("Belde.interact('beldeMeetYunero')"),false);await liberate(a);
 assert.equal(a.evaluate("Belde.mapImage().nativeScene==='belde-square-liberated'"),true);a.evaluate('Port.render()');assert.ok(a.drawing().some(d=>d.op==='background'&&d.args[0]==='belde-square-liberated'));
 assert.equal(await a.run("Belde.interact('beldeQuestionOne')"),false);await a.run("chapterInteract('beldeMeetYunero')");
 const resources=a.evaluate('JSON.stringify({hp,uses,potions,mendUses,inventory})');
 const rounds=[['beldeQuestionOne','beldeTriviaFirst',1],['beldeQuestionTwo','beldeTriviaSecond',0],['beldeQuestionThree','beldeTriviaWon',2]];
 for(let index=0;index<rounds.length;index++){
  const [id,flag,answer]=rounds[index],next=rounds[index+1]?.[0]||'beldeHearResult';
  assert.equal(await a.run('Belde.interact('+JSON.stringify(next)+')'),false,'later action cannot skip a trivia round');
  for(const choice of [0,1,2].filter(choice=>choice!==answer)){
   await a.run('chapterInteract('+JSON.stringify(id)+',()=>'+choice+')');assert.equal(a.evaluate('!!quest.'+flag),false);assert.equal(a.evaluate('Belde.target().id'),id);assert.equal(a.evaluate('Belde.goal()'),'Chelaxian Noble Trivia ['+index+'/3]');
   assert.equal(a.evaluate('save(true)'),true);const raw=a.evaluate('JSON.stringify(capture())');a=start(a.files().primary);assert.equal(a.evaluate('JSON.stringify(capture())'),raw);assert.equal(a.evaluate('Belde.target().id'),id);
  }
  await a.run('chapterInteract('+JSON.stringify(id)+',()=>'+answer+')');assert.equal(a.evaluate('quest.'+flag),true);assert.equal(a.evaluate('save(true)'),true);
  const raw=a.evaluate('JSON.stringify(capture())');a=start(a.files().primary);assert.equal(a.evaluate('JSON.stringify(capture())'),raw);assert.equal(a.evaluate('Belde.target().id'),next);
 }
 assert.equal(a.evaluate('!!quest.beldeComplete'),false);await a.run("chapterInteract('beldeHearResult')");assert.equal(a.evaluate('quest.beldeComplete'),true);assert.equal(a.evaluate('JSON.stringify({hp,uses,potions,mendUses,inventory})'),resources);assert.equal(a.evaluate('errors.length'),0);
});
