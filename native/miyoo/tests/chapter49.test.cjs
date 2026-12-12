'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {createSession}=require('../test-node.cjs');
const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter48-v50.json'),'utf8');
function start(){const a=createSession({primary:fixture});a.evaluate('resume()');return a;}
test('original Hinji tavern source, disguise, watch entrance, escort and arrest pass the button audit',async()=>{
 const source=fs.readFileSync(path.join(__dirname,'../../../art-test/hinji-tavern.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source.replace('return {install,load,mapImage','return {nativeStage:()=>({escort,escortDuration,barGuest,watchman}),install,load,mapImage')));
 const provenance=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/provenance.json'),'utf8'));assert.equal(provenance.inputs['art-test/hinji-tavern.js'],crypto.createHash('sha256').update(source).digest('hex'));
 const a=start();a.evaluate('globalThis.NativeAuditStart=49');await a.run('runChecks()');assert.equal(a.evaluate('quest.hinjiTavernArrested'),true);assert.equal(a.evaluate('errors.length'),0);
 for(const key of ['beldeComplete','hinjiTavernReached','hinjiTavernToast']){const s=JSON.parse(a.files().primary);s.quest[key]=false;assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false,key);}
 for(const key of ['hinjiTavernReached','hinjiTavernToast','hinjiTavernArrested'])for(const bad of [1,'true',null,[]]){const s=JSON.parse(a.files().primary);s.quest[key]=bad;assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false,'typed '+key);}
 const s=JSON.parse(a.files().primary);s.scene='belde_square';assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false,'company cannot resume in Belde after departing');
});
test('both real toast choices preserve the recorded charge, partial watch checkpoint and five-member roster',async()=>{
 for(const choice of [0,1]){
  const a=start();a.evaluate('globalThis.hinjiTranscript=[];globalThis.hinjiOriginalSay=say;say=(...args)=>{hinjiTranscript.push(args[1]);return hinjiOriginalSay(...args);};');await a.run("chapterInteract('hinjiTavernDepart')");assert.equal(a.evaluate("units.length===5&&!units.some(u=>u.id==='guapo')"),true);assert.equal(await a.run("HinjiTavern.interact('hinjiTavernArrest')"),false);
  const resources=a.evaluate('JSON.stringify({hp,uses,potions,mendUses,inventory})');await a.run('chapterInteract(\'hinjiTavernToast\',()=>'+choice+')');
  const expected=choice===0?'A pleasure, Master Vel. How many of those establishments let you back in?':'Keep your voice down, Titus. The entire room can hear you.';assert.equal(a.evaluate('hinjiTranscript.includes('+JSON.stringify(expected)+')'),true);assert.equal(a.evaluate('quest.hinjiTavernToast&&!quest.hinjiTavernArrested'),true);
  assert.equal(a.evaluate('save(true)'),true);const raw=a.evaluate('JSON.stringify(capture())');a.evaluate('resume()');assert.equal(a.evaluate('JSON.stringify(capture())'),raw);assert.equal(a.evaluate("HinjiTavern.target().id==='hinjiTavernArrest'&&HinjiTavern.npcs().some(n=>n.id==='guard')&&!units.some(u=>u.id==='guapo')"),true);
  await a.run("chapterInteract('hinjiTavernArrest')");assert.equal(a.evaluate("quest.hinjiTavernArrested&&scene==='hinji_tavern'&&HinjiTavern.npcs().length===2&&!units.some(u=>u.id==='guapo')"),true);assert.equal(a.evaluate("hinjiTranscript.some(s=>s==='Public drunkenness, Master Vel. On your feet.')"),true);assert.equal(a.evaluate('JSON.stringify({hp,uses,potions,mendUses,inventory})'),resources);assert.equal(a.evaluate('errors.length'),0);
 }
});
test('original escort positions advance together and a checkpoint reload cancels its stale epoch',async()=>{
 const a=start();await a.run("(async()=>{await chapterInteract('hinjiTavernDepart');await chapterInteract('hinjiTavernToast');check(save(true),'watch checkpoint');await walkNear('hinjiTavernArrest');await key(4);for(let i=0;i<100&&!HinjiTavern.nativeStage().escort;i++){if(dialog)await key(4);else await pause();}check(HinjiTavern.nativeStage().escort?.token===epoch,'original escort begins');})()");
 assert.equal(a.evaluate('HinjiTavern.nativeStage().escortDuration'),1250);a.evaluate('Port.tick(.4);Port.render()');
 for(const [id,x,y]of [['titus_vel',328,154],['guard',360,280]]){const n=a.evaluate('HinjiTavern.npcs().find(n=>n.id==='+JSON.stringify(id)+')'),progress=a.evaluate('(performance.now()-HinjiTavern.nativeStage().escort.at)/1250');assert.ok(progress>0&&progress<1);assert.ok(Math.abs(n.x-(x+(328-x)*progress))<.000001);assert.ok(Math.abs(n.y-(y+(408-y)*progress))<.000001);}
 const t=a.evaluate('NATIVE_ART.npcs.titus_vel');assert.ok(a.drawing().some(d=>d.op==='blit'&&d.args[0]===t.atlas));assert.ok(a.drawing().some(d=>d.op==='blit'&&d.args[0]==='walking'&&d.args[4]===320));
 a.evaluate('resume()');assert.equal(a.evaluate("!quest.hinjiTavernArrested&&HinjiTavern.target().id==='hinjiTavernArrest'&&HinjiTavern.npcs().find(n=>n.id==='titus_vel').y===154&&HinjiTavern.npcs().find(n=>n.id==='guard').y===280"),true);await a.run("chapterInteract('hinjiTavernArrest')");assert.equal(a.evaluate('quest.hinjiTavernArrested'),true);assert.equal(a.evaluate('errors.length'),0);
 const s=JSON.parse(a.files().primary);delete s.quest.hinjiTavernReached;delete s.quest.hinjiTavernToast;delete s.quest.hinjiTavernArrested;assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false,'tavern location requires arrival');
});
