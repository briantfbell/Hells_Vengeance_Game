'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/assets.json'),'utf8'));
function session(){
 const app=createSession({primary:fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter6-v8.json'),'utf8')});
 app.evaluate('resume()');
 return app;
}
function selected(app,expression){
 app.evaluate('Native.scope();'+expression);
 const trim=app.evaluate('NATIVE_ART.trims[scene]');
 return app.drawing().filter(d=>d.op==='blit'&&!(trim&&d.args[0]===trim.atlas&&d.args[4]===trim.sy)).map(d=>{
  const [atlas,,,dx,dy]=d.args;
  const entries=atlas==='combatants'?manifest.combat:manifest.extraAtlases.find(a=>a.name===atlas).entries;
  const crop=entries.find(e=>e.dx===dx&&e.dy===dy);
  assert.ok(crop,atlas+' has a frame at '+dx+','+dy);
  assert.equal(crop.rotate,undefined);
  return crop;
 });
}
test('all companions switch between idle, grounded and rescued poses with consistent identities',()=>{
 const app=session();
 app.evaluate("startBattle(0,false,{kind:'fallen-art-test',enemies:[{id:'cultist',hp:12,max:12,name:'Zealot'}]});battle.reveal=false;for(const u of units)hp[u.id]=0;");
 const before=app.evaluate('JSON.stringify(capture())');
 const combat=selected(app,'for(const u of units)drawCombatActor(u)');
 const world=selected(app,"for(const u of units)drawChapterNPC({...u,pose:'prone'})");
 assert.equal(combat.length,6);assert.equal(world.length,6);
 assert.equal(new Set(combat.map(f=>[f.x,f.y].join(','))).size,6);
 for(const [i,c]of combat.entries()){
  assert.equal(c.src,'fallen-company-v1.png');assert.equal(c.height,80);
  assert.equal(world[i].height,54);assert.equal(world[i].centered,true);
  for(const key of ['src','x','y','w','h'])assert.equal(c[key],world[i][key]);
 }
 assert.equal(app.evaluate('JSON.stringify(capture())'),before);
 app.evaluate("quest.zaraGeitta=true;reduce.matches=true;");
 const [plate]=selected(app,"drawCombatActor(units[0])");
 const [plateWorld]=selected(app,"drawChapterNPC({...units[0],pose:'prone'})");
 assert.equal(plate.src,combat[0].src);assert.notEqual(plate.y,combat[0].y);
 assert.equal(plate.y,plateWorld.y);assert.equal(plate.x,plateWorld.x);
 app.evaluate('hp.freya=1');
 const [standing]=selected(app,'drawCombatActor(units[0])');
 assert.equal(standing.src,'freya-zara-geitta-combat-v1.png');
 assert.equal(app.evaluate('errors.length'),0);
});
test('Dinyar guards keep both ends inside their packed cells and align with the original story anchor',()=>{
 const app=session();
 app.evaluate("setScene('dinyar_lower_works',328,288)");
 const guards=app.evaluate('NATIVE_ART.npcScenes.dinyar_lower_works');
 for(const [id,x]of [['fastness_paladin',280],['kantaria_guard',376]]){
  const m=guards[id],b=app.context.Native.spriteBounds(m.atlas,m.proneRow,m.cell,1);
  assert(b.left>=4&&b.right<=m.cell-4&&b.right-b.left>=50,id+' silhouette has both margins');
  assert(b.top>0&&b.bottom<m.cell&&b.bottom-b.top>=14,id+' silhouette is complete');
  const [pose]=selected(app,"drawChapterNPC({id:'"+id+"',x:"+x+",y:168,pose:'prone'})");
  assert.equal(pose.src,'fallen-defenders-v1.png');
  const [,left,top]=app.drawing().find(d=>d.op==='blit').args;
  assert(Math.abs(left+b.right-x)<=1);assert(Math.abs(top+(b.top+b.bottom)/2-208)<=1);
 }
});
test('Fastness formations mirror matching defenders while retaining the scene positions',()=>{
 const app=session();
 app.evaluate("setScene('fastness_gate',328,216)");
 const bodies=selected(app,"for(const x of [248,296,360,408])drawChapterNPC({id:'kantaria_guard',x,y:200,hp:0})");
 assert.deepEqual(bodies.map(b=>!!b.flip),[false,false,true,true]);
 assert(bodies.every(b=>b.src==='fallen-defenders-v1.png'));
});
test('the human altar pose precedes the upright ghast without changing Riley in Longacre',()=>{
 const app=session();
 app.evaluate("quest.chapter7=true;setScene('church_sanctuary',328,312)");
 const altar=app.evaluate("ChurchArc.npcs().find(u=>u.id==='riley')");
 assert.equal(altar.pose,'prone');
 app.evaluate("Native.scope();drawChapterNPC(ChurchArc.npcs().find(u=>u.id==='riley'))");
 const [atlas,x,y,,sy,size]=app.drawing().find(d=>d.op==='blit').args;
 const pose=manifest.extraAtlases.find(a=>a.name===atlas).entries.find(e=>e.dx===0&&e.dy===sy);
 assert.equal(pose.src,'fallen-patrol-v1.png');
 assert.equal(pose.height,altar.height);
 const b=app.context.Native.spriteBounds(atlas,sy/size,size,1);
 assert.equal(b.right-b.left,altar.height);
 assert(Math.abs(x+b.right-altar.x)<=1&&Math.abs(y+(b.top+b.bottom)/2-altar.y-40)<=1);
 app.evaluate("quest.resurrectionBroken=true;Native.scope();drawChapterNPC(ChurchArc.npcs().find(u=>u.id==='ghast_riley'))");
 const ghast=app.drawing().find(d=>d.op==='blit');
 assert.equal(ghast.args[4],app.evaluate('NATIVE_ART.npcs.ghast_riley.row')*size);
 assert.notEqual(ghast.args[4],sy);
 assert.equal(selected(app,"drawChapterNPC({id:'riley',x:328,y:180})")[0].src,app.evaluate('FUTURE_NPCS.riley.source'));
});
test('fallen bodies stay inside their atlas rows and do not bleed into Bob’s bed',()=>{
 const app=session();
 for(const [map,id,minHeight]of [
  ['egorian_sethic_mansion','sethic',20],['barrow_covenant','sethic',19],
  ['nidal_giant_lair','tathlum_cave_giant',28],['darkrain_skull_slope','darkrain_bear',36],
  ['egorian_sethic_cellar','bob',14]
 ]){
  app.evaluate("scene='"+map+"';Native.scope();drawChapterNPC({id:'"+id+"',x:328,y:200,pose:'prone'})");
  const [atlas,,y,,sy,size]=app.drawing().find(d=>d.op==='blit').args;
  const b=app.context.Native.spriteBounds(atlas,sy/size,size,1);
  assert(b.top>0&&b.bottom<size&&b.left>0&&b.right<size,map+' clear margins');
  assert(b.bottom-b.top>=minHeight,map+' whole silhouette');
  assert(Math.abs(y+(b.top+b.bottom)/2-240)<=2,map+' world ground line preserved');
  if(id==='bob')assert(b.top>size/3&&b.bottom<2*size/3,'no stray pixels from Sethic in the preceding row');
 }
});

test('encounter poses survive depth sorting, horn recovery and reduced motion without changing quest state',()=>{
 const app=session();
 const encounters=[
  ['whisperwood_unicorn_glade','WhisperwoodGlade','whisper_unicorn',3,{whisperwoodUnicornsDefeated:true}],
  ['rachikan_ruins','Rachikan','rachikan_pirate',4,{rachikanRaidWon:true}],
  ['nidal_giant_lair','TathlumHunt','tathlum_cave_giant',3,{tathlumBaitSet:true,tathlumDuels:3}],
  ['darkrain_skull_slope','DarkRain','darkrain_bear',1,{darkrainColdSeen:true,darkrainBearWon:true}],
  ['ilnius_shrine','IlniusFountain','ilnius_archon_statue',5,{ilniusStatuesCleared:true}],
  ['ilnius_inner_temple','IlniusFountain','ilnius_sylvestra',1,{ilniusPaladinSlain:true}]
 ];
 const unique=new Set();
 for(const [map,chapter,id,count,flags] of encounters){
  app.evaluate("scene='"+map+"';Object.assign(quest,"+JSON.stringify(flags)+");reduce.matches=false");
  const before=app.evaluate('JSON.stringify(quest)');
  const figures=chapter+".npcs().filter(u=>u.id==='"+id+"'&&u.pose==='prone')";
  const draw=order=>selected(app,"for(const u of "+figures+order+")drawChapterNPC(u)");
  const poses=draw('');
  assert.equal(poses.length,count,id);
  for(const crop of poses){
   assert.match(crop.src,/^fallen-(wilds|sanctuary|glade)-v1\.png$/);
   assert.equal(crop.centered,true);
   unique.add([crop.src,crop.x,crop.y].join('/'));
  }
  app.evaluate('reduce.matches=true');
  assert.deepEqual(draw('.reverse()'),poses.slice().reverse());
  assert.equal(app.evaluate('JSON.stringify(quest)'),before);
  if(id==='whisper_unicorn'){
   app.evaluate('quest.whisperwoodThreeHorns=true');
   const collected=draw('');
   assert.equal(collected.length,3);
   for(const [i,crop]of collected.entries()){
    assert.equal(crop.src,'fallen-glade-v1.png');
    assert(crop.height<poses[i].height,'hornless crops retain body size');
    unique.add([crop.src,crop.x,crop.y].join('/'));
   }
  }
 }
 assert.equal(unique.size,20);
 assert.equal(app.evaluate('errors.length'),0);
});
test('packed encounter rows have intact margins with no upright pixels in the next row',()=>{
 const app=session();
 let rows=0;
 for(const atlas of manifest.extraAtlases){
  const size=atlas.cellHeight;
  const packed=atlas.entries.filter(e=>/^fallen-(wilds|sanctuary|glade)-v1\.png$/.test(e.src));
  for(const dy of new Set(packed.map(e=>e.dy))){
   const entries=packed.filter(e=>e.dy===dy);
   const label=atlas.name+' row '+dy/size;
   const box=app.context.Native.spriteBounds(atlas.name,dy/size,size,atlas.w/size);
   assert(box.left>0&&box.right<size&&box.top>0&&box.bottom<size,label+' margins');
   const width=Math.max(...entries.map(e=>e.height)),height=Math.max(...entries.map(e=>Math.round(e.h*e.height/e.w)));
   assert(Math.abs(box.right-box.left-width)<=3,label+' width');
   assert(Math.abs(box.bottom-box.top-height)<=3,label+' height');
   rows++;
  }
 }
 assert.equal(rows,22); // 14 world rows, 8 combat rows including the retreat and Western Star.
});

test('late combat silhouettes clear the party and share their measured origins with the readouts',()=>{
 const app=session();
 for(const [id,kind,count]of [
  ['tathlum_cave_giant','tathlum_giant_duel',3],['darkrain_bear','darkrain_bear_hunt',1],
  ['ilnius_archon_statue','ilnius_archons',5],['ilnius_sylvestra','ilnius_paladin',1]
 ]){
  const slots=id==='ilnius_archon_statue'?count:1;
  app.evaluate("battle={kind:'"+kind+"',enemies:Array.from({length:"+slots+"},()=>({id:'"+id+"',hp:0,max:21}))}");
  for(let i=0;i<count;i++){
   const index=i%slots;
   app.evaluate('quest.tathlumDuels='+i+';Native.scope();drawCombatActor(battle.enemies['+index+'])');
   const [atlas,x,y,sx,sy,size,,alpha]=app.drawing().find(d=>d.op==='blit').args;
   assert.equal(alpha,170,id);
   assert.equal(sx/size,i%3,id+' variant');
   const b=app.context.Native.spriteBounds(atlas,sy/size,size,3);
   const pos=app.evaluate('battlePosition(battle.enemies['+index+'])');
   assert.equal(x+size/2,pos.x);
   assert(y+b.bottom<=pos.y+5&&y+b.bottom>=pos.y-5,id+' feet');
   assert(y+b.bottom<=165,id+' leaves a gap above the party');
   const key=atlas+':'+sy/size+':'+size;
   const bounds=app.evaluate('enemyLabelSprites().filter(s=>s.e===battle.enemies['+index+'])');
   assert(bounds.some(s=>s.key===key&&s.x===x&&s.y===y),id+' label bounds');
  }
 }
 app.evaluate("battle=null;scene='ilnius_inner_temple';quest.ilniusPaladinSlain=true;Native.scope();drawChapterNPC(IlniusFountain.npcs()[0])");
 const body=app.evaluate('IlniusFountain.npcs()[0]');
 assert.deepEqual([body.x,body.y],[328,216],'original collision tile');
 const [atlas,x,y,,sy,size]=app.drawing().find(d=>d.op==='blit').args;
 const b=app.context.Native.spriteBounds(atlas,sy/size,size,1);
 assert(x+b.left<=body.x&&x+b.right>body.x+50,'feet anchored and face clear of J’Mal');
 assert(Math.abs(y+(b.top+b.bottom)/2-body.y-40)<=1);
});
