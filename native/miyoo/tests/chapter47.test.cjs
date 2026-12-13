'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');const {createSession}=require('../test-node.cjs');
const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter46-v48.json'),'utf8');
function start(primary=fixture){const a=createSession({primary});a.evaluate('resume();let paleTestSeed=48318;Math.random=()=>{paleTestSeed=paleTestSeed*16807%2147483647;return(paleTestSeed-1)/2147483646;}');return a;}
async function challenge(a){await a.run("(async()=>{for(const id of ['paleLeaveSalon','paleMeetGuests','paleMysterio','paleMeetQueen','paleChallenge'])await chapterInteract(id);})()");}
function valid(a,s){return a.evaluate('validateSave('+JSON.stringify(JSON.stringify(s))+')');}
test('original Pale Ball source, input audit and provenance preserve show, armor, solo duel and return',async()=>{const source=fs.readFileSync(path.join(__dirname,'../../../art-test/pale-ball.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source.replace('return {install,load,mapImage','return {nativeStage:()=>({illusionEpoch,armorFlash}),install,load,mapImage')));const provenance=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/provenance.json'),'utf8'));assert.equal(provenance.inputs['art-test/pale-ball.js'],crypto.createHash('sha256').update(source).digest('hex'));const a=start();a.evaluate('globalThis.NativeAuditStart=47');await a.run('runChecks()');assert.equal(a.evaluate('quest.paleBallComplete&&quest.paleArmorSummoned&&quest.paleDuelWon&&quest.paleLootSeen'),true);assert.equal(a.evaluate('errors.length'),0);assert.equal(a.evaluate("['pale-mysterio-cabin','pale-armor-summoned','pale-vokadus-mace','pale-freya-katana','pale-ball-ends'].every(n=>capturedFrames.has(n))"),true);});
test('Bruce renders from the source right-facing 55px model without joining playable CORE',async()=>{const a=start();a.evaluate('for(const id of CORE){hp[id]=1;uses[id]=Math.min(1,SPECIAL[id].uses);}mendUses=0;');const potions=a.evaluate('potions');await a.run("chapterInteract('paleLeaveSalon')");assert.equal(a.evaluate("units.length===1&&units[0].id==='freya'&&CORE.length===6&&!CORE.includes('bruce')&&!Object.hasOwn(NATIVE_ART.partyRows,'bruce')"),true);assert.equal(a.evaluate('CORE.every(id=>hp[id]===STATS[id].hp&&uses[id]===0)&&mendUses===0&&SPECIAL.jason.uses===0'),true);assert.equal(a.evaluate('potions'),potions);a.evaluate('Port.render()');const bruce=a.drawing().find(d=>d.op==='blit'&&d.args[0]==='chapter-47-bruce-walking');assert.ok(bruce);assert.deepEqual(bruce.args.slice(1,7),[129,227,768,0,64,64]);const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/assets.json'),'utf8')),atlas=manifest.extraAtlases.find(a=>a.name==='chapter-47-bruce-walking');assert.equal(atlas.entries.length,16);assert.ok(atlas.entries.every(e=>e.src==='bruce-portrait-packed-v1.png'&&e.height===55&&e.basis===461));assert.equal(atlas.entries[12].x,55);assert.equal(atlas.entries[12].flip,false);assert.equal(atlas.entries[8].flip,true);assert.equal(atlas.entries[0].x,37);assert.equal(atlas.entries[4].x,39);});
test('original transparent cabin and armor flash render, and plate stats and katana artwork return before duel',async()=>{const a=start();await a.run("(async()=>{await chapterInteract('paleLeaveSalon');await chapterInteract('paleMeetGuests');await chapterInteract('paleMysterio');})()");assert.ok(a.drawing().some(d=>d.op==='blit'&&d.args[0]==='chapter-47-illusory-cabin'&&d.args[1]===232&&d.args[2]===23&&d.args[5]===192&&d.args[6]===192&&d.args[7]>0&&d.args[7]<255));assert.equal(a.evaluate('PaleBall.nativeStage().illusionEpoch'),-1);const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/assets.json'),'utf8')),cabin=manifest.extraAtlases.find(a=>a.name==='chapter-47-illusory-cabin').entries[0];assert.equal(cabin.src,'pale-cabin-v1.png');assert.equal(cabin.targetWidth,138);assert.equal(cabin.height,126);assert.equal(cabin.centered,true);assert.equal(fs.readFileSync(path.join(__dirname,'../../../art-test/pale-cabin-v1.png'))[25],6);await a.run("(async()=>{await chapterInteract('paleMeetQueen');await chapterInteract('paleChallenge');})()");a.evaluate("inventory=Inventory.equip(inventory,quest,'freya','naginata');applyProgression()");const ac=a.evaluate('STATS.freya.ac');assert.equal(a.evaluate('Inventory.hasFreyaPlate(quest)'),false);await a.run("chapterInteract('paleSummonArmor')");assert.ok(a.drawing().some(d=>d.op==='box'&&d.args[4]==='#f8d29a'&&d.args[2]===3&&d.args[3]===3&&d.args[5]>0));assert.equal(a.evaluate('STATS.freya.ac'),ac+2);assert.equal(a.evaluate("STATS.freya.physicalDR===3&&STATS.freya.dmg[1]===10&&SPECIAL.freya.dmg[1]===10&&inventory.equipped.freya==='freya'&&WEAPONS.freya==='Katana'&&EgorianExecution.freyaCombat()===EgorianExecution.armorModels.katana"),true);a.evaluate("Native.scope('world');sprite('freya',320,300,'right')");assert.ok(a.drawing().some(d=>d.op==='blit'&&d.args[0]==='chapter-20-plate-walking'));a.evaluate("inventory=Inventory.equip(inventory,quest,'freya','naginata');applyProgression()");await a.run("chapterInteract('paleDuel')");assert.equal(a.evaluate("units.length===1&&units[0].id==='freya'&&inventory.equipped.freya==='freya'&&battle.enemies.length===1&&battle.enemies[0].id==='vokadus'&&battle.enemies[0].max===25"),true);a.evaluate("Native.scope('combat');drawCombatActor(units[0])");assert.ok(a.drawing().some(d=>d.op==='blit'&&d.args[0]==='chapter-22-combat-plate'&&d.args[4]===0));assert.equal(a.evaluate('EnemyTactics.damage(9,false,STATS.freya.physicalDR)'),6);assert.equal(a.evaluate('NATIVE_ART.enemies.vokadus.attackFrames'),true);assert.ok(a.evaluate('NATIVE_ART.npcs.vokadus.proneRow')>=0);});
test('armored solo and fallen Vokadus checkpoints resume, then return all six with plate and battle health',async()=>{const a=start();await challenge(a);await a.run("chapterInteract('paleSummonArmor')");assert.equal(a.evaluate('save(true)'),true);const raw=a.evaluate('JSON.stringify(capture())'),b=start(a.files().primary);assert.equal(b.evaluate('JSON.stringify(capture())'),raw);assert.equal(b.evaluate("units.length===1&&units[0].id==='freya'&&PaleBall.target().id==='paleDuel'&&Inventory.hasFreyaPlate(quest)"),true);assert.equal(b.evaluate('PaleBall.nativeStage().armorFlash'),null);await b.run("(async()=>{await chapterInteract('paleDuel');await chapterFight('pale_vokadus_duel');})()");assert.equal(b.evaluate('save(true)'),true);const fallen=b.evaluate('JSON.stringify(capture())'),c=start(b.files().primary);assert.equal(c.evaluate('JSON.stringify(capture())'),fallen);assert.equal(c.evaluate("PaleBall.npcs().find(n=>n.id==='vokadus').pose==='prone'&&PaleBall.npcs().find(n=>n.id==='jamal').x===359&&PaleBall.target().id==='paleAftermath'"),true);c.evaluate('Port.render()');const m=c.evaluate('NATIVE_ART.npcs.vokadus');assert.ok(c.drawing().some(d=>d.op==='blit'&&d.args[0]===m.atlas&&d.args[4]===m.proneRow*m.cell));const health=c.evaluate('hp.freya');await c.run("(async()=>{await chapterInteract('paleAftermath');await chapterInteract('paleClose');})()");assert.equal(c.evaluate("quest.paleBallComplete&&scene==='egorian_feud_salon'&&units.length===6&&!units.some(u=>u.id==='bruce')&&Inventory.hasFreyaPlate(quest)&&inventory.equipped.freya==='freya'"),true);assert.equal(c.evaluate('hp.freya'),health);assert.equal(c.evaluate('save(true)'),true);const returned=c.evaluate('JSON.stringify(capture())'),d=start(c.files().primary);assert.equal(d.evaluate('JSON.stringify(capture())'),returned);assert.equal(d.evaluate('units.length'),6);});
test('Pale Ball gates and source sequence/location checks reject premature actions and impossible saves',async()=>{const a=start();for(const id of ['paleMysterio','paleMeetQueen','paleSummonArmor','paleDuel','paleClose'])assert.equal(await a.run('PaleBall.interact('+JSON.stringify(id)+')'),false);await a.run("chapterInteract('paleLeaveSalon')");const partial=JSON.parse(a.files().primary);partial.scene='egorian_feud_salon';assert.equal(valid(a,partial),false);await a.run("(async()=>{await chapterInteract('paleMeetGuests');await chapterInteract('paleMysterio');await chapterInteract('paleMeetQueen');await chapterInteract('paleChallenge');})()");assert.equal(await a.run("PaleBall.interact('paleDuel')"),false);await a.run("(async()=>{await chapterInteract('paleSummonArmor');await chapterInteract('paleDuel');await chapterFight('pale_vokadus_duel');await chapterInteract('paleAftermath');await chapterInteract('paleClose');})()");const complete=JSON.parse(a.files().primary);assert.equal(valid(a,complete),true);for(const flag of ['nicoloRescueComplete','paleBallReached','paleGuestsMet','paleShowSeen','paleQueenMet','paleChallenged','paleArmorSummoned','paleDuelWon','paleLootSeen']){const s=structuredClone(complete);s.quest[flag]=false;assert.equal(valid(a,s),false,flag);}const yard=structuredClone(complete);yard.scene='egorian_pale_graveyard';assert.equal(valid(a,yard),false);const nonboolean=structuredClone(complete);nonboolean.quest.paleArmorSummoned=1;assert.equal(valid(a,nonboolean),false);});

test('Pale aftermath uses the four stage cels without moving the witness or changing the checkpoint',async()=>{
 for(const low of [false,true]){
  const a=start();
  a.evaluate(`Object.assign(quest,{paleBallReached:true,paleGuestsMet:true,paleShowSeen:true,paleQueenMet:true,paleChallenged:true,paleArmorSummoned:true,paleDuelWon:true});
   setScene('egorian_pale_graveyard',344,296,'up');
   reduce.matches=${low};
   const stages=[],beforeLoot=JSON.stringify(capture());
   let lootTime=0,lootLine=0;
   performance.now=()=>lootTime;
   say=async()=>{
    dialogOpen=true;
    for(const ms of ++lootLine===1?[0,135,270,510,690]:[800]){
     lootTime=ms;
     const actor=PaleBall.npcs().find(u=>u.id==='jamal');
     stages.push(actor.paleCel);
     Native.scope('world');drawChapterNPC(actor);
     check(listeningPose(units[0]).x===388&&units[0].x===344,'original walk position');
     check(JSON.stringify(capture())===beforeLoot,'unchanged inventory, quest and positions');
    }
    dialogOpen=false;
   };`);
  await a.run("PaleBall.interact('paleAftermath')");
  assert.deepEqual(Array.from(a.evaluate('stages')),low?[2,2,2,2,2,3,3]:[0,1,2,1,2,3,3]);
  const calls=a.drawing().filter(d=>d.op==='blit').map(d=>d.args.slice(0,7));
  assert.deepEqual(calls,[['pale-stage',327,254,192,0,64,64]]);
  assert.ok(a.evaluate("quest.paleLootSeen&&PaleBall.npcs().find(u=>u.id==='jamal').paleCel===undefined"));
 }
});

test('the host and two clapping guests use the second stage row only during the illusion',async()=>{
 for(const low of [false,true]){
  const a=start();
  a.evaluate(`Object.assign(quest,{paleBallReached:true,paleGuestsMet:true});
   setScene('egorian_pale_graveyard',328,152,'up');reduce.matches=${low};
   let showTime=0;
   performance.now=()=>showTime;
   say=async who=>{
    dialogOpen=true;
    showTime=who==='draymus'?0:560;
    const actors=PaleBall.npcs(),star=actors.find(u=>u.id==='draymus');
    check(star.paleCel===(who==='draymus'?4:5),'host gesture');
    check(listeningPose(units[0]).y===196&&units[0].y===152,'clear stage');
    Native.scope('world');
    drawChapterNPC(star);
    for(const u of actors)if(u.paleStep)drawCitizen(u);
    dialogOpen=false;
   };`);
  await a.run("PaleBall.interact('paleMysterio')");
  const stamps=a.drawing().filter(d=>d.op==='blit'&&d.args[0]==='pale-stage').map(d=>d.args.slice(3,7));
  assert.deepEqual(stamps[0],[64,64,64,64]);
  assert.equal(stamps.length,low?1:3);
  if(!low)assert.deepEqual(stamps.slice(1),[[224,64,32,32],[224,96,32,32]]);
  assert.ok(a.evaluate("quest.paleShowSeen&&PaleBall.npcs().every(u=>u.paleCel===undefined&&!u.paleStep)"));
 }
});
