'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter64-v66.json'),'utf8');function start(primary=fixture){const a=createSession({primary});a.evaluate('resume()');return a;}
async function shrine(a){await a.run("(async()=>{await chapterInteract('ilniusCutaway');await chapterInteract('ilniusMeetBruce');await chapterInteract('ilniusCross');})()");}
function assertEnemyHeaders(a, expected){
 const spans=a.drawing().filter(d=>d.op==='text'&&d.args[1]===24).sort((a,b)=>a.args[0]-b.args[0]);
 const colors=Array.from(a.evaluate('[UI.label,UI.value]'));assert.deepEqual(colors,['#f2dba9','#8fd8e3']);assert.notEqual(...colors);
 assert.equal(spans.length,expected.length*2,'one name and one fraction span per enemy');let previousRight=-Infinity;
 return expected.map((label,index)=>{
  const name=spans[index*2].args,fraction=spans[index*2+1].args,right=fraction[0]+fraction[2].length*11;
  assert.equal(name[3],colors[0],'enemy name uses gold label color');assert.equal(fraction[3],colors[1],'enemy fraction uses cyan value color');
  assert.equal(fraction[0],name[0]+name[2].length*11,'name and fraction form one contiguous header');assert.equal(name[2]+fraction[2],label,'complete enemy label and HP');
  assert.ok(name[0]>=8&&right<=632,'full header fits the display');assert.ok(name[0]>previousRight,'separate enemy headers do not overlap');previousRight=right;
  return {x:name[0],right,text:label};
 });
}
test('original Ilnius source preserves Blink, both fights, staged finisher and basin rite through buttons',async()=>{const source=fs.readFileSync(path.join(__dirname,'../../../art-test/ilnius-fountain.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source.replace('return {install,load,mapImage','return {nativeStage:()=>({staging,basin,blink,sentries}),install,load,mapImage')));const provenance=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/provenance.json'),'utf8'));assert.equal(provenance.inputs['art-test/ilnius-fountain.js'],crypto.createHash('sha256').update(source).digest('hex'));const a=start();a.evaluate('globalThis.NativeAuditStart=65');await a.run('runChecks()');assert.equal(a.evaluate('quest.ilniusTempleComplete'),true);assert.equal(a.evaluate('errors.length'),0);for(const key of ['westcrownDeployed','ilniusForestReached','ilniusBruceMet','ilniusShrineReached','ilniusStatuesCleared','ilniusWardChecked','ilniusTempleReached','ilniusPaladinSlain','ilniusDefiled']){const s=JSON.parse(a.files().primary);s.quest[key]=false;assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false,key);}for(const key of ['ilniusForestReached','ilniusBruceMet','ilniusShrineReached','ilniusStatuesCleared','ilniusWardChecked','ilniusTempleReached','ilniusPaladinSlain','ilniusDefiled','ilniusTempleComplete']){const s=JSON.parse(a.files().primary);s.quest[key]='true';assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false,'typed '+key);}});
test('Blink keeps Bruce between the wings and the caster, then only marks the vacated stone',async()=>{
 const a=start();await shrine(a);await a.run("chapterInteract('ilniusWake')");
 a.evaluate('battle.reveal=false;battle.busy=true;battle.blink={at:0,duration:1000,attacker:battle.enemies[3]}');
 const box=([name,x,y,sx,sy,size])=>{
  const b=a.context.Native.spriteBounds(name,sy/size,size,sx/size+1);
  return {left:x+b.left,right:x+b.right,top:y+b.top,bottom:y+b.bottom};
 };
 for(const reduced of [false,true])for(const ms of [0,300,470,560,620,740]){
  a.evaluate('reduce.matches='+reduced+';battle.blink.at=performance.now()-'+ms+';Port.render()');
  const log=a.drawing(),blits=log.filter(c=>c.op==='blit').map(c=>c.args);
  const i=blits.findIndex(c=>c[0]==='chapter-65-combat-bruce-blink');
  assert(i>=5);
  const bruce=blits[i],mark=box(bruce),reese=box(blits[i+3]),draymus=box(blits[i+4]);
  assert(mark.left>reese.right&&mark.right<draymus.left,'clear of both companions');
  assert.equal(bruce[1]+64,ms>=550?520:472);
  assert.equal(bruce[7],!reduced&&ms===470?89:255);
  const trail=log.filter(c=>c.op==='line'&&c.args[4]==='#e6bd82');
  assert.equal(trail.length>0,ms>=620);
  if(ms===620){
   const statue=blits[3];
   assert.deepEqual([statue[1]+64,statue[2]+128],reduced?[430,160]:[482,202]);
   assert.deepEqual(trail[0].args.slice(0,2),reduced?[479,265]:[448,142]);
   assert(trail.every(c=>c.args[0]<mark.left&&c.args[2]<mark.left),'only empty paving is struck');
  }
 }
});

test('actual five-statue headers are distinct and Blink moves source Bruce without changing party HP or initiative',async()=>{const a=start();await shrine(a);assert.equal(await a.run("IlniusFountain.interact('ilniusWard')"),false);await a.run("chapterInteract('ilniusWake')");a.evaluate('Port.render()');assert.equal(a.evaluate('battle.reveal'),true);assert.equal(a.drawing().filter(d=>d.op==='text'&&d.args[1]===24).length,0,'initiative masks the underlying enemy-header band');const hp=a.evaluate('JSON.stringify(hp)'),order=a.evaluate('JSON.stringify(battle.order)');a.evaluate('globalThis.NativeIlniusOpeningHP=JSON.stringify(hp)');await a.run("(async()=>{await key(4);await chapterDismiss();})()");a.evaluate('Port.render()');assertEnemyHeaders(a,['St.1 21/21','St.2 21/21','St.3 21/21','St.4 21/21','St.5 21/21']);assert.equal(a.evaluate('JSON.stringify(battle.order)'),order);assert.equal(a.evaluate('JSON.stringify(hp)'),hp);assert.equal(a.evaluate('!!battle.blink'),false);assert.equal(a.evaluate('battlePosition(battle.enemies[0]).height'),82);assert.equal(a.evaluate('NATIVE_ART.sourceActors[65].bruce.stillOnly'),true);assert.equal(a.evaluate('errors.length'),0);});
test('actual shrine and fallen checkpoints resume, temple recovery is source-only, and down Jason is raised only to one for the rite',async()=>{let a=start();await shrine(a);await a.run("(async()=>{await chapterInteract('ilniusWake');globalThis.NativeIlniusOpeningHP=JSON.stringify(hp);if(battle.reveal)await key(4);await chapterDismiss();await chapterFight('ilnius_archons');await chapterInteract('ilniusWard');})()");assert.equal(a.evaluate('save(true)'),true);a=start(a.files().primary);const stock=a.evaluate('potions');await a.run("chapterInteract('ilniusEnterTemple')");assert.equal(a.evaluate('CORE.every(id=>hp[id]===STATS[id].hp&&uses[id]===0)&&mendUses===2'),true);assert.equal(a.evaluate('potions'),stock);assert.equal(await a.run("IlniusFountain.interact('ilniusRite')"),false);await a.run("(async()=>{await chapterInteract('ilniusPaladin');await chapterFight('ilnius_paladin');})()");assert.equal(a.evaluate('save(true)'),true);a=start(a.files().primary);assert.equal(a.evaluate("IlniusFountain.npcs()[0].pose==='prone'&&IlniusFountain.target().id==='ilniusRite'"),true);a.evaluate('hp.jason=0');const before=a.evaluate('JSON.stringify({potions,mendUses,uses,inventory})');await a.run("chapterInteract('ilniusRite')");assert.equal(a.evaluate('hp.jason'),1);assert.equal(a.evaluate('JSON.stringify({potions,mendUses,uses,inventory})'),before);a.evaluate('Port.render()');assert.ok(a.drawing().some(d=>d.op==='line'&&d.args[4]==='#49192c'));await a.run("chapterInteract('ilniusLibrary')");assert.equal(a.evaluate('quest.ilniusTempleComplete'),true);for(const scene of ['ilnius_forest','ilnius_shrine','egorian_westcrown_orders']){const s=JSON.parse(a.files().primary);s.scene=scene;assert.equal(a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')'),false,scene);}assert.equal(a.evaluate('errors.length'),0);});
test('source NPC heights, full fallen poses, reversed Sylvestra bow and current JMal staging art remain in the manifest',()=>{const a=start(),assets=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/assets.json'),'utf8'));for(const [id,height,combat]of [['ilnius_archon_statue',53,82],['ilnius_sylvestra',60,104]]){const m=a.evaluate('NATIVE_ART.npcs.'+id),atlas=assets.extraAtlases.find(x=>x.name===m.atlas);
 assert.equal(atlas.entries[0].height,height);
 assert.equal(atlas.entries.length,id==='ilnius_archon_statue'?6:2);
 assert.ok(atlas.entries.slice(1).every(e=>e.centered&&!e.rotate&&e.src.startsWith('fallen-')));
 if(id==='ilnius_archon_statue')assert.equal(atlas.entries.at(-1).flip,true);
 assert.equal(a.evaluate('NATIVE_ART.enemies.'+id+'.displayHeight'),combat);assert.equal(a.evaluate('NATIVE_ART.enemies.'+id+'.attackFrames'),true);}const sylv=a.evaluate('NATIVE_ART.enemies.ilnius_sylvestra');assert.ok(assets.extraAtlases.find(x=>x.name===sylv.atlas).entries.filter(e=>e.dy===sylv.row*sylv.cell).every(e=>e.flip));assert.equal(a.evaluate('battlefieldHeight()'),368);assert.ok(a.evaluate("NATIVE_ART.sourceActors[65].bruce.frames[8].image.nativeAtlas.includes('combat')"));assert.equal(a.evaluate('errors.length'),0);});
